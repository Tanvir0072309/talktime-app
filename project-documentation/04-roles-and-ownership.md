# TalkTime | Roles and ownership

## Responsibility and scope

Admin owns organization-wide settings and cross-store oversight. The store manager coordinates the assigned store. Employees record daily work within the scope of their posting. Role checks and store checks are separate. A manager's operational responsibility does not imply every admin permission.

```mermaid
flowchart TD
A[Admin] -->|Store oversight| M[Store manager]
M -->|Daily coordination| E[Employee]
E --> S[Customer and sale]
S --> R{Approval needed?}
R -->|Yes| Q[Authorized reviewer]
Q -->|Approved| B[Billing]
R -->|No| B
Q -->|Rejected| E
```

The hierarchy describes operational ownership. Use the matrix below for actual endpoint permissions. Signup role validation passed. With database and token imports stubbed, the authorize middleware passed 612 checks across 153 literal role lists, including a missing user. These checks cover the declared lists only. They do not establish store ownership or correct assignment of roles to routes. Staff and auth controller suites were blocked, store cases failed and no signed-in device session was exercised.

## The three roles at a glance

| | **ADMIN** | **STORE_MANAGER** | **EMPLOYEE** |
|---|---|---|---|
| Data scope | **Every store** | **Own store only** | **Own store only** |
| Landing screen | `(tabs)/admin-home` | `(tabs)/manager-home` | `(tabs)/employee-home` |
| Dashboard sections | all 6 | all 6 | 3 (`kpis`, `recentSales`, `inventory`) |
| Approve discounts | Yes | Yes | No |
| Price trade-ins | Yes | Yes | No |
| Sales analytics (`/salesAnalytics/*`) | Yes | Yes | No (export only) |
| Manage staff | Yes all users | Yes own store | No |
| Create stores | Yes | No | No |
| Set WhatsApp credentials | Yes write |  read + test | No |
| Task board & ops rules | Yes | Yes | No (sees Action Center) |
| Audit logs | Yes | Yes | No |
| CRM rule config | Yes write | Yes write |  read |
| Lead automation sweep | Yes | Yes | No |
| **Permanent delete (anything)** | Yes | No | No |
| Sell, take trade-ins, log leads, follow up | Yes | Yes | Yes |

> **Two things people usually get wrong:**
> 1. `STORE_MANAGER` and `EMPLOYEE` see **the same data** (one store). The difference is what they
>    may *do* with it, not what they can see.
> 2. `ADMIN` has no automatic superset — each route lists its roles explicitly. The one consistent
>    ADMIN-only privilege is **permanent (hard) delete**; everything else is soft-delete
>    (`isActive = false`), which managers and employees can do.

---

## ADMIN

**Who they are.** The business owner or head-office operator. One account oversees every branch.
`storeId` may be set, but it is ignored for scoping — `scopedStoreId` resolves to `null`
(`dashboardController.ts:179`).

### Navigation sitemap

```mermaid
flowchart LR
    AH[" admin-home<br/>(landing, task badge)"]
    AH --> AH1["Dashboard"]
    AH --> AH2["Analytics"]
    AH --> AH3["New Phone Inventory"]
    AH --> AH4["Old Phone Inventory"]
    AH --> AH5["Tasks"]
    AH --> AH6["Discount Requests"]
    AH6 --> AH6a["Add · Profile · Edit"]

    SA[" sales"]
    SA --> SA1["Sale list · Sale profile · Edit sale"]
    SA --> SA2["New sale wizard (4 steps)"]
    SA --> SA3["Analysis"]
    SA --> SA4["Leads · Follow-ups · Customers"]
    SA --> SA5["Campaigns · Templates · Activities · Notifications"]
    SA --> SA6["Discount Requests"]

    PU[" purchase → Old Phone list"]

    QA[" quick-action"]
    QA --> QA1["Master search: phones · customers · sales · employees · stores"]
    QA --> QA2["Add: New Phone · Old Phone · Sale · Lead · Follow-up · Customer · Employee · Store"]

    ST[" stores"]
    ST --> ST1["Store list · Store profile · Edit store"]
    ST --> ST2["Add Store"]
    ST --> ST3["Deactivated Stores"]
    ST --> ST4["Store Users → User profile · Add · Edit · Deactivated"]

    CRM[" crm"]
    CRM --> C1["Dashboard → analysis · filters · rules"]
    CRM --> C2["Leads → Add · Profile"]
    CRM --> C3["Follow-ups"]
    CRM --> C4["Campaigns → Add · Profile"]
    CRM --> C5["Templates → Add · Profile"]
    CRM --> C6["Activities · Notifications"]

    SE[" settings"]
    SE --> SE1["Profile · Edit profile"]
    SE --> SE2["Action Center"]
    SE --> SE3["Export Jobs"]
    SE --> SE4["Notifications · Privacy · Storage"]
    SE --> SE5["Help · About · Terms · Privacy policy"]
```

