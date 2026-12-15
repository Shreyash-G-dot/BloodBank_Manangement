# API documentation

All responses are JSON. Admin endpoints require `Authorization: Bearer <access>`. Customer endpoints require the same application access token. Public overview and health are unauthenticated. Auth endpoints are throttled.

## Authentication

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/google/` | none | Body `{ "credential": "<Google ID token>" }`; verifies token and creates/loads Google account. Returns `{access,user}`; sets HttpOnly refresh and CSRF cookies. |
| POST | `/api/auth/register/` | none | Body `{ "name": "…", "email": "…", "password": "…" }`; creates a separate customer portal account. Passwords need at least 12 characters and pass Django validators. Returns 201 with tokens/cookies. |
| POST | `/api/auth/password/` | none | Body `{ "email": "…", "password": "…" }`; verifies a registered customer account and returns tokens/cookies. |
| POST | `/api/auth/login` | none | Existing admin login body `{ "username": "…", "password": "…" }`; returns access token as both `access` and legacy `token`. |
| POST | `/api/auth/token/refresh/` | CSRF cookie/header | Uses `app_refresh` HttpOnly cookie; rotates it and returns `{ "access": "…" }`. |
| POST | `/api/auth/token/verify/` | none | Simple JWT verification body `{ "token": "<application token>" }`. |
| GET | `/api/auth/csrf/` | none | Provides a CSRF token used by refresh/logout when browser cookies are inaccessible cross-origin. |
| POST | `/api/auth/logout/` | Bearer + CSRF | Blacklists and clears the current refresh cookie. |
| GET | `/api/auth/me/` | Bearer | Returns authenticated user profile and role. |

Successful Google/admin response example: `{ "access": "<JWT>", "user": {"id": 7, "email": "user@example.com", "name": "User", "role": "customer"} }`. Do not send Google tokens after login. Do not store refresh tokens in browser storage.

Google errors use 400 for missing configuration/payload, 401 for invalid token or unverified email, and 409 when an existing account email requires explicit account linking. Invalid credentials return 401. Expired/invalid refresh returns 401; CSRF failures return 403.

## Existing application API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | none | Application and DB status, without credentials. |
| GET | `/api/health/database/` | none | MySQL `SELECT 1` availability. |
| GET | `/api/public/overview` | none | Public aggregate inventory and bank overview. |
| GET | `/api/dashboard` | admin | Admin dashboard. |
| GET/POST | `/api/tables/{table}` | admin | List or create whitelisted table rows. |
| PUT/DELETE | `/api/tables/{table}/{id}` | admin | Update/delete whitelisted rows. |

Allowed table names are the 12 supplied schema tables. API errors use `{ "error": "…" }`. MySQL failure details and credentials are not returned. Table write errors are 400; unknown table/record is 404; unauthenticated is 401 and non-admin access is 403.

Authenticated request header: `Authorization: Bearer <access>`. The frontend client refreshes a rejected access token once through the HttpOnly cookie endpoint.
