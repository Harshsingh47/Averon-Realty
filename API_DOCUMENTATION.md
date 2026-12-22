# AVERON — API Documentation

> **Status:** Complete REST API implemented in `backend/src/routes/` (Phases 2–7). Base development server runs at `http://localhost:4000`.

---

## 1. Conventions

- **Base Path:** `/api/*` on standalone Express backend (`backend/src/app.js`)
- **Format:** JSON (`Content-Type: application/json`) and `multipart/form-data` for media/document uploads
- **Authentication:** HTTP-only Session Cookie (`averon_session`, SHA-256 hashed tokens stored in `Session` table)
- **Validation & Security:** Server-side input validation with `<script>` stripping, `csrfOriginGuard` on browser mutations, Helmet security headers, and rate limiting (`429`) on public enquiries, submissions, uploads, and auth routes

---

## 2. Public Endpoints

### `GET /api/health`
Database and service health check returning `{ ok: true, service: "averon-backend", database: "connected" }`.

### `GET /api/site-config`
Returns public runtime site configuration (official AVERON WhatsApp Business number, official email, office locations) from `WebsiteContent` and environment defaults.

### `GET /api/properties`
Returns published, approved properties only (`isPublished = true`, `deletedAt = null`).
- **Query Params:** `category`, `group`, `district`, `city`, `locality`, `minPrice`, `maxPrice`, `minArea`, `maxArea`, `areaUnit`, `roadAccess`, `waterFacility`, `electricityFacility`, `status`, `featured`, `sort` (`recent`, `price_asc`, `price_desc`, `area_desc`, `featured`), `page`, `limit`
- **Response:** Paginated list of `PublicPropertyDTO` (zero owner contact details, private addresses, or internal remarks).

### `GET /api/properties/testimonials`
Returns published customer testimonials from `WebsiteContent` (`testimonials`), never fabricated data.

### `GET /api/properties/:slug`
Returns full public details for one published property + `similarProperties`. Withholds `publicLatitude`/`publicLongitude` unless `showMapPublicly = true`.

### `POST /api/enquiries/property`
Captures a buyer property enquiry or WhatsApp enquiry intent into `ContactRecord` + `BuyerLead` + `LeadActivity`, dispatches/queues email notification, logs `Notification` (and optional WhatsApp Business API payload), and returns prefilled AVERON WhatsApp URL when requested.
- **Body:** `{ propertyId, name, phone, email, message, channel: 'FORM' | 'WHATSAPP' }`

### `POST /api/enquiries/contact`
Captures general contact form messages into `ContactEnquiry`, creates/updates CRM context, and dispatches/queues AVERON notification.

### `POST /api/submissions`
Creates a new `PropertySubmission` with reference `AVR-SUB-XXXX` in `SUBMITTED` state (never auto-published) plus linked `SellerLead` and `AuditLog`. Accepts authenticated owner/agent session or guest submission.

### `POST /api/uploads/submission-media`
Validates MIME type & size via Multer; routes public photos/videos to `backend/storage/public/submissions` (`/media/submissions/*`) and private verification documents to `backend/storage/private/documents` (`isPublic: false`).

---

## 3. Authentication & Portal Endpoints

- `POST /api/auth/register` — Register as `PROPERTY_OWNER` or `AGENT_BROKER`
- `POST /api/auth/login` — Authenticate (`scrypt` password verification) and issue HTTP-only session cookie
- `POST /api/auth/logout` — Revoke current DB session & clear cookie
- `GET /api/auth/me` — Current authenticated user & role profile
- `PATCH /api/auth/profile` — Update authenticated user profile & preferences
- `GET /api/uploads/private/:docId` — Authorized download of private verification documents (Admin or uploading Owner/Agent only)
- `GET /api/portal/dashboard` — Owner/Agent submissions, published listings & profile (strictly excludes buyer CRM data)
- `PATCH /api/portal/submissions/:id` — Edit returned submission (`INFO_REQUIRED` -> `UNDER_REVIEW`)
- `POST /api/portal/submissions/:id/media` — Append media or private verification documents to own submission
- `POST /api/portal/submissions/:id/withdraw` — Request withdrawal of own submission
- `POST /api/portal/properties/:id/media` — Append media to own published property
- `POST /api/portal/properties/:id/withdraw` — Request withdrawal of own listing

---

## 4. Admin, CRM & Operations Endpoints (`ADMIN` Role Required)

- `GET /api/admin/overview` — Real-time KPIs (properties, pending/approved/rejected submissions, enquiries, hot leads, upcoming visits, closed deals, commissions)
- `GET/POST /api/admin/categories` — List and create property categories
- `GET/POST /api/admin/properties` — List and directly create properties
- `PATCH/DELETE /api/admin/properties/:id` — Update, feature, publish/unpublish, archive/soft-delete properties
- `GET /api/admin/submissions` — Filter and inspect property submissions
- `POST /api/admin/submissions/:id/decision` — Workflow transitions (`UNDER_REVIEW`, `INFO_REQUIRED`, `APPROVED`, `REJECTED`) with feedback and optional immediate publication
- `GET/POST /api/admin/crm/buyers`, `PATCH /api/admin/crm/buyers/:id`, `POST /api/admin/crm/buyers/:id/activities`, `GET /api/admin/crm/buyers/export` — Buyer lead pipeline, assignment, timeline notes/calls/WhatsApp logs & CSV export
- `GET/POST /api/admin/crm/sellers`, `PATCH /api/admin/crm/sellers/:id`, `POST /api/admin/crm/sellers/:id/activities`, `GET /api/admin/crm/sellers/export` — Seller lead pipeline, commission agreement status, activity timeline & CSV export
- `GET/POST /api/admin/team` — Manage internal Sales Executives
- `GET /api/admin/agents`, `PATCH /api/admin/agents/:id`, `POST /api/admin/agents/:id/agreements` — Approve/reject agents & manage written co-brokerage/referral agreements
- `GET/POST /api/admin/site-visits`, `PATCH /api/admin/site-visits/:id` — Schedule and track site visits
- `GET/POST /api/admin/transactions`, `PATCH /api/admin/transactions/:id` — Manage deals, agreed brokerage commissions, payments received & outstanding balances
- `GET /api/admin/enquiries` — View general website contact enquiries
- `GET /api/admin/content`, `PUT /api/admin/content/:key` — Manage CMS settings (`whatsapp_settings`, `official_email`, `office_locations`, `testimonials`)
- `GET /api/admin/audit-logs` — Read-only administrative audit trail
- `GET /api/admin/notifications`, `POST /api/admin/notifications/:id/retry`, `POST /api/admin/notifications/follow-up-reminders` — Notification delivery log, manual retry & due follow-up reminder dispatch

---

## 5. Sales Executive Workspace Endpoints (`SALES_EXECUTIVE` Role Required)

- `GET /api/sales/workspace` — Assigned buyer leads, seller leads & site visits only
- `PATCH /api/sales/buyers/:id`, `POST /api/sales/buyers/:id/activities` — Update assigned buyer lead status & log activities
- `PATCH /api/sales/sellers/:id`, `POST /api/sales/sellers/:id/activities` — Update assigned seller lead status & log activities
- `PATCH /api/sales/site-visits/:id` — Update assigned site visit status, notes, feedback & next follow-up

---

## 6. Webhooks

- `GET /api/webhooks/whatsapp` — Meta WhatsApp Cloud API webhook verification challenge (`hub.verify_token`)
- `POST /api/webhooks/whatsapp` — Delivery receipt callback transitioning `Notification.deliveryStatus` to `PROVIDER_CONFIRMED` or `FAILED`
