const Event = require('../models/Event');

async function createEvent(data) {
  return Event.create(data);
}

module.exports = { createEvent };
