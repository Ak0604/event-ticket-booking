const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');
const { create, listUpcoming, search, update, remove, addSeatsHandler } = require('../controllers/eventController');

const router = Router();

router.get('/', listUpcoming);
router.get('/search', search);
router.post('/', authenticate, authorizeAdmin, create);
router.put('/:id', authenticate, authorizeAdmin, update);
router.delete('/:id', authenticate, authorizeAdmin, remove);
router.post('/:id/add-seats', authenticate, authorizeAdmin, addSeatsHandler);

module.exports = router;
