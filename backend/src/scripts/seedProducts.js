require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const pool = require('../config/database');

const categories = ['Apparel', 'Accessories', 'Footwear', 'Home & Living'];

const products = [
  { name: 'Everyday Cotton Tee', description: 'A soft, breathable cotton tee made for effortless everyday wear.', price: 28, stock: 32, category: 'Apparel', image: 'demo-cotton-tee.jpg' },
  { name: 'Weekend Essential Shirt', description: 'A relaxed, versatile shirt that works from slow mornings to evenings out.', price: 54, stock: 18, category: 'Apparel', image: 'demo-weekend-shirt.jpg' },
  { name: 'Classic Everyday Tote', description: 'A durable carryall with room for daily essentials and weekend plans.', price: 46, stock: 14, category: 'Accessories', image: 'demo-canvas-tote.jpg' },
  { name: 'Sunday Morning Sunglasses', description: 'Lightweight frames with an easy shape for bright days outdoors.', price: 38, stock: 21, category: 'Accessories', image: 'demo-sunglasses.jpg' },
  { name: 'Court Low Sneakers', description: 'A clean court-inspired sneaker with a cushioned, comfortable fit.', price: 89, stock: 12, category: 'Footwear', image: 'demo-court-sneakers.jpg' },
  { name: 'Clean Step Trainers', description: 'Minimal everyday trainers designed for comfortable all-day movement.', price: 76, stock: 16, category: 'Footwear', image: 'demo-white-trainers.jpg' },
  { name: 'Slow Morning Coffee Set', description: 'A simple ceramic coffee set to make your morning ritual feel special.', price: 42, stock: 10, category: 'Home & Living', image: 'demo-coffee-set.jpg' },
  { name: 'Everyday Classic Watch', description: 'A timeless watch with a versatile profile for daily wear.', price: 112, stock: 8, category: 'Accessories', image: 'demo-classic-watch.jpg' }
];

async function seedProducts() {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    for (const name of categories) {
      await connection.execute('INSERT IGNORE INTO categories (name) VALUES (?)', [name]);
    }

    const [categoryRows] = await connection.query(
      'SELECT id, name FROM categories WHERE name IN (?, ?, ?, ?)',
      categories
    );
    const categoryIds = new Map(categoryRows.map(category => [category.name, category.id]));
    let inserted = 0;
    let skipped = 0;

    for (const product of products) {
      const [existing] = await connection.execute(
        'SELECT id FROM products WHERE name = ? LIMIT 1',
        [product.name]
      );
      if (existing.length) {
        skipped += 1;
        continue;
      }

      const categoryId = categoryIds.get(product.category);
      if (!categoryId) throw new Error(`Seed category "${product.category}" could not be found`);
      await connection.execute(
        'INSERT INTO products (name, description, price, stock, image, category_id) VALUES (?, ?, ?, ?, ?, ?)',
        [product.name, product.description, product.price, product.stock, `/uploads/${product.image}`, categoryId]
      );
      inserted += 1;
    }

    await connection.commit();
    console.log(`Seed complete: ${inserted} products added, ${skipped} existing products left unchanged.`);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
    await pool.end();
  }
}

seedProducts().catch(error => {
  console.error('Product seed failed:', error);
  process.exitCode = 1;
});
