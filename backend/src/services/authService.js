const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function makeToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function userPayload(user) {
  return { id: user._id, name: user.name, role: user.role };
}

async function loginUser({ email, password }) {
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }
  return { token: makeToken(user), user: userPayload(user) };
}

async function registerUser({ name, email, password }) {
  // validate before hashing so missing password triggers ValidationError, not a bcrypt TypeError
  const user = new User({ name, email, password: password ?? '' });
  await user.validate();
  user.password = await bcrypt.hash(password, 10);
  const saved = await user.save();
  return { token: makeToken(saved), user: userPayload(saved) };
}

module.exports = { registerUser, loginUser };
