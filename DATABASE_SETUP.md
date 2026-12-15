# Database setup

The existing database is MySQL `Blood_Bank_Management_System` and its 12 supplied clinical tables remain externally managed. Django maps them with `managed=False`; normal Django migrations do not create, rename or alter those tables.

## Configure MySQL

1. Install MySQL 8.0 or use a managed MySQL 8.0-compatible service.
2. Create a database and a least-privilege application account. If using `database/schema.sql`, inspect it first: it contains `DROP DATABASE` and destructive initialization statements. Do not run it against a database with data you need to retain.
3. Set `DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, and `DB_CONN_MAX_AGE` in `server/.env`. For managed MySQL with a CA/client certificate, set the optional `DB_SSL_CA`, `DB_SSL_CERT`, and `DB_SSL_KEY` file paths according to the provider's TLS policy.
4. Install Python dependencies with `pip install -r server/requirements.txt`.
5. Run `python server/manage.py check` for Django configuration checks and `GET /api/health/database/` for an actual MySQL `SELECT 1` check. The endpoint reports availability only and does not disclose connection details.

## Schema map and migrations

`api.models` maps `donor`, `hospital`, `recipient`, `blood_bank`, `blood_stock`, `blood_donation`, `blood_request`, `blood_transaction`, `doctor`, `staff`, `blood_test`, and `appointment` to their supplied table names. Their key names and SQL column names are retained, and each model is unmanaged.

The schema has no authentication subject/account table. The smallest secure extension is `app_user`, with unique email and unique nullable `google_sub`, verified-email state, and role/profile columns. Simple JWT blacklist migrations add the framework's refresh-token invalidation tables. The implementation reviewed the migration SQL and applied the additive Django migrations to the configured MySQL database. It verified all 12 clinical tables remained in place, the auth account table is empty, and the MySQL connection is healthy. No clinical table was altered and no app user was inserted.

For a fresh database, review generated SQL with `python server/manage.py sqlmigrate api 0001` and apply with `python server/manage.py migrate` only after confirming the target. Use `python server/manage.py showmigrations` to inspect applied state.

Never execute the schema file blindly: it begins by dropping the named database and includes demonstration seed rows.
