const mongoose = require('mongoose');

function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: 'Not found' });
  next();
}

module.exports = validateObjectId;