### A day in the life

```mermaid
flowchart TD
    L(["Sign in"]) --> D["admin-home — all-store KPIs<br/>revenue · sales count · stock · pending approvals"]
    D --> BADGE{"Pending-task<br/>badge > 0?"}

    BADGE -->|yes| APPR["Approvals queue"]
    APPR --> AP1["Discount requests<br/>approve / modify price / reject"]
    APPR --> AP2["Trade-in pricing<br/>review photos + valuation forms → set price range"]
    APPR --> AP3["Message templates<br/>approve / reject"]
    AP1 --> AC
    AP2 --> AC
    AP3 --> AC

    BADGE -->|no| AC
    AC["Action Center — everything past SLA<br/>stale leads · overdue follow-ups · expiring reservations<br/>waitlist matches · campaign drafts · failed exports"]
    AC --> ANA["Analytics<br/>by store · by brand · by employee · trends · conversion"]

    ANA --> DEC{"What needs<br/>attention?"}
    DEC -->|"a store is underperforming"| ST["Stores → profile → staff → per-employee sales"]
    DEC -->|"stock is thin"| INV["Inventory → low stock / out of stock → restock"]
    DEC -->|"leads aren't converting"| RULES["CRM → rules<br/>tune scoring + SLA thresholds"]
    DEC -->|"new branch or new hire"| SETUP["Add Store · Add Employee · set WhatsApp credentials"]
    DEC -->|"something looks wrong"| AUD["Audit logs — who changed what, when, from where"]

    ST --> END
    INV --> END
    RULES --> END
    SETUP --> END
    AUD --> END
    END(["Close out"])
```

### Features by module

| Module | What ADMIN can do that others cannot |
|---|---|
| Stores | Create, delete, permanently delete, reactivate stores; list deactivated; **write** WhatsApp credentials |
| Users | List **all** users across all stores; list deactivated users |
| Dashboards | See every store's data; compare stores |
| Sales analytics | `/salesAnalytics/by-store` across all branches |
| Permanent delete | Hard-delete sales, customers, leads, follow-ups, new phones, variants, old phones, discount requests, stores, campaigns |
| Everything else | The full `STORE_MANAGER` capability set, unrestricted by store |

---

## STORE_MANAGER

**Who they are.** Runs one branch. Has every approval power an admin has, but only over their own
store's records, and cannot create stores, see other branches, or hard-delete anything.

### Navigation sitemap

```mermaid
flowchart LR
    MH[" manager-home<br/>(landing, task badge)"]
    MH --> MH1["Dashboard — this store"]
    MH --> MH2["Analytics — this store"]
    MH --> MH3["New Phone Inventory"]
    MH --> MH4["Old Phone Inventory"]
    MH --> MH5["Tasks"]

    SA[" sales"]
    SA --> SA1["Sale list · profile · edit"]
    SA --> SA2["New sale wizard"]
    SA --> SA3["Analysis"]
    SA --> SA4["Leads · Follow-ups · Customers"]
    SA --> SA5["Campaigns · Templates · Activities · Notifications"]
    SA --> SA6["Discount Requests — decide here"]

    PU[" purchase → Old Phone list"]
    QA[" quick-action<br/>master search (no Employee/Store category)<br/>+ Add: phone · trade-in · sale · lead · follow-up · customer"]

    ST[" stores"]
    ST --> ST1["Own store profile · edit"]
    ST --> ST2["Store Users → add · edit · deactivate · reactivate"]
    ST --> ST3["WhatsApp config — view + test only"]

    CRM[" crm<br/>Dashboard · Leads · Follow-ups · Campaigns<br/>Templates · Activities · Notifications · Rules"]
    SE[" settings<br/>Profile · Action Center · Export Jobs · Notifications<br/>Privacy · Storage · Help · About"]
```

