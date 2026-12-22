# AVERON — Deployment Guide

## Target Infrastructure (Decoupled Architecture)
- **Frontend (`frontend/`):** Vercel (Next.js App Router) with `NEXT_PUBLIC_API_URL` and `BACKEND_INTERNAL_URL` pointing to the deployed backend API URL.
- **Backend (`backend/`):** Node.js / Express container or cloud service (Railway, Render, Fly.io, AWS ECS/EC2, or Vercel Node service) with `FRONTEND_URL` set to the production frontend origin for CORS.
- **Database:** Managed PostgreSQL (Neon / RDS) using `DATABASE_URL` (pooled) and `DIRECT_URL` (direct for migrations).
- **Media & Private Storage:** S3-compatible object storage / Cloudinary (with private bucket for ownership documents).

---

## Pre-Deployment Checklist (Full Platform)
1. Configure all required environment variables from `backend/.env.example`, `frontend/.env.example` (and root `.env.example` reference) in production secrets (never commit `.env` files).
2. Run Prisma migrations from `backend/`: `npx prisma migrate deploy`.
3. Run controlled admin bootstrap seed from `backend/`: `npm run db:seed` (using runtime `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, never hardcoded defaults).
4. Configure production `FRONTEND_URL`, `SITE_URL`, and `AUTH_SESSION_SECRET` (64+ random characters) in `backend/.env`, and configure `NEXT_PUBLIC_API_URL` / `BACKEND_INTERNAL_URL` / `NEXT_PUBLIC_SITE_URL` in `frontend/.env.local`.
5. Configure SMTP (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`) or `RESEND_API_KEY` for live email dispatch, and optionally Meta `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_WEBHOOK_VERIFY_TOKEN` (`/api/webhooks/whatsapp`).
6. Verify `/robots.txt`, `/sitemap.xml`, canonical domain (`NEXT_PUBLIC_SITE_URL`), and HTTPS/SSL termination.
7. Confirm `backend/storage/private/documents` (or cloud private bucket) has zero public anonymous access.
8. Verify CSRF Origin guard (`FRONTEND_URL` allowlist), rate limits (`429`), and security headers on production deployment.

## Database Backups
- Automated PostgreSQL `pg_dump` snapshots should be scheduled daily in production (or via Neon branch/snapshot retention).
- Additionally, run `npm run db:backup` from root (or `npm --prefix backend run db:backup`) to export a JSON snapshot of core tables into `backend/backups/`.
