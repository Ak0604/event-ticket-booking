const Event = require('../models/Event');

async function createEvent(data) {
  return Event.create(data);
}

async function getUpcomingEvents() {
  return Event.find({ dateTime: { $gt: new Date() } });
}

async function searchEvents({ name, venue, category }) {
  const filter = {};
  if (name)     filter.name     = { $regex: name,  $options: 'i' };
  if (venue)    filter.venue    = { $regex: venue, $options: 'i' };
  if (category) filter.category = category;
  return Event.find(filter);
}

module.exports = { createEvent, getUpcomingEvents, searchEvents };