### A day in the life

```mermaid
flowchart TD
    L(["Sign in"]) --> D["manager-home — store KPIs<br/>today's sales · purchases · staff on shift · stock"]
    D --> MORN["Morning queue"]

    MORN --> Q1["Discount requests raised overnight<br/>PATCH /discountRequests/review/:id"]
    MORN --> Q2["Trade-ins awaiting a price<br/>PATCH /oldPhones/assign-price/:id"]
    MORN --> Q3["Overdue follow-ups — reassign or chase"]

    Q1 --> FLOOR
    Q2 --> FLOOR
    Q3 --> FLOOR

    FLOOR["Shop floor — works the counter like an employee<br/>sells · takes trade-ins · logs leads"]
    FLOOR --> MID{"Mid-day check"}

    MID -->|"stock"| S1["Low stock alerts → reorder<br/>out-of-stock → check waitlist matches"]
    MID -->|"team"| S2["Analytics → by-employee<br/>who's converting, who isn't"]
    MID -->|"reservations"| S3["Expiring reservations → call the customer or release"]
    MID -->|"campaigns"| S4["Send today's offer campaign<br/>check delivery + read counts"]

    S1 --> EOD
    S2 --> EOD
    S3 --> EOD
    S4 --> EOD

    EOD["End of day"]
    EOD --> E1["Task board — close resolved, reassign open"]
    EOD --> E2["Tune ops rules if SLAs are firing too often/rarely"]
    EOD --> E3["Export the day's sales"]
    E1 --> END(["Close out"])
    E2 --> END
    E3 --> END
```

### Features by module

| Module | STORE_MANAGER capability |
|---|---|
| Discount approval | **Decide** requests (approve / modify / reject) · soft-delete requests |
| Old phone | **Assign and revise the price range** · finalise purchases |
| Users | Create, edit, soft-delete, reactivate, permanently delete users **of their store** · list their store's users |
| Stores | Edit their own store · read and test WhatsApp config |
| Tasks | Full task board, bulk update, delete tasks · write ops rules |
| Sales analytics | Full `/salesAnalytics/*` family, scoped to their store |
| Leads | Recompute score batches · run the automation sweep |
| CRM intelligence | Write the rule config (GLOBAL or their store) |
| Audit | Read audit logs for their store |
| **Cannot** | Create/delete stores · see other stores · list all users · write WhatsApp credentials · permanent-delete any business record |

---

## EMPLOYEE

**Who they are.** The person at the counter. Does the selling, the intake and the data capture;
raises requests upward instead of deciding them.

### Navigation sitemap

```mermaid
flowchart LR
    EH[" employee-home<br/>my sales · my new phones · my old phones"]
    EH --> EH1["Recent Sales → View All"]
    EH --> EH2["New Phones → View All"]
    EH --> EH3["Old Phones → View All"]
    EH --> EH4["Quick Actions row"]

    NP[" newPhone"]
    NP --> NP1["Catalogue list + search"]
    NP --> NP2["Phone profile (all variants)"]
    NP --> NP3["Add New Phone · Edit"]

    OP[" oldPhone"]
    OP --> OP1["Trade-in list"]
    OP --> OP2["Old phone profile"]
    OP --> OP3["Add Old Phone (intake) · Edit"]

    QA[" quick-action<br/>master search: phones · customers · sales<br/>Add: New Phone · Old Phone · Sale · Lead · Follow-up · Customer"]

    SA[" sales"]
    SA --> SA1["Sale list · profile · edit"]
    SA --> SA2["New sale wizard (4 steps)"]
    SA --> SA3["Leads · Follow-ups · Customers"]
    SA --> SA4["Discount Requests — raise + view"]
    SA --> SA5["Campaigns · Templates · Activities · Notifications"]

    CRM[" crm<br/>Dashboard · Leads · Follow-ups<br/>Campaigns · Templates · Activities · Notifications"]

    SE[" settings<br/>Profile · Edit profile · Action Center<br/>Export Jobs · Notifications · Privacy · Storage · Help · About"]
```

### A day in the life

