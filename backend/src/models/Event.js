const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  eventCode:      { type: String, required: true, unique: true },
  name:           { type: String, required: true },
  venue:          { type: String, required: true },
  category:       { type: String, required: true, enum: { values: ['concert', 'conference', 'sports', 'theatre'], message: 'Invalid category' } },
  dateTime:       { type: Date,   required: true },
  ticketPrice:    { type: Number, required: true, min: 0 },
  seatsAvailable: { type: Number, required: true, min: 0 },
});

module.exports = mongoose.model('Event', eventSchema);
