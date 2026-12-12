require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Booking = require('../src/models/Booking');

let adminToken, userToken;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI_TEST);
  }
});

beforeEach(async () => {
  const cols = mongoose.connection.collections;
  for (const key in cols) await cols[key].deleteMany({});

  await request(app).post('/api/auth/register').send({ name: 'Admin', email: 'admin@example.com', password: 'password123' });
  await User.findOneAndUpdate({ email: 'admin@example.com' }, { role: 'admin' });
  await request(app).post('/api/auth/register').send({ name: 'User1', email: 'user1@example.com', password: 'password123' });

  ({ body: { token: adminToken } } = await request(app).post('/api/auth/login').send({ email: 'admin@example.com', password: 'password123' }));
  ({ body: { token: userToken } } = await request(app).post('/api/auth/login').send({ email: 'user1@example.com', password: 'password123' }));
});

afterAll(async () => {
  await mongoose.disconnect();
});

const future = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const past   = () => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

const baseEvent = () => ({
  eventCode: 'EVT001',
  name: 'Rock Concert',
  venue: 'Madison Square Garden',
  category: 'concert',
  dateTime: future(),
  ticketPrice: 100,
  seatsAvailable: 50,
});

const postEvent = (token, data) =>
  request(app).post('/api/events').set('Authorization', `Bearer ${token}`).send(data);

const bookTickets = (token, eventId, n) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: n });

describe('POST /api/events/:id/book', () => {
  it('returns 201 with booking fields when user books tickets', async () => {
    const { body: ev } = await postEvent(adminToken, baseEvent());

    const res = await bookTickets(userToken, ev._id, 2);

    expect(res.status).toBe(201);
    expect(res.body.tickets).toBe(2);
    expect(res.body.totalPrice).toBe(200);
    expect(res.body.status).toBe('confirmed');
    expect(res.body.bookedAt).toBeDefined();
    expect(res.body.event).toBeDefined();
    expect(res.body.user).toBeDefined();
  });

  it('decreases seatsAvailable by the number of tickets booked', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), seatsAvailable: 10 });

    await bookTickets(userToken, ev._id, 3);

    const { body: events } = await request(app).get('/api/events');
    expect(events.find(e => e._id === ev._id).seatsAvailable).toBe(7);
  });

  it('totalPrice is locked at booking time and unchanged if event price changes', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), ticketPrice: 100 });
    const { body: b } = await bookTickets(userToken, ev._id, 2);

    await request(app).put(`/api/events/${ev._id}`).set('Authorization', `Bearer ${adminToken}`).send({ ticketPrice: 999 });

    const stored = await Booking.findById(b._id);
    expect(stored.totalPrice).toBe(200);
  });

  it('returns 400 for 0 tickets and seats do not change', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), seatsAvailable: 10 });

    const res = await bookTickets(userToken, ev._id, 0);

    expect(res.status).toBe(400);
    const { body: events } = await request(app).get('/api/events');
    expect(events.find(e => e._id === ev._id).seatsAvailable).toBe(10);
  });

  it('returns 400 for negative tickets and seats do not change', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), seatsAvailable: 10 });

    const res = await bookTickets(userToken, ev._id, -1);

    expect(res.status).toBe(400);
    const { body: events } = await request(app).get('/api/events');
    expect(events.find(e => e._id === ev._id).seatsAvailable).toBe(10);
  });

  it('returns 400 for decimal tickets and seats do not change', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), seatsAvailable: 10 });

    const res = await bookTickets(userToken, ev._id, 1.5);

    expect(res.status).toBe(400);
    const { body: events } = await request(app).get('/api/events');
    expect(events.find(e => e._id === ev._id).seatsAvailable).toBe(10);
  });

  it('returns 400 when tickets exceed seatsAvailable and seats do not change', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), seatsAvailable: 5 });

    const res = await bookTickets(userToken, ev._id, 10);

    expect(res.status).toBe(400);
    const { body: events } = await request(app).get('/api/events');
    expect(events.find(e => e._id === ev._id).seatsAvailable).toBe(5);
  });

  it('returns 400 when booking an event that has already started', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), dateTime: past() });

    const res = await bookTickets(userToken, ev._id, 1);

    expect(res.status).toBe(400);
  });

  it('returns 404 when booking a non-existent event', async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await bookTickets(userToken, fakeId, 1);

    expect(res.status).toBe(404);
  });

  it('totalPrice is rounded to 2 decimal places for fractional ticket prices', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), ticketPrice: 599.9 });

    const { body: booking } = await bookTickets(userToken, ev._id, 3);

    expect(booking.totalPrice).toBe(1799.7);
  });
});