```mermaid
flowchart TD
    L(["Sign in"]) --> H["employee-home<br/>my sales count · new phones · old phones"]
    H --> FU["Follow-ups → Today's queue<br/>call / message the customers due today"]
    FU --> FLOOR

    FLOOR([" Customer walks in"]) --> SRCH["Master search the phone they ask about<br/>price · stock · colour · active discount"]
    SRCH --> OUT{"Outcome"}

    OUT -->|"Buys"| B1["Sale wizard<br/>1 Customer → 2 Inventory → 3 Payment → 4 Success"]
    B1 --> B2["Sale recorded under my name<br/>stock decremented"]

    OUT -->|"Wants a bigger discount"| C1["Raise a discount request<br/>variant · original price · requested price · reason"]
    C1 --> C2[" Wait for manager/admin"]
    C2 --> C3{"Decision arrives<br/>(notification)"}
    C3 -->|"approved / modified"| B1
    C3 -->|"rejected"| D1

    OUT -->|"Has an old phone to sell"| T1["Intake: IMEI · brand · model · RAM/storage/colour<br/>6 photos · valuation forms"]
    T1 --> T2["Submit → PENDING<br/> wait for a price range"]
    T2 --> T3{"Customer accepts<br/>the price?"}
    T3 -->|yes| T4["Collect Aadhaar + PAN + receipt + accessories<br/>finalise purchase"]
    T3 -->|no| D1

    OUT -->|"Just looking"| D1["Log a lead<br/>interest · budget · timeline · next follow-up"]

    B2 --> LOG
    T4 --> LOG
    D1 --> LOG
    LOG["Log the interaction on the customer timeline"]
    LOG --> MORE{"Another customer?"}
    MORE -->|yes| FLOOR
    MORE -->|no| EOD["Check Action Center for anything assigned to me"]
    EOD --> END(["End of shift"])
```

### Features by module

| Module | EMPLOYEE can | EMPLOYEE cannot |
|---|---|---|
| Inventory (new / old / other) | Add, edit, soft-delete, search, view stock & low-stock alerts | Permanently delete · **assign or revise trade-in prices** |
| Sales | Run the full wizard, bulk-create, edit, void, export | Permanently delete a sale |
| Discounts | **Raise** and edit requests, view status | **Decide** requests · delete them |
| Customers | Create, edit, soft-delete, view identity & timeline | Permanently delete |
| Leads | Create, import, export, update, score one lead, act on recommendations | Batch recompute · run the automation sweep |
| Follow-ups | Create, complete, reschedule, see all queues | Permanently delete |
| Campaigns & templates | Create, send, add recipients, submit templates for approval | Permanently delete campaigns |
| CRM rules | **Read** the config | Write it |
| Dashboard | `kpis`, `recentSales`, `inventory` | `analytics`, `tasks`, `discountRequests` sections |
| Analytics | Export sales analytics reports | Read `/salesAnalytics/*` data endpoints |
| Tasks | Create a task · see the Action Center | Task board · update/resolve/delete tasks · ops rules |
| Stores & Users | View their own store; `/users/store` and `/users/me` | Store or user management · audit logs |

> **The one oddity:** `POST /salesAnalytics/export` allows `EMPLOYEE`, but every `GET` on
> `/salesAnalytics/*` does not. An employee can export a sales-analytics report they cannot view
> in the app (`saleAnalyticRoute.ts:41` vs `:47-89`). Noted in
> the implementation limits in Modules and features.

---

## Where roles hand work to each other

Only two places in the product genuinely block on another role. Both are the reason the
pending-task badge exists.

### Handoff 1 — Discount approval

```mermaid
sequenceDiagram
    autonumber
    actor Cust as  Customer
    actor Emp as  EMPLOYEE
    participant API as API
    participant Mgr as  STORE_MANAGER / ADMIN

    Cust->>Emp: "Can you do better on the price?"
    Emp->>API: POST /discountRequests/add<br/>{ variant, originalPrice, requestedPrice, customer, reason }
    API->>API: status = PENDING · event DISCOUNT_REQUEST_CREATED
    API-->>Mgr:  in-app notification + push<br/>+ Action Center item (SLA: discountApprovalHours, default 4h)
    Note over Mgr: Reviews margin against the<br/>variant price and active discounts
    Mgr->>API: PATCH /discountRequests/review/:id
    alt Approve
        API->>API: APPROVED · decidedById · decidedAt
    else Modify
        API->>API: MODIFIED + modifiedPrice
    else Reject
        API->>API: REJECTED + adminComment
    end
    API-->>Emp:  decision notification
    Emp->>Cust: Quotes the final price
    opt Customer accepts
        Emp->>API: POST /sales/new-phone (discount applied)
    end
    Note over API: Past the SLA, the 30-min ops sweep<br/>escalates it as a Task
```

