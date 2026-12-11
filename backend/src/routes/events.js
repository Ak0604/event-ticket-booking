const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');
const validateObjectId = require('../middleware/validateObjectId');
const { create, listUpcoming, search, update, remove, addSeatsHandler } = require('../controllers/eventController');
const { book } = require('../controllers/bookingController');

const router = Router();

router.get('/', listUpcoming);
router.get('/search', search);
router.post('/', authenticate, authorizeAdmin, create);
router.put('/:id', authenticate, authorizeAdmin, validateObjectId, update);
router.delete('/:id', authenticate, authorizeAdmin, validateObjectId, remove);
router.post('/:id/add-seats', authenticate, authorizeAdmin, validateObjectId, addSeatsHandler);
router.post('/:id/book', authenticate, validateObjectId, book);

module.exports = router;
