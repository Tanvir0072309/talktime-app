# 07 · Sales & Billing

**Purpose.** Turn stock into a recorded transaction: who sold what, to whom, at what price, paid
how — and feed every dashboard in the product.

**Roles.** All three (permanent delete: ADMIN only · analytics reads: ADMIN and STORE_MANAGER only).

**API prefix.** `/api/v1/sales`, `/api/v1/salesAnalytics` · **Frontend.** `app/(tabs)/sales/`

---

## Features

### The sale wizard — four steps
1. **Customer** — search an existing customer by phone number, or create one inline
2. **Inventory** — pick what is being sold: a new-phone variant, a purchased old phone, or an
   accessory; set the quantity
3. **Payment** — `CARD` (card details captured as JSON), `UPI` (UPI id or phone), or `CASH`
   (nothing extra); apply an approved discount
4. **Success** — confirmation, with the sale written and stock decremented

### Recording
- Create a sale per inventory type: `/sales/new-phone`, `/sales/old-phone`, `/sales/other-inventory`
- **Bulk create** for each type — for back-filling a day's paper sales
- Every sale carries `employeeId` (who sold it), `storeId`, `quantity`, `totalPrice`, optional
  `discountId`, optional `phoneVariantId`, and a `status` (defaults to `COMPLETED`)
- Per-type sale lists, a filterable all-sales list, and a sale profile
- Edit a sale · void it (soft-delete) · permanently delete (ADMIN) · export

### Analytics (`/salesAnalytics/*` — ADMIN and STORE_MANAGER)
Total · by date · by month · by store (all, or one) · by brand (one, or all) ·
by employee (all, or one) · summary · trends. Plus an export that **employees can also call**.

## Screens

| Screen | Path |
|---|---|
| Sale list | `app/(tabs)/sales/index.tsx` |
| Wizard entry | `app/(tabs)/sales/add/index.tsx` |
| Step 1 — Customer | `app/(tabs)/sales/add/CustomerSelectionStep.tsx` |
| Step 2 — Inventory | `app/(tabs)/sales/add/InventorySelectionStep.tsx` |
| Step 3 — Payment | `app/(tabs)/sales/add/PaymentSelectionStep.tsx` |
| Step 4 — Success | `app/(tabs)/sales/add/SaleSuccessStep.tsx` |
| Sale profile | `app/(tabs)/sales/SaleProfile.tsx` |
| Edit sale | `app/(tabs)/sales/EditSale.tsx` |
| Sales analysis | `app/(tabs)/sales/analysis.tsx` |

Wizard state is held in `frontend/context/SaleFormContext.tsx`.

## API endpoints

### Sales

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/sales` | ✅ | ✅ | ✅ |
| GET | `/sales/:id` | ✅ | ✅ | ✅ |
| POST | `/sales/new-phone` | ✅ | ✅ | ✅ |
| POST | `/sales/new-phone/bulk` | ✅ | ✅ | ✅ |
| GET | `/sales/new-phone` | ✅ | ✅ | ✅ |
| POST | `/sales/old-phone` | ✅ | ✅ | ✅ |
| POST | `/sales/old-phone/bulk` | ✅ | ✅ | ✅ |
| GET | `/sales/old-phone` | ✅ | ✅ | ✅ |
| POST | `/sales/other-inventory` | ✅ | ✅ | ✅ |
| POST | `/sales/other-inventory/bulk` | ✅ | ✅ | ✅ |
| GET | `/sales/other-inventory` | ✅ | ✅ | ✅ |
| POST | `/sales/add` *(alias → old phone)* | ✅ | ✅ | ✅ |
| POST | `/sales/bulk-add` *(alias → old phone bulk)* | ✅ | ✅ | ✅ |
| PATCH | `/sales/:id` | ✅ | ✅ | ✅ |
| DELETE | `/sales/:id` | ✅ | ✅ | ✅ |
| DELETE | `/sales/:id/permanent` | ✅ | ⛔ | ⛔ |
| POST | `/sales/export` | ✅ | ✅ | ✅ |

### Sales analytics

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/salesAnalytics/total` | ✅ | ✅ | ⛔ |
| GET | `/salesAnalytics/by-date` | ✅ | ✅ | ⛔ |
| GET | `/salesAnalytics/by-month` | ✅ | ✅ | ⛔ |
| GET | `/salesAnalytics/by-store` · `/by-store/:storeId` | ✅ | ✅ | ⛔ |
| GET | `/salesAnalytics/by-brand/:brandName` · `/by-all-brands` | ✅ | ✅ | ⛔ |
| GET | `/salesAnalytics/by-employee` · `/by-employee/:employeeId` | ✅ | ✅ | ⛔ |
| GET | `/salesAnalytics/summary` | ✅ | ✅ | ⛔ |
| GET | `/salesAnalytics/trends` | ✅ | ✅ | ⛔ |
| POST | `/salesAnalytics/export` | ✅ | ✅ | **✅** |

