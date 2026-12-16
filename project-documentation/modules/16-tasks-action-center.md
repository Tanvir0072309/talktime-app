# 16 · Tasks & Action Center

**Purpose.** One place that answers "what needs attention right now", assembled automatically from
every module, with configurable SLAs.

**Roles.** Action Center: all three · **Task board and ops rules: ADMIN and STORE_MANAGER only**.

**API prefix.** `/api/v1/admin-tasks`, `/api/v1/tasks`, `/api/v1/ops`
**Frontend.** `admin-home/Tasks`, `manager-home/Tasks`, `settings/action-center`

---

## Features

### Tasks
- Title, description, four priorities (`LOW` · `MEDIUM` · `HIGH` · `CRITICAL`)
- Status `PENDING → IN_PROGRESS → RESOLVED | REJECTED`
- Assignee (`assignedToId`) and author (`createdById`), a `dueDate`, an `adminComment`
- A link back to where it came from: `relatedEntity` + `relatedId`
- **Task board** grouped by status · **bulk status update** · delete
- Anyone can **create** a task (`POST /tasks/add`); only ADMIN/MANAGER can list, update, resolve or delete

### Action Center — the live list
`GET /ops/action-center` assembles, on every call, everything currently past its SLA or needing a
human. The item types built by `services/opsService.ts`:

| Item type | Raised when |
|---|---|
| `DISCOUNT_APPROVAL` | A discount request has been pending too long |
| `FOLLOW_UP_OVERDUE` | A follow-up slipped past its escalation window |
| `STALE_LEAD` | A lead has had no activity |
| `RESERVATION_EXPIRING` | A held reservation is about to lapse |
| `WAITLIST_MATCH` | Stock arrived that matches an open waitlist entry |
| `CAMPAIGN_REVIEW` | A campaign has sat in draft too long |
| `EXPORT_RETRY` | An export job failed and can be retried |
| `RETENTION_DUE` | A customer is due a retention touch |
| `TASK` | An open task |
| `NOTIFICATION` | An unread notification needing action |

Items are ranked by a priority weight (`HIGH` 3 · `MEDIUM` 2 · …).

### Ops rules — the SLA thresholds
`GET /ops/rules` reads them; `PUT /ops/rules` writes them (ADMIN/MANAGER), per store.

| Rule | Default | Governs |
|---|---|---|
| `discountApprovalHours` | **4 h** | How long a discount request may sit pending |
| `followUpEscalationMinutes` | **30 min** | How late a follow-up may be before escalating |
| `leadResponseHours` | **4 h** | First response to a new lead |
| `staleLeadHours` | **24 h** | No-activity window before a lead is stale |
| `reservationExpiringHours` | **12 h** | Warning window before a reservation lapses |
| `campaignDraftHours` | **24 h** | How long a campaign may stay in draft |
| `retentionDueHours` | **24 h** | Retention-touch window |

Each is bounded by the Zod schema (`schemas/opsSchema.ts`) — e.g. `discountApprovalHours` must be
1–168, `campaignDraftHours` 1–720.

### Automation
- `POST /ops/automation/run` — run the sweep on demand (all roles)
- **Every 30 minutes**, `cron/index.ts` runs `runOpsAutomation()` once per store for every active
  ADMIN/STORE_MANAGER with a store posting. The sweep creates notifications and tasks for anything
  past SLA, without duplicating ones it already raised (`createNotificationIfMissing`).

## Screens

| Screen | Path |
|---|---|
| Task board (admin) | `app/(tabs)/admin-home/Tasks.tsx` |
| Task board (manager) | `app/(tabs)/manager-home/Tasks.tsx` |
| Action Center | `app/(tabs)/settings/action-center.tsx` |
| Add an action | `app/modal/add_action.tsx` |
| Pending-task badge | `app/(tabs)/_layout.tsx:125-150` — polls every 60 s, ADMIN/MANAGER only |

