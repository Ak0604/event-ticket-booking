const express = require('express');
const authRouter = require('./routes/auth');
const bookingsRouter = require('./routes/bookings');

const app = express();
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/bookings', bookingsRouter);

module.exports = app;
