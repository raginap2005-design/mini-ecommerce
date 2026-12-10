# Mini E-Commerce Setup

## Requirements

- Node.js and npm
- MySQL 8 or MariaDB

## Database

1. Start the MySQL service.
2. Execute `backend/database/schema.sql` in MySQL Workbench, or from the project root run:

   ```cmd
   mysql -u root -p < backend\database\schema.sql
   ```

3. For an existing database, execute `backend/database/migrations/001_product_description.sql` once. It adds a nullable product description column without changing existing product data.

## Backend

1. In `backend`, copy `.env.example` to `.env` if you do not already have a local environment file. Set the database and JWT variables locally; never commit `.env`.
2. Install and start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. Optionally add the sample categories and products:

   ```powershell
   npm run seed
   ```

4. Create an admin account using credentials you choose locally:

   ```powershell
   npm run create-admin -- "Admin Name" admin@example.com "Choose-A-Strong-Password"
   ```

## Frontend

1. In a separate terminal, configure `frontend/.env` from `.env.example` if needed.
2. Install dependencies and start Vite:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

3. Open `http://localhost:5173` and sign in using the admin account created above.
