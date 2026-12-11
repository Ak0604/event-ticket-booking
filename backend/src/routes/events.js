const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');
const { create, listUpcoming, search } = require('../controllers/eventController');

const router = Router();

router.get('/', listUpcoming);
router.get('/search', search);
router.post('/', authenticate, authorizeAdmin, create);

module.exports = router;
