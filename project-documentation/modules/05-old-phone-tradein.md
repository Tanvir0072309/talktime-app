# 05 · Old Phone / Trade-In

**Purpose.** Take a used device off a customer: document it, get it priced by someone with
authority, pay for it, and put it into resellable stock.

**Roles.** All three for intake and finalisation · **ADMIN and STORE_MANAGER only for pricing**.

**API prefix.** `/api/v1/oldPhones` · **Frontend.** `app/(tabs)/oldPhone/`

> This is the module with the clearest role separation in the product. An employee can do
> everything **except decide what the device is worth**.

---

## Features

### Intake (any role)
- **IMEI** capture — unique across the whole system, so the same handset cannot be taken in twice
- Brand, model, RAM, storage, colour, condition, free-text comment
- **Photo upload** — the original spec calls for 6 angles (front, back, sides, top, bottom);
  the field is an unbounded `photos[]` array, uploaded to Supabase via a signed URL
- **Up to four third-party valuation forms** (`cashifyForm1` … `cashifyForm4`, stored as JSON) plus
  a `cashifyPrice` reference figure
- **Save and resume** — the record can be updated before and after submission
- Submit → `purchaseStatus = PENDING`, `isPurchased = false`

### Pricing (ADMIN / STORE_MANAGER)
- **Assign a price range** — `pricingMin` and `pricingMax`, reviewed against the photos and the
  third-party valuations
- **Revise the price range** later if the device turns out different

### Finalisation (any role)
- Record the `finalPurchasePrice`
- Link the `Customer` and their `CustomerIdentity` (Aadhaar + PAN)
- Attach the original `purchaseReceipt`, the `accessories` (charger, box, …) as JSON, and the
  `paymentProof` for the money paid out
- Sets `isPurchased = true` and `purchasedAt`, and records `boughtById`

### Inventory & reporting
- Browse purchased stock · filter by brand · live status
- Purchase analytics by date, date range, status counts and store
- Export all trade-ins, or only the purchased ones
- Soft-delete · permanently delete (ADMIN)

## Screens