### Handoff 2 — Trade-in pricing

```mermaid
sequenceDiagram
    autonumber
    actor Cust as  Customer
    actor Emp as  EMPLOYEE
    participant API as API
    participant SB as Supabase Storage
    participant Mgr as  STORE_MANAGER / ADMIN

    Cust->>Emp: "I want to sell my old phone"
    Emp->>API: POST /media/upload/sign (×6)
    API-->>Emp: signed upload URLs
    Emp->>SB: upload 6 photos
    Emp->>API: POST /oldPhones/add<br/>{ imei, brand, model, ram, storage, colour,<br/>photos[], cashifyForm1..4, cashifyPrice }
    API->>API: purchaseStatus = PENDING · isPurchased = false<br/>event OLD_PHONE_PRICE_REQUESTED
    API-->>Mgr:  notification + Action Center item

    Note over Mgr: Opens the profile, inspects photos,<br/>compares the third-party valuations
    Mgr->>API: PATCH /oldPhones/assign-price/:id<br/>{ pricingMin, pricingMax }
    API-->>Emp:  price range available
    Emp->>Cust: "We can offer ₹X – ₹Y"

    alt Customer accepts
        Emp->>API: POST /customers/add + identity (Aadhaar, PAN)
        Emp->>API: PATCH /oldPhones/finalize/:id<br/>{ finalPurchasePrice, receipt, accessories, paymentProof }
        API->>API: isPurchased = true · purchasedAt · enters Old Phone Inventory
    else Customer declines
        Note over API: stays PENDING, or Mgr sets REJECTED
    end
    opt Price needs revising later
        Mgr->>API: PATCH /oldPhones/update-pricing/:id
    end
```

---

## Full permission matrix

Built from every `authorize([...])` call in `backend/src/routes/*.ts`.
**Yes** allowed · **No** 403 Access denied · **** allowed but scoped to their own store.

### Auth — `/api/v1/auth`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Sign up, verify OTP, log in, reset password, refresh | `POST /signup` `/resend-signup-otp` `/confirm-registration` `/login` `/forgot-password` `/resend-forgot-password-otp` `/verify-forgot-password-otp` `/reset-password` `/refresh-token` `/logout` | public | public | public |
| Change own password | `POST /change-password` | Yes | Yes | Yes |

### Stores — `/api/v1/stores`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Create a store | `POST /add` | Yes | No | No |
| List stores | `GET /` |  **public — no auth** |  public |  public |
| View a store | `GET /:id` | Yes |  |  |
| Export stores | `POST /export` | Yes | Yes | Yes |
| Update a store | `PUT /:id` | Yes |  | No |
| Soft-delete a store | `DELETE /:id` | Yes | No | No |
| Permanently delete a store | `DELETE /:id/permanent` | Yes | No | No |
| List deactivated stores | `GET /deactivated` | Yes | No | No |
| Reactivate a store | `PUT /reactivate/:id` | Yes | No | No |
| Set WhatsApp credentials | `PUT /:id/whatsapp-config` | Yes | No | No |
| View WhatsApp config status | `GET /:id/whatsapp-config` | Yes |  | No |
| Test the WhatsApp connection | `POST /:id/whatsapp-config/test` | Yes |  | No |
| Clear WhatsApp credentials | `DELETE /:id/whatsapp-config` | Yes | No | No |

### Users & staff — `/api/v1/users`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| List **all** users | `GET /` | Yes | No | No |
| Create a user | `POST /add` | Yes |  | No |
| View own profile | `GET /me` | Yes | Yes | Yes |
| Edit own profile | `PATCH /me` | Yes | Yes | Yes |
| List own store's users | `GET /store` | Yes |  |  |
| List a store's users by id | `GET /store/:id` | Yes |  | No |
| View a user | `GET /:id` | Yes |  | No |
| Update a user | `PUT /:id` | Yes |  | No |
| Soft-delete a user | `DELETE /:id` | Yes |  | No |
| Permanently delete a user | `DELETE /permanently/:id` | Yes |  | No |
| Reactivate a user | `PUT /reactivate/:id` | Yes |  | No |
| List deactivated users | `GET /deactivated` | Yes | No | No |
| Export users | `POST /export` | Yes | Yes | Yes |

