const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const pool = require('./config/database');

const app = express();
const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
const parsedClientOrigin = new URL(clientOrigin);
const allowedOrigins = new Set([parsedClientOrigin.origin]);
if (process.env.NODE_ENV !== 'production') {
  for (const hostname of ['localhost', '127.0.0.1']) {
    for (const port of [5173, 5174]) {
      allowedOrigins.add(`http://${hostname}:${port}`);
    }
  }
}
app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin/dashboard', require('./routes/dashboardRoutes'));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, message: 'API and database are running' });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  if (error instanceof require('multer').MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ success: false, message: 'Image must be 5 MB or smaller' });
  }
  if (error.message && /jpg|jpeg|png|webp|image/i.test(error.message)) {
    return res.status(400).json({ success: false, message: error.message });
  }
  console.error(error);
  res.status(error.status || 500).json({ success: false, message: error.message || 'Internal server error' });
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));
