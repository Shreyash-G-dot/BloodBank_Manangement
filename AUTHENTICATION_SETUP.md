# Authentication setup

Customer sign-in offers both Google Identity Services (GIS) and an email/password account. GIS returns a short-lived Google ID token to React; React posts it to `POST /api/auth/google/`. Django verifies its signature, issuer, audience, expiry and verified email with Google's `google-auth` library. The alternate email option registers at `POST /api/auth/register/` and signs in at `POST /api/auth/password/`; passwords are hashed by Django and registration requires at least 12 characters. Both methods issue the same short-lived JWT access token and rotating HttpOnly refresh cookie. The refresh token is never returned to JavaScript. The access token is held in `sessionStorage` for the current browser tab and sent as a Bearer token. No OAuth redirect callback or client secret is used by the GIS ID-token flow.

## Google Cloud

1. Create or choose a project at [Google Cloud Console](https://console.cloud.google.com/).
2. Configure Google Auth Platform branding and audience. While the app is in Testing, add the Google accounts that need to sign in under Test users.
3. Create an OAuth client with application type **Web application**.
4. Add the exact frontend URLs to Authorized JavaScript origins, such as `http://localhost:5173` and your production `https://your-domain.com`.
5. This GIS credential flow has no redirect URI. Do not add a backend callback URL for this implementation.
6. Copy the client ID to both `server/.env` (`GOOGLE_CLIENT_ID`) and `client/.env` (`VITE_GOOGLE_CLIENT_ID`). The value must match exactly. The browser client ID is public; never put the client secret in React.

## Local setup

1. Copy `.env.example` to `server/.env`, then fill MySQL, Django, Google and admin settings. Preserve any existing values in your `server/.env`.
2. Copy `client/.env.example` to `client/.env` and set the same Google client ID.
3. Keep `DJANGO_DEBUG=True` only for local development. Use a separately generated `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, HTTPS, and production origins on deployment.
4. Run `pip install -r server/requirements.txt`, then `python server/manage.py migrate` after confirming MySQL points to the intended database. The migration creates the `app_user` table and Simple JWT blacklist tables; existing clinical tables are unmanaged.
5. Start `npm run dev`. The Vite `/api` proxy sends API traffic to Django on port 5000.

## Token and account rules

- Google user identity is keyed by immutable Google `sub`; email is not the identity key.
- Email must be Google-verified. An existing email account is not automatically linked to a Google subject; the API returns HTTP 409.
- Google customer users are separate from clinical donor rows. No private clinical record is granted based on an email match.
- Email/password registrations also create a separate portal account; the schema has no proofing field or password credentials on donor rows, so registration does not claim or link a clinical donor record.
- Admin login remains `POST /api/auth/login` using `ADMIN_USERNAME` and `ADMIN_PASSWORD`; administrative APIs require the resulting admin JWT.
- Refresh cookies are HttpOnly, Secure when DEBUG is off, SameSite=Lax, rotated and blacklisted. The frontend sends the CSRF cookie value in `X-CSRFToken` for refresh and logout.
- Access tokens are sent as `Authorization: Bearer <access>` and refreshed once after a 401.

## Production checklist

- Add production frontend origin to Google Authorized JavaScript origins and `CORS_ALLOWED_ORIGINS`.
- Set exact API host in `DJANGO_ALLOWED_HOSTS`; serve only over HTTPS.
- Set strong independent secret, Google client ID, MySQL credentials and admin password through deployment secrets.
- Set `DJANGO_DEBUG=False`; do not commit `.env` files.
- Move the consent screen out of Testing when ready and complete Google verification requirements if the chosen scopes trigger them. This application requests only the basic identity claims.

Official references: [Google Identity Services](https://developers.google.com/identity/gsi/web), [verify Google ID tokens](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token), [Django deployment checklist](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/).
