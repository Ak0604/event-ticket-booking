const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const { myBookings } = require('../controllers/bookingController');

const router = Router();

router.get('/me', authenticate, myBookings);

module.exports = router;
