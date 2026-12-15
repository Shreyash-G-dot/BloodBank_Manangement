# Google Login credentials: beginner setup

This project offers Google Identity Services (GIS) **Sign in with Google** and a separate email/password customer account option. The React login page displays Google's official button when configured. Google returns a signed ID token to the browser, which sends only that token to Django at `POST /api/auth/google/`. Django verifies the signature, issuer, expiration, audience and verified email with Google's `google-auth` library, then returns an application JWT access token and sets a rotating HttpOnly refresh cookie. The email/password option registers at `/api/auth/register/` and signs in at `/api/auth/password/`; Django hashes passwords and enforces a 12-character minimum. Those portal accounts are not linked to clinical donor rows because the supplied donor table contains no password or account ownership proof.

This implementation does **not** use an OAuth redirect or callback URL and does **not** need a Google client secret. Do not create or configure a client secret for this frontend ID-token flow. The client ID is public and goes into both frontend and backend environment settings. Never put private credentials in React source.

Google users are keyed by Google's stable `sub` identifier. Only verified Google email accounts are accepted, and that verified state is saved on the Django account record. The supplied clinical schema has no user table, so Google accounts live in the added `app_user` table and are not automatically linked to a donor row by email. Admin accounts continue to use the existing configured staff login.

## A. Create the Google web client

