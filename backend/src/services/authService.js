const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function loginUser({ email, password }) {
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  return { token };
}

async function registerUser({ name, email, password }) {
  // validate before hashing so missing password triggers ValidationError, not a bcrypt TypeError
  const user = new User({ name, email, password: password ?? '' });
  await user.validate();
  user.password = await bcrypt.hash(password, 10);
  return user.save();
}

module.exports = { registerUser, loginUser };
