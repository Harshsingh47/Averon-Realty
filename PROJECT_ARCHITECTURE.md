# AVERON — Project Architecture

## 1. Architectural Principles

- **Strict Buy/Sell Focus:** No rental models, filters, routes, or statuses anywhere in the domain model.
- **Privacy by Design:** Public APIs and public React Server/Client Components strictly project only public property fields (`PublicPropertyDTO`). Private owner phones, emails, exact private addresses, internal notes, and ownership documents remain isolated in private tables/DTOs and private storage.
- **Centralized Brokerage Control:** Every buyer enquiry and WhatsApp trigger routes exclusively through AVERON Property Consultants and is logged in the AVERON CRM before external redirect.
- **Mandatory Verification Gate:** External submissions enter `SUBMITTED` state in `PropertySubmission` and can never appear in public queries until an Admin transitions them through review and sets `isPublished = true`.
- **Decoupled Frontend & Backend Directories:**
  - `backend/` houses the standalone Node.js + Express REST API, PostgreSQL + Prisma ORM (`prisma/`), business logic services (`src/services/`), validation, and security middleware (`helmet`, `cors`).
  - `frontend/` houses the standalone Next.js App Router UI, Bootstrap 5 + custom CSS design system, public pages, and `src/lib/api.js` HTTP client—with zero direct database imports.

---

## 2. System Component Architecture

```text
+-------------------------------------------------------------------+
|                        PUBLIC WEBSITE                             |
|  Home | Buy Properties | Category Pages | Property Detail         |
|  List Your Property (5-Step) | About | Contact | Legal            |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                   AUTHENTICATED PORTALS (Frontend)                |
|  Owner Dashboard | Agent/Broker Dashboard | Sales Exec | Admin    |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                EXPRESS BACKEND API & SERVICE LAYER                |
|  PropertyService | SubmissionService | CRMService | AuthService   |
|  AdminServices | Sales | Email/WhatsApp | Notification | Audit    |
+-------------------------------------------------------------------+
         |                        |                       |
         v                        v                       v
+-----------------+    +--------------------+    +------------------+
|  PostgreSQL     |    | Media & Private    |    | External         |
|  (Prisma ORM)   |    | Document Storage   |    | Integrations     |
|                 |    | (Public / Private) |    | WhatsApp / SMTP  |
+-----------------+    +--------------------+    +------------------+
```

---

## 3. Frontend Architecture (Phase 1+)

### 3.1 Styling & Design System
- **Bootstrap 5 Grid & Components:** Loaded cleanly via `bootstrap/dist/css/bootstrap.min.css` and lightweight client JS bundle (`BootstrapClient.js`) for collapse/offcanvas/dropdown behavior without jQuery.
- **AVERON Custom CSS Tokens (`src/styles/averon.css`):**
  - `--averon-green: #133126` (Deep Forest Green — primary structural brand color)
  - `--averon-green-dark: #0C2119`
  - `--averon-charcoal: #1E2220` (Primary ink & dark surfaces)
  - `--averon-gold: #C5A059` (Metallic Gold — restrained accents, dividers, key CTAs)
  - `--averon-ivory: #FBF9F5` (Warm Ivory — primary canvas)
  - `--averon-offwhite: #F5F2EB` (Secondary card/section backgrounds)
  - `--averon-grey: #E5E1D8` / `#666B68` (Borders & muted copy)
- **Typography:** Google Fonts `Cormorant Garamond` / `Playfair Display` for refined editorial headings paired with `Plus Jakarta Sans` for crisp UI controls, tables, and forms.

### 3.2 Public Route Map
| Route | Page | Purpose |
| :--- | :--- | :--- |
| `/` | Homepage | 12-section editorial consultancy landing page |
| `/buy-properties` | Buy Properties | Full multi-filter & sortable property catalog |
| `/land-and-plots` | Land & Plots | Pre-filtered category discovery (Land, Plots, Orchards, Agricultural) |
| `/villas-and-cottages` | Villas & Cottages | Pre-filtered luxury hill villas & cottages |
| `/hotels-and-resorts` | Hotels & Resorts | Pre-filtered hospitality & investment assets |
| `/commercial-properties` | Commercial Properties | Pre-filtered retail, office & commercial assets |
| `/residential-properties` | Residential Properties | Pre-filtered houses, apartments & residential plots |
| `/locations/[slug]` | Market Landing Pages | SEO landing pages for Solan, Kasauli, Shimla, Chandigarh, Mohali & Panchkula |
| `/property/[slug]` | Property Details | Full SEO detail page, gallery, facilities, map, enquiry & WhatsApp CTA |
| `/list-your-property` | Property Submission Portal | 5-step owner/agent/builder submission flow with media & document upload |
| `/about` | About AVERON | Consultancy mission, markets, process, ethics |
| `/contact` | Contact Us | General enquiry form, official email & WhatsApp contact |
| `/privacy-policy` | Privacy Policy | Data handling & owner contact protection policy |
| `/terms-and-conditions` | Terms & Conditions | Listing, brokerage & consultancy terms |
| `/login`, `/register` | Auth Entry | Session login & Owner / Agent registration |
| `/dashboard/*` | Role Portals | `/dashboard` router, `/dashboard/owner`, `/dashboard/agent`, `/dashboard/sales`, `/dashboard/admin` |

---

## 4. Security & Privacy Architecture

1. **Public/Private Data Separation:** Public pages never import private owner records, documents, or internal CRM models.
2. **File Security (Phase 3+):** Public photos/videos stored in public CDN bucket; ownership deeds/IDs stored in private signed-URL storage only accessible to authenticated Admins.
3. **RBAC Matrix (Phase 3–4):**
   - `PUBLIC_VISITOR`: Browse published properties, submit enquiries, submit contact forms.
   - `PROPERTY_OWNER`: Manage own profile, submit properties, edit `INFO_REQUIRED` submissions, request withdrawal. No CRM access.
   - `AGENT_BROKER`: Same as Owner + agent profile/license fields, commission agreement view. No buyer CRM access.
   - `SALES_EXECUTIVE`: Access only assigned `BuyerLead`, `SellerLead`, `SiteVisit`, and lead notes.
   - `ADMIN`: Full platform control, approvals, publishing, CRM, transactions, commissions, CMS content, settings, and audit logs.
4. **Audit Trail:** Every create/update/approve/reject/publish/withdraw/CRM/transaction mutation writes an `AuditLog` entry with actor ID, action, entity type, entity ID, diff summary, IP, and timestamp.
