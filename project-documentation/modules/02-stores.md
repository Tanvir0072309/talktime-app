# 02 · Stores

**Purpose.** Represent each physical branch. The `Store` row is the scoping key for nearly every
other table in the system.

**Roles.** ADMIN (full) · STORE_MANAGER (own store, read/update) · EMPLOYEE (read own store).

**API prefix.** `/api/v1/stores` · **Frontend.** `app/(tabs)/stores/`

---

## Features

- **Create a branch** (ADMIN) — name, address, city, state, pin code, phone number
- **List branches** — all for ADMIN, own store for others
- **Store profile** — details plus that branch's staff
- **Edit a branch** — ADMIN, or that branch's own manager
- **Soft-delete** a branch (`isActive = false`) — ADMIN
- **List deactivated** branches — ADMIN
- **Reactivate** a branch — ADMIN
- **Permanently delete** a branch — ADMIN
- **Store users** — view, add, edit, deactivate and reactivate the staff posted to this branch
- **Per-store WhatsApp credentials** — each branch messages from its own WhatsApp Business number:
  - set credentials (ADMIN)
  - view configuration *status* (ADMIN, own-store MANAGER) — the token itself is not returned
  - test the connection (ADMIN, own-store MANAGER)
  - clear credentials (ADMIN)
- **Convenience links** — Google Maps link and WhatsApp link per branch
- **Export** the store list

## Screens

| Screen | Path |
|---|---|
| Store list | `app/(tabs)/stores/index.tsx` |
| Store profile | `app/(tabs)/stores/StoreProfile.tsx` |
| Add store | `app/(tabs)/stores/AddStore.tsx` |
| Edit store | `app/(tabs)/stores/EditStoreProfile.tsx` |
| Deactivated stores | `app/(tabs)/stores/DeactivatedStores.tsx` |
| Store users | `app/(tabs)/stores/StoreUsers.tsx` |

The Stores tab is hidden from `EMPLOYEE` via `redirect={isEmployee}` in `app/(tabs)/_layout.tsx:344`.

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/stores/add` | ✅ | ⛔ | ⛔ |
| GET | `/stores` | ⚠️ **public — no auth at all** | ⚠️ public | ⚠️ public |
| GET | `/stores/:id` | ✅ | ✅ | ✅ |
| POST | `/stores/export` | ✅ | ✅ | ✅ |
| PUT | `/stores/:id` | ✅ | ✅ | ⛔ |
| DELETE | `/stores/:id` | ✅ | ⛔ | ⛔ |
| DELETE | `/stores/:id/permanent` | ✅ | ⛔ | ⛔ |
| GET | `/stores/deactivated` | ✅ | ⛔ | ⛔ |
| PUT | `/stores/reactivate/:id` | ✅ | ⛔ | ⛔ |
| PUT | `/stores/:id/whatsapp-config` | ✅ | ⛔ | ⛔ |
| GET | `/stores/:id/whatsapp-config` | ✅ | ✅ | ⛔ |
| POST | `/stores/:id/whatsapp-config/test` | ✅ | ✅ | ⛔ |
| DELETE | `/stores/:id/whatsapp-config` | ✅ | ⛔ | ⛔ |

## Data model

**`Store`** — `name` · `address` · `city` · `state` · `pinCode` · `phoneNumber` ·
`googleMapsLink` · `whatsappLink` · `whatsappAccessToken` · `whatsappBusinessAccId` ·
`whatsappPhoneNumberId` · `isActive`.

A `Store` is the parent of 20 relations — users, new phones, old phones, other inventory, sales,
discount requests, follow-ups, leads (via customers), campaigns, campaign recipients,
CRM rule configs, WhatsApp logs, quotes, reservations, waitlists, customer journeys, tasks,
audit logs, and the daily/monthly sales rollups.

## Flow

```mermaid
stateDiagram-v2
    [*] --> Active: POST /stores/add (ADMIN)
    Active --> Active: PUT /stores/:id (ADMIN or own manager)
    Active --> Active: WhatsApp credentials set / tested / cleared
    Active --> Deactivated: DELETE /stores/:id (isActive = false)
    Deactivated --> Active: PUT /stores/reactivate/:id
    Deactivated --> [*]: DELETE /stores/:id/permanent
```

## Notes & gaps

- ⚠️ **`GET /stores` is unauthenticated.** `storeRoute.ts` has no `router.use(authenticate)`, and the
  list route (`:40`) declares neither `authenticate` nor `authorize` — unlike every other route in
  the file. Anyone who can reach the API can list every branch with its address and phone number.
  See [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- **WhatsApp credentials are per store, not global.** A branch with no credentials cannot send
  WhatsApp campaigns — messages stay `PENDING`. This is the first thing to check when a store
  reports "messages aren't going out".
- Deactivating a store does **not** cascade: its users, inventory and sales stay active. Scoping
  still works, so a manager posted to a deactivated store keeps working as before.
- The original `Docs/` never mention per-store WhatsApp credentials, multi-store scoping, or a
  store deactivation lifecycle — see [05-Gap-Analysis.md](../05-Gap-Analysis.md).
