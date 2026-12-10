const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  let payload;
  try {
    payload = jwt.verify(authHeader.split(' ')[1], process.env.JWT_ACCESS_SECRET);
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired access token' });
  }

  try {
    const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [payload.sub]);
    if (!rows.length) return res.status(401).json({ success: false, message: 'User no longer exists' });
    req.user = rows[0];
    next();
  } catch (error) {
    next(error);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Forbidden: insufficient permissions' });
  }
  next();
};

module.exports = { authenticate, authorize };
