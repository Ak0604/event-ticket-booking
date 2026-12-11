const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event:      { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  tickets:    { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  bookedAt:   { type: Date, default: Date.now },
  status:     { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
});

module.exports = mongoose.model('Booking', bookingSchema);
