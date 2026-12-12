# Mactech Industrial

A responsive React and Vite storefront for Mactech Industrial, backed by a Python FastAPI API and PostgreSQL database.

## Run locally

```sh
npm install
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

## Backend setup

The API lives in `backend/` and serves the product catalog, stores quote enquiries, lists demo-safe quotation summaries publicly, and provides the admin endpoints. It creates its database tables and seeds the six starter products on first start. Local development uses SQLite by default; when started from the project root, it stores data in the local `mactech.db` file. That local database is separate from the deployed PostgreSQL database, so local enquiries will not appear in the deployed admin unless the local frontend is configured to use the same API.

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_TOKEN_SECRET` before starting the API to enable `/admin`. Use a long random token secret and a strong password. The admin bearer token expires after 12 hours. Set `CORS_ORIGINS` to the comma-separated list of frontend origins, such as `http://localhost:5173,https://mactech-ui.vercel.app`.

In the frontend `.env.local`, set `VITE_API_URL=http://localhost:8000`. The live storefront reads products from the API; product edits made in `/admin` are saved in the database. Products added to the enquiry shortlist stay in browser storage until the customer submits the quote form; submitted enquiries and their requested product quantities are saved in the API database and can be managed in the admin panel. The public `/quotations` page lists reference numbers, dates, statuses and requested items; it does not expose customer contact details or notes.

## Deployment

Keep the existing frontend on Vercel and deploy `backend/` as a separate Python web service. Create a managed PostgreSQL database, set its connection string as `DATABASE_URL` on the API service, and add the admin and CORS variables there. Set `VITE_API_URL` in the Vercel project to the public API URL, then redeploy the frontend. See [DEPLOYMENT.md](DEPLOYMENT.md) for a Render API + PostgreSQL setup.

## Contact channels

Copy `.env.example` to `.env.local` and add Mactech's official WhatsApp number and Instagram profile URL to activate the floating contact links. Do not commit `.env.local`.

The enquiry shortlist is saved in browser local storage. Submitted quote requests are stored in PostgreSQL and shown in the admin panel.
