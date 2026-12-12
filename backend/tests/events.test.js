require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');

let adminToken, userToken;

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI_TEST);
  }
});

beforeEach(async () => {
  const cols = mongoose.connection.collections;
  for (const key in cols) await cols[key].deleteMany({});

  await request(app).post('/api/auth/register')
    .send({ name: 'Admin', email: 'admin@example.com', password: 'password123' });
  await User.findOneAndUpdate({ email: 'admin@example.com' }, { role: 'admin' });

  await request(app).post('/api/auth/register')
    .send({ name: 'User', email: 'user@example.com', password: 'password123' });

  ({ body: { token: adminToken } } = await request(app).post('/api/auth/login')
    .send({ email: 'admin@example.com', password: 'password123' }));
  ({ body: { token: userToken } } = await request(app).post('/api/auth/login')
    .send({ email: 'user@example.com', password: 'password123' }));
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
  seatsAvailable: 500,
});

const postEvent = (token, data) =>
  request(app).post('/api/events').set('Authorization', `Bearer ${token}`).send(data);

describe('GET /api/events', () => {
  it('returns only upcoming events', async () => {
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-PAST', dateTime: past() });
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-FUTURE', dateTime: future() });

    const res = await request(app).get('/api/events');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].eventCode).toBe('EVT-FUTURE');
  });
});

describe('GET /api/events/search', () => {
  it('filters by name (case-insensitive partial match)', async () => {
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-A', name: 'Rock Concert' });
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-B', name: 'Jazz Night' });

    const res = await request(app).get('/api/events/search?name=rock');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].eventCode).toBe('EVT-A');
  });

  it('filters by multiple criteria combined', async () => {
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-A', name: 'Rock Concert', category: 'concert', ticketPrice: 50 });
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-B', name: 'Rock Concert', category: 'concert', ticketPrice: 200 });
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-C', name: 'Jazz Night',   category: 'concert', ticketPrice: 50 });

    const res = await request(app).get('/api/events/search?name=rock&category=concert&maxPrice=100');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].eventCode).toBe('EVT-A');
  });

  it('filters by price range', async () => {
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-A', ticketPrice: 50 });
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-B', ticketPrice: 200 });

    const res = await request(app).get('/api/events/search?minPrice=10&maxPrice=100');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].eventCode).toBe('EVT-A');
  });

  it('filters by date range', async () => {
    const d1 = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(); // tomorrow
    const d2 = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(); // 3 days out
    const d3 = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(); // 10 days out
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-A', dateTime: d2 });
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-B', dateTime: d3 });

    const startDate = d1;
    const endDate   = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(); // 5 days out
    const res = await request(app).get(`/api/events/search?startDate=${startDate}&endDate=${endDate}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].eventCode).toBe('EVT-A');
  });

  it('filters by category', async () => {
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-A', category: 'concert' });
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-B', category: 'conference' });

    const res = await request(app).get('/api/events/search?category=concert');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].eventCode).toBe('EVT-A');
  });

  it('filters by venue', async () => {
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-A', venue: 'Madison Square Garden' });
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-B', venue: 'Royal Albert Hall' });

    const res = await request(app).get('/api/events/search?venue=madison');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].eventCode).toBe('EVT-A');
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('returns 400 when seats is a decimal', async () => {
    const { body: created } = await postEvent(adminToken, baseEvent());

    const res = await request(app)
      .post(`/api/events/${created._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 1.5 });

    expect(res.status).toBe(400);
  });

  it('returns 400 when seats is 0', async () => {
    const { body: created } = await postEvent(adminToken, baseEvent());

    const res = await request(app)
      .post(`/api/events/${created._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 0 });

    expect(res.status).toBe(400);
  });

  it('returns 200 and updated seatsAvailable when admin adds seats', async () => {
    const { body: created } = await postEvent(adminToken, { ...baseEvent(), seatsAvailable: 100 });

    const res = await request(app)
      .post(`/api/events/${created._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(150);
  });
});

describe('DELETE /api/events/:id', () => {
  it('returns 404 when deleting a non-existent event', async () => {
    const fakeId = new (require('mongoose').Types.ObjectId)();

    const res = await request(app)
      .delete(`/api/events/${fakeId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(404);
  });

  it('returns 200 when admin deletes an event', async () => {
    const { body: created } = await postEvent(adminToken, baseEvent());

    const res = await request(app)
      .delete(`/api/events/${created._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
  });
});

describe('PUT /api/events/:id', () => {
  it('returns 400 when updating to an eventCode that already exists', async () => {
    await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-A' });
    const { body: second } = await postEvent(adminToken, { ...baseEvent(), eventCode: 'EVT-B' });

    const res = await request(app)
      .put(`/api/events/${second._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: 'EVT-A' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already/i);
  });

  it('returns 200 and the updated event when admin updates an event', async () => {
    const { body: created } = await postEvent(adminToken, baseEvent());

    const res = await request(app)
      .put(`/api/events/${created._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Concert' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Concert');
  });

  it('returns 400 when ticketPrice has more than 2 decimal places', async () => {
    const { body: created } = await postEvent(adminToken, baseEvent());

    const res = await request(app)
      .put(`/api/events/${created._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 599.999 });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/events', () => {
  it('returns 201 and the created event when admin creates an event', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(baseEvent());

    expect(res.status).toBe(201);
    expect(res.body.eventCode).toBe('EVT001');
  });

  it('returns 400 when eventCode already exists', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(baseEvent());

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...baseEvent(), name: 'Different Event' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already/i);
  });

  it('returns 403 when a normal user tries to create an event', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(baseEvent());

    expect(res.status).toBe(403);
  });

  it('returns 400 for an invalid category', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...baseEvent(), category: 'festival' });

    expect(res.status).toBe(400);
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: 'EVT001', name: 'Incomplete' });

    expect(res.status).toBe(400);
  });

  it('returns 400 when ticketPrice has more than 2 decimal places', async () => {
    const res = await postEvent(adminToken, { ...baseEvent(), ticketPrice: 599.999 });

    expect(res.status).toBe(400);
  });
});

describe('malformed :id returns 404', () => {
  it('PUT /api/events/:id returns 404 for a malformed id', async () => {
    const res = await request(app)
      .put('/api/events/not-a-valid-id')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated' });
    expect(res.status).toBe(404);
  });

  it('DELETE /api/events/:id returns 404 for a malformed id', async () => {
    const res = await request(app)
      .delete('/api/events/not-a-valid-id')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });

  it('POST /api/events/:id/add-seats returns 404 for a malformed id', async () => {
    const res = await request(app)
      .post('/api/events/not-a-valid-id/add-seats')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 1 });
    expect(res.status).toBe(404);
  });

  it('POST /api/events/:id/book returns 404 for a malformed id', async () => {
    const res = await request(app)
      .post('/api/events/not-a-valid-id/book')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    expect(res.status).toBe(404);
  });
});
