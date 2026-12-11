const Booking = require('../models/Booking');
const Event = require('../models/Event');

async function bookEvent(userId, eventId, tickets) {
  const event = await Event.findById(eventId);
  await Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: -tickets } });
  return Booking.create({
    user: userId,
    event: eventId,
    tickets,
    totalPrice: event.ticketPrice * tickets,
  });
}

module.exports = { bookEvent };
