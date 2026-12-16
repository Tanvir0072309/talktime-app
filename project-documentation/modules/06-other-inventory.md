# 06 · Other Inventory (Accessories)

**Purpose.** Everything that is not a phone — cases, chargers, audio, power banks, cables — held and
sold through the same machinery as phones.

**Roles.** All three.

**API prefix.** `/api/v1/otherInventory` · **Frontend.** surfaced through the sale wizard and
master search rather than a dedicated tab.

---

## Features

- **Nine accessory types**, from the shared `InventoryType` enum:
  `AIRBUDS` · `CHARGER` · `CASE` · `SCREEN_PROTECTOR` · `HEADPHONES` · `SPEAKER` ·
  `POWER_BANK` · `CABLE` · `OTHER_INVENTORY`
- Brand, model and free-text description
- `basePrice`, `stock`, `sold` counter, `availability` flag and a `stockThreshold` (default 3)
- Photo gallery plus a free-form attribute spec (`OtherInventorySpec.attributes` as JSON), so each
  accessory type can carry its own fields without a schema change
- An attachable `Discount`, the same shared discount record phones use
- **Sold through the standard sale wizard** — `POST /sales/other-inventory`, including a bulk variant
- Can be the subject of a **lead** (a customer can be waiting for an accessory, not just a phone)
- **Analytics** — by date, by date range, status counts, by store
- Soft-delete via `isActive`

## Screens

There is no `app/(tabs)/otherInventory/` route group. Accessories appear in:

| Where | Path |
|---|---|
| Sale wizard — inventory step | `app/(tabs)/sales/add/InventorySelectionStep.tsx` |
| Sale list and profile | `app/(tabs)/sales/index.tsx`, `SaleProfile.tsx` |
| Dashboard inventory section | `app/(tabs)/*-home/Dashboard.tsx` (as `OTHER_INVENTORY` totals) |

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/otherInventory/analytics/by-date` | ✅ | ✅ | ✅ |
| GET | `/otherInventory/analytics/by-date-range` | ✅ | ✅ | ✅ |
| GET | `/otherInventory/analytics/status-counts` | ✅ | ✅ | ✅ |
| GET | `/otherInventory/analytics/by-store` | ✅ | ✅ | ✅ |

Create, read, update and delete for accessories are **not** exposed on this router — records are
created and maintained through the sales and dashboard paths and direct Prisma use in services.
See notes.

## Data model

| Model | Key fields |
|---|---|
| `OtherInventory` | `type` (`InventoryType`) · `brand` · `model` · `description` · `basePrice` · `stock` · `sold` · `availability` · `stockThreshold` (default 3) · `photos[]` · `discountId` · `storeId` · `addedById` · `isActive` |
| `OtherInventorySpec` | 1-to-1 · `attributes` (JSON) · `photos[]` |

## Flow

```mermaid
flowchart LR
    A["Accessory record<br/>type · brand · model · price · stock"] --> B{"stock vs<br/>stockThreshold (3)"}
    B -->|"above"| C["✅ Available"]
    B -->|"at or below"| D["🟡 Low stock → dashboard alert"]
    B -->|"zero"| E["🔴 Unavailable"]
    C --> F["Sale wizard → POST /sales/other-inventory"]
    D --> F
    F --> G["stock − qty · sold + qty"]
    G --> B
    E --> H["Lead or waitlist entry against<br/>inventoryType = accessory"]
```

## Notes & gaps

- **The accessory router is analytics-only.** Unlike new and old phones, there is no
  `POST /otherInventory/add` or `PATCH /otherInventory/:id`. Anyone planning accessory management
  screens should expect to add those endpoints first — this is the thinnest module in the product.
- **No dedicated screens.** Accessories are visible wherever inventory is aggregated, but there is
  no browse/edit UI for them.
- `OtherInventorySpec.attributes` being untyped JSON is deliberate: a power bank and a screen
  protector need different fields.
- The original `Docs/` do not mention accessories at all — this module is entirely additional to the
  written spec. See [05-Gap-Analysis.md](../05-Gap-Analysis.md).
