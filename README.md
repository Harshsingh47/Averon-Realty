# AVERON — Complete Property Consultancy Website & Business Management Platform

**Business Name:** AVERON Property Consultants  
**Primary Markets:** Himachal Pradesh (Solan, Kasauli, Shimla & region), Chandigarh, Mohali, Panchkula  
**Transaction Scope:** Property Buying & Selling Consultancy exclusively (no rental functionality)

---

## Directory Structure (Decoupled Frontend & Backend)

```text
d:\projects\Averon\
├── backend/                     # Standalone Node.js + Express + Prisma ORM REST API (Port 4000)
│   ├── prisma/                  # schema.prisma, migrations/, seed.cjs
│   ├── scripts/                 # backup-db.mjs (JSON snapshot backup utility)
│   ├── src/
│   │   ├── lib/                 # prisma.js, config.js, validation.js, auth.js, storage.js, emailTemplates.js
│   │   ├── middleware/          # authMiddleware.js, securityMiddleware.js
│   │   ├── routes/              # health, siteConfig, properties, enquiries, submissions, uploads, auth, portal, admin, sales, webhooks
│   │   ├── services/            # propertyService, crmService, submissionService, portalService, admin*Service, emailService, whatsappService, notificationService
│   │   ├── app.js               # Express app, Helmet, CORS, CSRF Origin guard, static public media, routes
│   │   └── server.js            # HTTP server entrypoint & startup session cleanup
│   ├── storage/                 # public/submissions (public media) & private/documents (restricted docs)
│   ├── .env.example
│   └── package.json
├── frontend/                    # Standalone Next.js App Router + Bootstrap 5 UI (Port 3000)
│   ├── public/images/           # AVERON SVG logos & Himachal/Tricity photography
│   ├── src/
│   │   ├── app/                 # Public pages, /locations/[slug], /property/[slug], /dashboard/*, sitemap.xml, robots.txt
│   │   ├── components/          # Reusable UI, search, property detail, maps, 5-step submission, auth & role dashboards
│   │   ├── data/                # Category, location & unit metadata
│   │   ├── lib/                 # api.js (HTTP client to backend), config.js, formatters.js
│   │   └── styles/              # averon.css design tokens
│   ├── .env.example
│   └── package.json
├── package.json                 # Root workspace helper scripts
├── .env.example                 # Consolidated environment variable reference
├── PROJECT_ARCHITECTURE.md
├── DATABASE_SCHEMA.md
├── API_DOCUMENTATION.md
├── IMPLEMENTATION_PROGRESS.md
├── TESTING_REPORT.md
└── DEPLOYMENT_GUIDE.md
```

---

## Running Locally

1. **Backend Setup (`backend/`):**
   ```bash
   cd backend
   npm install
   cp .env.example .env   # Configure DATABASE_URL, DIRECT_URL, AUTH_SESSION_SECRET, and seed credentials
   npx prisma migrate deploy
   npm run db:seed
   npm run dev            # Starts Express API on http://localhost:4000
   ```
2. **Frontend Setup (`frontend/`):**
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local   # Configure NEXT_PUBLIC_API_URL=http://localhost:4000
   npm run dev                  # Starts Next.js on http://localhost:3000
   ```
3. **Or from Root (`d:\projects\Averon`):**
   - `npm run dev:backend` / `npm run start:backend`
   - `npm run dev:frontend` / `npm run start:frontend`
   - `npm run build:frontend`
   - `npm run lint:frontend`
   - `npm run db:generate` / `npm run db:migrate` / `npm run db:seed` / `npm run db:backup`
