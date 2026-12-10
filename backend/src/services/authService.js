const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function registerUser({ name, email, password }) {
  const hashed = await bcrypt.hash(password, 10);
  return User.create({ name, email, password: hashed });
}

module.exports = { registerUser };
