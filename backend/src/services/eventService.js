const Event = require('../models/Event');

async function createEvent(data) {
  return Event.create(data);
}

async function getUpcomingEvents() {
  return Event.find({ dateTime: { $gt: new Date() } });
}

module.exports = { createEvent, getUpcomingEvents };