Task components live in `frontend/components/tasks/`.

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/admin-tasks` | ✅ | ✅ | ⛔ |
| GET | `/admin-tasks/board` | ✅ | ✅ | ⛔ |
| PATCH | `/admin-tasks/bulk` | ✅ | ✅ | ⛔ |
| PATCH | `/admin-tasks/:id` | ✅ | ✅ | ⛔ |
| DELETE | `/admin-tasks/:id` | ✅ | ✅ | ⛔ |
| POST | `/tasks/add` | ✅ | ✅ | **✅** |
| GET | `/tasks` · `/tasks/:id` | ✅ | ✅ | ⛔ |
| PATCH | `/tasks/:id` · `/tasks/resolve/:id` | ✅ | ✅ | ⛔ |
| DELETE | `/tasks/:id` | ✅ | ✅ | ⛔ |
| GET | `/ops/action-center` | ✅ | ✅ | ✅ |
| GET | `/ops/rules` | ✅ | ✅ | ✅ |
| POST | `/ops/automation/run` | ✅ | ✅ | ✅ |
| **PUT** | **`/ops/rules`** | ✅ | ✅ | **⛔** |

## Data model

**`Task`** — `title` · `description` · `priority` · `status` · `createdById` · `assignedToId` ·
`storeId` · `relatedEntity` · `relatedId` · `dueDate` · `resolvedAt` · `adminComment` · `isActive`.

Indexed on `[storeId, status, isActive, createdAt]` and `[relatedEntity, relatedId]` — the second
is what stops the automation sweep raising the same task twice.

Ops rules are **not a dedicated model** — they are stored as JSON and read through
`getOpsRulesForStore()` / `updateOpsRulesForStore()` in `services/opsService.ts`.

## Flow

### Task lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: created manually or by the ops sweep
    PENDING --> IN_PROGRESS: someone picks it up
    PENDING --> REJECTED: not actually needed
    IN_PROGRESS --> RESOLVED: done (resolvedAt + adminComment)
    IN_PROGRESS --> REJECTED: can't or won't
    IN_PROGRESS --> PENDING: handed back
    RESOLVED --> [*]
    REJECTED --> [*]
    note right of PENDING
        PENDING + IN_PROGRESS feed the
        tab-bar badge, polled every 60 s
    end note
```

### How the Action Center fills

```mermaid
flowchart TB
    subgraph RULES["Ops rules (per store, ADMIN/MANAGER)"]
        R["discountApprovalHours 4h · followUpEscalationMinutes 30m<br/>leadResponseHours 4h · staleLeadHours 24h<br/>reservationExpiringHours 12h · campaignDraftHours 24h<br/>retentionDueHours 24h"]
    end

    subgraph SRC["Live sources, read on every call"]
        S1["DiscountRequest — PENDING"]
        S2["FollowUp — overdue"]
        S3["Lead — no recent activity"]
        S4["InventoryReservation — near reservedUntil"]
        S5["InventoryWaitlist — matched"]
        S6["Campaign — DRAFT"]
        S7["ExportJob — FAILED"]
        S8["Customer — retention due"]
        S9["Task — open"]
        S10["Notification — unread"]
    end

    R --> BUILD["buildActionCenter(user)<br/>GET /ops/action-center"]
    S1 & S2 & S3 & S4 & S5 --> BUILD
    S6 & S7 & S8 & S9 & S10 --> BUILD
    BUILD --> RANK["Rank by priority weight<br/>HIGH 3 · MEDIUM 2 · LOW 1"]
    RANK --> UI["📱 Action Center screen"]

    subgraph AUTO["Automation"]
        CR["Every 30 min, per store:<br/>runOpsAutomation()"]
        CR --> CHK{"Past SLA?"}
        CHK -->|yes| MK["createNotificationIfMissing()<br/>+ raise a Task"]
        CHK -->|no| NO["Nothing to do"]
    end
    R --> CR
    MK --> S9
    MK --> S10
```

## Notes & gaps

- **The Action Center is computed, not stored.** Every call rebuilds the list from live data, so
  there is nothing to go stale — but it is also one of the heaviest endpoints in the product.
- **Employees see the Action Center but cannot work the task board.** They can create a task and
  read their action items; updating, resolving and deleting tasks is ADMIN/MANAGER only. In practice
  an employee's action items are things they act on in the originating module.
- **Two overlapping task routers.** `/admin-tasks` (board, bulk) and `/tasks` (CRUD) both operate on
  the same `Task` model with slightly different role rules — `POST /tasks/add` is the one endpoint
  employees may call.
- **Ops rules have no UI of their own in the task screens** — they are edited from
  `crm/dashboard/rules.tsx` alongside the CRM rule config.
- The original `Docs/` Phase 5 asked for *"Pending Admin Actions"* with auto-flagging of overdue
  items (>48 h). The code implements this with per-store configurable SLAs that are **tighter** than
  48 hours by default.
