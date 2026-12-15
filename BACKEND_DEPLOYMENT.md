# Backend, database, and frontend deployment

This guide deploys HemoPulse as three connected parts:

- MySQL 8.0-compatible database for the blood bank schema and Django authentication tables.
- Django REST Framework API from `server/`, hosted on a Python application service.
- React/Vite frontend from `client/`, hosted as a static site (for example, Vercel).

Use the provider names and dashboard labels that match your hosting account. Keep the database and API private where the provider allows it; expose the API over HTTPS.

## 1. Prepare the MySQL database

1. Provision MySQL 8.0 or a compatible managed MySQL service. Record its database name, hostname, port, username, password, and TLS requirements.
2. Create the database `Blood_Bank_Management_System` (or choose a different name and use it consistently in `DB_NAME`). Create an application user limited to this database and grant the permissions Django needs to read and write its tables and run migrations.
3. Add the 12 blood bank tables: `donor`, `hospital`, `recipient`, `blood_bank`, `blood_stock`, `blood_donation`, `blood_request`, `blood_transaction`, `doctor`, `staff`, `blood_test`, and `appointment`.
   - For a new, empty database, inspect `database/schema.sql`, then import it to create the supplied schema and example rows. **This file starts with `DROP DATABASE`; it deletes and recreates the named database. Never run it against a database containing data you need.** Back up first and verify the target database name before any import.
   - If the database already has the 12 tables or production data, do not import that schema file. Preserve the current schema and data.
4. Configure database TLS if required by the provider. Django accepts CA and client certificate paths with `DB_SSL_CA`, `DB_SSL_CERT`, and `DB_SSL_KEY`.

The 12 supplied clinical models are unmanaged by Django. Django migrations create the separate `app_user` authentication table and Django/Simple JWT framework tables; they do not create or modify the clinical tables.

## 2. Deploy the Django API

1. Create a Python service from this repository with `server/` as its working directory (or configure the service to run commands from that directory). Use a Python version supported by the host and install `server/requirements.txt`.
2. Add the following environment variables in the host's secret/configuration settings. Do not commit real secrets or put backend secrets in Vite variables.

   ```dotenv
   DJANGO_SECRET_KEY=<long-random-secret>
   DJANGO_DEBUG=False
   DJANGO_ALLOWED_HOSTS=<api-hostname>

   DB_ENGINE=django.db.backends.mysql
   DB_NAME=Blood_Bank_Management_System
   DB_USER=<database-user>
   DB_PASSWORD=<database-password>
   DB_HOST=<database-host>
   DB_PORT=3306
   DB_CONN_MAX_AGE=60
   # Set only when required by your database provider:
   DB_SSL_CA=<path-to-ca-file>
   DB_SSL_CERT=<path-to-client-cert>
   DB_SSL_KEY=<path-to-client-key>

   GOOGLE_CLIENT_ID=<web-oauth-client-id>.apps.googleusercontent.com
   JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
   JWT_REFRESH_TOKEN_LIFETIME_DAYS=7
   CORS_ALLOWED_ORIGINS=https://<frontend-domain>
   FRONTEND_URL=https://<frontend-domain>
   ADMIN_USERNAME=<admin-username>
   ADMIN_PASSWORD=<strong-admin-password>
   ```

   `DJANGO_ALLOWED_HOSTS` contains API hostnames only, without a scheme. `CORS_ALLOWED_ORIGINS` and `FRONTEND_URL` contain the exact frontend origin, including `https://` and no path. If the frontend uses additional production domains, include each exact origin as a comma-separated entry in `CORS_ALLOWED_ORIGINS`.

3. Set the service's start command to:

   ```sh
   gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
   ```

   The checked-in npm start script binds to port 5000. For a host that provides its listening port as `$PORT`, use the Gunicorn command above so the process listens on the assigned port.

4. Before sending traffic, run these commands from `server/` with production environment variables set:

   ```sh
   python manage.py check
   python manage.py showmigrations
   python manage.py migrate
   ```

   Review the migration plan and confirm the service is pointed at the intended database before applying migrations. `migrate` is additive for the Django auth tables; it does not install the 12 clinical tables. Do not run `database/schema.sql` as part of routine deploys.

5. Configure the host's health check to `GET /api/health/database/`. A healthy response confirms Django can execute a database query. Ensure the service's proxy forwards HTTPS correctly; Django trusts `X-Forwarded-Proto` for this setting.

## 3. Deploy the frontend and point it at the API

1. Create a static frontend deployment for this repository. Set the project/root directory to `client/`, install command to `npm install`, build command to `npm run build`, and output directory to `dist` (or use repository-root settings below).
2. Set these frontend build variables in the hosting dashboard:

   ```dotenv
   VITE_API_BASE_URL=https://<api-hostname>/api
   VITE_API_TIMEOUT_MS=10000
   VITE_GOOGLE_CLIENT_ID=<same-web-oauth-client-id>.apps.googleusercontent.com
   VITE_ENABLE_SEED_DATA=false
   ```

   `VITE_API_BASE_URL` must include `/api`. These values are embedded in the built frontend and are public; never place database passwords, Django secrets, or Google client secrets in `VITE_*` variables. Rebuild/redeploy after changing them.

   If deploying from the repository root instead of setting `client/` as the project root, use install command `npm --prefix client install`, build command `npm --prefix client run build`, and output directory `client/dist`.

3. Keep the frontend and API on the same site when possible, such as `app.example.com` and `api.example.com`. The refresh token is an HttpOnly `SameSite=Lax` cookie scoped to `/api/auth/`; same-site HTTPS subdomains support this cookie arrangement. A frontend and API on unrelated sites may require a cookie policy change because browsers can block third-party cookies.
4. Configure the frontend host's SPA fallback to serve `index.html` for client-side routes. The repository includes `client/vercel.json` for Vercel; when setting the Vercel project root to `client/`, its `dist` output and rewrite apply.

## 4. Configure Google sign-in

In Google Cloud / Google Auth Platform, configure a Web OAuth client and add the deployed frontend HTTPS origin (for example, `https://app.example.com`) to Authorized JavaScript origins. Use the same client ID for backend `GOOGLE_CLIENT_ID` and frontend `VITE_GOOGLE_CLIENT_ID`. The application uses the GIS ID-token flow, so it does not use a Google client secret or redirect URI.

## 5. Verify the deployed connection

After both services finish deploying:

1. Open `https://<api-hostname>/api/health/` and `https://<api-hostname>/api/health/database/` to check API and database availability.
2. Open `https://<frontend-domain>` and use the browser's Network panel to confirm requests go to `https://<api-hostname>/api/...`, rather than localhost or an incorrect path.
3. Confirm `GET /api/public/overview` returns data. Test Google sign-in, customer registration/password login if enabled, admin login, token refresh, and logout.
4. If browser requests fail, check the API origin in `VITE_API_BASE_URL`, the exact frontend origin in `CORS_ALLOWED_ORIGINS`, HTTPS on both services, and database connectivity. Credentialed requests require CORS to allow the exact origin; wildcard `*` is not suitable.

For local development, Vite proxies `/api` to `http://localhost:5000`; production uses `VITE_API_BASE_URL` directly. See [DATABASE_SETUP.md](DATABASE_SETUP.md), [DEPLOYMENT.md](DEPLOYMENT.md), and [AUTH.md](AUTH.md) for database behavior, hosting notes, and authentication details.
