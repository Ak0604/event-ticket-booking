const { registerUser } = require('../services/authService');

async function register(req, res) {
  await registerUser(req.body);
  res.status(201).json({ message: 'User registered' });
}

module.exports = { register };