### New phone inventory — `/api/v1/newPhones`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Add · list · view · update · soft-delete a phone | `POST /add` `GET /` `GET /:id` `PATCH /:id` `DELETE /:id` | Yes |  |  |
| Variants: list · soft-delete | `GET /variants/:id` `DELETE /deleteVariant/:id` | Yes |  |  |
| Low stock · brand count · by brand · live status | `GET /low-stock` `/brand-count` `/brand/:brand` `/live-status` | Yes |  |  |
| Analytics (date · range · status · store) | `GET /analytics/*` | Yes |  |  |
| Export | `POST /export` | Yes | Yes | Yes |
| **Permanently delete a phone** | `DELETE /:id/permanent` | Yes | No | No |
| **Permanently delete a variant** | `DELETE /deleteVariant/:id/permanent` | Yes | No | No |

### Old phone / trade-in — `/api/v1/oldPhones`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Intake · list · view · update · soft-delete | `POST /add` `GET /` `GET /:id` `PATCH /:id` `DELETE /:id` | Yes |  |  |
| By brand · live status · analytics | `GET /by-brand` `/live-status` `/analytics/*` | Yes |  |  |
| Export · export purchased | `POST /export` `/export-purchased` | Yes | Yes | Yes |
| **Assign a price range** | `PATCH /assign-price/:id` | Yes | Yes | **No** |
| **Revise the price range** | `PATCH /update-pricing/:id` | Yes | Yes | **No** |
| Finalise the purchase | `PATCH /finalize/:id` | Yes | Yes | Yes |
| **Permanently delete** | `DELETE /:id/permanent` | Yes | No | No |

### Other inventory — `/api/v1/otherInventory`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Analytics (date · range · status · store) | `GET /analytics/*` | Yes |  |  |

### Sales — `/api/v1/sales`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| List · view · update · soft-delete | `GET /` `GET /:id` `PATCH /:id` `DELETE /:id` | Yes |  |  |
| Create: new phone · old phone · accessory | `POST /new-phone` `/old-phone` `/other-inventory` `/add` | Yes |  |  |
| Bulk create (all three types) | `POST /*/bulk` `POST /bulk-add` | Yes |  |  |
| Per-type lists | `GET /new-phone` `/old-phone` `/other-inventory` | Yes |  |  |
| Export | `POST /export` | Yes | Yes | Yes |
| **Permanently delete a sale** | `DELETE /:id/permanent` | Yes | No | No |

### Sales analytics — `/api/v1/salesAnalytics`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Total · by date · by month · by store · by brand · by all brands · by employee · summary · trends | `GET /total` `/by-date` `/by-month` `/by-store[/:storeId]` `/by-brand/:brandName` `/by-all-brands` `/by-employee[/:employeeId]` `/summary` `/trends` | Yes |  | **No** |
| Export an analytics report | `POST /export` | Yes | Yes | **Yes** |

### Discount approval — `/api/v1/discountRequests`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Raise a request | `POST /add` | Yes | Yes | Yes |
| List · view · edit | `GET /` `GET /:id` `PATCH /:id` | Yes |  |  |
| Look up discount by inventory item | `GET /inventory/:id` | Yes |  |  |
| **Decide** (approve / modify / reject) | `PATCH /review/:id` | Yes | Yes | **No** |
| Soft-delete a request | `DELETE /:id` | Yes | Yes | **No** |
| **Permanently delete** | `DELETE /:id/permanent` | Yes | No | No |

### Customers, activities & journeys

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Create · list · view · update · soft-delete | `POST /customers/add` `GET /customers` `GET /customers/:id` `PATCH /customers/:id` `DELETE /customers/:id` | Yes |  |  |
| Export customers | `POST /customers/export` | Yes | Yes | Yes |
| **Permanently delete a customer** | `DELETE /customers/:id/permanent` | Yes | No | No |
| Log an activity · types · recent · per customer | `POST /activities` `GET /activities/types` `/recent` `/customer/:id` | Yes |  |  |
| List journeys · complete a journey | `GET /customer-journeys` `PATCH /customer-journeys/:id/complete` | Yes |  |  |

