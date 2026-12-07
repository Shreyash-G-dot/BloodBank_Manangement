# HemoPulse — Blood Bank Management System

React + Tailwind CSS frontend connected to a Node.js + Express REST API designed around the 12-table `Blood_Bank_Management_System` MySQL schema.

## Project Structure

- `database/schema.sql` — MySQL database schema and seed data for all 12 tables (`donor`, `hospital`, `recipient`, `blood_bank`, `blood_stock`, `blood_donation`, `blood_request`, `blood_transaction`, `doctor`, `staff`, `blood_test`, `appointment`).
- `server/` — Node.js + Express + `mysql2` API server (`http://localhost:5000`). Uses `DB_MODE=auto`: connects to MySQL when configured and reachable, or automatically uses a persistent local JSON store (`server/data/local-db.json`) seeded from `schema.sql` so all API endpoints work immediately without MySQL setup.
- `client/` — React + Vite + Tailwind CSS v4 frontend (`http://localhost:5173`).

## Quick Start (Works Immediately)

1. From `c:\Users\ASUS\OneDrive\Desktop\BloodBank`, start both the Express API and React frontend:
   ```bash
   npm run dev
   ```
2. Open http://localhost:5173 in your browser.
   - Without MySQL configured, the app runs against the persistent **Local Express API store** (`server/data/local-db.json`), and all dashboard views, filters, and CRUD operations work immediately.

## Admin Login & Public Portal Separation

- **Public Portal (`/`)**: Openly displays aggregate blood group availability and partner blood bank locations via `GET /api/public/overview` without exposing sensitive donor, recipient, lab test, or staff data.
- **Admin Login (`/admin/login`) & Admin Dashboard (`/admin`)**: Protected by HMAC-signed session tokens (`POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`). All `/api/dashboard`, `/api/tables/*`, and resource CRUD endpoints require a valid `Authorization: Bearer <token>` header.
- Configure admin credentials in `server/.env` (excluded from Git via `.gitignore`):
  ```env
  ADMIN_USERNAME=admin
  ADMIN_PASSWORD=your_admin_password
  AUTH_SECRET=your_random_secret
  ```

## Connecting to a Live MySQL Server Later

1. Run `database/schema.sql` in MySQL Workbench or MySQL CLI (`SOURCE database/schema.sql;`).
2. Update `server/.env` with your MySQL host, port, user, and password:
   ```env
   PORT=5000
   DB_MODE=auto
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=Blood_Bank_Management_System
   ```
3. Restart `npm run dev` — the top-right badge will switch to **MySQL Live**.
