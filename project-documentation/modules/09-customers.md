# 09 · Customers

**Purpose.** One record per person the shop deals with, whether they bought, sold a device, asked
for a discount, or just enquired. Everything in the CRM hangs off it.

**Roles.** All three (permanent delete: ADMIN only).

**API prefix.** `/api/v1/customers`, `/api/v1/activities`, `/api/v1/customer-journeys`
**Frontend.** `app/(tabs)/customers/`, `app/(tabs)/sales/customers/`, `crm/activities/`

---

## Features

### Customer profile
- Create and edit — name, **unique phone number**, email, address, pin code, city, district, state, country
- `CUSTOMER` or `DEALER` role (dealers are the trade buyers of used stock)
- Preferred payment method (`CREDIT_CARD`, `DEBIT_CARD`, `UPI`, `CASH`, `NET_BANKING`, `EMI`, `OTHER`) and preferred bank — used to target card-offer campaigns
- Free-form tags for segmentation
- `lastInteraction` timestamp, maintained as activities are logged
- `convertedFromLeadAt` — records when an enquiry became a buyer
- Soft-delete · permanently delete (ADMIN) · export

### Identity (KYC)
- A separate `CustomerIdentity` record holding Aadhaar number + images and PAN number + image —
  required when buying a used device from them

### Activity timeline
- Log an activity against a customer (type, entity, entity id, description)
- Read activity types, recent activity across the store, or one customer's full timeline

### Customer journeys
- Post-purchase sequences: a `journeyType` with a `triggerAt`, `scheduledFor` and `completedAt`
- Listed and marked complete from the app
- Created automatically on `SALE_COMPLETED`

## Screens

| Screen | Path |
|---|---|
| Customer list | `app/(tabs)/customers/index.tsx` · `app/(tabs)/sales/customers/index.tsx` |
| Customer profile | `app/(tabs)/customers/CustomerProfile.tsx` · `sales/customers/CustomerProfile.tsx` |
| Add customer | `app/(tabs)/customers/AddCustomer.tsx` · `sales/customers/AddCustomer.tsx` |
| Edit customer | `app/(tabs)/customers/EditCustomer.tsx` · `sales/customers/EditCustomer.tsx` |
| Activities | `app/(tabs)/crm/activities/index.tsx` · `app/(tabs)/sales/activities/index.tsx` |

> The `customers` route group has `href: null` (`app/(tabs)/_layout.tsx:300`) — **not a tab**.
> It is reached from the sale wizard, master search, or the Sales tab's nested copy.

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/customers/add` | ✅ | ✅ | ✅ |
| GET | `/customers` | ✅ | ✅ | ✅ |
| GET | `/customers/:id` | ✅ | ✅ | ✅ |
| PATCH | `/customers/:id` | ✅ | ✅ | ✅ |
| DELETE | `/customers/:id` | ✅ | ✅ | ✅ |
| DELETE | `/customers/:id/permanent` | ✅ | ⛔ | ⛔ |
| POST | `/customers/export` | ✅ | ✅ | ✅ |
| POST | `/activities` | ✅ | ✅ | ✅ |
| GET | `/activities/types` | ✅ | ✅ | ✅ |
| GET | `/activities/recent` | ✅ | ✅ | ✅ |
| GET | `/activities/customer/:customerId` | ✅ | ✅ | ✅ |
| GET | `/customer-journeys` | ✅ | ✅ | ✅ |
| PATCH | `/customer-journeys/:id/complete` | ✅ | ✅ | ✅ |

## Data model

| Model | Key fields |
|---|---|
| `Customer` | `name` · `phoneNumber` **(unique)** · `email` · address block · `role` (`CUSTOMER`/`DEALER`) · `preferredPaymentMethod` · `preferredPaymentBank` · `tags[]` · `lastInteraction` · `convertedFromLeadAt` · `isActive` |
| `CustomerIdentity` | 1-to-1 with `Customer` · `aadharNumber` · `aadharImage[]` · `panCardNumber` · `panCardImage` |
| `CustomerActivity` | `activityType` · `entity` · `entityId` · `description` · `createdAt` |
| `CustomerJourney` | `journeyType` · `status` (`PENDING` default) · `triggerAt` · `scheduledFor` · `completedAt` · `metadata` · optional `saleId` and `storeId` |

A `Customer` is the parent of: sales, leads, follow-ups, old phones sold, quotes, reservations,
waitlists, campaign recipients, WhatsApp message logs, scheduled notifications, discount requests,
activities and journeys.

## Flow

```mermaid
flowchart TD
    E1["Walk-in with no purchase"] --> C["Customer record<br/>(phone number is the unique key)"]
    E2["Sale wizard step 1"] --> C
    E3["Trade-in intake"] --> C
    E4["Lead import"] --> C

    C --> ID{"Selling us<br/>a device?"}
    ID -->|yes| KYC["CustomerIdentity<br/>Aadhaar + PAN + images"]
    ID -->|no| SKIP[" "]

    C --> TL["CustomerActivity timeline<br/>calls · visits · messages · purchases"]
    C --> LEAD["Lead — interest, budget, pipeline stage"]
    C --> SALE["Sale"]
    SALE --> CJ["CustomerJourney<br/>post-purchase sequence"]
    CJ --> CJS{"status"}
    CJS -->|PENDING| WAIT["scheduledFor in the future"]
    WAIT --> DONE["PATCH /customer-journeys/:id/complete"]
    C --> SEG["Tags + preferred payment<br/>→ campaign segmentation"]
```

## Notes & gaps

- **Phone number is the unique key.** Two people cannot share a number, and a re-visit is matched by
  phone — this is what makes lead dedup on import work.
- **A `Customer` has no `storeId`.** Customers are global across branches; scoping happens on the
  records that reference them (sales, leads, follow-ups). A customer who buys at two branches is one
  record visible to both.
- `CustomerJourney.status` and `journeyType` are plain `String`s, not enums, so the valid values live
  in the service code rather than the schema.
- The original `Docs/` describe a *"Customer Detail Form if no purchase"* that captures
  credit/debit card details "for future offers". The code stores `preferredPaymentMethod` and
  `preferredPaymentBank` instead — **no card numbers are stored**, which is the right call.
