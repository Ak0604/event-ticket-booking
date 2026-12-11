const { createEvent } = require('../services/eventService');

function handleEventError(err, res) {
  if (err.code === 11000) return res.status(400).json({ message: 'Event code already exists' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  res.status(500).json({ message: 'Server error' });
}

async function create(req, res) {
  try {
    const event = await createEvent(req.body);
    res.status(201).json(event);
  } catch (err) {
    handleEventError(err, res);
  }
}

module.exports = { create };