| Screen | Path |
|---|---|
| Trade-in list | `app/(tabs)/oldPhone/index.tsx` |
| Old phone profile | `app/(tabs)/oldPhone/OldPhoneProfile.tsx` |
| Intake form | `app/(tabs)/oldPhone/AddOldPhone.tsx` |
| Edit | `app/(tabs)/oldPhone/EditOldPhone.tsx` |
| Admin inventory view | `app/(tabs)/admin-home/OldPhoneInventory.tsx` |
| Manager inventory view | `app/(tabs)/manager-home/OldPhoneInventory.tsx` |
| Purchase tab | `app/(tabs)/purchase.tsx` — but the tab's `href` points at `/(tabs)/oldPhone` |

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/oldPhones/add` | ✅ | ✅ | ✅ |
| GET | `/oldPhones` | ✅ | ✅ | ✅ |
| GET | `/oldPhones/:id` | ✅ | ✅ | ✅ |
| PATCH | `/oldPhones/:id` | ✅ | ✅ | ✅ |
| **PATCH** | **`/oldPhones/assign-price/:id`** | ✅ | ✅ | **⛔** |
| **PATCH** | **`/oldPhones/update-pricing/:id`** | ✅ | ✅ | **⛔** |
| PATCH | `/oldPhones/finalize/:id` | ✅ | ✅ | ✅ |
| GET | `/oldPhones/by-brand` | ✅ | ✅ | ✅ |
| GET | `/oldPhones/live-status` | ✅ | ✅ | ✅ |
| GET | `/oldPhones/analytics/by-date` | ✅ | ✅ | ✅ |
| GET | `/oldPhones/analytics/by-date-range` | ✅ | ✅ | ✅ |
| GET | `/oldPhones/analytics/status-counts` | ✅ | ✅ | ✅ |
| GET | `/oldPhones/analytics/by-store` | ✅ | ✅ | ✅ |
| POST | `/oldPhones/export` | ✅ | ✅ | ✅ |
| POST | `/oldPhones/export-purchased` | ✅ | ✅ | ✅ |
| DELETE | `/oldPhones/:id` | ✅ | ✅ | ✅ |
| DELETE | `/oldPhones/:id/permanent` | ✅ | ⛔ | ⛔ |

## Data model

**`OldPhone`**

| Group | Fields |
|---|---|
| Identity | `imei` **(unique)** · `brand` · `model` · `ram` · `storage` · `color` · `condition` · `comment` |
| Evidence | `photos[]` · `cashifyForm1` · `cashifyForm2` · `cashifyForm3` · `cashifyForm4` · `cashifyPrice` |
| Pricing | `basePrice` · `pricingMin` · `pricingMax` · `finalPurchasePrice` |
| State | `purchaseStatus` (`PENDING`/`APPROVED`/`REJECTED`) · `isPurchased` · `purchasedAt` · `isActive` |
| People | `customerId` (who sold it) · `addedById` · `boughtById` · `storeId` |
| Paperwork | `purchaseReceipt` · `accessories` (JSON) · `paymentProof` |

## Flow

```mermaid
stateDiagram-v2
    [*] --> Draft: employee starts intake
    note right of Draft
        IMEI · brand · model · RAM/storage/colour
        photos uploaded to Supabase
        up to 4 valuation forms
    end note

    Draft --> Draft: PATCH /oldPhones/:id (save & resume)
    Draft --> Pending: POST /oldPhones/add
    note right of Pending
        purchaseStatus = PENDING
        isPurchased = false
        🔔 event OLD_PHONE_PRICE_REQUESTED
        → Action Center item for ADMIN/MANAGER
    end note

    Pending --> Priced: PATCH /assign-price/:id ⚠️ ADMIN / MANAGER only
    note right of Priced
        pricingMin + pricingMax set
        employee quotes the range to the customer
    end note

    Priced --> Priced: PATCH /update-pricing/:id (revise)
    Priced --> Purchased: PATCH /finalize/:id
    note right of Purchased
        finalPurchasePrice · boughtById · purchasedAt
        customer identity + receipt + accessories + payment proof
        isPurchased = true → enters resellable stock
    end note

    Pending --> Rejected: not taken in
    Priced --> Rejected: customer declines the offer
    Purchased --> Resold: sold on via POST /sales/old-phone

    Rejected --> [*]
    Resold --> [*]
    Purchased --> Deleted: DELETE /oldPhones/:id (soft)
    Deleted --> [*]: DELETE /:id/permanent (ADMIN)
```

## Notes & gaps

- **The pricing gate is the whole point of the module.** `assign-price` and `update-pricing` are the
  only two inventory endpoints in the system that exclude `EMPLOYEE`
  (`oldPhoneRoute.ts:100` and `:120`).
- **`finalize` is open to employees.** Once a price range exists, the counter staff can complete the
  purchase without going back to a manager — deliberate, so the customer is not kept waiting twice.
- **"Cashify" is a field name, not an integration.** `cashifyForm1..4` are free-form JSON blobs that
  staff fill in by hand from the third-party site. There is no API call to Cashify anywhere in the
  codebase, despite the original `Docs/` describing *"Cashify integration forms"*.
- **Six photos is a convention, not a constraint.** Nothing in the schema or the Zod validation
  enforces six images.
- **No dealer sell-through flow.** `Docs/Mobile Shop Management.docx` Phase 2 §6 describes admins
  adding dealers and selling old phones to them in bulk. The code has `CustomerRole.DEALER` and lets
  you record a sale of an old phone, but there is no dealer management module, no dealer dropdown
  and no bulk dealer disposal. See [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- `purchaseStatus` has an `APPROVED` value that the pricing flow does not obviously set — the
  functional gate is `pricingMin`/`pricingMax` being present and then `isPurchased`.
