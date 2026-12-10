const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const accessToken = (user) => jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_ACCESS_SECRET, {
  expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m'
});

const refreshToken = (user) => jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_REFRESH_SECRET, {
  expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d'
});

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role
});

exports.me = (req, res) => {
  res.json({ success: true, data: { user: publicUser(req.user) } });
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
    if (existing.length) return res.status(409).json({ success: false, message: 'Email is already registered' });
    const hash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), hash, 'user']
    );
    const user = { id: result.insertId, name: name.trim(), email: email.trim().toLowerCase(), role: 'user' };
    res.status(201).json({ success: true, message: 'Registration successful', data: { user, accessToken: accessToken(user), refreshToken: refreshToken(user) } });
  } catch (error) { next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    if (!rows.length) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    const user = rows[0];
    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    res.json({ success: true, message: 'Login successful', data: { user: publicUser(user), accessToken: accessToken(user), refreshToken: refreshToken(user) } });
  } catch (error) { next(error); }
};

exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return res.status(400).json({ success: false, message: 'Refresh token is required' });
    let payload;
    try { payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET); }
    catch (_) { return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' }); }
    const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [payload.sub]);
    if (!rows.length) return res.status(401).json({ success: false, message: 'User no longer exists' });
    const user = rows[0];
    res.json({ success: true, data: { accessToken: accessToken(user), refreshToken: refreshToken(user), user } });
  } catch (error) { next(error); }
};

exports.logout = (req, res) => {
  res.json({ success: true, message: 'Logout successful' });
};
