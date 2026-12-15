# HemoPulse — Blood Bank Management System

React + Tailwind CSS frontend connected to a Django REST Framework API and the supplied 12-table `Blood_Bank_Management_System` MySQL schema.

## Project structure

- `database/schema.sql` — supplied MySQL schema and seed statements for 12 clinical tables. Review before use: it starts with `DROP DATABASE`.
- `server/` — Django + DRF API, Google Identity Services verification, JWT authentication and MySQL settings.
- `client/` — React + Vite frontend.

## Local setup

1. Copy `.env.example` to `server/.env`; configure MySQL, Django, Google and admin variables. Keep it out of Git.
2. Copy `client/.env.example` to `client/.env` and set `VITE_GOOGLE_CLIENT_ID` to the same Web client ID.
3. Install dependencies: `pip install -r server/requirements.txt`, `npm install`, and `npm --prefix client install`.
4. Review the migration SQL before applying it to the intended database. Run `python server/manage.py migrate` to create the authentication and token blacklist tables. The 12 supplied clinical tables are unmanaged and not altered by Django migrations.
5. Run `npm run dev` and open `http://localhost:5173`.

## Authentication and access

- Public portal: `GET /api/public/overview`.
- Customer login: Google Identity Services or a separate email/password portal account. Google ID tokens are verified by Django at `POST /api/auth/google/`; password accounts use `/api/auth/register/` and `/api/auth/password/`.
- Admin login: existing `/admin/login`, using `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `server/.env`.
- Dashboard and table editing remain admin-only and use `Authorization: Bearer <access-token>`.
- Refresh tokens are HttpOnly cookies, rotated and blacklisted at logout. The frontend keeps only the short-lived access token in `sessionStorage`.

## Database caution

`database/schema.sql` contains destructive `DROP DATABASE` setup statements and example inserts. Inspect it and back up any database before use; never run it blindly on production data.

See [AUTH.md](AUTH.md), [AUTHENTICATION_SETUP.md](AUTHENTICATION_SETUP.md), [DATABASE_SETUP.md](DATABASE_SETUP.md), [API_DOCUMENTATION.md](API_DOCUMENTATION.md), and [DEPLOYMENT.md](DEPLOYMENT.md).
