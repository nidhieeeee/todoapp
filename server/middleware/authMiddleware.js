const jwt = require('jsonwebtoken');
const User = require('../model/user');

/**
 * Authenticate middleware
 * - Expects Authorization: Bearer <token>
 * - Verifies token using process.env.JWT_SECRET
 * - Attaches user (without password) to req.user
 * Error responses:
 * - 400: malformed header
 * - 401: missing/invalid/expired token or user not found
 * - 500: internal server error
 */
async function authenticate(req, res, next) {
  try {
    const auth = req.headers && req.headers.authorization;
    if (!auth) return res.status(401).json({ message: 'Authorization header missing' });

    if (typeof auth !== 'string') return res.status(400).json({ message: 'Invalid authorization header' });

    if (!auth.startsWith('Bearer ')) {
      return res.status(400).json({ message: 'Authorization header must be in the format: Bearer <token>' });
    }

    const token = auth.slice(7).trim();
    if (!token) return res.status(401).json({ message: 'Token missing' });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err && err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token expired' });
      }
      return res.status(401).json({ message: 'Invalid token' });
    }

    if (!payload || !payload.userId) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    // fetch user and attach to request (omit password)
    const user = await User.findById(payload.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    return next();
  } catch (err) {
    console.error('Authentication middleware error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  authenticate
};
