const pool = require('../config/database');

exports.summary = async (req, res, next) => {
  try {
    const [[products]] = await pool.query('SELECT COUNT(*) AS total FROM products');
    const [[categories]] = await pool.query('SELECT COUNT(*) AS total FROM categories');
    const [[orders]] = await pool.query('SELECT COUNT(*) AS total FROM orders');
    const [[revenue]] = await pool.query("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE status != 'cancelled'");
    res.json({
      success: true,
      data: {
        total_products: products.total,
        total_categories: categories.total,
        total_orders: orders.total,
        total_revenue: Number(revenue.total)
      }
    });
  } catch (error) { next(error); }
};
