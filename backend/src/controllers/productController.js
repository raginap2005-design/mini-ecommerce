const fs = require('fs');
const path = require('path');
const pool = require('../config/database');

const removeUploadedFile = (file) => {
  if (file && fs.existsSync(file.path)) fs.unlinkSync(file.path);
};

exports.getAll = async (req, res, next) => {
  try {
    let sql = `SELECT p.*, c.name AS category_name
      FROM products p JOIN categories c ON c.id = p.category_id`;
    const params = [];
    if (req.query.category) {
      sql += ' WHERE p.category_id = ?';
      params.push(req.query.category);
    }
    sql += ' ORDER BY p.created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

exports.getById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`SELECT p.*, c.name AS category_name
      FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, price, stock, category_id } = req.body;
    const description = req.body.description?.trim() || null;
    const [category] = await pool.query('SELECT id FROM categories WHERE id = ?', [category_id]);
    if (!category.length) {
      removeUploadedFile(req.file);
      return res.status(400).json({ success: false, message: 'Invalid category' });
    }
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    let result;
    try {
      [result] = await pool.execute(
        'INSERT INTO products (name, description, price, stock, image, category_id) VALUES (?, ?, ?, ?, ?, ?)',
        [name.trim(), description, price, stock, image, category_id]
      );
    } catch (error) {
      removeUploadedFile(req.file);
      throw error;
    }
    res.status(201).json({ success: true, message: 'Product created', data: { id: result.insertId } });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!existing.length) {
      removeUploadedFile(req.file);
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const [category] = await pool.query('SELECT id FROM categories WHERE id = ?', [req.body.category_id]);
    if (!category.length) {
      removeUploadedFile(req.file);
      return res.status(400).json({ success: false, message: 'Invalid category' });
    }
    let image = existing[0].image;
    const description = req.body.description === undefined
      ? existing[0].description
      : req.body.description.trim() || null;
    let oldImagePath;
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
      if (existing[0].image) {
        oldImagePath = path.join(__dirname, '..', '..', existing[0].image.replace(/^\//, '').replace(/\//g, path.sep));
      }
    }
    try {
      await pool.execute(
        'UPDATE products SET name = ?, description = ?, price = ?, stock = ?, image = ?, category_id = ? WHERE id = ?',
        [req.body.name.trim(), description, req.body.price, req.body.stock, image, req.body.category_id, req.params.id]
      );
    } catch (error) {
      removeUploadedFile(req.file);
      throw error;
    }
    if (oldImagePath && fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
    res.json({ success: true, message: 'Product updated' });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT image FROM products WHERE id = ?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Product not found' });
    try {
      await pool.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
    } catch (error) {
      if (error.errno === 1451) return res.status(409).json({ success: false, message: 'Cannot delete product because it appears in existing orders' });
      throw error;
    }
    if (existing[0].image) {
      const imagePath = path.join(__dirname, '..', '..', existing[0].image.replace(/^\//, '').replace(/\//g, path.sep));
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) { next(error); }
};
