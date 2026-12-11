const Booking = require('../models/Booking');
const Event = require('../models/Event');

async function bookEvent(userId, eventId, tickets) {
  if (!Number.isInteger(tickets) || tickets < 1)
    throw { status: 400, message: 'Tickets must be a whole number >= 1' };
  const event = await Event.findById(eventId);
  if (!event)
    throw { status: 404, message: 'Event not found' };
  if (event.dateTime <= new Date())
    throw { status: 400, message: 'Event has already started' };
  if (event.seatsAvailable < tickets)
    throw { status: 400, message: 'Not enough seats available' };
  await Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: -tickets } });
  return Booking.create({
    user: userId,
    event: eventId,
    tickets,
    totalPrice: event.ticketPrice * tickets,
  });
}

async function getMyBookings(userId) {
  return Booking.find({ user: userId });
}

module.exports = { bookEvent, getMyBookings };
