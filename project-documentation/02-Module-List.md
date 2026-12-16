# 2 · Module List & Features

The 20 modules that make up TalkTime, what each one does, and who can use it.
Each row links to a detail file in [`modules/`](modules/) with its full feature list, screens,
endpoints and data model.

- [2.1 Module map](#21-module-map)
- [2.2 Module catalogue](#22-module-catalogue)
- [2.3 Features at a glance, by module](#23-features-at-a-glance-by-module)
- [2.4 Core data model](#24-core-data-model)

---

## 2.1 Module map

Five layers. Anything above depends on everything below it.

```mermaid
flowchart TB
    subgraph L5["🧠 Intelligence & reporting"]
        M15["15 · Dashboards & Analytics"]
        M13["13 · CRM Intelligence"]
        M16["16 · Tasks & Action Center"]
        M18["18 · Exports"]
        M19["19 · Audit & Settings"]
    end

    subgraph L4["💬 CRM & engagement"]
        M10["10 · Leads"]
        M11["11 · Follow-ups"]
        M12["12 · Campaigns · Templates · WhatsApp"]
        M17["17 · Notifications"]
    end

    subgraph L3["💰 Transactions"]
        M07["07 · Sales & Billing"]
        M08["08 · Discount Approval"]
        M14["14 · Quotes · Reservations · Waitlists"]
    end

    subgraph L2["📦 Inventory"]
        M04["04 · New Phone Inventory"]
        M05["05 · Old Phone / Trade-In"]
        M06["06 · Other Inventory"]
    end

    subgraph L1["🔐 Foundation"]
        M01["01 · Auth & Identity"]
        M02["02 · Stores"]
        M03["03 · Users & Staff"]
        M09["09 · Customers"]
        M20["20 · Platform Jobs"]
    end

    L2 --> L1
    L3 --> L2
    L3 --> L1
    L4 --> L3
    L4 --> L1
    L5 --> L4
    L5 --> L3
    L5 --> L2

    M08 -.->|"approved price feeds billing"| M07
    M05 -.->|"finalised trade-in becomes stock"| M07
    M10 -.->|"won lead becomes a sale"| M07
    M14 -.->|"reservation converts to sale"| M07
    M10 -.->|"schedules"| M11
    M11 -.->|"triggers"| M17
    M12 -.->|"logs delivery into"| M17
    M13 -.->|"recommends actions on"| M10
    M16 -.->|"raises items from"| M08
    M16 -.->|"raises items from"| M11
```

---

## 2.2 Module catalogue

| # | Module | What it does | Roles | API prefix | Frontend area |
|---|---|---|---|---|---|
| 01 | **[Auth & Identity](modules/01-auth-identity.md)** | Signup with email OTP, login, password reset, token refresh | public + all | `/auth` | `app/auth/` |
| 02 | **[Stores](modules/02-stores.md)** | Branch records, deactivate/reactivate, per-store WhatsApp credentials | A · M | `/stores` | `app/(tabs)/stores/` |
| 03 | **[Users & Staff](modules/03-users-staff.md)** | Staff accounts, role assignment, store posting, own profile | A · M (self: all) | `/users` | `app/(tabs)/users/`, `settings/profile` |
| 04 | **[New Phone Inventory](modules/04-new-phone-inventory.md)** | Phone catalogue, RAM/storage/colour variants, stock, thresholds, discounts | all | `/newPhones` | `app/(tabs)/newPhone/` |
| 05 | **[Old Phone / Trade-In](modules/05-old-phone-tradein.md)** | Used-device intake, photos, valuation forms, price approval, purchase | all (pricing: A · M) | `/oldPhones` | `app/(tabs)/oldPhone/` |
| 06 | **[Other Inventory](modules/06-other-inventory.md)** | Accessories — cases, chargers, audio, power banks, cables | all | `/otherInventory` | via sale wizard |
| 07 | **[Sales & Billing](modules/07-sales-billing.md)** | 4-step sale wizard, payment capture, edit/void, sales analytics | all | `/sales`, `/salesAnalytics` | `app/(tabs)/sales/` |
| 08 | **[Discount Approval](modules/08-discount-approval.md)** | Employee raises a discount request; manager/admin approves, modifies or rejects | all (decide: A · M) | `/discountRequests` | `*/discountRequest/` |
| 09 | **[Customers](modules/09-customers.md)** | Customer profiles, Aadhaar/PAN identity, activity timeline, journeys | all | `/customers`, `/activities`, `/customer-journeys` | `app/(tabs)/customers/` |
| 10 | **[Leads](modules/10-crm-leads.md)** | 9 sources, 7-stage pipeline, lead scoring, recommendations, import/export | all (automation: A · M) | `/leads` | `crm/leads/`, `sales/leads/` |
| 11 | **[Follow-ups](modules/11-crm-followups.md)** | Scheduled contact queue — today, overdue, missed; reschedule and complete | all | `/followUps` | `crm/followups/`, `sales/followups/` |
| 12 | **[Campaigns · Templates · WhatsApp](modules/12-crm-campaigns-templates-whatsapp.md)** | Bulk messaging, WhatsApp template approval, delivery logs, inbound webhook | all | `/campaigns`, `/templates`, `/offer-notifications` | `crm/campaigns/`, `crm/templates/` |
| 13 | **[CRM Intelligence](modules/13-crm-intelligence.md)** | Scoring/automation rule config, funnel analytics, campaign recommendations | all (write rules: A · M) | `/crm` | `crm/dashboard/rules`, `crm/dashboard/analysis` |
| 14 | **[Quotes · Reservations · Waitlists](modules/14-inventory-workflows.md)** | Price quotes, held stock with expiry, out-of-stock waitlist matching | all | `/quotes`, `/inventory-workflows` | surfaced in Action Center |
| 15 | **[Dashboards & Analytics](modules/15-dashboards-analytics.md)** | Role-scoped overview, KPIs, charts, daily/monthly rollups, ETag cache | all (sections vary) | `/dashboard`, `/salesAnalytics` | `*-home/Dashboard`, `*-home/Analytics` |
| 16 | **[Tasks & Action Center](modules/16-tasks-action-center.md)** | Task board, SLA rules, auto-flagged overdue work, 30-min automation sweep | A · M (view: all) | `/admin-tasks`, `/ops` | `*-home/Tasks`, `settings/action-center` |
| 17 | **[Notifications](modules/17-notifications.md)** | In-app bell, Expo push, device registration, scheduled sends | all | `/notifications` | `crm/notifications/`, `settings/notifications` |
| 18 | **[Exports](modules/18-exports.md)** | Async CSV/XLSX/JSON export jobs with progress and retry | all | `/exports` | `settings/export-jobs` |
| 19 | **[Audit & Settings](modules/19-audit-settings.md)** | Audit trail, app settings, profile, privacy, storage, help | A · M (audit) · all (settings) | `/audit-logs` | `app/(tabs)/settings/` |
| 20 | **[Platform Jobs](modules/20-platform-jobs.md)** | Cron, worker processes, POS sync endpoints, raw staging tables, health | system | `/sync`, `/health` | — |

**Legend:** A = `ADMIN`, M = `STORE_MANAGER`, all = all three roles.
"Roles" is the coarse answer — the exact per-endpoint matrix is in
[03-Role-Flows.md §3.5](03-Role-Flows.md#35-full-permission-matrix).

---

## 2.3 Features at a glance, by module

### 01 · Auth & Identity
Email-OTP signup · resend OTP · confirm registration · login (JWT access + refresh) ·
forgot password via OTP · resend reset OTP · verify reset OTP · set new password ·
change password while signed in · refresh token · logout · rate limiting on every auth call.

### 02 · Stores
Create branch (ADMIN) · list branches · view branch profile · edit branch (ADMIN or that store's
manager) · soft-delete · list deactivated · reactivate · permanent delete (ADMIN) ·
view that store's staff · set / view / test / clear per-store WhatsApp credentials ·
export store list.

### 03 · Users & Staff
Create staff with role + store posting · list all users (ADMIN) · list users of one store ·
view user profile · edit user · soft-delete · list deactivated (ADMIN) · reactivate ·
permanent delete · view and edit own profile (`/users/me`) · export user list.

### 04 · New Phone Inventory
Add a phone with its base variant · add/edit/remove RAM-storage-colour variants with their own
price, stock and low-stock threshold · attach a full spec sheet · attach company and shop discounts ·
browse and search the catalogue · phone profile with every variant · live availability status ·
low-stock alerts · out-of-stock view · brand counts · filter by brand · soft-delete ·
permanent delete (ADMIN) · analytics by date, date range, status and store · export.

### 05 · Old Phone / Trade-In
Capture IMEI (unique) · capture brand, model, RAM, storage, colour, condition · upload photos ·
record up to four third-party valuation forms and a reference price · save as draft and resume ·
submit for pricing · **assign a price range** `pricingMin`/`pricingMax` (ADMIN/MANAGER) ·
revise that price (ADMIN/MANAGER) · finalise the purchase with final price, ID documents, receipt,
accessories and payment proof · browse purchased stock · filter by brand · live status ·
purchase analytics · export all / export purchased only.

### 06 · Other Inventory
Nine accessory types (airbuds, charger, case, screen protector, headphones, speaker, power bank,
cable, other) · brand/model/description/price · stock, sold count, low-stock threshold ·
photos and free-form attribute spec · sell through the same sale wizard ·
analytics by date, date range, status and store.

### 07 · Sales & Billing
Four-step guided sale (Customer → Inventory → Payment → Success) · sell new phones, old phones or
accessories · multiple quantities · apply an approved discount · payment by CARD (with card details),
UPI (with UPI id) or CASH · bulk sale creation per inventory type · sale list with filters ·
sale profile · edit a sale · void (soft-delete) · permanent delete (ADMIN) · export ·
sales analytics: total, by date, by month, by store, by brand, by all brands, by employee,
summary, trends.

### 08 · Discount Approval
Raise a request against a specific variant with original and requested price, customer and reason ·
optional expiry · list and filter requests · request profile · edit a pending request ·
**decide**: approve, modify the price, or reject with a comment (ADMIN/MANAGER) ·
records who decided and when · soft-delete · permanent delete (ADMIN) ·
look up the active discount for an inventory item.

### 09 · Customers
Create and edit customer profiles · unique phone number · address, city, district, state, pin ·
preferred payment method and bank · tags · `CUSTOMER` or `DEALER` role · separate identity record
for Aadhaar and PAN with image uploads · activity timeline (calls, visits, messages, purchases) ·
customer journeys (post-purchase sequences) with scheduled steps and completion ·
soft-delete · permanent delete (ADMIN) · export.

### 10 · Leads
Create a lead from a walk-out or any of nine sources · 7-stage pipeline
(`NEW_LEAD → CONTACTED → INTERESTED → QUALIFIED → PROPOSAL_SENT → WON / LOST`) ·
interested brand/model/colour/variant · budget range and notes · purchase timeline ·
decision-maker flag · qualification notes · win and loss reasons · owner assignment ·
**lead score** with historical snapshots · recompute one score or a batch ·
**recommendations** (CALL_NOW, SEND_OFFER, SCHEDULE_VISIT, PRICE_DROP_ALERT, NURTURE) with
act/dismiss · lead notes · set next follow-up · stage transition timestamps · bulk import with
dedup · export · automation sweep (ADMIN/MANAGER) · soft-delete · permanent delete (ADMIN).

### 11 · Follow-ups
Schedule a follow-up against a customer and optionally a lead · assign to a colleague ·
type and note · today's queue · overdue queue · missed queue · per-employee queue ·
summary counts · mark done · reschedule · auto-escalation by cron every 10 minutes ·
export · permanent delete (ADMIN).

### 12 · Campaigns · Templates · WhatsApp
Build a campaign with title, message, offer link and media · pick a channel
(WhatsApp / push / email) · attach an approved WhatsApp template · add recipients explicitly or by
filter · preview the audience a filter would reach · schedule or send now ·
lifecycle `DRAFT → SCHEDULED → SENDING → SENT / FAILED / CANCELLED` ·
per-recipient delivery state `PENDING → SENT → DELIVERED → READ / FAILED` with failure reason and
retry count · campaign recommendations · export ·
**message templates**: header/body/footer/buttons, variables with sample values, language,
category (MARKETING / UTILITY / AUTHENTICATION), preview, duplicate,
approval lifecycle `DRAFT → PENDING_APPROVAL → APPROVED / REJECTED` with rejection reason ·
inbound WhatsApp webhook (public) that links replies back to the customer ·
one-off and scheduled offer notifications.

### 13 · CRM Intelligence
Read and write the scoring/automation rule config, scoped `GLOBAL` or per `STORE`
(write: ADMIN/MANAGER) · funnel analytics across the lead pipeline ·
CRM analytics overview summary · export that overview · campaign recommendation preview.

### 14 · Quotes · Reservations · Waitlists
**Quotes** — numbered quote against a customer and optionally a lead, with unit price, quantity,
discount, total, payment method and link, validity date, and timestamps for shared / viewed /
accepted / converted. **Reservations** — hold a specific variant for a customer until
`reservedUntil`, then convert it straight into a sale. **Waitlists** — register interest in a
brand/model with a budget range when it is out of stock, and record the match when stock arrives.

### 15 · Dashboards & Analytics
One `/dashboard/admin` endpoint with six opt-in sections (`kpis`, `analytics`, `recentSales`,
`inventory`, `tasks`, `discountRequests`) gated by role · period filters 7d / 30d / 90d / 12m ·
cursor pagination · 45-second in-memory cache with ETag revalidation · pre-aggregated
`DailyStoreSales` and `MonthlyStoreSales` tables with a refresh-task queue and nightly reconcile ·
the full `/salesAnalytics/*` family · per-module analytics for new phones, old phones and accessories.

### 16 · Tasks & Action Center
Tasks with title, description, 4 priorities, status `PENDING → IN_PROGRESS → RESOLVED / REJECTED`,
assignee, due date, admin comment and a link to the entity they came from ·
task board grouped by status · bulk status update · **Action Center**: a single list of everything
needing attention, built live from discount approvals, overdue follow-ups, stale leads,
expiring reservations, waitlist matches, campaign drafts, failed exports and retention-due customers ·
**ops rules** that set the SLA hours for each of those (ADMIN/MANAGER) ·
automation sweep every 30 minutes that raises notifications and tasks for anything past SLA.

### 17 · Notifications
In-app notification list with unread count and read-all · four channels
(`IN_APP`, `PUSH`, `EMAIL`, `WHATSAPP`) · four priorities · Expo push device registration and
unregistration · scheduled notifications dispatched every minute ·
per-device delivery records · 60-second unread polling in the tab bar.

### 18 · Exports
Queue an export of any supported dataset in CSV, XLSX or JSON ·
status `QUEUED → PROCESSING → COMPLETED / FAILED` with a progress percentage and row count ·
file written to Supabase Storage and served by signed URL · retry a failed job ·
delete a job · rate-limited · processed by a dedicated worker.

### 19 · Audit & Settings
Audit log of create/update/delete actions with entity, actor, IP address, priority and JSON detail
(ADMIN/MANAGER) · 12 settings screens: profile, edit profile, notifications, privacy,
privacy policy, terms, storage, export jobs, action center, help, about.

### 20 · Platform Jobs
Four cron schedules · four worker processes · `POST /sync/inventory` and `POST /sync/sales` for
POS ingestion into the `RawInventory` and `RawSales` staging tables ·
health, readiness, liveness and metrics endpoints (including Prometheus format).

---

## 2.4 Core data model

The 44 models in full are in each module file; this is the spine — the entities that most of the
others hang off.

```mermaid
erDiagram
    STORE ||--o{ USER : employs
    STORE ||--o{ NEWPHONE : stocks
    STORE ||--o{ OLDPHONE : holds
    STORE ||--o{ OTHERINVENTORY : stocks
    STORE ||--o{ SALE : records
    STORE ||--o{ DISCOUNTREQUEST : receives
    STORE ||--o{ CAMPAIGN : runs
    STORE ||--o{ TASK : owns

    USER ||--o{ SALE : "sells as employee"
    USER ||--o{ OLDPHONE : "adds / buys"
    USER ||--o{ DISCOUNTREQUEST : raises
    USER ||--o{ LEAD : owns
    USER ||--o{ TASK : "creates / is assigned"
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ USERDEVICE : "registers push"
    USER ||--o{ EXPORTJOB : queues

    CUSTOMER ||--o| CUSTOMERIDENTITY : "Aadhaar + PAN"
    CUSTOMER ||--o{ SALE : buys
    CUSTOMER ||--o{ LEAD : "is interested"
    CUSTOMER ||--o{ FOLLOWUP : "is contacted"
    CUSTOMER ||--o{ OLDPHONE : "sells device"
    CUSTOMER ||--o{ QUOTE : "is quoted"
    CUSTOMER ||--o{ CUSTOMERACTIVITY : "timeline"
    CUSTOMER ||--o{ CUSTOMERJOURNEY : "post-purchase"
    CUSTOMER ||--o{ CAMPAIGNRECIPIENT : "is messaged"

    NEWPHONE ||--o{ PHONEVARIANT : "RAM / storage / colour"
    NEWPHONE ||--o| PHONESPEC : "spec sheet"
    PHONEVARIANT ||--o{ DISCOUNTREQUEST : "is discounted"
    PHONEVARIANT ||--o{ SALE : "is sold as"
    PHONEVARIANT ||--o{ LEAD : "is wanted"
    DISCOUNT ||--o{ PHONEVARIANT : prices
    DISCOUNT ||--o{ SALE : applied

    LEAD ||--o{ FOLLOWUP : schedules
    LEAD ||--o{ LEADSCORESNAPSHOT : "score history"
    LEAD ||--o{ LEADRECOMMENDATION : "next best action"
    LEAD ||--o{ QUOTE : "is quoted"
    LEAD ||--o{ INVENTORYRESERVATION : holds
    LEAD ||--o{ INVENTORYWAITLIST : waits

    CAMPAIGN ||--o{ CAMPAIGNRECIPIENT : targets
    CAMPAIGN ||--o{ WHATSAPPMESSAGELOG : "delivery log"
    MESSAGETEMPLATE ||--o{ CAMPAIGN : "is used by"
    MESSAGETEMPLATE ||--o{ SCHEDULEDNOTIFICATION : "is used by"

    SALE ||--o{ CUSTOMERJOURNEY : triggers
    SALE ||--o{ QUOTE : "converted from"
    INVENTORYRESERVATION }o--|| SALE : "converts to"
```

---

**Next:** [03-Role-Flows.md](03-Role-Flows.md) — what each role can do, and how their day flows.
