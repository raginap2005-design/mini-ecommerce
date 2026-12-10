require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const bcrypt = require('bcrypt');
const pool = require('../config/database');

async function createAdmin() {
  const [name, email, password] = process.argv.slice(2);
  if (!name || !email || !password) {
    console.error('Usage: node src/scripts/createAdmin.js "Admin Name" admin@example.com "strong-password"');
    process.exit(1);
  }
  const normalizedEmail = email.trim().toLowerCase();
  const hash = await bcrypt.hash(password, 12);
  await pool.execute(
    `INSERT INTO users (name, email, password, role)
     VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE name = VALUES(name), password = VALUES(password), role = 'admin'`,
    [name.trim(), normalizedEmail, hash]
  );
  console.log(`Admin account ready: ${normalizedEmail}`);
  await pool.end();
}

createAdmin().catch((error) => {
  console.error(error);
  process.exit(1);
});
