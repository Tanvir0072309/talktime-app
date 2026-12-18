# TalkTime | System architecture

## System architecture

One Expo app talks to one Express API, which owns one PostgreSQL database. Everything else is a
side service the API calls out to. There is **no separate web admin** — admins use the same mobile
app with a different tab set.

```mermaid
flowchart TB
    subgraph client[" Client — Expo / React Native"]
        UI["expo-router screens<br/>app/(tabs)/ · app/auth/"]
        CTX["AuthContext<br/>token + role + storeId"]
        SVC["services/*.service.ts<br/>typed API clients"]
        UI --> CTX --> SVC
    end

    subgraph api[" Express API — /api/v1"]
        MW["Middleware chain<br/>rateLimit · correlationId · authenticate · authorize · validateRequest"]
        RT["29 route groups<br/>routes/index.ts"]
        CTRL["34 controllers"]
        BIZ["Services<br/>crm/ · ops · export · audit · salesSummary"]
        MW --> RT --> CTRL --> BIZ
    end

    subgraph jobs[" Background"]
        CRON["node-cron<br/>4 schedules, in-process"]
        W1["worker: notifications"]
        W2["worker: whatsapp"]
        W3["worker: gupshup"]
        W4["worker: exports"]
    end

    DB[("PostgreSQL<br/>Prisma · 44 models")]
    CACHE["In-memory dashboard cache<br/>Map + ETag, 45s TTL"]

    subgraph ext[" External services"]
        SB["Supabase Storage<br/>phone photos · ID docs · exports"]
        EXPO["Expo Push<br/>device notifications"]
        WA["WhatsApp<br/>Meta Cloud API + Gupshup"]
        SMTP["SMTP / Nodemailer<br/>OTP + onboarding email"]
    end

    SVC -->|"HTTPS + Bearer JWT"| MW
    SVC -->|"signed upload/read URL"| SB
    BIZ --> DB
    BIZ --> CACHE
    BIZ --> SB
    CRON --> DB
    W1 --> DB
    W1 --> EXPO
    W2 --> WA
    W3 --> WA
    W4 --> DB
    W4 --> SB
    BIZ --> SMTP
    WA -->|"inbound webhook<br/>POST /webhooks/whatsapp (public)"| MW
```

**Reading the diagram**

| Piece | Where it lives | Note |
|---|---|---|
| Screens | `frontend/app/**` | File-based routes; the folder name *is* the URL |
| API clients | `frontend/services/*.service.ts` | All go through `services/core/request.ts` |
| Middleware | `backend/src/middlewares/` | Order matters — see §1.2 |
| Routes | `backend/src/routes/index.ts` | 29 `app.use()` calls, all under `/api/v1` |
| Cron | `backend/src/cron/index.ts` | Runs **inside** the API process |
| Workers | `backend/src/workers/*/index.ts` | Separate processes (`bun run worker:*`) |
| Dashboard cache | `backend/src/services/dashboardCacheService.ts` | A plain `Map`, **not Redis** — see gap analysis |

---

## Core data model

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

## Cross-module event flow

Modules do not call each other directly. They emit one of nine events; the notification and task
machinery picks them up and fans them out.

```mermaid
flowchart TB
    subgraph src["Emitting modules"]
        DR["Discount approval"]
        OP["Old phone / trade-in"]
        FU["Follow-ups"]
        SA["Sales"]
        INV["Inventory"]
    end

    subgraph ev["events/eventTypes.ts — 9 event types"]
        E1["DISCOUNT_REQUEST_CREATED"]
        E2["DISCOUNT_REQUEST_UPDATED"]
        E3["OLD_PHONE_PRICE_REQUESTED"]
        E4["OLD_PHONE_SALE_REQUESTED"]
        E5["FOLLOW_UP_CREATED"]
        E6["FOLLOW_UP_OVERDUE"]
        E7["SALE_COMPLETED"]
        E8["INVENTORY_ADDED"]
    end

    DR --> E1 & E2
    OP --> E3 & E4
    FU --> E5 & E6
    SA --> E7
    INV --> E8

    E1 & E2 & E3 & E4 & E5 & E6 & E7 & E8 --> FAN["NotificationEvent queue<br/>+ recipientResolver"]

    FAN --> N1["In-app Notification<br/>bell badge"]
    FAN --> N2["Expo push<br/>worker: notifications"]
    FAN --> N3["Task / AdminTask<br/>action center item"]
    FAN --> N4["WhatsApp message<br/>worker: whatsapp / gupshup"]

    E7 --> ROLL["salesSummaryService<br/>DailyStoreSales + MonthlyStoreSales"]
    E7 --> CJ["CustomerJourney<br/>post-purchase sequence"]
```

**Source:** `backend/src/events/eventTypes.ts`, `backend/src/events/eventEmitter.ts`,
`backend/src/workers/notifications/recipientResolver.ts`.

---

## Background work

Two distinct mechanisms, often confused:

**A · Cron inside the API process** (`backend/src/cron/index.ts`) — starts with the server.

| Schedule | Cron | Does |
|---|---|---|
| Every minute | `* * * * *` | `processScheduledNotifications()` · `processPendingSalesSummaryRefreshTasks(120)` |
| Every 10 minutes | `*/10 * * * *` | `processMissedFollowUps()` — flags follow-ups whose date has passed |
| Every 30 minutes | `*/30 * * * *` | `runOpsAutomation()` once per store, for every active `ADMIN`/`STORE_MANAGER` with a store |
| Daily 01:30 | `30 1 * * *` | `runNightlyLeadScoreBackfill(500)` · `runNightlySalesSummaryReconcile()` |

**B · Standalone worker processes** — started separately (`bun run worker:notification` etc.).

| Worker | Path | Does |
|---|---|---|
| notifications | `workers/notifications/` | Resolves recipients, dispatches Expo push, records `NotificationDelivery` |
| whatsapp | `workers/whatsapp/` | Meta Cloud API send + its own rate limiter |
| gupshup | `workers/gupshup/` | Gupshup send path (alternative WhatsApp provider) |
| exports | `workers/exports/` | Drains the `ExportJob` queue, writes CSV/XLSX/JSON to Supabase |

```mermaid
flowchart LR
    subgraph proc["API process"]
        CR1["every 1 min<br/>scheduled notifications<br/>+ sales-summary refresh"]
        CR2["every 10 min<br/>missed follow-ups"]
        CR3["every 30 min<br/>ops automation, per store"]
        CR4["daily 01:30<br/>lead-score backfill<br/>+ summary reconcile"]
    end
    subgraph wp["Separate processes"]
        WN["worker: notifications<br/>→ Expo Push"]
        WW["worker: whatsapp<br/>→ Meta Cloud API"]
        WG["worker: gupshup<br/>→ Gupshup"]
        WE["worker: exports<br/>→ Supabase Storage"]
    end
    DB[("PostgreSQL")]
    CR1 --> DB
    CR2 --> DB
    CR3 --> DB
    CR4 --> DB
    DB --> WN & WW & WG & WE
```

> **Operational note:** if the worker processes are not running, the app still works — notifications
> queue up in the database and WhatsApp messages stay `PENDING`. Nothing errors visibly, which makes
> "messages aren't sending" a worker-liveness question first.

---

## Deployment checks

The Expo client and API have separate release cycles. Keep the API base URL aligned with the installed client. Apply Prisma migrations before starting a release that depends on new columns. Check the API readiness endpoint and the notification, WhatsApp and export workers separately. Confirm store scope with accounts from distinct stores before releasing a new report. Review pending jobs before replaying deliveries.