### Leads — `/api/v1/leads`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Create · list · view · update · soft-delete | `POST /add` `GET /` `GET /:id` `PATCH /:id` `DELETE /:id` | Yes |  |  |
| Import · export | `POST /import` `/export` | Yes | Yes | Yes |
| Update stage · update follow-up · add note | `PATCH /:id/status` `/:id/followup` `POST /:id/notes` | Yes |  |  |
| Recompute **one** lead's score | `POST /:id/recompute-score` | Yes |  |  |
| Lead intelligence · act on a recommendation | `GET /:id/intelligence` `POST /:id/recommendations/:recId/act` | Yes |  |  |
| **Batch recompute scores** | `POST /recompute-scores` | Yes | Yes | **No** |
| **Run the automation sweep** | `POST /automation/run` | Yes | Yes | **No** |
| **Permanently delete a lead** | `DELETE /:id/permanent` | Yes | No | No |

### Follow-ups — `/api/v1/followUps`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Create · list · today · overdue · missed · summary · by employee | `POST /` `GET /` `/today` `/overdue` `/missed` `/summary` `/employee/:id` | Yes |  |  |
| Mark done · reschedule | `PATCH /:id/done` `/:id/reschedule` | Yes |  |  |
| Export | `POST /export` | Yes | Yes | Yes |
| **Permanently delete** | `DELETE /:id/permanent` | Yes | No | No |

### Campaigns, templates & messaging

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Campaigns: create · list · view · update · soft-delete | `POST /campaigns` `GET /campaigns[/:id]` `PATCH /campaigns/:id` `DELETE /campaigns/:id` | Yes |  |  |
| Recipients: add · add by filter · preview filter · filter options | `POST /campaigns/:id/recipients` `/:id/filter-recipients` `/preview-filter` `GET /campaigns/filter-options` | Yes |  |  |
| Send · send via WhatsApp · recommendations preview · export | `POST /campaigns/:id/send` `/:id/send-whatsapp` `/recommendations/preview` `/export` | Yes |  |  |
| **Permanently delete a campaign** | `DELETE /campaigns/:id/permanent` | Yes | No | No |
| Templates: create · list · view · update · delete · approved-only | `POST /templates` `GET /templates[/:id]` `/approved` `PATCH /templates/:id` `DELETE /templates/:id` | Yes | Yes | Yes |
| Templates: submit for approval · duplicate · preview · export | `POST /templates/:id/submit-for-approval` `/:id/duplicate` `/:id/preview` `/export` | Yes | Yes | Yes |
| Offer notifications: send now · schedule | `POST /offer-notifications/send` `/schedule` | Yes |  |  |
| Inbound WhatsApp webhook | `GET` / `POST /webhooks/whatsapp` | public (Meta) | public | public |

### CRM intelligence — `/api/v1/crm`

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Read the rule config | `GET /rules/config` | Yes | Yes | Yes |
| **Write the rule config** | `PUT /rules/config` | Yes | Yes | **No** |
| Funnel analytics · overview · export overview | `GET /analytics/funnel` `/analytics/overview` `POST /analytics/export` | Yes |  |  |
| Campaign recommendation preview | `POST /campaigns/recommendations/preview` | Yes |  |  |

### Quotes, reservations & waitlists

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Quotes: list · create · update status | `GET /quotes` `POST /quotes` `PATCH /quotes/:id/status` | Yes |  |  |
| Reservations: list · create · update status | `GET /inventory-workflows/reservations` `POST …` `PATCH …/:id/status` | Yes |  |  |
| Waitlists: list · create · update status | `GET /inventory-workflows/waitlists` `POST …` `PATCH …/:id/status` | Yes |  |  |

### Dashboards, tasks, ops & audit

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| Dashboard overview | `GET /dashboard/admin` | Yes all 6 sections |  all 6 sections |  **3 sections only** |
| Action Center · read ops rules · run automation | `GET /ops/action-center` `/ops/rules` `POST /ops/automation/run` | Yes |  |  |
| **Write ops rules (SLA thresholds)** | `PUT /ops/rules` | Yes | Yes | **No** |
| Task board · bulk update · update · delete | `GET /admin-tasks` `/board` `PATCH /admin-tasks/bulk` `/:id` `DELETE /:id` | Yes | Yes | **No** |
| Create a task | `POST /tasks/add` | Yes | Yes | Yes |
| List · view · update · resolve · delete tasks | `GET /tasks[/:id]` `PATCH /tasks/:id` `/resolve/:id` `DELETE /tasks/:id` | Yes | Yes | **No** |
| **Audit logs** | `GET /audit-logs` | Yes | Yes | **No** |

