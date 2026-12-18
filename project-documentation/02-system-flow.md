# TalkTime | System flow

## From opening the app to settling a sale

Staff sign in to the shared mobile app. The account role determines navigation, while the active store determines which records are relevant. The journey below follows a walk-in customer through inventory selection, any required discount approval, payment and subsequent follow-up.

## Request lifecycle

Every authenticated call follows the same path. The important step is `authenticate`, which does a
**live database lookup** on each request — so deactivating a user takes effect immediately, without
waiting for their token to expire.

```mermaid
sequenceDiagram
    autonumber
    participant App as  Expo app
    participant RL as rateLimiter
    participant Auth as authenticate
    participant DB as PostgreSQL
    participant Az as authorize([roles])
    participant V as validateRequest (Zod)
    participant C as Controller
    participant S as Service layer

    App->>RL: GET /api/v1/... + Bearer <access token>
    alt over rate limit
        RL-->>App: 429 Too Many Requests
    end
    RL->>Auth: next()
    Auth->>Auth: verifyAccessToken(token)
    alt token missing
        Auth-->>App: 401 "No auth token provided"
    else token invalid / expired
        Auth-->>App: 401 "Invalid Token"
    end
    Auth->>DB: user.findUnique({ id, isActive: true })
    alt user missing or deactivated
        Auth-->>App: 401 "User not found"
    end
    DB-->>Auth: { id, role, storeId }
    Auth->>Az: req.user = { id, role, storeId }
    alt role not in allowed list
        Az-->>App: 403 "Access denied"
    end
    Az->>V: next()
    alt body/query/params fail schema
        V-->>App: 400 validation error
    end
    V->>C: next()
    C->>C: scopedStoreId = role === 'ADMIN' ? null : req.user.storeId
    C->>S: business logic
    S->>DB: Prisma query (store-filtered)
    DB-->>S: rows
    S-->>C: result
    C-->>App: 200 { success: true, data }
```

**Source:** `backend/src/middlewares/auth.ts:16-69`.

**Three things worth knowing**

1. `authenticate` only selects `{ id, role, storeId }` — the JWT is never trusted for the role.
   Changing a user's role in the database changes their access on their very next request.
2. `authorize(roles)` is a **flat allow-list**. There is no hierarchy: `ADMIN` does not inherit
   `STORE_MANAGER` rights automatically — every route names every role it allows.
3. Two public paths skip the chain entirely: `/api/v1/health/*` and `/webhooks/whatsapp`
   (Meta must be able to call it). `POST /api/v1/sync/*` also has **no auth middleware at all** —
   flagged in the implementation limits in Modules and features.

---

## App boot & role routing

The role decides the landing screen *and* the entire visible tab bar. All three roles share one
`Tabs` navigator; tabs are hidden per role by setting `href: null` or `redirect`.

```mermaid
flowchart TD
    START(["App launch"]) --> ROOT["app/_layout.tsx<br/>providers + AuthContext"]
    ROOT --> LOAD{"AuthContext<br/>loading?"}
    LOAD -->|yes| SKEL["FullScreenSkeleton"]
    SKEL --> LOAD
    LOAD -->|no| AUTHED{"isAuthenticated?"}

    AUTHED -->|no| LOGIN["app/auth/login<br/>→ signup · forgot-password · OTP screens"]
    LOGIN -->|"token stored"| AUTHED

    AUTHED -->|yes| TABS["app/(tabs)/_layout.tsx<br/>reads role from context"]
    TABS --> ROLE{"role?"}

    ROLE -->|ADMIN| A[" admin-home<br/>+ pending-task badge"]
    ROLE -->|STORE_MANAGER| M[" manager-home<br/>+ pending-task badge"]
    ROLE -->|EMPLOYEE| E[" employee-home"]

    A --> ATABS["Tabs: Home · Sales · Purchase · Action · Stores · CRM · Settings"]
    M --> MTABS["Tabs: Home · Sales · Purchase · Action · Stores · CRM · Settings"]
    E --> ETABS["Tabs: Home · New · Old · Action · Sales · CRM · Settings"]

    ATABS --> GUARD
    MTABS --> GUARD
    ETABS --> GUARD
    GUARD["Per-area guards<br/>crm/_layout.tsx · stores redirect · ProtectedRoute"]
    GUARD --> READY(["Ready"])

    READY -.->|"every 60s"| POLL["Poll unread notifications<br/>+ pending tasks (ADMIN/MANAGER only)"]
    READY -.->|once| PUSH["Register Expo push token<br/>POST /notifications/devices"]
```

