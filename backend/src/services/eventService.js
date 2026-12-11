const Event = require('../models/Event');

async function createEvent(data) {
  return Event.create(data);
}

async function getUpcomingEvents() {
  return Event.find({ dateTime: { $gt: new Date() } });
}

async function searchEvents({ name, venue, category, startDate, endDate }) {
  const filter = {};
  if (name)     filter.name     = { $regex: name,  $options: 'i' };
  if (venue)    filter.venue    = { $regex: venue, $options: 'i' };
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.dateTime = {};
    if (startDate) filter.dateTime.$gte = new Date(startDate);
    if (endDate)   filter.dateTime.$lte = new Date(endDate);
  }
  return Event.find(filter);
}

module.exports = { createEvent, getUpcomingEvents, searchEvents };
