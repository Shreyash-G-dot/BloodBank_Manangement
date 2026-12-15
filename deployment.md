# HemoPulse deployment guide

## Architecture

The current stack is React 19 + Vite for the frontend and Django 5.2 LTS + DRF for the API, with MySQL 8.0 for the supplied 12-table clinical schema. Google Identity Services verifies customer login. Django Simple JWT issues the application access token and an HttpOnly rotating refresh cookie. The frontend's `/api` development proxy targets Django on port 5000.

## Local installation

1. Install Python 3.10+ (Python 3.14 is supported by the selected Django 5.2 release), Node 20+, npm and MySQL 8.0.
2. Install dependencies: `pip install -r server/requirements.txt`, then `npm --prefix client install`.
3. Copy `.env.example` to `server/.env`, preserving any existing DB settings. Copy `client/.env.example` to `client/.env` and configure the matching Google Web client ID.
4. Review the Django migration and database target. `database/schema.sql` begins with `DROP DATABASE`; do not execute it on a database with data you need.
5. After confirming the database, apply Django auth migrations using `python server/manage.py migrate`.
6. Run `npm run dev`; open `http://localhost:5173`.

## Environment variables

Backend secrets belong in `server/.env` or the deployment secret manager, never in `VITE_*` values. Required production settings include `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS`, `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `GOOGLE_CLIENT_ID`, token lifetimes, `CORS_ALLOWED_ORIGINS`, `ADMIN_USERNAME` and `ADMIN_PASSWORD`. Frontend build requires `VITE_API_BASE_URL` and the public `VITE_GOOGLE_CLIENT_ID`. See `.env.example` and [AUTH.md](AUTH.md).

## Backend production deployment

1. Deploy `server/` to a Python host/container and install `server/requirements.txt`.
2. Provide secrets and exact host/origin settings. Use MySQL TLS where offered, least-privilege DB credentials, HTTPS and a strong unique Django key.
3. Review migration SQL, back up MySQL, and run `python manage.py migrate` against the intended database. The migration adds `app_user`; Simple JWT adds blacklist tables. Existing schema tables are unmanaged.
4. Run `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT` behind an HTTPS reverse proxy. Configure health checks at `/api/health/database/`.
5. Keep frontend and API on the same site (such as `your-domain.com` and `api.your-domain.com`) so the HttpOnly SameSite refresh cookie can be sent. Configure exact CORS origins.

## Frontend on Vercel

Vercel serves the static Vite frontend; it does not host this Django API as a static deployment. In Project Settings use the repository root, install command `npm --prefix client install`, build command `npm --prefix client run build`, output directory `client/dist`, and Node 20 or 22. Configure `VITE_API_BASE_URL` as the deployed API base (including `/api`) and `VITE_GOOGLE_CLIENT_ID`; redeploy after changing Vite environment variables. Configure the Vercel domain in Google Authorized JavaScript origins and API `CORS_ALLOWED_ORIGINS`.

## Google production setup

Create a Web OAuth client in Google Auth Platform. Add the frontend HTTPS origin to Authorized JavaScript origins. The implemented GIS ID-token flow has no redirect URI or client secret. Put the same client ID in backend `GOOGLE_CLIENT_ID` and frontend `VITE_GOOGLE_CLIENT_ID`. Configure consent branding, audience and production access in Google Cloud.

## Release verification

Run `python manage.py check`, `python manage.py test api --settings=config.test_settings`, `npm --prefix client test`, and `npm --prefix client run build`. After deployment verify Google sign-in, admin login, access refresh, logout invalidation, public overview, database health and protected admin APIs. Real Google login requires the owner's actual Google client ID and configured audience.
