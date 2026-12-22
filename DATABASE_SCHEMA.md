# AVERON — Database Architecture & Prisma Schema

**Database Engine:** PostgreSQL (Neon managed instance `averon_db`)  
**ORM:** Prisma 6.19.3 (`backend/prisma/schema.prisma`)  
**Migration:** `20261219170437_init_averon_schema` (24 normalized models, 17 enums)

---

## 1. Design Principles

- **Normalized Relational Schema:** All entities use UUID/CUID primary keys, explicit foreign keys, referential integrity constraints, and composite indexes on frequent search fields (`categoryId`, `district`, `city`, `status`, `isPublished`, `askingPrice`).
- **Soft Deletion:** Critical business entities (`User`, `Property`, `BuyerLead`, `SellerLead`, `Transaction`) support `deletedAt` timestamps so historical CRM and audit records remain intact.
- **Public vs. Private Isolation:**
  - `Property` stores public listing attributes plus strictly separated private metadata (`privateAddress`, `ownerContactSnapshot`, `internalNotes`) never serialized to public DTOs.
  - `PropertyDocument` stores private verification files with `isPublic = false` and non-public object keys.
- **Unified Contact Linking:** A single `Contact` / `User` identity can link to both `BuyerLead` and `SellerLead` records via normalized `phone` / `email` or `contactId` without losing lead history across buy/sell roles.

---

## 2. Core Entities & Relationships

### 2.1 Identity & Access Control
- **`Role`**: `id`, `code` (`ADMIN`, `SALES_EXECUTIVE`, `PROPERTY_OWNER`, `AGENT_BROKER`), `name`, `description`
- **`User`**: `id`, `roleId`, `name`, `email` (unique), `phone` (unique), `passwordHash`, `status` (`ACTIVE`, `PENDING_APPROVAL`, `SUSPENDED`), `emailVerifiedAt`, `createdAt`, `updatedAt`, `deletedAt`
- **`UserProfile`**: `id`, `userId` (unique FK), `whatsappNumber`, `preferredContactMethod`, `address`, `city`, `state`, `avatarUrl`
- **`Session`**: `id`, `userId`, `tokenHash`, `expiresAt`, `ipAddress`, `userAgent`, `createdAt`

### 2.2 Properties, Media & Submissions
- **`PropertyCategory`**: `id`, `slug` (unique), `name` (10 categories), `groupSlug` (e.g., `land-and-plots`), `description`, `sortOrder`, `isActive`
- **`Property`**:
  - Public fields: `id`, `propertyCode` (unique, e.g. `AVR-PROP-1001`), `slug` (unique), `title`, `categoryId`, `summary`, `description`, `state`, `district`, `city`, `locality`, `areaValue`, `areaUnit` (`Bigha`, `Biswa`, `Kanal`, `Marla`, `Sq Ft`, `Sq Yards`, `Acre`), `askingPrice`, `priceOnRequest`, `isNegotiable`, `roadAccess`, `roadWidth`, `waterFacility`, `electricityFacility`, `terrain`, `boundaryStatus`, `nearbyLandmarks`, `publicLatitude`, `publicLongitude`, `showMapPublicly`, `listingStatus` (`AVAILABLE`, `UNDER_NEGOTIATION`, `SOLD`, `ARCHIVED`), `isFeatured`, `isPublished`, `publishedAt`
  - Private fields (never returned publicly): `privateAddress`, `exactLatitude`, `exactLongitude`, `ownerNamePrivate`, `ownerPhonePrivate`, `ownerEmailPrivate`, `internalRemarks`, `createdById`, `deletedAt`
- **`PropertyMedia`**: `id`, `propertyId` / `submissionId`, `mediaType` (`IMAGE`, `VIDEO`, `DRONE`), `url`, `storageKey`, `caption`, `isPrimary`, `sortOrder`
- **`PropertySubmission`**:
  - `id`, `referenceCode` (unique, e.g. `AVR-SUB-0001`), `submitterUserId` (nullable FK), `submitterType` (`INDIVIDUAL_OWNER`, `AUTHORIZED_AGENT`, `BUILDER_DEVELOPER`), `submitterName`, `submitterPhone`, `submitterWhatsapp`, `submitterEmail`, `preferredContact`, `submissionStatus` (`SUBMITTED`, `UNDER_REVIEW`, `INFO_REQUIRED`, `APPROVED`, `REJECTED`, `WITHDRAWN`), `adminFeedback`, `internalReviewNotes`, `reviewedById`, `reviewedAt`, `approvedPropertyId` (unique nullable FK), plus property specification fields & legal consent timestamps (`ownershipDeclaredAt`, `marketingConsentAt`, `termsAcceptedAt`, `privacyAcceptedAt`).
- **`PropertyDocument`**: `id`, `propertyId`, `submissionId`, `documentType` (`JAMABANDI`, `REGISTRY`, `TATIMA`, `AUTHORIZATION_LETTER`, `ID_PROOF`, `OTHER`), `storageKey` (private bucket), `originalFileName`, `mimeType`, `fileSize`, `uploadedById`, `createdAt`
- **`PropertyVerification`**: `id`, `propertyId` (unique), `verificationStatus` (`PENDING`, `DETAILS_REVIEWED`, `SITE_INSPECTED`, `DOCS_CHECKED`), `documentReviewStatus`, `verifiedById`, `verifiedAt`, `publicBadgeLabel`, `internalVerificationNotes`

