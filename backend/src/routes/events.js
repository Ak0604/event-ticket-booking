const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');

const router = Router();

// shortcut: stub only; full event CRUD added in events feature
router.post('/', authenticate, authorizeAdmin, (req, res) => res.status(201).json({}));

module.exports = router;
