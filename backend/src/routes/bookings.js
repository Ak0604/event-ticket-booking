const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const validateObjectId = require('../middleware/validateObjectId');
const { myBookings, cancel } = require('../controllers/bookingController');

const router = Router();

router.get('/me', authenticate, myBookings);
router.post('/:id/cancel', authenticate, validateObjectId, cancel);

module.exports = router;
