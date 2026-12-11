const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/auth');
const bookingsRouter = require('./routes/bookings');
const eventsRouter = require('./routes/events');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/events', eventsRouter);

module.exports = app;
