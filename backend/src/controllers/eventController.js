const mongoose = require('mongoose');
const { createEvent, getUpcomingEvents, searchEvents, updateEvent, deleteEvent, addSeats } = require('../services/eventService');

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

async function listUpcoming(req, res) {
  const events = await getUpcomingEvents();
  res.json(events);
}

async function search(req, res) {
  const events = await searchEvents(req.query);
  res.json(events);
}

async function update(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Not found' });
  try {
    const event = await updateEvent(req.params.id, req.body);
    res.json(event);
  } catch (err) {
    handleEventError(err, res);
  }
}

async function remove(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Not found' });
  const event = await deleteEvent(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ message: 'Event deleted' });
}

async function addSeatsHandler(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Not found' });
  const seats = req.body.seats;
  if (!Number.isInteger(seats) || seats < 1) {
    return res.status(400).json({ message: 'seats must be a whole number ≥ 1' });
  }
  const event = await addSeats(req.params.id, seats);
  res.json(event);
}

module.exports = { create, listUpcoming, search, update, remove, addSeatsHandler };
