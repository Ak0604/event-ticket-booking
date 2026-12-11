const { bookEvent } = require('../services/bookingService');

async function book(req, res) {
  try {
    const booking = await bookEvent(req.user.id, req.params.id, req.body.tickets);
    res.status(201).json(booking);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

module.exports = { book };
