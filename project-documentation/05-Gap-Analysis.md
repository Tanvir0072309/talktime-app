# 5 · Gap Analysis — `Docs/` vs. the shipped code

The original specification lives in six Word documents under `Docs/`. This file records, honestly,
where they and the code disagree. Nothing here is a judgement about whether the gap matters — that
is a product decision — but every row is a real difference someone will trip over.

- [5.1 Security findings — read these first](#51-security-findings--read-these-first)
- [5.2 In `Docs/` but not in the code](#52-in-docs-but-not-in-the-code)
- [5.3 In the code but not in `Docs/`](#53-in-the-code-but-not-in-docs)
- [5.4 Partial, inconsistent or surprising](#54-partial-inconsistent-or-surprising)
- [5.5 Role model: two roles promised, three built](#55-role-model-two-roles-promised-three-built)

### The source documents

| File | What it specifies |
|---|---|
| `Docs/Mobile Shop Management.docx` | The 5-phase master spec: RBAC, inventory, customer flow, old-phone selling, discount approval, follow-ups, admin dashboard |
| `Docs/Mobile-App Work Flow.docx` | The end-to-end narrative flow ("Entire app flow") |
| `Docs/Phase-Timeline/Phase-2-OldPhone-Timeline.docx` | Build plan for the trade-in module |
| `Docs/Phase-Timeline/Phase-3-Discount-System-Timeline.docx` | Build plan for discount approval |
| `Docs/Phase-Timeline/Phase-4-CRM-Timeline.docx` | 30-day CRM build plan |
| `Docs/Phase-Timeline/Phase-5-Admin-and-StoreManager-Dashboard-Timeline.docx` | 10-day analytics & dashboard plan (its own title says "Phase 4") |

---

## 5.1 Security findings — read these first

These are not spec gaps; they are things the documentation surfaced while tracing the code.

| # | Finding | Evidence | Why it matters |
|---|---|---|---|
| **1** | **`POST /sync/inventory` and `POST /sync/sales` have no authentication whatsoever.** `syncRoute.ts` imports no `authenticate` and no `authorize`; the controller has no API-key or signature check either. | `backend/src/routes/syncRoute.ts` (9 lines, no auth import) · `backend/src/controllers/syncController.ts` (no key/header check in 312 lines) | Anyone who can reach the API can write arbitrary rows into `RawInventory` and `RawSales`. |
| **3** | **Self-signup is public.** `POST /auth/signup` creates an account with `role = EMPLOYEE`. | `backend/src/routes/authRoute.ts:35` | A stranger can create an account. It lands with `storeId = null`, so it reads little, but it exists and consumes OTP email. |
| **4** | **`DELETE /users/permanently/:id` allows `STORE_MANAGER`.** Every other permanent delete in the system is ADMIN-only. | `backend/src/routes/userRoute.ts:102` | A manager can hard-delete a user row, breaking the audit trail that references it. |
| **5** | **No field-level encryption.** The Phase-4 timeline (Day 23) specified *"Encryption for sensitive fields (phone/email)"*. | `schema.prisma` — `phoneNumber`, `email`, `aadharNumber`, `panCardNumber` are plain columns | Aadhaar and PAN numbers for both staff and customers sit in plaintext. |
| **8** | **Card details are persisted as JSON.** `Sale.cardDetails` stores whatever the payment step captured. | `schema.prisma` — `Sale.cardDetails Json?` | The original `Docs/` asked for this ("Card: Capture card details"), so it matches the spec — but it is a PCI consideration either way. |
| **2** | **`GET /api/v1/stores` is fully public.** `storeRoute.ts` has no `router.use(authenticate)`, and the list route is declared as `router.get('/', validateRequest(...), getAllStores)` with no `authenticate` and no `authorize`. | `backend/src/routes/storeRoute.ts:40` (compare `:32-38`, where `POST /add` does have both) | Anyone can list every branch — names, addresses, cities, pin codes and phone numbers — with no token. The permission matrix in [03 §3.5](03-Role-Flows.md#35-full-permission-matrix) shows this row as ✅/✅/✅ because all three roles can call it; in fact *no role is required at all*. |
| 6 | **`/exports/jobs` has `authenticate` but no `authorize`.** | `backend/src/routes/exportJobRoute.ts:15-20` — `router.use(authenticate)` only | Any authenticated user of any role can queue, list, retry and delete export jobs. Ownership is enforced in the controller via `ExportJob.userId`, not at the route. |
| 7 | **Zod body validation is commented out** on `POST /newPhones/add` and `POST /oldPhones/add`. | `newPhoneRoute.ts`, `oldPhoneRoute.ts:80-84` | Those two endpoints rely on controller-level checks only. |

---

## 5.2 In `Docs/` but not in the code

| Promised | Source | Reality in the code |
|---|---|---|
| **Support ticket system** — `/crm/tickets` with Open/Pending/Resolved, a ticket dashboard and assignment to employees | Phase-4 Day 12 | **Not built.** No `SupportTicket` model, no route, no screen. The nearest thing is the `Task` model, which is operational rather than customer-facing. |
| **Dealer module** — "Admin can add dealers", a dealer dropdown, and selling old phones to dealers in single or multiple quantity | `Mobile Shop Management.docx` Phase 2 §6 | **Mostly not built.** `CustomerRole.DEALER` exists and an old phone can be recorded as sold, but there is no dealer management, no dealer picker and no bulk dealer disposal flow. |
| **Live Cashify integration** — "Cashify integration forms" | `Mobile Shop Management.docx` Phase 2, step 4 & 5 | **Not an integration.** `cashifyForm1`–`cashifyForm4` are free-form JSON blobs that staff fill in by hand. No HTTP call to Cashify exists anywhere in the codebase. |
| **Redis caching** for analytics queries | Phase-4 Day 21 | **In-memory `Map` instead** (`services/dashboardCacheService.ts:6`), 45-second TTL with ETag. Works for one instance; each API replica caches separately. |
| **Websocket real-time refresh** | Phase-4 Day 8 ("polling or websocket") | **Polling only** — 60-second intervals for unread notifications and pending tasks (`app/(tabs)/_layout.tsx:118,145`). |
| **Audit log view for admins** | Phase-4 Day 23 | **API only.** `GET /audit-logs` exists and is role-gated; no screen in `frontend/app/` calls it. |
| **Billing form / invoice generation** — "Billing Form (Third party)" | `Mobile Shop Management.docx` Phase 1 §3 | **Not built.** The sale is recorded; no invoice document is produced and no third-party billing service is integrated. |
| **Swagger / Postman API docs** | Phase-4 Day 28 | **Not present.** No OpenAPI spec or Postman collection in the repository. |
| **Encryption for sensitive fields** | Phase-4 Day 23 | Not implemented — see §5.1 finding 5. |
| **12-hour inventory refresh cron** | Phase-5 Day 4 | Different schedules shipped: 1-minute, 10-minute, 30-minute and nightly (`cron/index.ts`). No 12-hour job. |
| **"Toggle modules (follow-up, old phone, discounts)"** in the admin control panel | `Mobile-App Work Flow.docx` §4 | **Not built.** There is no per-module feature-flag switch. The nearest analogue is the per-store ops rules and CRM rule config. |
| **"Configure brand-discounts"** as a control-panel feature | `Mobile-App Work Flow.docx` §4 | Discounts are configured per phone and per variant, not as a brand-level rule. |
| **Per-lead recurring WhatsApp reminders** — "Weekly / Monthly WhatsApp Reminders" set per lead | `Mobile Shop Management.docx` Phase 4 §1 | **Date-based follow-ups + campaigns instead.** There is no "remind this lead every week" recurring setting; `Lead.reminderType` and `lastReminder` exist as fields but no recurring scheduler drives them. |
| **Mandatory 6 photos** on trade-in intake | `Mobile Shop Management.docx` Phase 2, step 3 | `photos[]` is unbounded. Six is a convention in the UI, not a schema or validation constraint. |

---

## 5.3 In the code but not in `Docs/`

Substantial functionality that was built beyond the written spec. None of this appears in any of the
six documents.

| Built | Where |
|---|---|
| **The `STORE_MANAGER` role in its entirety** — a third role with approval powers, its own home screens and its own dashboard | See [§5.5](#55-role-model-two-roles-promised-three-built) |
| **Multi-store scoping** — every table carries `storeId`; admins see all stores, others see one | [01 §1.5](01-System-Flow.md#15-store-scoping--the-one-rule-that-shapes-everything) |
| **Quotes** — numbered, priced, with a validity date and a shared/viewed/accepted/converted trail | [modules/14](modules/14-inventory-workflows.md) |
| **Inventory reservations** — stock held for a named customer with an expiry, convertible to a sale | [modules/14](modules/14-inventory-workflows.md) |
| **Inventory waitlists** — demand capture for out-of-stock items with budget ranges and match recording | [modules/14](modules/14-inventory-workflows.md) |
| **Lead scoring** — a numeric score with a full snapshot history, reason codes and a reason breakdown | [modules/10](modules/10-crm-leads.md) |
| **Lead recommendations** — five generated next-best-actions with priority, confidence and an act/dismiss trail | [modules/10](modules/10-crm-leads.md) |
| **Seven-stage lead pipeline** with per-stage timestamps, win/loss reasons and qualification fields | [modules/10](modules/10-crm-leads.md) |
| **CRM rule configuration** — tunable scoring weights and thresholds, `GLOBAL` or per store, versioned | [modules/13](modules/13-crm-intelligence.md) |
| **Ops rules** — seven configurable SLA thresholds driving automatic escalation | [modules/16](modules/16-tasks-action-center.md) |
| **The Action Center** — ten auto-assembled item types from across every module | [modules/16](modules/16-tasks-action-center.md) |
| **Async export jobs** — CSV/XLSX/JSON with progress, retry and a dedicated worker | [modules/18](modules/18-exports.md) |
| **Expo push notifications** — device registration, per-device delivery records, push-eligible types | [modules/17](modules/17-notifications.md) |
| **Message templates** with a WhatsApp approval lifecycle, variables, buttons and preview | [modules/12](modules/12-crm-campaigns-templates-whatsapp.md) |
| **Two WhatsApp providers** — Meta Cloud API *and* Gupshup, each with its own worker | [modules/12](modules/12-crm-campaigns-templates-whatsapp.md) |
| **Per-store WhatsApp credentials** with a connection test | [modules/02](modules/02-stores.md) |
| **Campaign segmentation** — filter-based audiences with a pre-send preview | [modules/12](modules/12-crm-campaigns-templates-whatsapp.md) |
| **Customer journeys** — post-purchase sequences with scheduled steps | [modules/09](modules/09-customers.md) |
| **`OtherInventory`** — nine accessory types, entirely absent from the spec | [modules/06](modules/06-other-inventory.md) |
| **Pre-aggregated sales rollups** — `DailyStoreSales`, `MonthlyStoreSales` and a refresh-task queue | [modules/15](modules/15-dashboards-analytics.md) |
| **POS sync staging tables** — `RawInventory` and `RawSales` | [modules/20](modules/20-platform-jobs.md) |
| **Phone variants as first-class SKUs** — RAM × storage × colour with per-variant price, stock and threshold | [modules/04](modules/04-new-phone-inventory.md) |
| **Soft-delete everywhere** (`isActive`) with ADMIN-only hard delete | throughout |
| **Health, readiness, liveness and Prometheus metrics endpoints** | [modules/20](modules/20-platform-jobs.md) |

---

## 5.4 Partial, inconsistent or surprising

Things that work, but not the way the docs or the naming would lead you to expect.

| Observation | Detail |
|---|---|
| **The Purchase tab goes to Old Phones.** | `app/(tabs)/_layout.tsx:309` sets `href: isManager \|\| isAdmin ? '/(tabs)/oldPhone' : null` on the `purchase` tab, so the tab labelled "Purchase" navigates to the Old Phone list. `app/(tabs)/purchase.tsx` exists but the tab never opens it. |
| **Customers and Users are routes, not tabs.** | Both are registered with `href: null` (`_layout.tsx:300` and `:360`). They are only reachable by pushing to them from another screen or from master search. |
| **Employees can export analytics they cannot read.** | `POST /salesAnalytics/export` allows `EMPLOYEE` (`saleAnalyticRoute.ts:41`) while all nine `GET` endpoints on that router do not (`:47-89`). |
| **Four screen groups are duplicated.** | Leads, follow-ups, campaigns, templates, customers, activities, notifications and discount requests each exist twice — once under `crm/` or `admin-home/`, once under `sales/`. They call the same endpoints. |
| **`/dashboard/admin` serves all three roles.** | The path name is historical; the role gate is inside the controller. |
| **Two overlapping task routers.** | `/admin-tasks` (board, bulk update) and `/tasks` (CRUD) both act on the same `Task` model with different role rules. |
| **Legacy sale aliases.** | `POST /sales/add` and `POST /sales/bulk-add` both route to the *old-phone* sale handlers (`saleRoute.ts:134,142`). |
| **`expiresAt` on discount requests is never enforced.** | The field is stored, but no cron or query flips an unused approval to expired. |
| **Reservations do not reserve stock.** | Creating an `InventoryReservation` does not decrement `PhoneVariant.stock`, so two reservations can be taken on the last unit. |
| **Waitlist matching is manual.** | The `matched*` fields and the Action Center item exist, but no scheduled job scans incoming stock against open waitlists. |
| **No retry cron for notification events.** | `NotificationEvent.retryCount` and `lastError` exist with nothing scheduled to retry them. |
| **Cron has no leader election.** | All four schedules run inside the API process, so N replicas run every job N times. |
| **Raw sync tables have no ETL.** | Nothing promotes `RawInventory`/`RawSales` rows into the live tables. |
| **`purchaseStatus.APPROVED` is ambiguous.** | The functional trade-in gate is `pricingMin`/`pricingMax` being set and then `isPurchased`; the `APPROVED` enum value is not clearly the controlling state. |
| **Many state fields are strings, not enums.** | `Sale.status`, `Lead.pipelineStage`, `Lead.status`, `FollowUp.status`, `Quote.status`, `InventoryReservation.status`, `InventoryWaitlist.status`, `CustomerJourney.status`, `ScheduledNotification.status`, `CampaignRecipient.status`, `ExportJob.type`, `CustomerActivity.activityType` — their valid values live in service code or Zod schemas rather than the database. |
| **The Phase-5 document calls itself "Phase 4".** | `Docs/Phase-Timeline/Phase-5-Admin-and-StoreManager-Dashboard-Timeline.docx` opens with *"Phase 4 – Analytics, Inventory, Intelligence & Store Manager Dashboard"*. The filename is the reliable one. |
| **The Phase-4 CRM doc assumes a web admin.** | It specifies routes at `/admin/crm` with a sidebar. The product is a mobile app with tabs; the CRM lives at `app/(tabs)/crm/`. |
| **Accessories have analytics but no CRUD endpoints.** | `/otherInventory` exposes only four analytics reads. |

---

## 5.5 Role model: two roles promised, three built

This is the single largest divergence, and the reason the original docs read as incomplete.

**`Docs/Mobile Shop Management.docx` §1 (RBAC)** specifies exactly two roles:

> **Admin Role** — can add and manage employees; has full access to all modules.
> **Employee Role** — can view and manage inventory; can handle customer sales and billing.

**The code** (`schema.prisma:1154-1158`) defines three:

```prisma
enum Role {
  ADMIN
  EMPLOYEE
  STORE_MANAGER
}
```

`STORE_MANAGER` first appears in `Docs/Phase-Timeline/Phase-5-...docx` (Days 7–9, "Store Manager
Dashboard") and in Phase-4 Day 20 ("JWT-based RBAC (Admin, Manager, Employee)") — but no document
ever defines what the role may and may not do. That definition exists only in the
`authorize([...])` calls, which is why [03 §3.5](03-Role-Flows.md#35-full-permission-matrix) was
assembled from them.

**What `STORE_MANAGER` turns out to be, in practice:** an admin for one branch. It holds every
approval power ADMIN has — discount decisions, trade-in pricing, ops rules, CRM rule config, task
board, audit logs, full sales analytics — but cannot create or see other stores, cannot list all
users, cannot write WhatsApp credentials, and cannot permanently delete any business record.

**What this means for anyone reading the old docs:** treat every "Admin can…" statement in
`Docs/` as "ADMIN and usually STORE_MANAGER can…", and check
[the permission matrix](03-Role-Flows.md#35-full-permission-matrix) before relying on it.

---

## Summary

| | Count |
|---|---|
| Security findings | **8** (2 critical: unauthenticated sync endpoints and a public store list) |
| Specified but not built | **14** |
| Built but never specified | **24** |
| Partial / inconsistent / surprising | **19** |

The headline: **the code is substantially ahead of the written spec** on CRM, analytics and
operations, and behind it on support tickets, the dealer module, billing documents and the Cashify
integration. The written docs should not be used as a description of the current product — this
documentation set replaces them for that purpose.

---

**Back to:** [README](README.md) · [01 System Flow](01-System-Flow.md) ·
[02 Module List](02-Module-List.md) · [03 Role Flows](03-Role-Flows.md) ·
[04 Diagrams](04-Diagrams.md)