## Data model

**`Sale`** — `customerId` · `employeeId` · `storeId` · `inventoryType` · `inventoryId` ·
`phoneVariantId` · `quantity` (default 1) · `totalPrice` · `discountId` ·
`paymentMethod` (`CARD`/`UPI`/`CASH`) · `cardDetails` (JSON) · `upiId` ·
`status` (string, default `"COMPLETED"`) · `isActive` · `createdAt`.

Children and consequences: `Quote` (a quote that converted), `InventoryReservation`
(a reservation that converted), `CustomerJourney` (the post-purchase sequence).
Rollups: `DailyStoreSales` and `MonthlyStoreSales`, keyed by store × date × inventory type.

## Flow

```mermaid
flowchart TD
    START(["Start a sale"]) --> S1

    subgraph W["The four-step wizard"]
        S1["1 · Customer<br/>search by phone, or create"]
        S2["2 · Inventory<br/>new phone variant / old phone / accessory<br/>+ quantity"]
        S3["3 · Payment<br/>CARD · UPI · CASH<br/>+ apply approved discount"]
        S4["4 · Success"]
        S1 --> S2 --> S3 --> S4
    end

    S2 --> CHK{"Enough stock?"}
    CHK -->|no| ALT["Offer a reservation<br/>or a waitlist entry"]
    CHK -->|yes| S3

    S3 --> DISC{"Discount<br/>requested?"}
    DISC -->|yes, not yet approved| DR["Raise a discount request<br/>→ wait for a decision"]
    DISC -->|approved or none| S4

    S4 --> POST["POST /sales/&lt;type&gt;"]
    POST --> W1["Sale row written<br/>employeeId · storeId · totalPrice"]
    POST --> W2["Stock decremented<br/>variant.stock − qty · accessory.sold + qty"]
    POST --> W3["🔔 event SALE_COMPLETED"]

    W3 --> R1["DailyStoreSales + MonthlyStoreSales refresh<br/>(queued, drained every minute)"]
    W3 --> R2["CustomerJourney created"]
    W3 --> R3["Lead marked WON, if it came from one"]

    R1 --> DASH["Dashboards & analytics"]
    W1 --> EDIT{"Needs changing?"}
    EDIT -->|"correction"| E1["PATCH /sales/:id"]
    EDIT -->|"void"| E2["DELETE /sales/:id → isActive = false"]
    E2 --> E3["DELETE /sales/:id/permanent (ADMIN)"]
```

## Notes & gaps

- **`Sale.status` is a plain string, not an enum.** It defaults to `"COMPLETED"`; other values are
  set in controller code, so the valid set is not visible in the schema.
- **Card details are stored as JSON.** `Sale.cardDetails` persists whatever the payment step
  captures. Anyone handling PCI concerns should look here first; the original `Docs/` explicitly
  asked for *"Card: Capture card details"*, so this matches the spec rather than contradicting it.
- **No billing/invoice generation.** The original `Docs/` describe a *"Billing Form (Third party)"* —
  the code records the sale but does not produce an invoice document, and there is no third-party
  billing integration. See [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- **`POST /sales/add` and `/bulk-add` are legacy aliases** that both route to the old-phone sale
  handlers (`saleRoute.ts:134,142`). New code should use the explicit per-type paths.
- **Employees can export analytics they cannot read.** `POST /salesAnalytics/export` permits
  `EMPLOYEE` while every `GET` on that router does not.
