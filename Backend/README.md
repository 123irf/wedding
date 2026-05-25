# Django Backend

This backend powers the wedding storefront catalog and exposes JSON APIs for the frontend product cards.

## Stack

- Django 5
- Django REST Framework
- SQLite fallback for local development
- PostgreSQL / Neon via `DATABASE_URL`
- `django-cors-headers` for frontend access during development

## Install

```bash
pip install -r requirements.txt
```

## Run locally

```bash
python manage.py migrate
python manage.py runserver
```

If `DATABASE_URL` is not set, Django falls back to the local `db.sqlite3` file.

## Use Neon

Neon is a good fit here because it is standard PostgreSQL, and Django supports PostgreSQL directly.

1. In the Neon dashboard, open **Connect** and copy your connection string.
2. Prefer the pooled Neon URL for app traffic. It contains `-pooler` in the hostname.
3. Save the values in `Backend/.env` or set them in your shell before running Django.

PowerShell example:

```powershell
$env:DATABASE_URL = "postgresql://USER:PASSWORD@HOST-pooler.REGION.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
$env:DJANGO_CONN_MAX_AGE = "60"
python manage.py migrate
python manage.py runserver
```

Notes:

- The backend already detects Neon pooled URLs and disables Django server-side cursors automatically, which avoids PgBouncer transaction-pooling issues.
- For deployment, add the same `DATABASE_URL` in your hosting provider's environment settings.
- If you use a direct Neon URL instead of the pooled one, the backend still works; only the automatic cursor tweak is skipped because it is not needed.

## Useful commands

```bash
python manage.py createsuperuser
python manage.py test
python manage.py check
```

`python manage.py test` uses local SQLite by default so automated tests do not create temporary databases on Neon. To force Postgres-backed tests, set `DJANGO_USE_SQLITE_FOR_TESTS=false`.

## API endpoints

- `GET /api/health/`
- `GET /api/admin/products/`
- `POST /api/admin/products/`
- `PATCH /api/admin/products/<slug>/`
- `GET /api/products/`
- `GET /api/products/<slug>/`
- `GET /api/collections/wedding-collection/`
- `GET /api/collections/wedding-collection/products/`
- `GET /api/collections/wedding-collection/filters/`

## Custom admin panel

The frontend now includes a custom product admin panel at `#/admin/products`.

- It uses the `X-Admin-Key` request header.
- Set `DJANGO_ADMIN_API_KEY` in `Backend/.env`.
- The current local demo key is `wedding-admin-demo-key`.
- This is suitable for local development and portfolio work, but it should be replaced with real authentication before production.

## Frontend dev origin

By default, local requests from `http://localhost:5173` and `http://127.0.0.1:5173` are allowed.

To override local settings, set:

- `DJANGO_SECRET_KEY`
- `DJANGO_DEBUG`
- `DJANGO_ALLOWED_HOSTS`
- `DJANGO_CORS_ALLOWED_ORIGINS`
- `DATABASE_URL`
- `DJANGO_CONN_MAX_AGE`
- `DJANGO_ADMIN_API_KEY`
- `DJANGO_USE_SQLITE_FOR_TESTS`
