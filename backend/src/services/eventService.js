const Event = require('../models/Event');

async function createEvent(data) {
  return Event.create(data);
}

async function getUpcomingEvents() {
  return Event.find({ dateTime: { $gt: new Date() } });
}

async function searchEvents({ name }) {
  const filter = {};
  if (name) filter.name = { $regex: name, $options: 'i' };
  return Event.find(filter);
}

module.exports = { createEvent, getUpcomingEvents, searchEvents };
