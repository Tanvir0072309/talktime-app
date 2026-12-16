# 14 · Quotes · Reservations · Waitlists

**Purpose.** The three ways a customer can be mid-purchase without a sale existing yet: they have a
written price, they have stock held for them, or they are waiting for stock to arrive.

**Roles.** All three.

**API prefix.** `/api/v1/quotes`, `/api/v1/inventory-workflows`
**Frontend.** no dedicated tab — surfaced through the Action Center and CRM screens.

> None of this is in the original `Docs/`. It is entirely additional to the written spec.

---

## Features

### Quotes — a written price with a shelf life
- Auto-numbered (`quoteNumber`, unique) and tied to a customer, optionally to a lead
- Line detail: inventory type and item, phone variant, `unitPrice`, `quantity`, `discountAmount`,
  `totalAmount`
- A `paymentMethod` and a shareable `paymentLink`
- `validUntil` date and free-text `notes`
- A full engagement trail: `sharedAt` → `viewedAt` → `acceptedAt` → `convertedAt`
- Links to the `Sale` it became (`saleId`)
- Status transitions via `PATCH /quotes/:id/status` (default `DRAFT`)

### Reservations — stock held for a named customer
- Holds a specific inventory item or phone variant for a customer until `reservedUntil`
- Optional link to the lead that prompted it, plus a note
- **Converts straight into a sale** — `convertedSaleId` points at the resulting `Sale`
- Status via `PATCH /inventory-workflows/reservations/:id/status` (default `ACTIVE`)
- **Expiring reservations appear in the Action Center** at `reservationExpiringHours` (default 12 h)

### Waitlists — demand for stock that is not there
- Registers a customer's interest in a brand/model (or an inventory type) with a budget range
- When matching stock arrives, the match is recorded: `matchedInventoryType`,
  `matchedInventoryId`, `matchedPhoneVariantId`, `matchedAt`
- **Waitlist matches appear in the Action Center** so someone calls the customer
- Status via `PATCH /inventory-workflows/waitlists/:id/status` (default `WAITING`)

## Screens

No `app/(tabs)/quotes/` or `.../inventory-workflows/` route group exists. These records surface in:

| Where | Path |
|---|---|
| Action Center — expiring reservations, waitlist matches | `app/(tabs)/settings/action-center.tsx` |
| Lead profile — quotes and holds for that lead | `crm/leads/LeadProfile.tsx`, `sales/leads/LeadProfile.tsx` |
| Customer profile | `customers/CustomerProfile.tsx` |

## API endpoints

| Method | Path | All roles |
|---|---|:--:|
| GET | `/quotes` | ✅ |
| POST | `/quotes` | ✅ |
| PATCH | `/quotes/:id/status` | ✅ |
| GET | `/inventory-workflows/reservations` | ✅ |
| POST | `/inventory-workflows/reservations` | ✅ |
| PATCH | `/inventory-workflows/reservations/:id/status` | ✅ |
| GET | `/inventory-workflows/waitlists` | ✅ |
| POST | `/inventory-workflows/waitlists` | ✅ |
| PATCH | `/inventory-workflows/waitlists/:id/status` | ✅ |

Scoped to the caller's store for non-admins, as everywhere else.

## Data model

| Model | Key fields | Default status |
|---|---|---|
| `Quote` | `quoteNumber` (unique) · `customerId` · `leadId` · `saleId` · `inventoryType` · `inventoryId` · `phoneVariantId` · `unitPrice` · `quantity` · `discountAmount` · `totalAmount` · `paymentMethod` · `paymentLink` · `validUntil` · `sharedAt` · `viewedAt` · `acceptedAt` · `convertedAt` | `DRAFT` |
| `InventoryReservation` | `customerId` · `leadId` · `inventoryType` · `inventoryId` · `phoneVariantId` · `reservedUntil` · `note` · `convertedSaleId` | `ACTIVE` |
| `InventoryWaitlist` | `customerId` · `leadId` · `inventoryType` · `brand` · `model` · `budgetMin` · `budgetMax` · `note` · `matchedInventoryType` · `matchedInventoryId` · `matchedPhoneVariantId` · `matchedAt` | `WAITING` |

All three carry `storeId`, `createdById` and `isActive`.

## Flow

```mermaid
flowchart TD
    C(["Customer interested but<br/>not buying today"]) --> WHY{"Why not?"}

    WHY -->|"wants the price in writing"| Q1["Create a Quote<br/>POST /quotes"]
    Q1 --> Q2["DRAFT → shared (sharedAt)"]
    Q2 --> Q3["Customer opens it (viewedAt)"]
    Q3 --> Q4{"Within validUntil?"}
    Q4 -->|"accepts"| Q5["acceptedAt → convert<br/>convertedAt + saleId"]
    Q4 -->|"lapses"| Q6["Expired"]
    Q5 --> SALE

    WHY -->|"coming back with the money"| R1["Create a Reservation<br/>POST /inventory-workflows/reservations"]
    R1 --> R2["ACTIVE until reservedUntil"]
    R2 --> R3{"Approaching expiry<br/>(12 h rule)"}
    R3 --> R4["⚠️ Action Center item<br/>'reservation expiring'"]
    R4 --> R5{"Outcome"}
    R5 -->|"returns"| R6["Convert → convertedSaleId"]
    R5 -->|"no show"| R7["Released — stock freed"]
    R6 --> SALE

    WHY -->|"we don't have it in stock"| W1["Create a Waitlist entry<br/>brand · model · budget range"]
    W1 --> W2["WAITING"]
    W2 --> W3{"Matching stock arrives?"}
    W3 -->|yes| W4["Match recorded<br/>matchedAt + matched* fields"]
    W4 --> W5["⚠️ Action Center item<br/>'waitlist match' → call the customer"]
    W5 --> W6{"Still interested?"}
    W6 -->|yes| SALE
    W6 -->|no| W7["Closed"]
    W3 -->|"never"| W7

    SALE(["Sale recorded"])
```

## Notes & gaps

- **Status fields are plain strings** on all three models (`"DRAFT"`, `"ACTIVE"`, `"WAITING"` as
  defaults) rather than Prisma enums, so the complete state sets live in controller and service code.
- **No UI of their own.** The API is complete but the only place these records are visible is the
  Action Center and the lead/customer profiles. Building quote and reservation screens needs no new
  endpoints.
- **Reservations do not actually hold stock.** Creating a reservation does not decrement
  `PhoneVariant.stock`, so two reservations can be taken against the last unit. The expiry rule and
  the Action Center item are the only safeguards.
- **Waitlist matching is not automatic in cron.** The matching fields exist and the Action Center
  surfaces matches, but there is no scheduled job that scans new stock against open waitlists.
