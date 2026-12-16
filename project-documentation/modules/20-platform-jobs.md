# 20 · Platform Jobs — Cron, Workers, Sync & Health

**Purpose.** Everything that runs without a user: scheduled work, queue processors, POS ingestion,
and the endpoints that tell you the system is alive.

**Roles.** System — no app UI.

**API prefix.** `/api/v1/sync`, `/api/v1/health`

---

## Features

### Cron — inside the API process (`backend/src/cron/index.ts`)

| Cron | Schedule | Work |
|---|---|---|
| `* * * * *` | every minute | `processScheduledNotifications()` · `processPendingSalesSummaryRefreshTasks(120)` |
| `*/10 * * * *` | every 10 minutes | `processMissedFollowUps()` |
| `*/30 * * * *` | every 30 minutes | `runOpsAutomation()` once per store, for every active ADMIN/STORE_MANAGER with a `storeId` (`distinct: ['storeId']`) |
| `30 1 * * *` | daily 01:30 | `runNightlyLeadScoreBackfill(500)` · `runNightlySalesSummaryReconcile()` |

`startCrons()` / `stopCrons()` control the lot.

### Workers — separate processes

| Worker | Start command | Path | Does |
|---|---|---|---|
| Notifications | `bun run worker:notification` | `workers/notifications/` | Resolves recipients, dispatches Expo push, writes `NotificationDelivery` |
| WhatsApp (Meta) | `bun run worker:whatsapp` | `workers/whatsapp/` | Meta Cloud API client, dispatcher and its own rate limiter |
| Gupshup | — | `workers/gupshup/` | Alternative WhatsApp provider: client, dispatcher, types |
| Exports | — | `workers/exports/` | Drains the `ExportJob` queue, writes files to Supabase |

`bun run dev:all` / `bun run start:all` run the API plus the notification and WhatsApp workers.

### POS sync
- `POST /sync/inventory` → `RawInventory`
- `POST /sync/sales` → `RawSales`

These land third-party point-of-sale data in staging tables keyed by the POS's own identifiers
(`itemID`, `branchRef`, `itemCode`, `mrpRef`), with an optional `storeId` mapping.

| Table | Shape |
|---|---|
| `RawInventory` | `branchMRPID` · `itemID` · `itemCode` · `itemName` · `mrpRef` · `branchRef` · `branchName` · `gstRate` · `brand` · `category` · `features` · `currentStock` · `storeId` — unique on `[itemID, branchRef]` |
| `RawSales` | `tranType` · `entryTime` · `branchMRPID` · `itemID` · `itemCode` · `mrpRef` · `branchRef` · `customerName` · `customerAddress` · `city` · `gstin` · `amount` · `gstAmount` · `discountAmount` · `billNetAmount` · `quantity` · `inventoryItemCode` · `storeId` |

### Health & metrics
`GET /api/v1/health` · `/health/ready` · `/health/live` · `/health/metrics` ·
`/health/metrics/prom` (Prometheus format). All public.
`services/metricsService.ts` tracks dashboard cache hits and misses among other counters.

### Middleware stack
`backend/src/middlewares/` — `rateLimiter` · `correlationId` · `ipExtractor` · `requestMetrics` ·
`timeout` · `validateRequest` · `auth` · `errorHandler` · `notFound`.
Security hardening: `helmet`, `hpp`, `cors`, `compression`, `cookie-parser`, CSP config
(`configs/csp.ts`).

## API endpoints

| Method | Path | Auth |
|---|---|---|
| POST | `/sync/inventory` | **none** |
| POST | `/sync/sales` | **none** |
| GET | `/health` · `/health/ready` · `/health/live` · `/health/metrics` · `/health/metrics/prom` | public (intentional) |

## Flow

```mermaid
flowchart TB
    subgraph API["API process"]
        direction TB
        C1["every 1 min<br/>scheduled notifications<br/>+ drain up to 120 summary-refresh tasks"]
        C2["every 10 min<br/>processMissedFollowUps()"]
        C3["every 30 min<br/>runOpsAutomation() per store"]
        C4["daily 01:30<br/>lead-score backfill (500)<br/>+ sales-summary reconcile"]
    end

    DB[("PostgreSQL")]
    C1 --> DB
    C2 --> DB
    C3 --> DB
    C4 --> DB

    subgraph WORK["Worker processes"]
        W1["worker: notifications"]
        W2["worker: whatsapp (Meta)"]
        W3["worker: gupshup"]
        W4["worker: exports"]
    end
    DB <--> W1
    DB <--> W2
    DB <--> W3
    DB <--> W4
    W1 --> EXPO["Expo Push"]
    W2 --> META["Meta Cloud API"]
    W3 --> GS["Gupshup"]
    W4 --> SB["Supabase Storage"]

    subgraph SYNC["POS ingestion — no auth"]
        POS["Shop POS system"] -->|"POST /sync/inventory"| RI[("RawInventory")]
        POS -->|"POST /sync/sales"| RS[("RawSales")]
    end
    RI --> DB
    RS --> DB

    subgraph OBS["Observability — public"]
        H1["/health · /ready · /live"]
        H2["/health/metrics · /metrics/prom"]
    end
    API --> H1
    API --> H2
```

## Notes & gaps

- ⚠️ **`POST /sync/inventory` and `POST /sync/sales` have no authentication of any kind.**
  `syncRoute.ts` imports no `authenticate` or `authorize`, and the controller has no API-key or
  header check. Anyone who can reach the API can write to `RawInventory` and `RawSales`. This is the
  single most significant finding in this documentation —
  see [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- **Cron runs in the API process.** With more than one API instance, every instance runs every
  schedule — the 30-minute ops sweep, the lead-score backfill and the summary reconcile would all
  run N times. There is no leader election or distributed lock.
- **The raw tables are staging only.** Nothing in the codebase promotes `RawInventory` / `RawSales`
  rows into `NewPhone`, `PhoneVariant` or `Sale` — the ETL step either runs elsewhere or is not
  built yet.
- **Workers are not supervised by the API.** If one dies, the API keeps serving and the relevant
  queue silently backs up; `/health` does not report worker liveness.
- The original `Docs/` mention a 12-hour inventory refresh cron (Phase-5 Day 4). The shipped
  schedules are different and finer-grained.
