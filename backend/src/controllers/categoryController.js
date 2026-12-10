const pool = require('../config/database');

exports.getAll = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT id, name, created_at FROM categories ORDER BY name');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const name = req.body.name.trim();
    const [result] = await pool.execute('INSERT INTO categories (name) VALUES (?)', [name]);
    res.status(201).json({ success: true, message: 'Category created', data: { id: result.insertId, name } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Category name already exists' });
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT id FROM categories WHERE id = ?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Category not found' });
    await pool.execute('UPDATE categories SET name = ? WHERE id = ?', [req.body.name.trim(), req.params.id]);
    res.json({ success: true, message: 'Category updated', data: { id: Number(req.params.id), name: req.body.name.trim() } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Category name already exists' });
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    if (error.errno === 1451) return res.status(409).json({ success: false, message: 'Cannot delete category because products are assigned to it' });
    next(error);
  }
};
