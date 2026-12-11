const { Router } = require('express');
const authenticate = require('../middleware/authenticate');

const router = Router();

// shortcut: stub only; full booking logic added in bookings feature
router.get('/me', authenticate, (req, res) => res.json({ bookings: [] }));

module.exports = router;