### Notifications, media & exports

| Capability | Endpoint | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| List · unread count · mark read · mark all read | `GET /notifications` `/unread-count` `PATCH /:id/read` `/read-all` | Yes | Yes | Yes |
| Register / unregister a push device | `POST /notifications/devices` `DELETE /notifications/devices` | Yes | Yes | Yes |
| Signed media upload / read URL | `POST /media/upload/sign` `/read/sign` | Yes | Yes | Yes |
| Export jobs: create · list · view · retry · delete | `POST /exports/jobs` `GET /exports/jobs[/:jobId]` `POST /:jobId/retry` `DELETE /:jobId` | Yes | Yes | Yes |

### System

| Capability | Endpoint | Auth |
|---|---|---|
| Health · ready · live · metrics · Prometheus metrics | `GET /api/v1/health` `/ready` `/live` `/metrics` `/metrics/prom` | **public** |
| POS inventory / sales sync | `POST /api/v1/sync/inventory` `/sync/sales` | **none — see gap analysis** |

---

## Authorization exceptions

These are not spec gaps; they are things the documentation surfaced while tracing the code.

| # | Finding | Evidence | Why it matters |
|---|---|---|---|
| **1** | **`POST /sync/inventory` and `POST /sync/sales` have no authentication whatsoever.** `syncRoute.ts` imports no `authenticate` and no `authorize`; the controller has no API-key or signature check either. | `backend/src/routes/syncRoute.ts` (9 lines, no auth import) · `backend/src/controllers/syncController.ts` (no key/header check in 312 lines) | Anyone who can reach the API can write arbitrary rows into `RawInventory` and `RawSales`. |
| **3** | **Self-signup is public.** `POST /auth/signup` creates an account with `role = EMPLOYEE`. | `backend/src/routes/authRoute.ts:35` | A stranger can create an account. It lands with `storeId = null`, so it reads little, but it exists and consumes OTP email. |
| **4** | **`DELETE /users/permanently/:id` allows `STORE_MANAGER`.** Every other permanent delete in the system is ADMIN-only. | `backend/src/routes/userRoute.ts:102` | A manager can hard-delete a user row, breaking the audit trail that references it. |
| **5** | **No field-level encryption.** The Phase-4 timeline (Day 23) specified *"Encryption for sensitive fields (phone/email)"*. | `schema.prisma` — `phoneNumber`, `email`, `aadharNumber`, `panCardNumber` are plain columns | Aadhaar and PAN numbers for both staff and customers sit in plaintext. |
| **8** | **Card details are persisted as JSON.** `Sale.cardDetails` stores whatever the payment step captured. | `schema.prisma` — `Sale.cardDetails Json?` | The original `Docs/` asked for this ("Card: Capture card details"), so it matches the spec — but it is a PCI consideration either way. |
| **2** | **`GET /api/v1/stores` is fully public.** `storeRoute.ts` has no `router.use(authenticate)`, and the list route is declared as `router.get('/', validateRequest(...), getAllStores)` with no `authenticate` and no `authorize`. | `backend/src/routes/storeRoute.ts:40` (compare `:32-38`, where `POST /add` does have both) | Anyone can list every branch — names, addresses, cities, pin codes and phone numbers — with no token. The permission matrix in 03 §3.5 shows this row as Yes/Yes/Yes because all three roles can call it; in fact *no role is required at all*. |
| 6 | **`/exports/jobs` has `authenticate` but no `authorize`.** | `backend/src/routes/exportJobRoute.ts:15-20` — `router.use(authenticate)` only | Any authenticated user of any role can queue, list, retry and delete export jobs. Ownership is enforced in the controller via `ExportJob.userId`, not at the route. |
| 7 | **Zod body validation is commented out** on `POST /newPhones/add` and `POST /oldPhones/add`. | `newPhoneRoute.ts`, `oldPhoneRoute.ts:80-84` | Those two endpoints rely on controller-level checks only. |
