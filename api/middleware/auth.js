const jwt = require('jsonwebtoken');

/**
 * Authentication Middleware
 * Verifies JWT token from the Authorization header (Bearer <token>)
 * and attaches the decoded user payload to req.user
 */
module.exports = function(req, res, next) {
  const authHeader = req.header('Authorization');

  if (!authHeader) {
    return res.status(401).json({ msg: 'No token provided, authorization denied' });
  }

  // Extract token from "Bearer <token>" format
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : authHeader;

  if (!token) {
    return res.status(401).json({ msg: 'Invalid token format' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
    req.user = decoded.user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ msg: 'Token has expired, please login again' });
    }
    res.status(401).json({ msg: 'Token is not valid' });
  }
};
