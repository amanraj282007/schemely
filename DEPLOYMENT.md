# Schemely 2.0 — Public Production Deployment Guide

This guide describes how to deploy Schemely publicly using **Vercel** (Next.js frontend), **Render** or **Railway** (FastAPI backend), and **Managed PostgreSQL**—completely independent of your local machine.

> **Important:** Local development uses `.env` and `docker-compose.yml`. Production secrets live only in your hosting providers' dashboards (never commit `.env` or production passwords to Git).

---

## Architecture Overview

1. **Database:** Managed PostgreSQL 17 (Render PostgreSQL, Railway Postgres, Neon, or Supabase).
2. **Backend:** FastAPI (`backend/Dockerfile`) running `alembic upgrade head && python -m app.services.seed && uvicorn app.main:app` with health check at `GET /api/health`.
3. **Frontend:** Next.js App Router (`frontend/`) hosted on Vercel. Client browser requests hit Next.js same-origin proxy `/service/*`, which forwards server-side to `BACKEND_URL`.

---

## Step 1: Deploy Backend + Managed PostgreSQL

### Option A: Render (Recommended — Blueprint included)
1. Push the repository to GitHub (ensure `.env` is excluded by `.gitignore`).
2. In the Render dashboard, click **New + > Blueprint** and connect your GitHub repository. Render will detect `render.yaml`:
   - Provisions **Managed PostgreSQL 17** (`schemely-db`).
   - Builds and starts **FastAPI** (`schemely-api`) using `backend/Dockerfile`, which automatically runs `alembic upgrade head` and idempotently seeds the 34 schemes on startup.
   - Configures `/api/health` health check.
3. Once deployed, copy the backend HTTPS URL (for example `https://schemely-api.onrender.com`) and verify:
   ```sh
   curl -fsS https://schemely-api.onrender.com/api/health
   # Expected: {"status":"ok"}
   ```
4. *(Optional AI Voice)* To enable server-side Sarvam AI (`Saaras v4` STT, `Bulbul v4 Flash`/`v3` TTS, and translation), add `SARVAM_API_KEY` in Render/Railway **Environment Variables** (server-side only; never expose in frontend). Without a key, Schemely falls back cleanly to browser speech + multilingual text extraction.
5. Later, after deploying Vercel, set `CORS_ORIGINS` on `schemely-api` to your exact Vercel domain (e.g. `https://schemely.vercel.app`).

### Option B: Railway
1. Create a new Railway project and add a **PostgreSQL** service.
2. Add a service from your GitHub repo (`railway.json` configures `backend/Dockerfile` and `/api/health` healthcheck).
3. Set environment variables on the backend service:
   - `DATABASE_URL`: reference `${{Postgres.DATABASE_URL}}` (the backend normalizes `postgres://` and `postgresql://` to `postgresql+psycopg://` automatically).
   - `CORS_ORIGINS`: your Vercel production URL.
4. Generate a public domain in Railway Networking settings and test `https://<your-railway-domain>/api/health`.

---

## Step 2: Deploy Frontend on Vercel

1. In Vercel, click **Add New… > Project** and import your GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable (Production & Preview):
   - `BACKEND_URL` = `https://<your-deployed-backend-domain>` *(no trailing slash)*
4. Deploy. Vercel runs `npm run build` and serves the Next.js app over HTTPS.
5. Copy your Vercel production URL (e.g. `https://schemely.vercel.app`) and add it to `CORS_ORIGINS` in your Render/Railway backend environment variables.

---

## Step 3: Post-Deployment Verification Checklist

After both services are live, verify on your public HTTPS URL:
- `GET https://<frontend-domain>/service/health` returns `{"status":"ok"}`.
- Homepage `/` loads featured schemes and 10 categories from PostgreSQL.
- `/schemes` search, category, state, level filters, and pagination return live records.
- `/profile` completes all 5 steps and submits to `POST /service/eligibility/check` with `Cache-Control: no-store`.
- `/schemes/pm-kisan` displays eligibility rules, documents checklist, and official links.
- `/schemes/nonexistent` renders the 404 screen cleanly.
