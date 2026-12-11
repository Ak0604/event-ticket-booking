const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function registerUser({ name, email, password }) {
  // validate before hashing so missing password triggers ValidationError, not a bcrypt TypeError
  const user = new User({ name, email, password: password ?? '' });
  await user.validate();
  user.password = await bcrypt.hash(password, 10);
  return user.save();
}

module.exports = { registerUser };
