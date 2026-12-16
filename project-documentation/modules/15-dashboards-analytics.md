# 15 · Dashboards & Analytics

**Purpose.** Answer "how are we doing" for whichever slice of the business the caller is allowed to
see, fast enough to open on a phone.

**Roles.** All three — but **which sections you get depends on your role**.

**API prefix.** `/api/v1/dashboard`, `/api/v1/salesAnalytics`
**Frontend.** `admin-home/Dashboard`, `admin-home/Analytics`, `manager-home/*`, `employee-home`

---

## Features

### One endpoint, six opt-in sections
`GET /dashboard/admin?include=kpis,analytics,...` returns only the sections asked for.
The allowed set is gated by role (`dashboardController.ts:25-29`):

| Section | ADMIN | STORE_MANAGER | EMPLOYEE | Contains |
|---|:--:|:--:|:--:|---|
| `kpis` | ✅ | ✅ | ✅ | Headline numbers — revenue, sale count, stock totals |
| `analytics` | ✅ | ✅ | **⛔** | Charts — trends and breakdowns |
| `recentSales` | ✅ | ✅ | ✅ | The latest sales, cursor-paginated |
| `inventory` | ✅ | ✅ | ✅ | New-phone, old-phone and accessory counts |
| `tasks` | ✅ | ✅ | **⛔** | Pending and in-progress tasks |
| `discountRequests` | ✅ | ✅ | **⛔** | Pending approvals |

Default when `include` is omitted: `kpis, analytics`. An invalid section name returns a 400 naming it.

### Period filters & pagination
- Periods: `7d` · `30d` · `90d` · `12m` (default `30d`)
- Cursor pagination on list sections, default 10 rows, maximum 25

### Caching
- A 45-second in-memory cache keyed by role, store, includes and period
- **ETag revalidation** — an unchanged payload returns `304`, so the app refreshes cheaply
- Cache hits and misses are counted in `metricsService` and exposed on `/health/metrics`
- Slow-query warnings at 300 ms, critical at 1000 ms

### Pre-aggregated rollups
Rather than scanning `Sale` for every chart, the system maintains:
- **`DailyStoreSales`** — unique on `[storeId, salesDate, inventoryType]`
- **`MonthlyStoreSales`** — unique on `[storeId, yearMonth, inventoryType]`
- **`SalesSummaryRefreshTask`** — a queue of stores/dates needing recalculation, drained every
  minute (up to 120 at a time), with a nightly reconcile at 01:30 to catch anything missed

### The full analytics family
`/salesAnalytics/*` — total, by date, by month, by store, by brand, by all brands, by employee,
summary, trends (ADMIN and STORE_MANAGER only).
Per-module analytics also exist for [new phones](04-new-phone-inventory.md),
[old phones](05-old-phone-tradein.md) and [accessories](06-other-inventory.md).

## Screens

| Screen | Path |
|---|---|
| Admin home (KPIs + badge) | `app/(tabs)/admin-home/index.tsx` |
| Admin dashboard | `app/(tabs)/admin-home/Dashboard.tsx` |
| Admin analytics | `app/(tabs)/admin-home/Analytics.tsx` |
| Manager home | `app/(tabs)/manager-home/index.tsx` |
| Manager dashboard | `app/(tabs)/manager-home/Dashboard.tsx` |
| Manager analytics | `app/(tabs)/manager-home/Analytics.tsx` |
| Employee home | `app/(tabs)/employee-home.tsx` |
| Sales analysis | `app/(tabs)/sales/analysis.tsx` |
| CRM analysis | `app/(tabs)/crm/dashboard/analysis.tsx` |

Chart components live in `frontend/components/dashboard/`.

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/dashboard/admin` | ✅ 6 sections | ✅ 6 sections | ✅ 3 sections |
| GET | `/salesAnalytics/*` (9 read endpoints) | ✅ | ✅ | ⛔ |
| POST | `/salesAnalytics/export` | ✅ | ✅ | ✅ |

See [07 · Sales & Billing](07-sales-billing.md#sales-analytics) for the full analytics list.

## Data model

| Model | Purpose |
|---|---|
| `DailyStoreSales` | `storeId` × `salesDate` × `inventoryType` → `totalSales`, `totalQuantity`, `totalRevenue` |
| `MonthlyStoreSales` | the same, by `yearMonth` |
| `SalesSummaryRefreshTask` | `storeId` · `salesDate` · `status` · `attempts` · `error` — the recalculation queue |

Read through `services/salesSummaryService.ts`
(`querySummaryDailyRows`, `querySummaryMonthlyRows`).

## Flow

```mermaid
flowchart TD
    REQ["GET /dashboard/admin?include=...&period=30d"] --> ROLE["Resolve role + scopedStoreId"]
    ROLE --> FILTER["Drop any include the role may not have<br/>EMPLOYEE → kpis, recentSales, inventory"]
    FILTER --> KEY["Cache key = role + store + includes + period"]
    KEY --> HIT{"Cache hit<br/>(< 45 s old)?"}

    HIT -->|"yes, ETag matches"| C304["304 Not Modified<br/>cacheHit++"]
    HIT -->|"yes"| C200["200 from cache<br/>cacheHit++"]
    HIT -->|no| BUILD["cacheMiss++ → build the payload"]

    BUILD --> SRC{"Per section"}
    SRC -->|kpis| K["Read DailyStoreSales / MonthlyStoreSales<br/>(pre-aggregated, fast)"]
    SRC -->|analytics| A["Trend + breakdown queries"]
    SRC -->|recentSales| RS["Sale, cursor-paginated (≤ 25)"]
    SRC -->|inventory| I["Counts: NewPhone · OldPhone · OtherInventory"]
    SRC -->|tasks| T["Task where PENDING / IN_PROGRESS"]
    SRC -->|discountRequests| D["DiscountRequest where PENDING"]

    K & A & RS & I & T & D --> TIME{"Elapsed"}
    TIME -->|"> 1000 ms"| CRIT["🔴 critical slow-query log"]
    TIME -->|"> 300 ms"| WARN["🟡 warn"]
    TIME -->|ok| STORE["Cache with a fresh ETag"]
    CRIT --> STORE
    WARN --> STORE
    STORE --> RESP["200 { success, data }"]

    subgraph KEEP["Keeping the rollups fresh"]
        SALE["A sale is written<br/>event SALE_COMPLETED"] --> Q["SalesSummaryRefreshTask queued"]
        Q --> M1["Every minute: drain up to 120"]
        M1 --> AGG["Recompute DailyStoreSales<br/>+ MonthlyStoreSales"]
        N1["Nightly 01:30: full reconcile"] --> AGG
    end
    AGG -.-> K
```

## Notes & gaps

- **The cache is per process and in memory.** With more than one API instance, each has its own
  cache, so two users can see figures up to 45 seconds apart. The Phase-4 timeline specified Redis;
  the code uses a `Map` (`services/dashboardCacheService.ts:6`). See
  [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- **The route is still called `/dashboard/admin`** even though managers and employees use it.
- **Employees get a deliberately thin dashboard** — no analytics, no tasks, no approvals. Their home
  screen instead shows their own recent sales and the inventory they added.
- **Rollup freshness is eventual.** A sale appears in `recentSales` immediately but in the KPI
  figures only after the next minute's refresh task runs.