**Source:** `frontend/app/(tabs)/_layout.tsx:93-377`.

**Tab visibility, exactly as coded**

| Tab | ADMIN | STORE_MANAGER | EMPLOYEE | How it is controlled |
|---|:--:|:--:|:--:|---|
| `admin-home` | Yes landing | No | No | `redirect={!isAdmin}` |
| `manager-home` | No | Yes landing | No | `redirect={!isManager}` |
| `employee-home` | No | No | Yes landing | `redirect={!isEmployee}` |
| `newPhone` ("New") | No | No | Yes | `href: isEmployee ? ... : null` |
| `oldPhone` ("Old") | No | No | Yes | `href: isEmployee ? ... : null` |
| `purchase` | Yes | Yes | No | `href` set for admin/manager — **but points at `/(tabs)/oldPhone`** |
| `quick-action` ("Action") | Yes | Yes | Yes | Rendered in two separate blocks, one for employee, one for admin/manager |
| `sales` | Yes | Yes | Yes | Always visible |
| `stores` | Yes | Yes | No | `redirect={isEmployee}` |
| `crm` | Yes | Yes | Yes | `redirect={false}` — all three roles |
| `customers` | — | — | — | `href: null` — **deep-link only**, never a tab |
| `users` | — | — | — | `href: null` — reached from Stores → Store Users |
| `settings` | Yes | Yes | Yes | Always visible |

>  Two quirks are real and intentional to note, not errors in this doc:
> the **Purchase** tab navigates to the Old Phone list rather than a purchase screen
> (`_layout.tsx:309`), and **Customers** / **Users** are registered as routes but hidden from the
> tab bar, so they are only reachable by pushing to them from another screen.

---

## The end-to-end walk-in journey

This is the flow the original `Docs/Mobile-App Work Flow.docx` describes — corrected to what the
code actually does. A customer walks in; the visit ends in exactly one of four outcomes, and
**every** outcome leaves a record.

