const { registerUser } = require('../services/authService');

async function register(req, res) {
  try {
    await registerUser(req.body);
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { register };
