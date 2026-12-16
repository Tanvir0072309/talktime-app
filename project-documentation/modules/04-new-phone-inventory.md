# 04 · New Phone Inventory

**Purpose.** The catalogue of new phones the shop sells, broken down into sellable variants, with
stock, pricing, discounts and a full spec sheet.

**Roles.** All three (permanent delete: ADMIN only).

**API prefix.** `/api/v1/newPhones` · **Frontend.** `app/(tabs)/newPhone/`

---

## The three-level structure

This is the part people most often misread:

```
NewPhone          — the model line (e.g. "Samsung Galaxy S24")
 └─ PhoneVariant  — the sellable SKU (RAM × storage × colour), each with its own price and stock
 └─ PhoneSpec     — one spec sheet per model line (camera, battery, processor, warranty…)
```

Stock lives on the **variant**, not the phone. `NewPhone.totalStock` is a rolled-up convenience
field; `NewPhone.basePrice` and `baseVariantId` point at the default variant shown in lists.

## Features

- **Add a phone** with brand, model, base colour, base RAM, base storage, base price, photo and an
  optional product link
- **Variants** — add, list, edit and soft-delete RAM/storage/colour combinations, each with its own
  `price`, `stock`, `stockThreshold` and optional variant-level discount
- **Spec sheet** — resolution, screen type and size, refresh rate, OS (`ANDROID`/`IOS`) and version,
  battery, processor, front and rear camera, gaming-phone flag, company and shop warranty periods,
  extra details as JSON, plus photo and colour galleries
- **Discounts** — a `Discount` can be attached at phone or variant level, carrying a company
  discount, a shop discount, a type (`FLAT`/`PERCENTAGE`/`FIXED`/`OTHER`), an optional card type
  (`VISA`/`MASTERCARD`/`AMEX`/`RUPAY`/`OTHER`) and a duration
- **Browse & search** the catalogue; filter by brand; brand-wise counts
- **Phone profile** showing every variant with price, stock and availability
- **Live availability status** — a single call for current stock state
- **Low-stock alerts** — variants at or below their `stockThreshold` (default 2)
- **Analytics** — by date, by date range, status counts, by store
- **Export** the inventory
- **Soft-delete** a phone or a variant · **permanently delete** either (ADMIN)

## Screens

| Screen | Path |
|---|---|
| Catalogue list | `app/(tabs)/newPhone/index.tsx` |
| Phone profile (variants) | `app/(tabs)/newPhone/NewPhoneProfile.tsx` |
| Add phone | `app/(tabs)/newPhone/AddNewPhone.tsx` |
| Edit phone | `app/(tabs)/newPhone/EditNewPhone.tsx` |
| Admin inventory view | `app/(tabs)/admin-home/NewPhoneInventory.tsx` |
| Manager inventory view | `app/(tabs)/manager-home/NewPhoneInventory.tsx` |

The "New" tab itself is only shown to `EMPLOYEE`
(`href: isEmployee ? '/(tabs)/newPhone' : null`); admins and managers reach the same data through
their `*-home/NewPhoneInventory` screens and master search.

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/newPhones/add` | ✅ | ✅ | ✅ |
| GET | `/newPhones` | ✅ | ✅ | ✅ |
| GET | `/newPhones/:id` | ✅ | ✅ | ✅ |
| PATCH | `/newPhones/:id` | ✅ | ✅ | ✅ |
| DELETE | `/newPhones/:id` | ✅ | ✅ | ✅ |
| DELETE | `/newPhones/:id/permanent` | ✅ | ⛔ | ⛔ |
| GET | `/newPhones/variants/:id` | ✅ | ✅ | ✅ |
| DELETE | `/newPhones/deleteVariant/:id` | ✅ | ✅ | ✅ |
| DELETE | `/newPhones/deleteVariant/:id/permanent` | ✅ | ⛔ | ⛔ |
| GET | `/newPhones/low-stock` | ✅ | ✅ | ✅ |
| GET | `/newPhones/brand-count` | ✅ | ✅ | ✅ |
| GET | `/newPhones/brand/:brand` | ✅ | ✅ | ✅ |
| GET | `/newPhones/live-status` | ✅ | ✅ | ✅ |
| GET | `/newPhones/analytics/by-date` | ✅ | ✅ | ✅ |
| GET | `/newPhones/analytics/by-date-range` | ✅ | ✅ | ✅ |
| GET | `/newPhones/analytics/status-counts` | ✅ | ✅ | ✅ |
| GET | `/newPhones/analytics/by-store` | ✅ | ✅ | ✅ |
| POST | `/newPhones/export` | ✅ | ✅ | ✅ |

## Data model

| Model | Key fields |
|---|---|
| `NewPhone` | `brand` · `model` · `baseColor` · `baseRam` · `baseStorage` · `basePrice` · `basePhoto` · `phoneLink` · `totalStock` · `availability` · `baseVariantId` (unique) · `discountId` · `storeId` · `addedById` · `isActive` |
| `PhoneVariant` | `newPhoneId` · `ram` · `storage` · `color` · `price` · `stock` · `stockThreshold` (default 2) · `isBase` · `discountId` · `isActive` |
| `PhoneSpec` | 1-to-1 with `NewPhone` · `ram[]` · `storage[]` · `colors[]` · `photos[]` · `resolution` · `screenType` · `screenSize` · `refreshRate` · `os` · `osVersion` · `battery` · `processor` · `frontCamera` · `rearCamera` · `gamingPhone` · `companyWarrantyPeriod` · `shopWarrantyPeriod` · `extraDetails` (JSON) |
| `Discount` | `discountType` · `discountCardType` · `discountDuration` · `companyDiscount` · `shopDiscount` · `applicableTo[]` (`InventoryType`) |

## Flow

```mermaid
flowchart TD
    A["Add a phone<br/>POST /newPhones/add"] --> B["NewPhone + base PhoneVariant created<br/>baseVariantId set"]
    B --> C["Add more variants<br/>RAM × storage × colour"]
    C --> D["Each variant: price · stock · stockThreshold"]
    B --> E["Attach a PhoneSpec<br/>camera · battery · warranty · OS"]
    B --> F["Attach a Discount<br/>company + shop, optional card type"]

    D --> G{"Variant stock<br/>vs threshold"}
    G -->|"stock > threshold"| H["✅ Available"]
    G -->|"0 < stock ≤ threshold"| I["🟡 Low stock<br/>GET /newPhones/low-stock"]
    G -->|"stock = 0"| J["🔴 Out of stock<br/>→ offer a waitlist entry"]

    H --> K["Sold via the sale wizard<br/>POST /sales/new-phone"]
    I --> K
    K --> L["Variant stock decremented"]
    L --> G

    J --> M["InventoryWaitlist entry<br/>matched when stock arrives"]
```

## Notes & gaps

- **Stock is per variant.** A list showing "in stock" against a model line can still have the exact
  colour the customer wants at zero. The phone profile screen is the authoritative view.
- **Discounts are a shared table.** One `Discount` row can be attached to many variants, many
  accessories and many sales, and `applicableTo[]` limits which inventory types it applies to.
- `POST /newPhones/add` has its Zod body validation **commented out** in the route file
  (`newPhoneRoute.ts`) — the same is true for `POST /oldPhones/add`. Validation therefore relies on
  the controller. Noted in [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- Any role can add, edit and soft-delete inventory, including `EMPLOYEE`. The original `Docs/`
  assumed admin-only stock control.
