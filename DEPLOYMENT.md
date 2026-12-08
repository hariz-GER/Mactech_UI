# Deploy Mactech

Keep the frontend at [mactech-ui.vercel.app](https://mactech-ui.vercel.app) and host the API and database separately. For the simplest setup, use a Render Python web service with Render PostgreSQL in the same region. Render's FastAPI guide uses the `pip install -r requirements.txt` build command and an Uvicorn start command; its PostgreSQL dashboard supplies the connection URL.

## 1. Create the PostgreSQL database

In Render, create a PostgreSQL database. Copy its **internal** connection URL for use by a Render service in the same region. Keep the URL private.

## 2. Deploy the API

Create a Render Web Service from this repository and set its root directory to `backend`.

- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/api/health`

Set these service environment variables:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Internal PostgreSQL URL from Render |
| `ADMIN_EMAIL` | The email address you will use at `/admin` |
| `ADMIN_PASSWORD` | A strong, unique admin password |
| `ADMIN_TOKEN_SECRET` | A random secret of at least 32 characters |
| `CORS_ORIGINS` | `https://mactech-ui.vercel.app` |

Add any Vercel preview or custom frontend domains to `CORS_ORIGINS`, comma-separated. The API creates its tables at startup and inserts the starter catalog when the products table is empty.

## 3. Connect Vercel to the API

In the Vercel project for the frontend, add `VITE_API_URL` with the public Render API URL, for example `https://mactech-api.onrender.com`. Apply it to Production and Preview as needed, then redeploy. Vite exposes `VITE_` variables in the browser bundle, so only put the public API URL there; keep database credentials and admin secrets on the API service.

## 4. Open the admin panel

Visit `https://mactech-ui.vercel.app/admin` and sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` you configured on Render. Use the Products section to manage the storefront catalog and the Enquiries section to update incoming quote request statuses.

The public `https://mactech-ui.vercel.app/quotations` page shows the latest 100 request references, dates, statuses, and item quantities without login. It intentionally omits customer names, email addresses, companies, and project notes.

For local development, run the API from the `backend` directory with `uvicorn main:app --reload --port 8000`, set the root `.env.local` value `VITE_API_URL=http://localhost:8000`, and use `CORS_ORIGINS=http://localhost:5173`.