```mermaid
flowchart TD
    IN([" Customer walks into the store"]) --> SEARCH["Staff opens master search<br/>(tabs)/quick-action<br/>searches phones · customers · sales · users · stores"]
    SEARCH --> SHOW["Show variants: brand · model · RAM/storage · colour<br/>price · stock · active discount · availability"]
    SHOW --> WANT{"What does the<br/>customer want?"}

    %% ── Branch A: buys a new phone
    WANT -->|"Buy a new phone"| S1["Step 1 · Customer<br/>pick existing or create"]
    S1 --> S2["Step 2 · Inventory<br/>pick variant + quantity"]
    S2 --> S3["Step 3 · Payment<br/>CARD / UPI / CASH"]
    S3 --> S4["Step 4 · Success<br/>POST /sales/new-phone"]
    S4 --> DEC1["Stock decremented<br/>Sale linked to employee + store"]
    DEC1 --> JOURNEY["CustomerJourney row created<br/>(post-purchase sequence)"]

    %% ── Branch B: sells an old phone
    WANT -->|"Sell their old phone"| T1["IMEI + brand/model/RAM/storage/colour<br/>(tabs)/oldPhone/AddOldPhone"]
    T1 --> T2["Upload 6 photos<br/>→ Supabase signed URL"]
    T2 --> T3["Fill up to 4 third-party<br/>valuation forms (cashifyForm1..4)"]
    T3 --> T4["POST /oldPhones/add<br/>purchaseStatus = PENDING"]
    T4 --> T5[" Waits for ADMIN / STORE_MANAGER<br/>PATCH /oldPhones/assign-price/:id<br/>sets pricingMin + pricingMax"]
    T5 --> T6{"Customer accepts<br/>the offered price?"}
    T6 -->|no| T7["Stays PENDING / marked REJECTED"]
    T6 -->|yes| T8["Collect ID: Aadhaar + PAN + images<br/>optional receipt, accessories, payment proof"]
    T8 --> T9["PATCH /oldPhones/finalize/:id<br/>isPurchased = true · purchasedAt set"]
    T9 --> T10["Device enters Old Phone Inventory<br/>searchable, resellable"]

    %% ── Branch C: asks for a discount
    WANT -->|"Asks for extra discount"| D1["Discount Request form<br/>variant + customer + originalPrice + requestedPrice"]
    D1 --> D2["POST /discountRequests/add<br/>status = PENDING"]
    D2 --> D3[" Notification + action-center item<br/>for ADMIN / STORE_MANAGER"]
    D3 --> D4{"Decision<br/>PATCH /discountRequests/review/:id"}
    D4 -->|Approve| D5["APPROVED → price usable in billing"]
    D4 -->|Change price| D6["MODIFIED + modifiedPrice"]
    D4 -->|Reject| D7["REJECTED + adminComment"]
    D5 --> S1
    D6 --> S1
    D7 --> L1

    %% ── Branch D: leaves without buying
    WANT -->|"Leaves without buying"| L1["Log a lead<br/>name · phone · interested variant · budget · timeline"]
    L1 --> L2["POST /leads/add<br/>pipelineStage = NEW_LEAD"]
    L2 --> L3["Lead scored<br/>leadScore + LeadScoreSnapshot"]
    L3 --> L4["Follow-up scheduled<br/>FollowUp.followUpDate"]
    L4 --> L5["WhatsApp / push follow-ups<br/>campaigns · templates · offer notifications"]
    L5 --> L6{"Outcome"}
    L6 -->|"Comes back"| S1
    L6 -->|"Goes cold"| L7["pipelineStage = LOST + lossReason"]

    %% ── Everything lands in reporting
    DEC1 --> ROLL["DailyStoreSales + MonthlyStoreSales rollups"]
    T10 --> ROLL
    D5 --> ROLL
    L2 --> ROLL
    ROLL --> DASH["Dashboards & analytics<br/>GET /dashboard/admin · /salesAnalytics/*"]
    JOURNEY --> DASH
```

**Why "every outcome leaves a record" matters:** a visitor who buys nothing still becomes a `Lead`
attached to a `Customer`, which is what the whole CRM half of the product runs on. A store that
skips lead capture loses the follow-up and conversion numbers on every dashboard.

---

## Store scoping — the one rule that shapes everything

Almost every list, count and chart in the product is filtered by the caller's store. The rule is
small enough to state once:

```ts
// backend/src/controllers/dashboardController.ts:179-180
if (req.user.role === 'ADMIN') return null;   // null = no store filter = all stores
return req.user.storeId ?? null;
```

```mermaid
flowchart LR
    REQ["Authenticated request<br/>req.user = { id, role, storeId }"] --> Q{"role === 'ADMIN'?"}
    Q -->|yes| ALL["scopedStoreId = null<br/>→ no WHERE storeId<br/>→ data from every store"]
    Q -->|no| ONE{"storeId set?"}
    ONE -->|yes| MINE["scopedStoreId = user.storeId<br/>→ WHERE storeId = &lt;their store&gt;"]
    ONE -->|no| ERR["400 — a non-admin<br/>without a store cannot read data"]
```

**Consequences**

- `ADMIN` is the only role that can compare stores. Multi-store charts
  (`/salesAnalytics/by-store`) are meaningless for the other two.
- `STORE_MANAGER` and `EMPLOYEE` get **the same data scope** — one store. They differ in
  *capability* (approvals, analytics, staff management), not in *visibility*.
- A `STORE_MANAGER` or `EMPLOYEE` whose `storeId` is `null` is effectively broken — several
  controllers return 400 rather than silently showing everything
  (`dashboardController.ts:213`, `saleController.ts:1774`).

**Same pattern, other controllers:** `saleController.ts:1772`, `opsController.ts`,
`followUpController.ts`, `leadController.ts`, `campaignController.ts`,
`inventoryWorkflowController.ts`.

---

## After the transaction

Review the sale against stock and payment details. A successful write and delivery of a customer message are separate outcomes. Confirm the new inventory state and follow-up assignment before relying on notifications. Pending messages need a running worker. Expired credentials return the user to authentication. On logout the next operator must establish a fresh identity and store context.
