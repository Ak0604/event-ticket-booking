const mongoose = require('mongoose');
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
  // atomic: condition + decrement in one operation prevents oversell under concurrent requests
  const updated = await Event.findOneAndUpdate(
    { _id: eventId, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { returnDocument: 'after' }
  );
  if (!updated)
    throw { status: 400, message: 'Not enough seats available' };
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

async function cancelBooking(userId, bookingId) {
  if (!mongoose.isValidObjectId(bookingId))
    throw { status: 404, message: 'Booking not found' };
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking)
    throw { status: 404, message: 'Booking not found' };
  if (booking.user.toString() !== userId.toString())
    throw { status: 403, message: 'Not your booking' };
  if (booking.status === 'cancelled')
    throw { status: 400, message: 'Booking already cancelled' };
  if (booking.event.dateTime <= new Date())
    throw { status: 400, message: 'Event has already started' };
  booking.status = 'cancelled';
  await Event.findByIdAndUpdate(booking.event._id, { $inc: { seatsAvailable: booking.tickets } });
  return booking.save();
}

module.exports = { bookEvent, getMyBookings, cancelBooking };
