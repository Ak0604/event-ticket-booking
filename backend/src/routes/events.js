const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');
const { create } = require('../controllers/eventController');

const router = Router();

router.post('/', authenticate, authorizeAdmin, create);

module.exports = router;
