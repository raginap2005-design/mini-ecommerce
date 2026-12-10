const pool = require('../config/database');

exports.create = async (req, res, next) => {
  let connection;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    const items = req.body.items;
    const quantities = new Map();
    for (const item of items) {
      quantities.set(item.product_id, (quantities.get(item.product_id) || 0) + item.quantity);
    }
    await connection.beginTransaction();
    transactionStarted = true;
    let total = 0;
    const verifiedItems = [];

    for (const [productId, quantity] of quantities) {
      const [rows] = await connection.query(
        'SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE',
        [productId]
      );
      if (!rows.length) throw Object.assign(new Error(`Product ${productId} not found`), { status: 404 });
      const product = rows[0];
      if (quantity > product.stock) {
        throw Object.assign(new Error(`Insufficient stock for ${product.name}. Available: ${product.stock}`), { status: 400 });
      }
      const linePrice = Number(product.price);
      total += linePrice * quantity;
      verifiedItems.push({ product_id: product.id, quantity, price: linePrice });
    }

    const [orderResult] = await connection.execute(
      'INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)',
      [req.user.id, total.toFixed(2), 'pending']
    );
    for (const item of verifiedItems) {
      await connection.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderResult.insertId, item.product_id, item.quantity, item.price.toFixed(2)]
      );
      await connection.execute('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }
    await connection.commit();
    transactionStarted = false;
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { id: orderResult.insertId, total_amount: total.toFixed(2), status: 'pending' }
    });
  } catch (error) {
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Order rollback failed:', rollbackError);
      }
    }
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    next(error);
  } finally {
    if (connection) connection.release();
  }
};

const orderDetails = async (connection, orderId) => {
  const [rows] = await connection.query(`
    SELECT o.id, o.total_amount, o.status, o.created_at,
           u.id AS user_id, u.name AS customer_name, u.email AS customer_email,
           oi.id AS item_id, oi.quantity, oi.price,
           p.id AS product_id, p.name AS product_name, p.image
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN order_items oi ON oi.order_id = o.id
    JOIN products p ON p.id = oi.product_id
    WHERE o.id = ?
  `, [orderId]);
  if (!rows.length) return null;
  const first = rows[0];
  return {
    id: first.id, total_amount: first.total_amount, status: first.status, created_at: first.created_at,
    user: { id: first.user_id, name: first.customer_name, email: first.customer_email },
    items: rows.map(row => ({
      id: row.item_id, product_id: row.product_id, product_name: row.product_name,
      image: row.image, quantity: row.quantity, price: row.price
    }))
  };
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const [orders] = await pool.query('SELECT id FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    const connection = await pool.getConnection();
    try {
      const details = [];
      for (const order of orders) details.push(await orderDetails(connection, order.id));
      res.json({ success: true, data: details });
    } finally { connection.release(); }
  } catch (error) { next(error); }
};

exports.getAll = async (req, res, next) => {
  try {
    const [orders] = await pool.query('SELECT id FROM orders ORDER BY created_at DESC');
    const connection = await pool.getConnection();
    try {
      const details = [];
      for (const order of orders) details.push(await orderDetails(connection, order.id));
      res.json({ success: true, data: details });
    } finally { connection.release(); }
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const [ownership] = await pool.query('SELECT user_id FROM orders WHERE id = ?', [req.params.id]);
    if (!ownership.length) return res.status(404).json({ success: false, message: 'Order not found' });
    if (req.user.role !== 'admin' && Number(ownership[0].user_id) !== Number(req.user.id)) {
      return res.status(403).json({ success: false, message: 'You can only view your own orders' });
    }
    const connection = await pool.getConnection();
    try {
      const detail = await orderDetails(connection, req.params.id);
      res.json({ success: true, data: detail });
    } finally { connection.release(); }
  } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT id FROM orders WHERE id = ?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Order not found' });
    await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
    res.json({ success: true, message: 'Order status updated', data: { id: Number(req.params.id), status: req.body.status } });
  } catch (error) { next(error); }
};
