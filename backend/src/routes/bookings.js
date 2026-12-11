const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const { myBookings, cancel } = require('../controllers/bookingController');

const router = Router();

router.get('/me', authenticate, myBookings);
router.post('/:id/cancel', authenticate, cancel);

module.exports = router;