1. Open [Google Cloud Console](https://console.cloud.google.com/) and sign in with your Google account.
2. Create a project or select the project that should own this app's Google sign-in.
3. In the project, open **Google Auth Platform**. If prompted, select **Get started** or configure the platform.
4. Under **Branding**, enter the app name, support email, and developer contact email. Add a logo if desired. Save the branding.
5. Under **Audience**, select the audience that matches your intended use. For an app being tested, leave it in **Testing** and add each tester's Google email under **Test users**. A testing app rejects users who are not listed.
6. Open **Clients** and choose **Create client** (or **Create OAuth client**).
7. Select **Web application** as the application type. Give the client a recognizable name such as `HemoPulse Web`.
8. Under **Authorized JavaScript origins**, add the exact frontend origin. For local Vite development use `http://localhost:5173`. Add the actual production frontend origin too, for example `https://your-domain.com`.
9. **Authorized redirect URIs** are not used by this implementation. Leave them empty unless another separately implemented flow requires them. Do not enter the backend API URL as a redirect URI.
10. Create/save the client. Copy its **Client ID** (usually ends in `.apps.googleusercontent.com`). This is the `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` value. Do not share or publish any client secret should the console show one for other flows.

Official guides: [Google Auth Platform setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid), [GIS web integration](https://developers.google.com/identity/gsi/web), [verify ID tokens](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

## B. What each credential is for

| Variable | Mandatory? | Purpose and source |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Yes for Google login | The Web OAuth client ID from Google Cloud Clients. Django checks token audience against it. |
| `VITE_GOOGLE_CLIENT_ID` | Yes for the frontend button | Same Web client ID, exposed to Vite as a public identifier. |
| `GOOGLE_CLIENT_SECRET` | No; unused in GIS ID-token flow | No secret is required by this implementation. Keep blank. Do not add it to frontend settings. |
| `DJANGO_SECRET_KEY` | Yes in production | Django signing/security secret. Generate with `python -c "from secrets import token_urlsafe; print(token_urlsafe(64))"`. Use a different value in each environment. |
| `DB_NAME` | Yes | Name of the MySQL database supplied by your database host; for the included schema it is `Blood_Bank_Management_System`. |
| `DB_USER` | Yes | MySQL application username from the database administrator/provider. |
| `DB_PASSWORD` | Yes | Password for that MySQL user. |
| `DB_HOST` | Yes | MySQL server hostname, such as `localhost` or a provider endpoint. |
| `DB_PORT` | Yes | MySQL port, usually `3306`. |
| `ADMIN_USERNAME` | Yes for the existing admin console | Choose the staff/admin login username. |
| `ADMIN_PASSWORD` | Yes for the existing admin console | Use a unique strong administrator password. |
| `DJANGO_ALLOWED_HOSTS` | Yes for deployed Django | Hostnames that serve the API, not URLs. Example `api.your-domain.com`. |
| `CORS_ALLOWED_ORIGINS` | Yes for browser API calls | Exact frontend origins (scheme + host + port), separated by commas. |

## C. Frontend origins and redirect URLs

An **authorized JavaScript origin** identifies which website is allowed to display the Google sign-in button with this client ID. It is an origin only: scheme, hostname and optional port, with no path. These examples must match the URLs you actually use:

- Development frontend: `http://localhost:5173`
- Development backend: `http://localhost:8000` (standalone Django) or `http://localhost:5000` (this repository's Vite proxy target)
- Production frontend: `https://your-domain.com`
- Production backend: `https://api.your-domain.com`

The GIS ID-token flow in this code sends the credential from the frontend to the backend API endpoint. It does not navigate the browser through a redirect callback. Therefore, the frontend origin belongs in **Authorized JavaScript origins**; `https://api.your-domain.com` is not a redirect URI. The backend API origin belongs in `CORS_ALLOWED_ORIGINS` only if the browser calls it cross-origin. The examples are placeholders: use your real ports and domains.

For local development, the Vite frontend proxies `/api` requests to port 5000, while GIS origin is `http://localhost:5173`. Keep localhost and 127.0.0.1 origins distinct; Google considers them different origins. Production uses HTTPS and the exact deployed frontend origin.

Troubleshooting origin errors:

- **`origin_mismatch`**: Add the exact page origin shown in the browser address bar, including `http`/`https` and port. Do not add a path or trailing route.
- **`redirect_uri_mismatch`**: This code does not use a redirect URI. Check that you selected a Web application client and used the GIS button. If another feature is initiating a redirect flow, configure that feature's exact callback separately rather than inventing one for this login.

## D. Put values in the environment files

1. The backend reads `server/.env`. Copy the root `.env.example` values into that file or copy `server/.env.example` to `server/.env`. Preserve any existing DB/admin values that are still correct.
2. The frontend reads `client/.env`. Copy `client/.env.example` and set `VITE_GOOGLE_CLIENT_ID` to the same value as server `GOOGLE_CLIENT_ID`.
3. Replace placeholder values; do not include quote marks unless the value itself needs them. Write one `NAME=value` setting on each line. Avoid spaces around `=`.
4. Do not commit `.env`. `.gitignore` excludes `.env` and `.env.*` while allowing `.env.example` templates. Use separate clients, secrets and databases for development and production.
5. Restart Django and Vite after changing environment variables. Vite values are compiled into the frontend at build time; only the public client ID belongs there.

Example (placeholders only):

```env
DJANGO_SECRET_KEY=replace-with-generated-random-value
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DB_ENGINE=django.db.backends.mysql
DB_NAME=Blood_Bank_Management_System
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
DB_CONN_MAX_AGE=60
GOOGLE_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=
JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
FRONTEND_URL=http://localhost:5173
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_strong_admin_password
```

Set `DJANGO_DEBUG=False` and a real strong secret in production. Do not copy the local development key into production.

## E. Google login activation checklist

- [ ] Google Cloud project created or selected.
- [ ] Google Auth Platform configured.
- [ ] Consent screen/branding configured.
- [ ] Test users added if the audience is in Testing.
- [ ] Web OAuth Client ID generated.
- [ ] Authorized JavaScript origins configured.
- [ ] Redirect URIs left unused for this GIS token flow.
- [ ] `GOOGLE_CLIENT_ID` set in `server/.env`.
- [ ] `VITE_GOOGLE_CLIENT_ID` set in `client/.env` to the same client ID.
- [ ] `GOOGLE_CLIENT_SECRET` left blank (not used by this flow).
- [ ] MySQL credentials configured and connectivity checked at `/api/health/database/`.
- [ ] Google Login tested on localhost with an authorized test user.
- [ ] Production origin, HTTPS, CORS and production client configured.
- [ ] Application JWT access, refresh rotation and logout verified.

## F. Troubleshooting

- **400 `redirect_uri_mismatch`**: GIS on this app has no redirect URI. Verify the Web client ID and use the rendered Google button. Do not configure a made-up backend callback.
- **403 `access_denied`**: In Google Auth Platform Audience, verify the account is allowed. Add its address as a test user if app status is Testing.
- **Invalid Google Client ID**: Ensure the value is the Web OAuth **Client ID**, not a project number, secret, or API key, and that frontend/backend IDs match.
- **Consent/branding not configured**: Finish Google Auth Platform branding, audience and contact details, then save and retry.
- **App in Testing**: Only listed test users may sign in. Add the test account or publish the consent configuration according to Google's requirements.
- **Invalid or expired Google ID token**: Retry sign-in to get a fresh credential; make sure backend `GOOGLE_CLIENT_ID` equals the ID used by GIS and server clock is current.
- **CORS error**: Add the exact frontend origin (including scheme and port) to `CORS_ALLOWED_ORIGINS`; restart Django. Production should use HTTPS.
- **Django/MySQL connection error**: Check DB host reachability, port 3306, database grants, credentials and server TLS requirements. Use `/api/health/database/`; it intentionally omits connection secrets.
- **JWT unauthorized/401**: Send the application access token as `Authorization: Bearer …`. Google ID tokens are only for the login endpoint. Sign in again if refresh cookie is missing, expired or revoked.
- **Refresh returns CSRF 403**: Use the same site for frontend/API when possible, send credentials, and let the client send the `csrftoken` cookie as `X-CSRFToken`. Confirm browser cookie policy allows it.

## Credentials I Need to Configure Manually

| Variable | Where to get or create it | Mandatory? |
|---|---|---|
| `GOOGLE_CLIENT_ID` | Google Cloud Console → Google Auth Platform → Clients → Web application | Yes, for Google login |
| `VITE_GOOGLE_CLIENT_ID` | Copy the same Google Web client ID into `client/.env` | Yes, for the frontend button |
| `GOOGLE_CLIENT_SECRET` | Not used by the implemented GIS ID-token flow; leave empty | No |
| `DJANGO_SECRET_KEY` | Generate using the command above; use a distinct production value | Yes in production |
| `DB_NAME` | Your MySQL administrator/provider | Yes |
| `DB_USER` | Create a least-privilege MySQL application user | Yes |
| `DB_PASSWORD` | Set for that MySQL user through your provider | Yes |
| `DB_HOST` | MySQL service hostname or `localhost` | Yes |
| `DB_PORT` | MySQL port, normally `3306` | Yes |
| `ADMIN_USERNAME` | Choose and configure for the existing staff console | Yes for admin console |
| `ADMIN_PASSWORD` | Set a unique strong password in backend environment secrets | Yes for admin console |

Never send credentials to the developer or place them in source control. Google login will not work until you configure the real matching client ID and test-user/audience settings.