describe('GET /api/bookings/me', () => {
  it('returns only the authenticated users own bookings', async () => {
    const { body: ev } = await postEvent(adminToken, baseEvent());
    await bookTickets(userToken, ev._id, 1);

    // register and log in a second user
    await request(app).post('/api/auth/register').send({ name: 'User2', email: 'user2@example.com', password: 'password123' });
    const { body: { token: user2Token } } = await request(app).post('/api/auth/login').send({ email: 'user2@example.com', password: 'password123' });
    await bookTickets(user2Token, ev._id, 1);

    const res = await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  it('owner can cancel: status becomes cancelled and seats are restored', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), seatsAvailable: 10 });
    const { body: booking } = await bookTickets(userToken, ev._id, 3);

    const res = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');

    const { body: events } = await request(app).get('/api/events');
    expect(events.find(e => e._id === ev._id).seatsAvailable).toBe(10);
  });

  it('returns 403 when another user tries to cancel someone elses booking', async () => {
    const { body: ev } = await postEvent(adminToken, baseEvent());
    const { body: booking } = await bookTickets(userToken, ev._id, 1);

    await request(app).post('/api/auth/register').send({ name: 'User2', email: 'user2@example.com', password: 'password123' });
    const { body: { token: user2Token } } = await request(app).post('/api/auth/login').send({ email: 'user2@example.com', password: 'password123' });

    const res = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${user2Token}`);

    expect(res.status).toBe(403);
  });

  it('returns 400 when cancelling an already cancelled booking', async () => {
    const { body: ev } = await postEvent(adminToken, baseEvent());
    const { body: booking } = await bookTickets(userToken, ev._id, 1);

    await request(app).post(`/api/bookings/${booking._id}/cancel`).set('Authorization', `Bearer ${userToken}`);
    const res = await request(app).post(`/api/bookings/${booking._id}/cancel`).set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(400);
  });

  it('returns 400 when cancelling after the event has started', async () => {
    // book against a future event, then directly update it to be in the past to simulate it starting
    const { body: ev } = await postEvent(adminToken, baseEvent());
    const { body: booking } = await bookTickets(userToken, ev._id, 1);

    const Event = require('../src/models/Event');
    await Event.findByIdAndUpdate(ev._id, { dateTime: past() });

    const res = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(400);
  });

  it('returns 404 when cancelling a non-existent booking id', async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .post(`/api/bookings/${fakeId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(404);
  });

  it('returns 404 for an invalid booking id format', async () => {
    const res = await request(app)
      .post('/api/bookings/not-a-valid-id/cancel')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(404);
  });
});

describe('concurrent booking', () => {
  it('exactly 3 of 10 concurrent bookings succeed when only 3 seats remain', async () => {
    const { body: ev } = await postEvent(adminToken, { ...baseEvent(), seatsAvailable: 3 });

    const results = await Promise.all(
      Array.from({ length: 10 }, () => bookTickets(userToken, ev._id, 1))
    );

    const successes = results.filter(r => r.status === 201).length;
    const failures  = results.filter(r => r.status === 400).length;
    expect(successes).toBe(3);
    expect(failures).toBe(7);

    const Event = require('../src/models/Event');
    const updated = await Event.findById(ev._id);
    expect(updated.seatsAvailable).toBe(0);
  });
});
