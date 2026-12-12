const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  eventCode:      { type: String, required: true, unique: true },
  name:           { type: String, required: true },
  venue:          { type: String, required: true },
  category:       { type: String, required: true, enum: { values: ['concert', 'conference', 'sports', 'theatre'], message: 'Invalid category' } },
  dateTime:       { type: Date,   required: true },
  ticketPrice:    { type: Number, required: true, min: 0,
    validate: { validator: v => Number(v.toFixed(2)) === v, message: 'ticketPrice must have at most 2 decimal places' } },
  seatsAvailable: { type: Number, required: true, min: 0 },
});

module.exports = mongoose.model('Event', eventSchema);