### 2.3 Brokers & Agents
- **`AgentProfile`**: `id`, `userId` (unique FK), `agencyName`, `reraNumber`, `operatingDistricts`, `approvalStatus` (`PENDING`, `APPROVED`, `REJECTED`), `approvedById`, `approvedAt`, `internalNotes`
- **`BrokerAgreement`**: `id`, `agentProfileId`, `propertyId` (nullable), `agreementType` (`CO_BROKERAGE`, `REFERRAL`, `LISTING_MANDATE`), `commissionTerms`, `commissionPercentage`, `fixedFee`, `effectiveFrom`, `effectiveTo`, `documentStorageKey`, `status`

### 2.4 Buyer & Seller CRM
- **`ContactRecord`** *(unifies identity across buyer & seller journeys)*: `id`, `fullName`, `phone` (unique), `whatsappNumber`, `email`, `city`, `notes`, `createdAt`, `updatedAt`
- **`BuyerLead`**: `id`, `leadCode` (unique, `AVR-BUY-0001`), `contactId`, `source` (`WEBSITE_ENQUIRY`, `WHATSAPP`, `REFERRAL`, `DIRECT`, `CALL`), `interestedPropertyId` (nullable), `preferredCategoryId` (nullable), `minBudget`, `maxBudget`, `preferredLocation`, `purchasePurpose`, `purchaseTimeline`, `priority` (`LOW`, `MEDIUM`, `HIGH`, `HOT`), `status` (`NEW`, `CONTACTED`, `QUALIFIED`, `PROPERTY_SHARED`, `SITE_VISIT`, `NEGOTIATION`, `CLOSED`, `LOST`), `nextFollowUpAt`, `assignedToId`, `deletedAt`
- **`SellerLead`**: `id`, `sellerCode` (unique, `AVR-SEL-0001`), `contactId`, `submissionId` (nullable), `propertySummary`, `expectedPrice`, `location`, `categoryId`, `source`, `listingPermissionStatus`, `commissionAgreementStatus`, `status` (same pipeline), `nextFollowUpAt`, `assignedToId`, `deletedAt`
- **`LeadAssignment`**: `id`, `leadType` (`BUYER`, `SELLER`), `buyerLeadId`, `sellerLeadId`, `assignedToId`, `assignedById`, `assignedAt`, `isActive`
- **`LeadActivity`**: `id`, `leadType` (`BUYER`, `SELLER`), `buyerLeadId`, `sellerLeadId`, `activityType` (`NOTE`, `CALL`, `WHATSAPP`, `EMAIL`, `STATUS_CHANGE`, `PROPERTY_SHARED`, `SYSTEM`), `summary`, `details`, `createdById`, `createdAt`

### 2.5 Site Visits, Transactions & Commissions
- **`SiteVisit`**: `id`, `visitCode` (unique, `AVR-VIS-0001`), `buyerLeadId`, `propertyId`, `scheduledDate`, `scheduledTime`, `assignedRepId`, `status` (`SCHEDULED`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `RESCHEDULED`), `visitNotes`, `buyerFeedback`, `nextFollowUpAt`
- **`Transaction`**: `id`, `transactionCode` (unique, `AVR-TXN-0001`), `propertyId`, `buyerLeadId`, `sellerLeadId`, `dealAmount`, `commissionType` (`PERCENTAGE`, `FIXED`, `CUSTOM`), `commissionRate`, `commissionPayer` (`BUYER`, `SELLER`, `BOTH`), `agreedCommission`, `status` (`NEGOTIATION`, `PENDING_COMPLETION`, `COMPLETED`, `CANCELLED`), `closedAt`, `notes`, `deletedAt`
- **`Commission`**: `id`, `transactionId`, `agentProfileId` (nullable for internal vs co-broker), `agreedAmount`, `amountReceived`, `outstandingAmount`, `paymentDate`, `paymentReference`, `adjustmentReason`, `status` (`PENDING`, `PARTIAL`, `PAID`)

### 2.6 Platform Operations, CMS & Logs
- **`ContactEnquiry`**: `id`, `name`, `phone`, `email`, `subject`, `message`, `sourcePage`, `status`, `createdAt`
- **`Notification`**: `id`, `recipientUserId` (nullable), `recipientEmail`, `channel` (`EMAIL`, `WHATSAPP`, `IN_APP`), `templateKey`, `subject`, `payload`, `deliveryStatus` (`QUEUED`, `SENT`, `FAILED`, `PROVIDER_CONFIRMED`), `providerMessageId`, `errorMessage`, `sentAt`, `createdAt`
- **`WebsiteContent`**: `id`, `contentKey` (unique — e.g. `whatsapp_settings`, `official_email`, `office_locations`, `testimonials`), `contentType`, `title`, `dataJson`, `isPublished`, `updatedById`, `updatedAt`
- **`AuditLog`**: `id`, `actorUserId`, `actorRole`, `action`, `entityType`, `entityId`, `metadataJson`, `ipAddress`, `createdAt`

---

## 3. Initial Seed (`backend/prisma/seed.cjs`)
- 4 Roles (`ADMIN`, `SALES_EXECUTIVE`, `PROPERTY_OWNER`, `AGENT_BROKER`)
- 10 Property Categories matching Section 2
- Environment-driven initial Admin bootstrap (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` — never hardcoded production credentials)
- Sample published Himachal / Tricity properties & website settings (`whatsapp_settings`, `official_email`, `office_locations`)
