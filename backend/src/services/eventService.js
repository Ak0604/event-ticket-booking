const Event = require('../models/Event');

async function createEvent(data) {
  return Event.create(data);
}

async function getUpcomingEvents() {
  return Event.find({ dateTime: { $gt: new Date() } });
}

async function searchEvents({ name, venue, category, startDate, endDate, minPrice, maxPrice }) {
  const filter = {};
  if (name)     filter.name     = { $regex: name,  $options: 'i' };
  if (venue)    filter.venue    = { $regex: venue, $options: 'i' };
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.dateTime = {};
    if (startDate) filter.dateTime.$gte = new Date(startDate);
    if (endDate)   filter.dateTime.$lte = new Date(endDate);
  }
  if (minPrice || maxPrice) {
    filter.ticketPrice = {};
    if (minPrice) filter.ticketPrice.$gte = Number(minPrice);
    if (maxPrice) filter.ticketPrice.$lte = Number(maxPrice);
  }
  return Event.find(filter);
}

async function updateEvent(id, data) {
  return Event.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });
}

async function deleteEvent(id) {
  return Event.findByIdAndDelete(id);
}

async function addSeats(id, seats) {
  return Event.findByIdAndUpdate(id, { $inc: { seatsAvailable: seats } }, { returnDocument: 'after' });
}

module.exports = { createEvent, getUpcomingEvents, searchEvents, updateEvent, deleteEvent, addSeats };
