const mongoose = require('mongoose');
const { bookEvent, getMyBookings, cancelBooking } = require('../services/bookingService');

async function book(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Not found' });
  try {
    const booking = await bookEvent(req.user.id, req.params.id, req.body.tickets);
    res.status(201).json(booking);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

async function myBookings(req, res) {
  const bookings = await getMyBookings(req.user.id);
  res.json(bookings);
}

async function cancel(req, res) {
  try {
    const booking = await cancelBooking(req.user.id, req.params.id);
    res.json(booking);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

module.exports = { book, myBookings, cancel };
