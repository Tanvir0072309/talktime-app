# 08 · Discount Approval

**Purpose.** Let counter staff ask for a price below the listed one, and make the decision an
auditable act by someone with authority.

**Roles.** All three can raise · **ADMIN and STORE_MANAGER decide** · ADMIN permanently deletes.

**API prefix.** `/api/v1/discountRequests` · **Frontend.** `admin-home/discountRequest/`,
`sales/discountRequest/`

---

## Features

- **Raise a request** against a specific phone variant (or any inventory item) with:
  original price, customer-requested price, customer name or linked customer record, a reason,
  currency (default `INR`) and an optional `expiresAt`
- **List and filter** requests — by store, status, employee, date
- **Request profile** showing the full history of the decision
- **Edit** a request that has not yet been decided
- **Decide** — a single endpoint with three outcomes:
  - **Approve** → `APPROVED`
  - **Modify** → `MODIFIED` with a `modifiedPrice` (the manager's counter-offer)
  - **Reject** → `REJECTED` with an `adminComment` explaining why
- **Accountability** — `decidedById` and `decidedAt` are stamped on every decision
- **Look up the active discount** for an inventory item, so the sale wizard can apply it
- **Soft-delete** (ADMIN/MANAGER) · **permanently delete** (ADMIN)
- **Escalation** — a request past `discountApprovalHours` (default **4 h**) is raised as an Action
  Center item and a Task by the 30-minute ops sweep

## Screens

| Screen | Admin path | Sales path |
|---|---|---|
| Request list | `admin-home/discountRequest/index.tsx` | `sales/discountRequest/index.tsx` |
| Add request | `admin-home/discountRequest/AddDiscountRequest.tsx` | `sales/discountRequest/AddDiscountRequest.tsx` |
| Request profile (decide here) | `admin-home/discountRequest/DiscountRequestProfile.tsx` | `sales/discountRequest/DiscountRequestProfile.tsx` |
| Edit request | `admin-home/discountRequest/EditDiscountRequest.tsx` | `sales/discountRequest/EditDiscountRequest.tsx` |

Two parallel copies of the same four screens exist — one under the admin home tab, one under sales.
They call the same endpoints.

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/discountRequests/add` | ✅ | ✅ | ✅ |
| GET | `/discountRequests` | ✅ | ✅ | ✅ |
| GET | `/discountRequests/:id` | ✅ | ✅ | ✅ |
| GET | `/discountRequests/inventory/:id` | ✅ | ✅ | ✅ |
| PATCH | `/discountRequests/:id` | ✅ | ✅ | ✅ |
| **PATCH** | **`/discountRequests/review/:id`** | ✅ | ✅ | **⛔** |
| DELETE | `/discountRequests/:id` | ✅ | ✅ | **⛔** |
| DELETE | `/discountRequests/:id/permanent` | ✅ | ⛔ | ⛔ |

## Data model

**`DiscountRequest`**

| Group | Fields |
|---|---|
| What | `inventoryType` · `inventoryId` · `phoneVariantId` · `discountId` |
| Money | `originalPrice` · `requestedPrice` · `modifiedPrice` · `currency` (default `INR`) |
| Who | `employeeId` (raised) · `customerId` / `customerName` · `decidedById` · `storeId` |
| State | `status` (`PENDING`/`APPROVED`/`REJECTED`/`MODIFIED`) · `decidedAt` · `expiresAt` · `isActive` |
| Why | `reason` (from the employee) · `adminComment` (from the decider) |

All three money fields are `Decimal(10,2)` — not floats.

## Flow

```mermaid
stateDiagram-v2
    [*] --> Pending: POST /discountRequests/add
    note right of Pending
        🔔 event DISCOUNT_REQUEST_CREATED
        → notification + push to ADMIN / MANAGER
        → Action Center item, SLA 4 h
    end note

    Pending --> Pending: PATCH /discountRequests/:id (employee edits)
    Pending --> Escalated: past discountApprovalHours
    Escalated --> Pending: still awaiting a decision
    note right of Escalated
        30-min ops sweep raises a Task
    end note

    Pending --> Approved: review → approve
    Pending --> Modified: review → modify + modifiedPrice
    Pending --> Rejected: review → reject + adminComment
    Escalated --> Approved: review → approve
    Escalated --> Modified: review → modify
    Escalated --> Rejected: review → reject

    note right of Approved
        decidedById + decidedAt stamped
        🔔 event DISCOUNT_REQUEST_UPDATED → employee notified
        price usable in the sale wizard
    end note

    Approved --> Used: applied to a Sale
    Modified --> Used: customer accepts the counter-offer
    Modified --> Rejected: customer declines
    Approved --> Expired: past expiresAt, unused
    Modified --> Expired: past expiresAt, unused

    Used --> [*]
    Rejected --> [*]
    Expired --> [*]
```

## Notes & gaps

- **"Modify" is the most-used outcome in practice** — it is how a manager counters rather than
  simply refusing, and it is why `modifiedPrice` exists alongside `requestedPrice`.
- **An employee can delete nothing here.** Unlike most modules, `DELETE /discountRequests/:id` is
  ADMIN/MANAGER only, so a raised request cannot be withdrawn by the person who raised it — only
  edited while pending.
- **`expiresAt` is stored but there is no expiry job.** Nothing in `cron/` flips an unused approval
  to expired; the field is informational. See [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- The original `Docs/` describe a *"Discount Request Log"* filterable by date, employee, customer,
  phone model and status — this exists as the list screen plus the indexes on
  `[storeId, status, createdAt]` and `[employeeId, status, createdAt]`.
