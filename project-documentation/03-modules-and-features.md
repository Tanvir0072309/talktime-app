# TalkTime | Modules and features

## Verification by module

18 December 2026 · Jest ran against the project's Prisma mock. **89 tests passed and 40 tests failed** across 26 suites. Five suites passed completely. Of the other 21, six had failing cases and 15 could not run. Errors included an unresolved CRM service import and missing Supabase configuration. These are mixed results. They do not establish that every associated feature is broken.

The frontend transport-import check passed. Twelve direct validation checks passed for email or phone login, required passwords, signup role and store selection, six-digit OTPs, store names and postal codes. These exercise the form schemas without a device. No native navigation, camera, payment or live messaging test was run.

| Module | Frontend | Backend |
|---|---|---|
| 01 · Authentication | Passed · login and OTP schemas | Blocked · auth suite |
| 02 · Stores | Passed · store validation | Failed · store cases |
| 03 · Staff | Passed · signup schema | Blocked · user suite |
| 04 · New phones | Code-reviewed | Passed · new phone controller |
| 05 · Old phones | Code-reviewed | Blocked · old phone controller |
| 06 · Accessories | Code-reviewed | Passed · analytics only |
| 07 · Sales | Code-reviewed | Blocked · sale controller |
| 08 · Discounts | Code-reviewed | Blocked · discount suite |
| 09 · Customers | Code-reviewed | Passed · filters only. Controller blocked |
| 10 · Leads | Code-reviewed | Blocked · lead suite |
| 11 · Follow-ups | Code-reviewed | Blocked · follow-up suite |
| 12 · Campaigns | Code-reviewed | Failed · campaign and template cases |
| 13 · CRM intelligence | Code-reviewed | Code-reviewed |
| 14 · Stock workflows | Code-reviewed | Code-reviewed |
| 15 · Analytics | Code-reviewed | Passed · inventory analytics. Sales analytics failed |
| 16 · Tasks | Code-reviewed | Failed · task cases |
| 17 · Notifications | Code-reviewed | Blocked · notification suite |
| 18 · Exports | Code-reviewed | Failed · store export case |
| 19 · Audit and settings | Code-reviewed | Code-reviewed |
| 20 · Jobs | Code-reviewed | Failed · dispatcher cases. Sync blocked |

## Module map

Five layers. Anything above depends on everything below it.

```mermaid
flowchart TB
    subgraph L5[" Intelligence & reporting"]
        M15["15 · Dashboards & Analytics"]
        M13["13 · CRM Intelligence"]
        M16["16 · Tasks & Action Center"]
        M18["18 · Exports"]
        M19["19 · Audit & Settings"]
    end

    subgraph L4[" CRM & engagement"]
        M10["10 · Leads"]
        M11["11 · Follow-ups"]
        M12["12 · Campaigns · Templates · WhatsApp"]
        M17["17 · Notifications"]
    end

    subgraph L3[" Transactions"]
        M07["07 · Sales & Billing"]
        M08["08 · Discount Approval"]
        M14["14 · Quotes · Reservations · Waitlists"]
    end

    subgraph L2[" Inventory"]
        M04["04 · New Phone Inventory"]
        M05["05 · Old Phone / Trade-In"]
        M06["06 · Other Inventory"]
    end

    subgraph L1[" Foundation"]
        M01["01 · Auth & Identity"]
        M02["02 · Stores"]
        M03["03 · Users & Staff"]
        M09["09 · Customers"]
        M20["20 · Platform Jobs"]
    end

    L2 --> L1
    L3 --> L2
    L3 --> L1
    L4 --> L3
    L4 --> L1
    L5 --> L4
    L5 --> L3
    L5 --> L2

    M08 -.->|"approved price feeds billing"| M07
    M05 -.->|"finalised trade-in becomes stock"| M07
    M10 -.->|"won lead becomes a sale"| M07
    M14 -.->|"reservation converts to sale"| M07
    M10 -.->|"schedules"| M11
    M11 -.->|"triggers"| M17
    M12 -.->|"logs delivery into"| M17
    M13 -.->|"recommends actions on"| M10
    M16 -.->|"raises items from"| M08
    M16 -.->|"raises items from"| M11
```

---

## Module catalogue

| # | Module | What it does | Roles | API prefix | Frontend area |
|---|---|---|---|---|---|
| 01 | **Auth & Identity** | Signup with email OTP, login, password reset, token refresh | public + all | `/auth` | `app/auth/` |
| 02 | **Stores** | Branch records, deactivate/reactivate, per-store WhatsApp credentials | A · M | `/stores` | `app/(tabs)/stores/` |
| 03 | **Users & Staff** | Staff accounts, role assignment, store posting, own profile | A · M (self: all) | `/users` | `app/(tabs)/users/`, `settings/profile` |
| 04 | **New Phone Inventory** | Phone catalogue, RAM/storage/colour variants, stock, thresholds, discounts | all | `/newPhones` | `app/(tabs)/newPhone/` |
| 05 | **Old Phone / Trade-In** | Used-device intake, photos, valuation forms, price approval, purchase | all (pricing: A · M) | `/oldPhones` | `app/(tabs)/oldPhone/` |
| 06 | **Other Inventory** | Accessories — cases, chargers, audio, power banks, cables | all | `/otherInventory` | via sale wizard |
| 07 | **Sales & Billing** | 4-step sale wizard, payment capture, edit/void, sales analytics | all | `/sales`, `/salesAnalytics` | `app/(tabs)/sales/` |
| 08 | **Discount Approval** | Employee raises a discount request; manager/admin approves, modifies or rejects | all (decide: A · M) | `/discountRequests` | `*/discountRequest/` |
| 09 | **Customers** | Customer profiles, Aadhaar/PAN identity, activity timeline, journeys | all | `/customers`, `/activities`, `/customer-journeys` | `app/(tabs)/customers/` |
| 10 | **Leads** | 9 sources, 7-stage pipeline, lead scoring, recommendations, import/export | all (automation: A · M) | `/leads` | `crm/leads/`, `sales/leads/` |
| 11 | **Follow-ups** | Scheduled contact queue — today, overdue, missed; reschedule and complete | all | `/followUps` | `crm/followups/`, `sales/followups/` |
| 12 | **Campaigns · Templates · WhatsApp** | Bulk messaging, WhatsApp template approval, delivery logs, inbound webhook | all | `/campaigns`, `/templates`, `/offer-notifications` | `crm/campaigns/`, `crm/templates/` |
| 13 | **CRM Intelligence** | Scoring/automation rule config, funnel analytics, campaign recommendations | all (write rules: A · M) | `/crm` | `crm/dashboard/rules`, `crm/dashboard/analysis` |
| 14 | **Quotes · Reservations · Waitlists** | Price quotes, held stock with expiry, out-of-stock waitlist matching | all | `/quotes`, `/inventory-workflows` | surfaced in Action Center |
| 15 | **Dashboards & Analytics** | Role-scoped overview, KPIs, charts, daily/monthly rollups, ETag cache | all (sections vary) | `/dashboard`, `/salesAnalytics` | `*-home/Dashboard`, `*-home/Analytics` |
| 16 | **Tasks & Action Center** | Task board, SLA rules, auto-flagged overdue work, 30-min automation sweep | A · M (view: all) | `/admin-tasks`, `/ops` | `*-home/Tasks`, `settings/action-center` |
| 17 | **Notifications** | In-app bell, Expo push, device registration, scheduled sends | all | `/notifications` | `crm/notifications/`, `settings/notifications` |
| 18 | **Exports** | Async CSV/XLSX/JSON export jobs with progress and retry | all | `/exports` | `settings/export-jobs` |
| 19 | **Audit & Settings** | Audit trail, app settings, profile, privacy, storage, help | A · M (audit) · all (settings) | `/audit-logs` | `app/(tabs)/settings/` |
| 20 | **Platform Jobs** | Cron, worker processes, POS sync endpoints, raw staging tables, health | system | `/sync`, `/health` | — |

**Legend:** A = `ADMIN`, M = `STORE_MANAGER`, all = all three roles.
"Roles" is the coarse answer — the exact per-endpoint matrix is in
the full permission matrix in Roles and ownership.

---

## 01 · Auth & Identity

**Purpose.** Get a staff member into the app with a verified email, a role and a store posting, and
keep them signed in safely.

**Roles.** Public (signup/login/reset) · all roles (change password, logout).

**API prefix.** `/api/v1/auth` · **Frontend.** `app/auth/`

---

### Features

- **Signup with email OTP** — an account is created inactive; an OTP is emailed before it can be used
- **Resend signup OTP** — for a lost or expired code
- **Confirm registration** — verifies the OTP and activates the account (`otpVerified = true`)
- **Login** — email + password, returns a JWT access token and a refresh token
- **Forgot password** — sends an OTP to the registered email
- **Resend forgot-password OTP**
- **Verify forgot-password OTP** — unlocks the reset step
- **Reset password** — sets a new password after OTP verification
- **Change password** — while signed in, requires the current password
- **Refresh token** — exchanges a stored refresh token for a new access token
- **Logout** — clears the refresh token server-side
- **Rate limiting** — `authRateLimiter` is applied to the whole router, so brute-force attempts are throttled
- **Transactional email templates** — registration OTP, reset OTP, success confirmations, invitation request (`backend/src/services/templates/*.html`)

### Screens

| Screen | Path |
|---|---|
| Login | `app/auth/login.tsx` |
| Signup | `app/auth/signup.tsx` |
| Verify signup OTP | `app/auth/verify-signup-otp.tsx` |
| Signup success | `app/auth/signup-success.tsx` |
| Forgot password | `app/auth/forgot-password.tsx` |
| Verify reset OTP | `app/auth/verify-forgot-password-otp.tsx` |
| Set new password | `app/auth/reset-new-password.tsx` |
| Change password | via `app/(tabs)/settings/edit-profile.tsx` |

### API endpoints

| Method | Path | Roles |
|---|---|---|
| POST | `/auth/signup` | public |
| POST | `/auth/resend-signup-otp` | public |
| POST | `/auth/confirm-registration` | public |
| POST | `/auth/login` | public |
| POST | `/auth/forgot-password` | public |
| POST | `/auth/resend-forgot-password-otp` | public |
| POST | `/auth/verify-forgot-password-otp` | public |
| POST | `/auth/reset-password` | public |
| POST | `/auth/refresh-token` | public (needs a valid refresh token) |
| POST | `/auth/change-password` | authenticated (any role) |
| POST | `/auth/logout` | public |

Every body is validated by a Zod schema in `backend/src/schemas/authSchema.ts`.

### Data model

`User` carries the auth state directly — there is no separate credentials table:

| Field | Role |
|---|---|
| `email` · `phoneNumber` | unique identifiers |
| `password` | bcrypt hash |
| `role` | `ADMIN` · `EMPLOYEE` · `STORE_MANAGER`, default `EMPLOYEE` |
| `storeId` | the store this account is posted to (nullable) |
| `adminId` | self-relation: which admin onboarded this user |
| `otp` · `otpExpiresAt` · `otpVerified` | OTP state for signup and reset |
| `refreshToken` · `refreshTokenExpiresAt` | refresh-token state |
| `isActive` | soft-delete / deactivation flag — checked on **every** request |
| `lastLogin` | last successful login |
| `aadharNumber` · `aadharImage[]` · `panCardNumber` · `panCardImage` | staff KYC |

### Flow

```mermaid
stateDiagram-v2
    [*] --> Registered: POST /auth/signup
    Registered --> Registered: POST /auth/resend-signup-otp
    Registered --> Verified: POST /auth/confirm-registration (valid OTP)
    Registered --> [*]: OTP expires, never confirmed

    Verified --> SignedIn: POST /auth/login
    SignedIn --> SignedIn: POST /auth/refresh-token
    SignedIn --> SignedIn: POST /auth/change-password
    SignedIn --> Verified: POST /auth/logout

    Verified --> ResetRequested: POST /auth/forgot-password
    ResetRequested --> ResetRequested: resend OTP
    ResetRequested --> ResetAllowed: POST /auth/verify-forgot-password-otp
    ResetAllowed --> Verified: POST /auth/reset-password

    SignedIn --> Deactivated: isActive set to false
    Deactivated --> [*]: next request returns 401 "User not found"
```

### Notes & gaps

- **Deactivation is immediate.** `authenticate` queries `user.findUnique({ where: { id, isActive: true } })`
  on every request (`middlewares/auth.ts:36-39`), so revoking access does not wait for token expiry.
- **The JWT's role is never trusted.** The role used for authorisation comes from the database row,
  not the token payload.
- **Self-signup exists.** `POST /auth/signup` is public, so anyone with the API URL can create an
  account — it defaults to `role = EMPLOYEE` with no `storeId`, which leaves it unable to read most
  data until an admin posts it to a store. Worth knowing before exposing the API publicly.
- **No MFA, no SSO, no password-strength policy beyond the Zod schema.**

## 02 · Stores

**Purpose.** Represent each physical branch. The `Store` row is the scoping key for nearly every
other table in the system.

**Roles.** ADMIN (full) · STORE_MANAGER (own store, read/update) · EMPLOYEE (read own store).

**API prefix.** `/api/v1/stores` · **Frontend.** `app/(tabs)/stores/`

---

### Features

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

### Screens

| Screen | Path |
|---|---|
| Store list | `app/(tabs)/stores/index.tsx` |
| Store profile | `app/(tabs)/stores/StoreProfile.tsx` |
| Add store | `app/(tabs)/stores/AddStore.tsx` |
| Edit store | `app/(tabs)/stores/EditStoreProfile.tsx` |
| Deactivated stores | `app/(tabs)/stores/DeactivatedStores.tsx` |
| Store users | `app/(tabs)/stores/StoreUsers.tsx` |

The Stores tab is hidden from `EMPLOYEE` via `redirect={isEmployee}` in `app/(tabs)/_layout.tsx:344`.

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/stores/add` | Yes | No | No |
| GET | `/stores` |  **public — no auth at all** |  public |  public |
| GET | `/stores/:id` | Yes | Yes | Yes |
| POST | `/stores/export` | Yes | Yes | Yes |
| PUT | `/stores/:id` | Yes | Yes | No |
| DELETE | `/stores/:id` | Yes | No | No |
| DELETE | `/stores/:id/permanent` | Yes | No | No |
| GET | `/stores/deactivated` | Yes | No | No |
| PUT | `/stores/reactivate/:id` | Yes | No | No |
| PUT | `/stores/:id/whatsapp-config` | Yes | No | No |
| GET | `/stores/:id/whatsapp-config` | Yes | Yes | No |
| POST | `/stores/:id/whatsapp-config/test` | Yes | Yes | No |
| DELETE | `/stores/:id/whatsapp-config` | Yes | No | No |

### Data model

**`Store`** — `name` · `address` · `city` · `state` · `pinCode` · `phoneNumber` ·
`googleMapsLink` · `whatsappLink` · `whatsappAccessToken` · `whatsappBusinessAccId` ·
`whatsappPhoneNumberId` · `isActive`.

A `Store` is the parent of 20 relations — users, new phones, old phones, other inventory, sales,
discount requests, follow-ups, leads (via customers), campaigns, campaign recipients,
CRM rule configs, WhatsApp logs, quotes, reservations, waitlists, customer journeys, tasks,
audit logs, and the daily/monthly sales rollups.

### Flow

```mermaid
stateDiagram-v2
    [*] --> Active: POST /stores/add (ADMIN)
    Active --> Active: PUT /stores/:id (ADMIN or own manager)
    Active --> Active: WhatsApp credentials set / tested / cleared
    Active --> Deactivated: DELETE /stores/:id (isActive = false)
    Deactivated --> Active: PUT /stores/reactivate/:id
    Deactivated --> [*]: DELETE /stores/:id/permanent
```

### Notes & gaps

-  **`GET /stores` is unauthenticated.** `storeRoute.ts` has no `router.use(authenticate)`, and the
  list route (`:40`) declares neither `authenticate` nor `authorize` — unlike every other route in
  the file. Anyone who can reach the API can list every branch with its address and phone number.
  See the implementation limits in Modules and features.
- **WhatsApp credentials are per store, not global.** A branch with no credentials cannot send
  WhatsApp campaigns — messages stay `PENDING`. This is the first thing to check when a store
  reports "messages aren't going out".
- Deactivating a store does **not** cascade: its users, inventory and sales stay active. Scoping
  still works, so a manager posted to a deactivated store keeps working as before.
- The original `Docs/` never mention per-store WhatsApp credentials, multi-store scoping, or a
  store deactivation lifecycle — see the implementation limits in Modules and features.

## 03 · Users & Staff

**Purpose.** Staff accounts: who they are, what role they hold, and which branch they work at.

**Roles.** ADMIN (all users) · STORE_MANAGER (own store's users) · EMPLOYEE (own profile only).

**API prefix.** `/api/v1/users` · **Frontend.** `app/(tabs)/users/`, `app/(tabs)/settings/profile`

---

### Features

- **Create staff** with name, email, phone, role and store posting (ADMIN, or MANAGER for their store)
- **List all users** across all stores — ADMIN only
- **List one store's users** — ADMIN, or that store's manager
- **User profile** — contact details, role, store, last login, KYC
- **Edit a user** — details, role, store posting
- **Soft-delete** (`isActive = false`) — takes effect on the user's very next request
- **List deactivated users** — ADMIN only
- **Reactivate** a deactivated user
- **Permanently delete** a user — ADMIN and MANAGER (unusually, not ADMIN-only; see notes)
- **Own profile** — `GET /users/me` and `PATCH /users/me`, available to every role
- **Staff KYC** — Aadhaar number + images, PAN number + image, date of birth, address
- **Profile picture** upload
- **Export** the user list

### Screens

| Screen | Path |
|---|---|
| User list | `app/(tabs)/users/index.tsx` |
| User profile | `app/(tabs)/users/UserProfile.tsx` |
| Add user | `app/(tabs)/users/AddUser.tsx` |
| Edit user | `app/(tabs)/users/EditUserProfile.tsx` |
| Deactivated users | `app/(tabs)/users/DeactivatedUsers.tsx` |
| Own profile | `app/(tabs)/settings/profile.tsx` |
| Edit own profile | `app/(tabs)/settings/edit-profile.tsx` |

The `users` route group is registered with `href: null` (`app/(tabs)/_layout.tsx:357-362`) — it is
**never a tab**. It is reached from Stores → Store Users, or from master search.

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/users` | Yes | No | No |
| POST | `/users/add` | Yes | Yes | No |
| GET | `/users/me` | Yes | Yes | Yes |
| PATCH | `/users/me` | Yes | Yes | Yes |
| GET | `/users/store` | Yes | Yes | Yes |
| GET | `/users/store/:id` | Yes | Yes | No |
| GET | `/users/:id` | Yes | Yes | No |
| PUT | `/users/:id` | Yes | Yes | No |
| DELETE | `/users/:id` | Yes | Yes | No |
| DELETE | `/users/permanently/:id` | Yes | Yes | No |
| PUT | `/users/reactivate/:id` | Yes | Yes | No |
| GET | `/users/deactivated` | Yes | No | No |
| POST | `/users/export` | Yes | Yes | Yes |

### Data model

**`User`** — see 01 · Auth & Identity for the auth fields.
Staff-record fields: `name` · `email` · `phoneNumber` · `role` · `storeId` · `adminId` ·
`address` · `city` · `state` · `pinCode` · `dateOfBirth` · `profilePicture` ·
`aadharNumber` · `aadharImage[]` · `panCardNumber` · `panCardImage` · `isActive` · `lastLogin`.

A `User` is referenced as the actor on: sales, old phones added and bought, new phones added,
other inventory added, discount requests raised and decided, leads owned and converted,
follow-ups created and assigned, tasks created and assigned, campaigns, quotes, reservations,
waitlists, CRM rule configs, lead recommendations acted on, export jobs, notifications and devices.

### Flow

```mermaid
flowchart TD
    A["ADMIN or STORE_MANAGER<br/>POST /users/add"] --> B["User created<br/>role + storeId assigned"]
    B --> C{"How was it created?"}
    C -->|"by an admin"| D["Credentials shared;<br/>user signs in"]
    C -->|"self-signup"| E["POST /auth/signup → email OTP<br/>role = EMPLOYEE, storeId = null"]
    E --> F["Admin posts them to a store<br/>PUT /users/:id"]
    F --> D
    D --> G["Active — lastLogin updated on each login"]
    G --> H{"Leaves?"}
    H -->|"temporarily"| I["DELETE /users/:id → isActive = false<br/>locked out on next request"]
    I -->|"returns"| J["PUT /users/reactivate/:id"]
    J --> G
    H -->|"permanently"| K["DELETE /users/permanently/:id"]
```

### Notes & gaps

- **`DELETE /users/permanently/:id` allows `STORE_MANAGER`.** Every *other* permanent delete in the
  system is ADMIN-only. A store manager can hard-delete a user record — flagged in
  the implementation limits in Modules and features.
- **No store check in the route layer.** `authorize(['ADMIN','STORE_MANAGER'])` does not itself
  verify that `:id` belongs to the caller's store — that check lives in `userController.ts`, so
  any audit of cross-store access should read the controller, not just the route.
- `GET /users/store` is open to all three roles and returns the caller's own store's users, which is
  how the employee-facing screens list colleagues.

## 04 · New Phone Inventory

**Purpose.** The catalogue of new phones the shop sells, broken down into sellable variants, with
stock, pricing, discounts and a full spec sheet.

**Roles.** All three (permanent delete: ADMIN only).

**API prefix.** `/api/v1/newPhones` · **Frontend.** `app/(tabs)/newPhone/`

---

### The three-level structure

This is the part people most often misread:

```
NewPhone          — the model line (e.g. "Samsung Galaxy S24")
 └─ PhoneVariant  — the sellable SKU (RAM × storage × colour), each with its own price and stock
 └─ PhoneSpec     — one spec sheet per model line (camera, battery, processor, warranty…)
```

Stock lives on the **variant**, not the phone. `NewPhone.totalStock` is a rolled-up convenience
field; `NewPhone.basePrice` and `baseVariantId` point at the default variant shown in lists.

### Features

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

### Screens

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

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/newPhones/add` | Yes | Yes | Yes |
| GET | `/newPhones` | Yes | Yes | Yes |
| GET | `/newPhones/:id` | Yes | Yes | Yes |
| PATCH | `/newPhones/:id` | Yes | Yes | Yes |
| DELETE | `/newPhones/:id` | Yes | Yes | Yes |
| DELETE | `/newPhones/:id/permanent` | Yes | No | No |
| GET | `/newPhones/variants/:id` | Yes | Yes | Yes |
| DELETE | `/newPhones/deleteVariant/:id` | Yes | Yes | Yes |
| DELETE | `/newPhones/deleteVariant/:id/permanent` | Yes | No | No |
| GET | `/newPhones/low-stock` | Yes | Yes | Yes |
| GET | `/newPhones/brand-count` | Yes | Yes | Yes |
| GET | `/newPhones/brand/:brand` | Yes | Yes | Yes |
| GET | `/newPhones/live-status` | Yes | Yes | Yes |
| GET | `/newPhones/analytics/by-date` | Yes | Yes | Yes |
| GET | `/newPhones/analytics/by-date-range` | Yes | Yes | Yes |
| GET | `/newPhones/analytics/status-counts` | Yes | Yes | Yes |
| GET | `/newPhones/analytics/by-store` | Yes | Yes | Yes |
| POST | `/newPhones/export` | Yes | Yes | Yes |

### Data model

| Model | Key fields |
|---|---|
| `NewPhone` | `brand` · `model` · `baseColor` · `baseRam` · `baseStorage` · `basePrice` · `basePhoto` · `phoneLink` · `totalStock` · `availability` · `baseVariantId` (unique) · `discountId` · `storeId` · `addedById` · `isActive` |
| `PhoneVariant` | `newPhoneId` · `ram` · `storage` · `color` · `price` · `stock` · `stockThreshold` (default 2) · `isBase` · `discountId` · `isActive` |
| `PhoneSpec` | 1-to-1 with `NewPhone` · `ram[]` · `storage[]` · `colors[]` · `photos[]` · `resolution` · `screenType` · `screenSize` · `refreshRate` · `os` · `osVersion` · `battery` · `processor` · `frontCamera` · `rearCamera` · `gamingPhone` · `companyWarrantyPeriod` · `shopWarrantyPeriod` · `extraDetails` (JSON) |
| `Discount` | `discountType` · `discountCardType` · `discountDuration` · `companyDiscount` · `shopDiscount` · `applicableTo[]` (`InventoryType`) |

### Flow

```mermaid
flowchart TD
    A["Add a phone<br/>POST /newPhones/add"] --> B["NewPhone + base PhoneVariant created<br/>baseVariantId set"]
    B --> C["Add more variants<br/>RAM × storage × colour"]
    C --> D["Each variant: price · stock · stockThreshold"]
    B --> E["Attach a PhoneSpec<br/>camera · battery · warranty · OS"]
    B --> F["Attach a Discount<br/>company + shop, optional card type"]

    D --> G{"Variant stock<br/>vs threshold"}
    G -->|"stock > threshold"| H["Yes Available"]
    G -->|"0 < stock ≤ threshold"| I["Limited Low stock<br/>GET /newPhones/low-stock"]
    G -->|"stock = 0"| J[" Out of stock<br/>→ offer a waitlist entry"]

    H --> K["Sold via the sale wizard<br/>POST /sales/new-phone"]
    I --> K
    K --> L["Variant stock decremented"]
    L --> G

    J --> M["InventoryWaitlist entry<br/>matched when stock arrives"]
```

### Notes & gaps

- **Stock is per variant.** A list showing "in stock" against a model line can still have the exact
  colour the customer wants at zero. The phone profile screen is the authoritative view.
- **Discounts are a shared table.** One `Discount` row can be attached to many variants, many
  accessories and many sales, and `applicableTo[]` limits which inventory types it applies to.
- `POST /newPhones/add` has its Zod body validation **commented out** in the route file
  (`newPhoneRoute.ts`) — the same is true for `POST /oldPhones/add`. Validation therefore relies on
  the controller. Noted in the implementation limits in Modules and features.
- Any role can add, edit and soft-delete inventory, including `EMPLOYEE`. The original `Docs/`
  assumed admin-only stock control.

## 05 · Old Phone / Trade-In

**Purpose.** Take a used device off a customer: document it, get it priced by someone with
authority, pay for it, and put it into resellable stock.

**Roles.** All three for intake and finalisation · **ADMIN and STORE_MANAGER only for pricing**.

**API prefix.** `/api/v1/oldPhones` · **Frontend.** `app/(tabs)/oldPhone/`

> This is the module with the clearest role separation in the product. An employee can do
> everything **except decide what the device is worth**.

---

### Features

#### Intake (any role)
- **IMEI** capture — unique across the whole system, so the same handset cannot be taken in twice
- Brand, model, RAM, storage, colour, condition, free-text comment
- **Photo upload** — the original spec calls for 6 angles (front, back, sides, top, bottom);
  the field is an unbounded `photos[]` array, uploaded to Supabase via a signed URL
- **Up to four third-party valuation forms** (`cashifyForm1` … `cashifyForm4`, stored as JSON) plus
  a `cashifyPrice` reference figure
- **Save and resume** — the record can be updated before and after submission
- Submit → `purchaseStatus = PENDING`, `isPurchased = false`

#### Pricing (ADMIN / STORE_MANAGER)
- **Assign a price range** — `pricingMin` and `pricingMax`, reviewed against the photos and the
  third-party valuations
- **Revise the price range** later if the device turns out different

#### Finalisation (any role)
- Record the `finalPurchasePrice`
- Link the `Customer` and their `CustomerIdentity` (Aadhaar + PAN)
- Attach the original `purchaseReceipt`, the `accessories` (charger, box, …) as JSON, and the
  `paymentProof` for the money paid out
- Sets `isPurchased = true` and `purchasedAt`, and records `boughtById`

#### Inventory & reporting
- Browse purchased stock · filter by brand · live status
- Purchase analytics by date, date range, status counts and store
- Export all trade-ins, or only the purchased ones
- Soft-delete · permanently delete (ADMIN)

### Screens

| Screen | Path |
|---|---|
| Trade-in list | `app/(tabs)/oldPhone/index.tsx` |
| Old phone profile | `app/(tabs)/oldPhone/OldPhoneProfile.tsx` |
| Intake form | `app/(tabs)/oldPhone/AddOldPhone.tsx` |
| Edit | `app/(tabs)/oldPhone/EditOldPhone.tsx` |
| Admin inventory view | `app/(tabs)/admin-home/OldPhoneInventory.tsx` |
| Manager inventory view | `app/(tabs)/manager-home/OldPhoneInventory.tsx` |
| Purchase tab | `app/(tabs)/purchase.tsx` — but the tab's `href` points at `/(tabs)/oldPhone` |

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/oldPhones/add` | Yes | Yes | Yes |
| GET | `/oldPhones` | Yes | Yes | Yes |
| GET | `/oldPhones/:id` | Yes | Yes | Yes |
| PATCH | `/oldPhones/:id` | Yes | Yes | Yes |
| **PATCH** | **`/oldPhones/assign-price/:id`** | Yes | Yes | **No** |
| **PATCH** | **`/oldPhones/update-pricing/:id`** | Yes | Yes | **No** |
| PATCH | `/oldPhones/finalize/:id` | Yes | Yes | Yes |
| GET | `/oldPhones/by-brand` | Yes | Yes | Yes |
| GET | `/oldPhones/live-status` | Yes | Yes | Yes |
| GET | `/oldPhones/analytics/by-date` | Yes | Yes | Yes |
| GET | `/oldPhones/analytics/by-date-range` | Yes | Yes | Yes |
| GET | `/oldPhones/analytics/status-counts` | Yes | Yes | Yes |
| GET | `/oldPhones/analytics/by-store` | Yes | Yes | Yes |
| POST | `/oldPhones/export` | Yes | Yes | Yes |
| POST | `/oldPhones/export-purchased` | Yes | Yes | Yes |
| DELETE | `/oldPhones/:id` | Yes | Yes | Yes |
| DELETE | `/oldPhones/:id/permanent` | Yes | No | No |

### Data model

**`OldPhone`**

| Group | Fields |
|---|---|
| Identity | `imei` **(unique)** · `brand` · `model` · `ram` · `storage` · `color` · `condition` · `comment` |
| Evidence | `photos[]` · `cashifyForm1` · `cashifyForm2` · `cashifyForm3` · `cashifyForm4` · `cashifyPrice` |
| Pricing | `basePrice` · `pricingMin` · `pricingMax` · `finalPurchasePrice` |
| State | `purchaseStatus` (`PENDING`/`APPROVED`/`REJECTED`) · `isPurchased` · `purchasedAt` · `isActive` |
| People | `customerId` (who sold it) · `addedById` · `boughtById` · `storeId` |
| Paperwork | `purchaseReceipt` · `accessories` (JSON) · `paymentProof` |

### Flow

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
         event OLD_PHONE_PRICE_REQUESTED
        → Action Center item for ADMIN/MANAGER
    end note

    Pending --> Priced: PATCH /assign-price/:id  ADMIN / MANAGER only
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

### Notes & gaps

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
  and no bulk dealer disposal. See the implementation limits in Modules and features.
- `purchaseStatus` has an `APPROVED` value that the pricing flow does not obviously set — the
  functional gate is `pricingMin`/`pricingMax` being present and then `isPurchased`.

## 06 · Other Inventory (Accessories)

**Purpose.** Everything that is not a phone — cases, chargers, audio, power banks, cables — held and
sold through the same machinery as phones.

**Roles.** All three.

**API prefix.** `/api/v1/otherInventory` · **Frontend.** surfaced through the sale wizard and
master search rather than a dedicated tab.

---

### Features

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

### Screens

There is no `app/(tabs)/otherInventory/` route group. Accessories appear in:

| Where | Path |
|---|---|
| Sale wizard — inventory step | `app/(tabs)/sales/add/InventorySelectionStep.tsx` |
| Sale list and profile | `app/(tabs)/sales/index.tsx`, `SaleProfile.tsx` |
| Dashboard inventory section | `app/(tabs)/*-home/Dashboard.tsx` (as `OTHER_INVENTORY` totals) |

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/otherInventory/analytics/by-date` | Yes | Yes | Yes |
| GET | `/otherInventory/analytics/by-date-range` | Yes | Yes | Yes |
| GET | `/otherInventory/analytics/status-counts` | Yes | Yes | Yes |
| GET | `/otherInventory/analytics/by-store` | Yes | Yes | Yes |

Create, read, update and delete for accessories are **not** exposed on this router — records are
created and maintained through the sales and dashboard paths and direct Prisma use in services.
See notes.

### Data model

| Model | Key fields |
|---|---|
| `OtherInventory` | `type` (`InventoryType`) · `brand` · `model` · `description` · `basePrice` · `stock` · `sold` · `availability` · `stockThreshold` (default 3) · `photos[]` · `discountId` · `storeId` · `addedById` · `isActive` |
| `OtherInventorySpec` | 1-to-1 · `attributes` (JSON) · `photos[]` |

### Flow

```mermaid
flowchart LR
    A["Accessory record<br/>type · brand · model · price · stock"] --> B{"stock vs<br/>stockThreshold (3)"}
    B -->|"above"| C["Yes Available"]
    B -->|"at or below"| D["Limited Low stock → dashboard alert"]
    B -->|"zero"| E[" Unavailable"]
    C --> F["Sale wizard → POST /sales/other-inventory"]
    D --> F
    F --> G["stock − qty · sold + qty"]
    G --> B
    E --> H["Lead or waitlist entry against<br/>inventoryType = accessory"]
```

### Notes & gaps

- **The accessory router is analytics-only.** Unlike new and old phones, there is no
  `POST /otherInventory/add` or `PATCH /otherInventory/:id`. Anyone planning accessory management
  screens should expect to add those endpoints first — this is the thinnest module in the product.
- **No dedicated screens.** Accessories are visible wherever inventory is aggregated, but there is
  no browse/edit UI for them.
- `OtherInventorySpec.attributes` being untyped JSON is deliberate: a power bank and a screen
  protector need different fields.
- The original `Docs/` do not mention accessories at all — this module is entirely additional to the
  written spec. See the implementation limits in Modules and features.

## 07 · Sales & Billing

**Purpose.** Turn stock into a recorded transaction: who sold what, to whom, at what price, paid
how — and feed every dashboard in the product.

**Roles.** All three (permanent delete: ADMIN only · analytics reads: ADMIN and STORE_MANAGER only).

**API prefix.** `/api/v1/sales`, `/api/v1/salesAnalytics` · **Frontend.** `app/(tabs)/sales/`

---

### Features

#### The sale wizard — four steps
1. **Customer** — search an existing customer by phone number, or create one inline
2. **Inventory** — pick what is being sold: a new-phone variant, a purchased old phone, or an
   accessory; set the quantity
3. **Payment** — `CARD` (card details captured as JSON), `UPI` (UPI id or phone), or `CASH`
   (nothing extra); apply an approved discount
4. **Success** — confirmation, with the sale written and stock decremented

#### Recording
- Create a sale per inventory type: `/sales/new-phone`, `/sales/old-phone`, `/sales/other-inventory`
- **Bulk create** for each type — for back-filling a day's paper sales
- Every sale carries `employeeId` (who sold it), `storeId`, `quantity`, `totalPrice`, optional
  `discountId`, optional `phoneVariantId`, and a `status` (defaults to `COMPLETED`)
- Per-type sale lists, a filterable all-sales list, and a sale profile
- Edit a sale · void it (soft-delete) · permanently delete (ADMIN) · export

#### Analytics (`/salesAnalytics/*` — ADMIN and STORE_MANAGER)
Total · by date · by month · by store (all, or one) · by brand (one, or all) ·
by employee (all, or one) · summary · trends. Plus an export that **employees can also call**.

### Screens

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

### API endpoints

#### Sales

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/sales` | Yes | Yes | Yes |
| GET | `/sales/:id` | Yes | Yes | Yes |
| POST | `/sales/new-phone` | Yes | Yes | Yes |
| POST | `/sales/new-phone/bulk` | Yes | Yes | Yes |
| GET | `/sales/new-phone` | Yes | Yes | Yes |
| POST | `/sales/old-phone` | Yes | Yes | Yes |
| POST | `/sales/old-phone/bulk` | Yes | Yes | Yes |
| GET | `/sales/old-phone` | Yes | Yes | Yes |
| POST | `/sales/other-inventory` | Yes | Yes | Yes |
| POST | `/sales/other-inventory/bulk` | Yes | Yes | Yes |
| GET | `/sales/other-inventory` | Yes | Yes | Yes |
| POST | `/sales/add` *(alias → old phone)* | Yes | Yes | Yes |
| POST | `/sales/bulk-add` *(alias → old phone bulk)* | Yes | Yes | Yes |
| PATCH | `/sales/:id` | Yes | Yes | Yes |
| DELETE | `/sales/:id` | Yes | Yes | Yes |
| DELETE | `/sales/:id/permanent` | Yes | No | No |
| POST | `/sales/export` | Yes | Yes | Yes |

#### Sales analytics

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/salesAnalytics/total` | Yes | Yes | No |
| GET | `/salesAnalytics/by-date` | Yes | Yes | No |
| GET | `/salesAnalytics/by-month` | Yes | Yes | No |
| GET | `/salesAnalytics/by-store` · `/by-store/:storeId` | Yes | Yes | No |
| GET | `/salesAnalytics/by-brand/:brandName` · `/by-all-brands` | Yes | Yes | No |
| GET | `/salesAnalytics/by-employee` · `/by-employee/:employeeId` | Yes | Yes | No |
| GET | `/salesAnalytics/summary` | Yes | Yes | No |
| GET | `/salesAnalytics/trends` | Yes | Yes | No |
| POST | `/salesAnalytics/export` | Yes | Yes | **Yes** |

### Data model

**`Sale`** — `customerId` · `employeeId` · `storeId` · `inventoryType` · `inventoryId` ·
`phoneVariantId` · `quantity` (default 1) · `totalPrice` · `discountId` ·
`paymentMethod` (`CARD`/`UPI`/`CASH`) · `cardDetails` (JSON) · `upiId` ·
`status` (string, default `"COMPLETED"`) · `isActive` · `createdAt`.

Children and consequences: `Quote` (a quote that converted), `InventoryReservation`
(a reservation that converted), `CustomerJourney` (the post-purchase sequence).
Rollups: `DailyStoreSales` and `MonthlyStoreSales`, keyed by store × date × inventory type.

### Flow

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
    POST --> W3[" event SALE_COMPLETED"]

    W3 --> R1["DailyStoreSales + MonthlyStoreSales refresh<br/>(queued, drained every minute)"]
    W3 --> R2["CustomerJourney created"]
    W3 --> R3["Lead marked WON, if it came from one"]

    R1 --> DASH["Dashboards & analytics"]
    W1 --> EDIT{"Needs changing?"}
    EDIT -->|"correction"| E1["PATCH /sales/:id"]
    EDIT -->|"void"| E2["DELETE /sales/:id → isActive = false"]
    E2 --> E3["DELETE /sales/:id/permanent (ADMIN)"]
```

### Notes & gaps

- **`Sale.status` is a plain string, not an enum.** It defaults to `"COMPLETED"`; other values are
  set in controller code, so the valid set is not visible in the schema.
- **Card details are stored as JSON.** `Sale.cardDetails` persists whatever the payment step
  captures. Anyone handling PCI concerns should look here first; the original `Docs/` explicitly
  asked for *"Card: Capture card details"*, so this matches the spec rather than contradicting it.
- **No billing/invoice generation.** The original `Docs/` describe a *"Billing Form (Third party)"* —
  the code records the sale but does not produce an invoice document, and there is no third-party
  billing integration. See the implementation limits in Modules and features.
- **`POST /sales/add` and `/bulk-add` are legacy aliases** that both route to the old-phone sale
  handlers (`saleRoute.ts:134,142`). New code should use the explicit per-type paths.
- **Employees can export analytics they cannot read.** `POST /salesAnalytics/export` permits
  `EMPLOYEE` while every `GET` on that router does not.

## 08 · Discount Approval

**Purpose.** Let counter staff ask for a price below the listed one, and make the decision an
auditable act by someone with authority.

**Roles.** All three can raise · **ADMIN and STORE_MANAGER decide** · ADMIN permanently deletes.

**API prefix.** `/api/v1/discountRequests` · **Frontend.** `admin-home/discountRequest/`,
`sales/discountRequest/`

---

### Features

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

### Screens

| Screen | Admin path | Sales path |
|---|---|---|
| Request list | `admin-home/discountRequest/index.tsx` | `sales/discountRequest/index.tsx` |
| Add request | `admin-home/discountRequest/AddDiscountRequest.tsx` | `sales/discountRequest/AddDiscountRequest.tsx` |
| Request profile (decide here) | `admin-home/discountRequest/DiscountRequestProfile.tsx` | `sales/discountRequest/DiscountRequestProfile.tsx` |
| Edit request | `admin-home/discountRequest/EditDiscountRequest.tsx` | `sales/discountRequest/EditDiscountRequest.tsx` |

Two parallel copies of the same four screens exist — one under the admin home tab, one under sales.
They call the same endpoints.

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/discountRequests/add` | Yes | Yes | Yes |
| GET | `/discountRequests` | Yes | Yes | Yes |
| GET | `/discountRequests/:id` | Yes | Yes | Yes |
| GET | `/discountRequests/inventory/:id` | Yes | Yes | Yes |
| PATCH | `/discountRequests/:id` | Yes | Yes | Yes |
| **PATCH** | **`/discountRequests/review/:id`** | Yes | Yes | **No** |
| DELETE | `/discountRequests/:id` | Yes | Yes | **No** |
| DELETE | `/discountRequests/:id/permanent` | Yes | No | No |

### Data model

**`DiscountRequest`**

| Group | Fields |
|---|---|
| What | `inventoryType` · `inventoryId` · `phoneVariantId` · `discountId` |
| Money | `originalPrice` · `requestedPrice` · `modifiedPrice` · `currency` (default `INR`) |
| Who | `employeeId` (raised) · `customerId` / `customerName` · `decidedById` · `storeId` |
| State | `status` (`PENDING`/`APPROVED`/`REJECTED`/`MODIFIED`) · `decidedAt` · `expiresAt` · `isActive` |
| Why | `reason` (from the employee) · `adminComment` (from the decider) |

All three money fields are `Decimal(10,2)` — not floats.

### Flow

```mermaid
stateDiagram-v2
    [*] --> Pending: POST /discountRequests/add
    note right of Pending
         event DISCOUNT_REQUEST_CREATED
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
         event DISCOUNT_REQUEST_UPDATED → employee notified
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

### Notes & gaps

- **"Modify" is the most-used outcome in practice** — it is how a manager counters rather than
  simply refusing, and it is why `modifiedPrice` exists alongside `requestedPrice`.
- **An employee can delete nothing here.** Unlike most modules, `DELETE /discountRequests/:id` is
  ADMIN/MANAGER only, so a raised request cannot be withdrawn by the person who raised it — only
  edited while pending.
- **`expiresAt` is stored but there is no expiry job.** Nothing in `cron/` flips an unused approval
  to expired; the field is informational. See the implementation limits in Modules and features.
- The original `Docs/` describe a *"Discount Request Log"* filterable by date, employee, customer,
  phone model and status — this exists as the list screen plus the indexes on
  `[storeId, status, createdAt]` and `[employeeId, status, createdAt]`.

## 09 · Customers

**Purpose.** One record per person the shop deals with, whether they bought, sold a device, asked
for a discount, or just enquired. Everything in the CRM hangs off it.

**Roles.** All three (permanent delete: ADMIN only).

**API prefix.** `/api/v1/customers`, `/api/v1/activities`, `/api/v1/customer-journeys`
**Frontend.** `app/(tabs)/customers/`, `app/(tabs)/sales/customers/`, `crm/activities/`

---

### Features

#### Customer profile
- Create and edit — name, **unique phone number**, email, address, pin code, city, district, state, country
- `CUSTOMER` or `DEALER` role (dealers are the trade buyers of used stock)
- Preferred payment method (`CREDIT_CARD`, `DEBIT_CARD`, `UPI`, `CASH`, `NET_BANKING`, `EMI`, `OTHER`) and preferred bank — used to target card-offer campaigns
- Free-form tags for segmentation
- `lastInteraction` timestamp, maintained as activities are logged
- `convertedFromLeadAt` — records when an enquiry became a buyer
- Soft-delete · permanently delete (ADMIN) · export

#### Identity (KYC)
- A separate `CustomerIdentity` record holding Aadhaar number + images and PAN number + image —
  required when buying a used device from them

#### Activity timeline
- Log an activity against a customer (type, entity, entity id, description)
- Read activity types, recent activity across the store, or one customer's full timeline

#### Customer journeys
- Post-purchase sequences: a `journeyType` with a `triggerAt`, `scheduledFor` and `completedAt`
- Listed and marked complete from the app
- Created automatically on `SALE_COMPLETED`

### Screens

| Screen | Path |
|---|---|
| Customer list | `app/(tabs)/customers/index.tsx` · `app/(tabs)/sales/customers/index.tsx` |
| Customer profile | `app/(tabs)/customers/CustomerProfile.tsx` · `sales/customers/CustomerProfile.tsx` |
| Add customer | `app/(tabs)/customers/AddCustomer.tsx` · `sales/customers/AddCustomer.tsx` |
| Edit customer | `app/(tabs)/customers/EditCustomer.tsx` · `sales/customers/EditCustomer.tsx` |
| Activities | `app/(tabs)/crm/activities/index.tsx` · `app/(tabs)/sales/activities/index.tsx` |

> The `customers` route group has `href: null` (`app/(tabs)/_layout.tsx:300`) — **not a tab**.
> It is reached from the sale wizard, master search, or the Sales tab's nested copy.

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/customers/add` | Yes | Yes | Yes |
| GET | `/customers` | Yes | Yes | Yes |
| GET | `/customers/:id` | Yes | Yes | Yes |
| PATCH | `/customers/:id` | Yes | Yes | Yes |
| DELETE | `/customers/:id` | Yes | Yes | Yes |
| DELETE | `/customers/:id/permanent` | Yes | No | No |
| POST | `/customers/export` | Yes | Yes | Yes |
| POST | `/activities` | Yes | Yes | Yes |
| GET | `/activities/types` | Yes | Yes | Yes |
| GET | `/activities/recent` | Yes | Yes | Yes |
| GET | `/activities/customer/:customerId` | Yes | Yes | Yes |
| GET | `/customer-journeys` | Yes | Yes | Yes |
| PATCH | `/customer-journeys/:id/complete` | Yes | Yes | Yes |

### Data model

| Model | Key fields |
|---|---|
| `Customer` | `name` · `phoneNumber` **(unique)** · `email` · address block · `role` (`CUSTOMER`/`DEALER`) · `preferredPaymentMethod` · `preferredPaymentBank` · `tags[]` · `lastInteraction` · `convertedFromLeadAt` · `isActive` |
| `CustomerIdentity` | 1-to-1 with `Customer` · `aadharNumber` · `aadharImage[]` · `panCardNumber` · `panCardImage` |
| `CustomerActivity` | `activityType` · `entity` · `entityId` · `description` · `createdAt` |
| `CustomerJourney` | `journeyType` · `status` (`PENDING` default) · `triggerAt` · `scheduledFor` · `completedAt` · `metadata` · optional `saleId` and `storeId` |

A `Customer` is the parent of: sales, leads, follow-ups, old phones sold, quotes, reservations,
waitlists, campaign recipients, WhatsApp message logs, scheduled notifications, discount requests,
activities and journeys.

### Flow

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

### Notes & gaps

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

## 10 · Leads

**Purpose.** Capture everyone who showed interest but did not buy, score them, and work them through
a pipeline until they buy or are written off.

**Roles.** All three · batch scoring and the automation sweep: ADMIN and STORE_MANAGER ·
permanent delete: ADMIN.

**API prefix.** `/api/v1/leads` · **Frontend.** `crm/leads/`, `sales/leads/`

---

### Features

#### Capture
- Create a lead against a customer, from any of **nine sources**:
  `WALK_IN_ENTRY` (default) · `WEBSITE_FORM` · `WHATSAPP_MESSAGE` · `INSTAGRAM_DM` ·
  `FACEBOOK_AD` · `GOOGLE_LEADS` · `FACEBOOK_META_LEADS` · `PHONE_CALL` · `REFERRAL`
- Record what they want: brand, model, colour, specific `phoneVariantId`, or an accessory
- Record how they will pay: `preferredPaymentMethod` and `preferredPaymentBank`
- Qualification detail: `budgetMin`/`budgetMax` with notes, `purchaseTimeline`
  (`IMMEDIATE` · `WITHIN_7_DAYS` · `WITHIN_30_DAYS` · `WITHIN_90_DAYS` · `EXPLORING` · `UNKNOWN`),
  `isDecisionMaker`, `qualificationNotes`
- Assign an `ownerId` — the staff member responsible

#### Pipeline — seven stages
`NEW_LEAD → CONTACTED → INTERESTED → QUALIFIED → PROPOSAL_SENT → WON | LOST`
Each transition stamps its own timestamp: `contactedAt`, `qualifiedAt`, `proposalSentAt`,
`wonAt`, `lostAt`, `convertedToCustomerAt`, plus `convertedById` and a `winReason` / `lossReason`.

#### Scoring & intelligence
- A numeric `leadScore` with `scoreUpdatedAt`
- **`LeadScoreSnapshot`** keeps the score history with `reasonCodes[]` and a `reasonBreakdown` JSON —
  so you can see *why* a score moved, not just that it did
- Recompute one lead's score on demand, or a **batch** (ADMIN/MANAGER)
- Nightly backfill of up to 500 stale scores at 01:30
- **`LeadRecommendation`** — a next-best-action per lead:
  `CALL_NOW` · `SEND_OFFER` · `SCHEDULE_VISIT` · `PRICE_DROP_ALERT` · `NURTURE`,
  each with a `priority` (`LOW`/`MEDIUM`/`HIGH`), a `confidence` score (default 50), a `payload`,
  and a status (`OPEN` → `ACTED` / `DISMISSED` / `EXPIRED`) recording who acted and when
- A lead-intelligence endpoint that returns score, reasons and recommendations together

#### Working the lead
- Add notes · set `nextFollowUp` · update stage · update the linked follow-up
- Act on a recommendation (marks it `ACTED` with `actedById`/`actedAt`)
- **Bulk import** with deduplication by phone/email · **export**
- **Automation sweep** (ADMIN/MANAGER) — re-scores, re-recommends and flags stale leads
- Soft-delete · permanently delete (ADMIN)

### Screens

| Screen | CRM path | Sales path |
|---|---|---|
| Lead list | `crm/leads/index.tsx` | `sales/leads/index.tsx` |
| Lead profile | `crm/leads/LeadProfile.tsx` | `sales/leads/LeadProfile.tsx` |
| Add lead | `crm/leads/AddLead.tsx` | `sales/leads/AddLead.tsx` |
| Funnel analysis | `crm/dashboard/analysis.tsx` | — |
| Filters | `crm/dashboard/filters.tsx` | — |

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/leads/add` | Yes | Yes | Yes |
| GET | `/leads` | Yes | Yes | Yes |
| GET | `/leads/:id` | Yes | Yes | Yes |
| PATCH | `/leads/:id` | Yes | Yes | Yes |
| PATCH | `/leads/:id/status` | Yes | Yes | Yes |
| PATCH | `/leads/:id/followup` | Yes | Yes | Yes |
| POST | `/leads/:id/notes` | Yes | Yes | Yes |
| POST | `/leads/:id/recompute-score` | Yes | Yes | Yes |
| GET | `/leads/:id/intelligence` | Yes | Yes | Yes |
| POST | `/leads/:id/recommendations/:recId/act` | Yes | Yes | Yes |
| POST | `/leads/import` | Yes | Yes | Yes |
| POST | `/leads/export` | Yes | Yes | Yes |
| **POST** | **`/leads/recompute-scores`** | Yes | Yes | **No** |
| **POST** | **`/leads/automation/run`** | Yes | Yes | **No** |
| DELETE | `/leads/:id` | Yes | Yes | Yes |
| DELETE | `/leads/:id/permanent` | Yes | No | No |

### Data model

| Model | Key fields |
|---|---|
| `Lead` | `customerId` · `leadSource` · `pipelineStage` · `status` · `ownerId` · interest (`brand`/`model`/`color`/`phoneVariantId`/`newPhoneId`/`otherInventoryId`) · budget (`budgetMin`/`budgetMax`/`budgetNotes`) · `purchaseTimeline` · `isDecisionMaker` · `qualificationNotes` · `leadScore` · `scoreUpdatedAt` · `nextFollowUp` · `reminderType` · `lastReminder` · stage timestamps · `winReason` / `lossReason` · `convertedById` · `isActive` |
| `LeadScoreSnapshot` | `leadId` · `score` · `reasonCodes[]` · `reasonBreakdown` (JSON) · `computedAt` — cascade-deleted with the lead |
| `LeadRecommendation` | `leadId` · `recommendedAction` · `priority` · `confidence` · `payload` · `status` · `generatedAt` · `actedAt` · `actedById` — cascade-deleted with the lead |

### Flow

```mermaid
stateDiagram-v2
    [*] --> NEW_LEAD: POST /leads/add
    note right of NEW_LEAD
        9 sources · interest · budget · timeline
        leadScore computed · follow-up scheduled
    end note

    NEW_LEAD --> CONTACTED: first call / message (contactedAt)
    CONTACTED --> INTERESTED: engaged with the offer
    INTERESTED --> QUALIFIED: budget + timeline + decision-maker confirmed (qualifiedAt)
    QUALIFIED --> PROPOSAL_SENT: quote or offer sent (proposalSentAt)
    PROPOSAL_SENT --> WON: purchase made (wonAt + winReason + convertedById)
    PROPOSAL_SENT --> LOST: declined (lostAt + lossReason)

    NEW_LEAD --> LOST: never reachable
    CONTACTED --> LOST: not interested
    INTERESTED --> LOST: went elsewhere
    QUALIFIED --> LOST: budget fell through

    NEW_LEAD --> NEW_LEAD: score recomputed · recommendation generated
    CONTACTED --> CONTACTED: notes · follow-ups · offers
    INTERESTED --> INTERESTED: price-drop alerts · campaigns

    WON --> [*]: Sale recorded · convertedToCustomerAt
    LOST --> [*]
```

#### How a lead is worked day to day

```mermaid
flowchart LR
    L["Lead"] --> SC["Score recomputed<br/>on change + nightly backfill"]
    SC --> SN["LeadScoreSnapshot<br/>score + reasonCodes + breakdown"]
    SC --> RC["LeadRecommendation generated<br/>action + priority + confidence"]
    RC --> Q{"Staff reviews<br/>the recommendation"}
    Q -->|"acts"| A1["POST /leads/:id/recommendations/:recId/act<br/>→ ACTED + actedById"]
    Q -->|"ignores"| A2["DISMISSED / EXPIRED"]
    A1 --> ACT{"Which action?"}
    ACT -->|CALL_NOW| B1["Follow-up created"]
    ACT -->|SEND_OFFER| B2["Campaign / offer notification"]
    ACT -->|SCHEDULE_VISIT| B3["Follow-up with a date"]
    ACT -->|PRICE_DROP_ALERT| B4["WhatsApp message"]
    ACT -->|NURTURE| B5["Added to a nurture campaign"]
    B1 & B2 & B3 & B4 & B5 --> STG["Pipeline stage advances"]
    L -.->|"no activity past staleLeadHours (24 h)"| STALE[" Action Center: stale lead"]
```

### Notes & gaps

- **`pipelineStage` and `status` are both plain strings.** The seven valid stages are enforced by the
  Zod enum in `backend/src/schemas/leadSchema.ts:18-26`, not by the database. `status` is a separate,
  legacy field defaulting to `"PENDING"`.
- **Scoring logic lives in `services/crm/leadScoringService.ts`**, driven by the weights and
  thresholds in `CRMRuleConfig` — so scoring is configurable per store
  without a deploy.
- **Employees can score one lead but not a batch**, and cannot run the automation sweep — the only
  two lead endpoints that exclude them.
- The original `Docs/` Phase 4 describe leads as a simple "interested customer database" with
  weekly/monthly WhatsApp reminders and a converted/dropped flag. The shipped module is substantially
  larger: a 7-stage pipeline, numeric scoring with history, and generated recommendations are all
  additional. See the implementation limits in Modules and features.

## 11 · Follow-ups

**Purpose.** The queue of people who need to be contacted today — the operational half of the CRM.

**Roles.** All three (permanent delete: ADMIN only).

**API prefix.** `/api/v1/followUps` · **Frontend.** `crm/followups/`, `sales/followups/`

---

### Features

- **Schedule a follow-up** against a customer, optionally linked to a lead, with a
  `followUpDate`, a `type` and a note
- **Assign it** to a colleague (`assignedToId`) while recording who created it (`createdById`)
- **Four queues**, each its own endpoint:
  - **Today** — due today
  - **Overdue** — past due and not done
  - **Missed** — flagged by the cron as having slipped
  - **Per employee** — one person's queue
- **Summary counts** for the dashboard and the home screens
- **Mark done** · **Reschedule** to a new date
- **Automatic escalation** — a cron every 10 minutes runs `processMissedFollowUps()`; anything past
  `followUpEscalationMinutes` (default **30 min**) becomes an Action Center item
- **Scheduled notifications** — a follow-up can carry `ScheduledNotification` rows that the
  per-minute cron dispatches as push or WhatsApp reminders
- **Export** · soft-delete · permanently delete (ADMIN)

### Screens

| Screen | Path |
|---|---|
| Follow-up queue (CRM) | `app/(tabs)/crm/followups/index.tsx` |
| Follow-up queue (Sales) | `app/(tabs)/sales/followups/index.tsx` |
| Quick action → Follow-ups "Today Queue" | `app/(tabs)/quick-action.tsx` |
| Escalations | `app/(tabs)/settings/action-center.tsx` |

### API endpoints

All inherit `authorize(['ADMIN','EMPLOYEE','STORE_MANAGER'])` from `router.use`.

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/followUps` | Yes | Yes | Yes |
| GET | `/followUps` | Yes | Yes | Yes |
| GET | `/followUps/today` | Yes | Yes | Yes |
| GET | `/followUps/overdue` | Yes | Yes | Yes |
| GET | `/followUps/missed` | Yes | Yes | Yes |
| GET | `/followUps/summary` | Yes | Yes | Yes |
| GET | `/followUps/employee/:employeeId` | Yes | Yes | Yes |
| PATCH | `/followUps/:id/done` | Yes | Yes | Yes |
| PATCH | `/followUps/:id/reschedule` | Yes | Yes | Yes |
| POST | `/followUps/export` | Yes | Yes | Yes |
| DELETE | `/followUps/:id/permanent` | Yes | No | No |

### Data model

**`FollowUp`** — `customerId` · `leadId` · `createdById` · `assignedToId` · `storeId` ·
`followUpDate` · `status` (string, default `"PENDING"`) · `type` · `note` · `isActive`.
Children: `ScheduledNotification[]`.

Indexed on `followUpDate`, `status`, `[storeId, isActive]`, `customerId` and `leadId` — the four
queue endpoints all read off these.

### Flow

```mermaid
stateDiagram-v2
    [*] --> Pending: POST /followUps
    note right of Pending
        customer + optional lead
        followUpDate · type · note
        assigned to a staff member
         event FOLLOW_UP_CREATED
    end note

    Pending --> DueToday: followUpDate = today
    DueToday --> Done: PATCH /:id/done
    DueToday --> Rescheduled: PATCH /:id/reschedule
    Rescheduled --> Pending

    DueToday --> Overdue: date passes, not done
    Overdue --> Escalated: past followUpEscalationMinutes (30 min)
    note right of Escalated
        10-min cron: processMissedFollowUps()
         event FOLLOW_UP_OVERDUE
        → Action Center item + notification
    end note

    Escalated --> Done: finally contacted
    Escalated --> Rescheduled: pushed to a new date
    Escalated --> Missed: never actioned

    Done --> [*]
    Missed --> [*]
    Pending --> Deleted: DELETE (soft)
    Deleted --> [*]: DELETE /:id/permanent (ADMIN)
```

#### The daily queue

```mermaid
flowchart LR
    SIGNIN["Staff signs in"] --> TODAY["GET /followUps/today"]
    TODAY --> WORK["Call / WhatsApp each customer"]
    WORK --> OUT{"Outcome"}
    OUT -->|"contacted, no action"| D1["Mark done · log an activity"]
    OUT -->|"wants to come in"| D2["Mark done · create a reservation or quote"]
    OUT -->|"not now"| D3["Reschedule to a later date"]
    OUT -->|"no answer"| D4["Leave open → becomes overdue"]
    D4 --> ESC[" Action Center after 30 min<br/>manager can reassign"]
    D1 & D2 & D3 --> STAGE["Lead pipeline stage updated"]
```

### Notes & gaps

- **`status` is a plain string** defaulting to `"PENDING"` — the `DONE` / `MISSED` values come from
  service code, not the schema.
- **Everyone sees everyone's queue.** `GET /followUps` and `/followUps/employee/:id` are open to all
  three roles within a store; there is no "only my follow-ups" restriction at the route level.
- **The 30-minute SLA is configurable per store** through `followUpEscalationMinutes` in the ops
  rules — see 16 · Tasks & Action Center.
- The original `Docs/` Phase 4 asked for *"Weekly / Monthly WhatsApp Reminders"* as the follow-up
  mechanism. The code implements a date-based queue with escalation instead, with the recurring
  messaging handled by campaigns — functionally broader,
  but there is no "every week" recurring-schedule setting per lead.

## 12 · Campaigns · Templates · WhatsApp

**Purpose.** Reach many customers at once over WhatsApp, push or email — with pre-approved message
templates and a full delivery audit trail.

**Roles.** All three (permanent delete of a campaign: ADMIN only).

**API prefix.** `/api/v1/campaigns`, `/api/v1/templates`, `/api/v1/offer-notifications`,
public `/webhooks/whatsapp`
**Frontend.** `crm/campaigns/`, `crm/templates/`, `sales/campaigns/`, `sales/templates/`

---

### Features

#### Campaigns
- Build with a title, message body, optional `offerLink`, and media (`mediaType` + `mediaUrl`)
- Pick a **channel**: `WHATSAPP` (default) · `PUSH` · `EMAIL`
- Attach an **approved** `MessageTemplate`, or send free-form
- **Audience**: add recipients explicitly, or by filter (`filterCriteria` JSON) using the
  customer-filter service — tags, preferred payment method, city, purchase history, segment
- **Preview the filter** before committing — see how many and which customers it would reach
- Read the available filter options for the picker
- **Schedule** (`scheduledAt`) or send immediately
- Two send paths: `POST /:id/send` (channel-generic) and `POST /:id/send-whatsapp`
- **Live counters** on the campaign: `sentToCount`, `deliveredCount`, `readCount`, `failedCount`
- Campaign **recommendations** — a preview of the top segments worth targeting
- Export · soft-delete · permanently delete (ADMIN)

#### Message templates
- Structured WhatsApp template: `headerType` + `headerContent`, `bodyContent`, `footerContent`,
  `buttons` (JSON)
- `variables[]` with `sampleValues` — e.g. customer name, model, discount
- `language` (default `en`) and `category`: `MARKETING` · `UTILITY` · `AUTHENTICATION`
- **Approval lifecycle** — `DRAFT → PENDING_APPROVAL → APPROVED | REJECTED`, with a
  `rejectionReason` and the provider's `whatsappTemplateId` / `whatsappTemplateName`
- **Preview** with sample values · **duplicate** an existing template
- `GET /templates/approved` — the picker used by the campaign builder
- Scoped per store (`storeId`) or global

#### WhatsApp delivery
- Two providers, both implemented: **Meta Cloud API** (`workers/whatsapp/`) and
  **Gupshup** (`workers/gupshup/`), each with its own client, dispatcher and types;
  the WhatsApp worker has its own rate limiter
- Credentials are **per store** — see 02 · Stores
- Every message is logged in `WhatsAppMessageLog` with a provider `messageId`, the content,
  the status, timestamps for sent/delivered/read/failed, a `failureReason`, and a `retryCount`
- **Inbound webhook** — `GET /webhooks/whatsapp` (Meta's verification handshake) and
  `POST /webhooks/whatsapp` (incoming messages and status callbacks), both **public, unauthenticated**
  because Meta must be able to reach them; replies are linked back to the customer by phone number
- A **simulator service** (`services/whatsappSimulatorService.ts`) for testing without a live number

#### Offer notifications
- `POST /offer-notifications/send` — a one-off offer to a customer or segment
- `POST /offer-notifications/schedule` — the same, scheduled for later

### Screens

| Screen | CRM path | Sales path |
|---|---|---|
| Campaign list | `crm/campaigns/index.tsx` | `sales/campaigns/index.tsx` |
| Campaign profile (counters) | `crm/campaigns/CampaignProfile.tsx` | `sales/campaigns/CampaignProfile.tsx` |
| Create campaign | `crm/campaigns/AddCampaign.tsx` | `sales/campaigns/AddCampaign.tsx` |
| Template list | `crm/templates/index.tsx` | `sales/templates/index.tsx` |
| Template profile | `crm/templates/TemplateProfile.tsx` | `sales/templates/TemplateProfile.tsx` |
| Create template | `crm/templates/AddTemplate.tsx` | `sales/templates/AddTemplate.tsx` |

### API endpoints

#### Campaigns — `router.use(authorize(['ADMIN','EMPLOYEE','STORE_MANAGER']))`

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/campaigns` | Yes | Yes | Yes |
| GET | `/campaigns` · `/campaigns/:id` | Yes | Yes | Yes |
| PATCH | `/campaigns/:id` | Yes | Yes | Yes |
| DELETE | `/campaigns/:id` | Yes | Yes | Yes |
| DELETE | `/campaigns/:id/permanent` | Yes | No | No |
| POST | `/campaigns/:id/recipients` | Yes | Yes | Yes |
| POST | `/campaigns/:id/filter-recipients` | Yes | Yes | Yes |
| POST | `/campaigns/preview-filter` | Yes | Yes | Yes |
| GET | `/campaigns/filter-options` | Yes | Yes | Yes |
| POST | `/campaigns/:id/send` | Yes | Yes | Yes |
| POST | `/campaigns/:id/send-whatsapp` | Yes | Yes | Yes |
| POST | `/campaigns/recommendations/preview` | Yes | Yes | Yes |
| POST | `/campaigns/export` | Yes | Yes | Yes |

#### Templates & messaging

| Method | Path | All roles |
|---|---|:--:|
| POST | `/templates` | Yes |
| GET | `/templates` · `/templates/:id` · `/templates/approved` | Yes |
| PATCH | `/templates/:id` | Yes |
| DELETE | `/templates/:id` | Yes |
| POST | `/templates/:id/submit-for-approval` | Yes |
| POST | `/templates/:id/duplicate` | Yes |
| POST | `/templates/:id/preview` | Yes |
| POST | `/templates/export` | Yes |
| POST | `/offer-notifications/send` · `/schedule` | Yes |
| GET / POST | `/webhooks/whatsapp` | **public** |

### Data model

| Model | Key fields |
|---|---|
| `Campaign` | `title` · `message` · `offerLink` · `mediaType` · `mediaUrl` · `channel` · `status` · `scheduledAt` · `sentAt` · `filterCriteria` (JSON) · `messageTemplateId` · `whatsappTemplateName` · `sentToCount` · `deliveredCount` · `readCount` · `failedCount` · `storeId` · `createdById` |
| `CampaignRecipient` | unique on `[campaignId, customerId]` · `status` · `deliveryStatus` · `sentAt` · `deliveredAt` · `readAt` · `failureReason` · `whatsappMessageId` |
| `MessageTemplate` | `name` (unique) · `displayName` · `type` · `category` · `language` · `headerType`/`headerContent` · `bodyContent` · `footerContent` · `buttons` · `variables[]` · `sampleValues` · `whatsappStatus` · `whatsappTemplateId` · `whatsappTemplateName` (unique) · `rejectionReason` · `storeId` |
| `WhatsAppMessageLog` | `campaignId` · `customerId` · `storeId` · `phoneNumber` · `templateName` · `messageId` (unique) · `messageContent` · `mediaUrl` · `status` · sent/delivered/read/failed timestamps · `failureReason` · `retryCount` · `lastRetryAt` |
| `CampaignRecommendation` | `storeId` · `campaignContext` (JSON) · `topSegments` (JSON) · `generatedAt` · `expiresAt` |

### Flow

#### Campaign lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT: POST /campaigns
    DRAFT --> DRAFT: add recipients · add by filter · edit message
    note right of DRAFT
        A draft older than campaignDraftHours (24 h)
        shows up in the Action Center
    end note

    DRAFT --> SCHEDULED: scheduledAt set
    SCHEDULED --> SENDING: scheduled time reached
    DRAFT --> SENDING: POST /:id/send (immediate)
    SCHEDULED --> CANCELLED: cancelled before sending

    SENDING --> SENT: all recipients dispatched
    SENDING --> FAILED: dispatch failed
    note right of SENT
        sentToCount · deliveredCount
        readCount · failedCount maintained
        from webhook callbacks
    end note

    SENT --> [*]
    FAILED --> [*]
    CANCELLED --> [*]
```

#### Template approval

```mermaid
stateDiagram-v2
    [*] --> DRAFT: POST /templates
    DRAFT --> DRAFT: edit · preview with sample values · duplicate
    DRAFT --> PENDING_APPROVAL: POST /:id/submit-for-approval
    PENDING_APPROVAL --> APPROVED: provider approves (whatsappTemplateId stored)
    PENDING_APPROVAL --> REJECTED: rejected (rejectionReason stored)
    REJECTED --> DRAFT: fix and resubmit
    APPROVED --> [*]: available via GET /templates/approved
```

#### Send and receive

```mermaid
sequenceDiagram
    autonumber
    participant UI as  App
    participant API as API
    participant DB as PostgreSQL
    participant W as worker: whatsapp / gupshup
    participant WA as WhatsApp (Meta / Gupshup)
    participant Cust as  Customer

    UI->>API: POST /campaigns/:id/send-whatsapp
    API->>DB: status = SENDING<br/>CampaignRecipient rows = PENDING
    API->>DB: WhatsAppMessageLog rows = PENDING
    API-->>UI: 202 accepted

    loop per recipient (rate limited)
        W->>DB: claim a PENDING log row
        W->>DB: read the store's WhatsApp credentials
        W->>WA: send template message
        WA-->>W: messageId
        W->>DB: status = SENT · messageId · sentAt
    end

    WA->>Cust:  message delivered
    WA->>API: POST /webhooks/whatsapp (status: delivered)
    API->>DB: deliveryStatus = DELIVERED · deliveredAt<br/>campaign.deliveredCount++
    Cust->>WA: reads it
    WA->>API: POST /webhooks/whatsapp (status: read)
    API->>DB: READ · readAt · campaign.readCount++

    opt Customer replies
        Cust->>WA:  "is it still available?"
        WA->>API: POST /webhooks/whatsapp (inbound message)
        API->>DB: match by phoneNumber → link to Customer<br/>log the reply · raise a notification
    end

    opt Send fails
        W->>DB: FAILED · failureReason · retryCount++<br/>campaign.failedCount++
    end
```

### Notes & gaps

- **The webhook is public by necessity.** `/webhooks/whatsapp` is mounted before the auth-protected
  router (`backend/src/index.ts:77`) with the comment *"public - no auth, Meta needs to call it"*.
  Its protection is Meta's verification token, checked in `whatsappWebhookController.ts`.
- **Two providers, both live.** `workers/whatsapp/` (Meta Cloud) and `workers/gupshup/` are separate
  implementations; which one is used depends on configuration, and both write to the same
  `WhatsAppMessageLog`.
- **If the worker is not running, nothing sends.** Campaign status will sit at `SENDING` and logs at
  `PENDING` with no visible error in the app.
- **Approval is provider-driven.** `TemplateStatus` mirrors WhatsApp's own template-review outcome;
  the app does not have its own internal approver role for templates.
- The original `Docs/` Phase 4 describe personalised weekly/monthly WhatsApp reminders. The shipped
  module is a full campaign system with templates, segmentation, scheduling and delivery analytics —
  considerably more. What it does **not** have is a per-lead "remind me every week" recurring setting.

## 13 · CRM Intelligence

**Purpose.** The configuration and analytics layer that makes lead scoring, recommendations and SLA
automation tunable per store instead of hard-coded.

**Roles.** All three can read and run analytics · **writing the rule config is ADMIN and
STORE_MANAGER only**.

**API prefix.** `/api/v1/crm` · **Frontend.** `crm/dashboard/rules`, `crm/dashboard/analysis`,
`crm/dashboard/filters`

---

### Features

- **Rule configuration** (`CRMRuleConfig`) — the scoring `weights` and decision `thresholds` as JSON,
  held with a `version` number so changes are traceable
  - **Scope**: `GLOBAL` (applies everywhere) or `STORE` (overrides for one branch)
  - Read by any role; **written** only by ADMIN and STORE_MANAGER
  - Records `createdById` and keeps `isActive` so superseded versions remain
- **Funnel analytics** — conversion through the seven lead pipeline stages
  (`services/crm/funnelAnalyticsService.ts`)
- **CRM analytics overview** — a summary across leads, follow-ups, campaigns and conversions
  (`services/crm/crmAnalyticsOverviewService.ts`)
- **Export the overview** as a file
- **Campaign recommendation preview** — `CampaignRecommendation` returns `topSegments` worth
  targeting, with an expiry, given a `campaignContext`

Behind these endpoints sit the services that actually do the work:
`leadScoringService` (scores), `recommendationService` (next-best-action),
`campaignRecommendationService` (segments), `crmRuleConfigService` (this module's config),
`customerFilterService` (segmentation), `crmEventService` (CRM event fan-out).

### Screens

| Screen | Path |
|---|---|
| CRM dashboard | `app/(tabs)/crm/dashboard/index.tsx` |
| Rules editor | `app/(tabs)/crm/dashboard/rules.tsx` |
| Funnel / analysis | `app/(tabs)/crm/dashboard/analysis.tsx` |
| Segment filters | `app/(tabs)/crm/dashboard/filters.tsx` |
| CRM landing | `app/(tabs)/crm/index.tsx` |

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/crm/rules/config` | Yes | Yes | Yes |
| **PUT** | **`/crm/rules/config`** | Yes | Yes | **No** |
| GET | `/crm/analytics/funnel` | Yes | Yes | Yes |
| GET | `/crm/analytics/overview` | Yes | Yes | Yes |
| POST | `/crm/analytics/export` | Yes | Yes | Yes |
| POST | `/crm/campaigns/recommendations/preview` | Yes | Yes | Yes |

This router sets roles **per endpoint** rather than via `router.use` — the read endpoints list all
three roles explicitly (`crmIntelligenceRoute.ts:27-61`).

### Data model

| Model | Key fields |
|---|---|
| `CRMRuleConfig` | `scopeType` (`GLOBAL`/`STORE`) · `storeId` · `version` · `weights` (JSON) · `thresholds` (JSON) · `isActive` · `createdById` — indexed on `[scopeType, storeId, isActive]` |
| `CampaignRecommendation` | `storeId` · `campaignContext` (JSON) · `topSegments` (JSON) · `generatedAt` · `expiresAt` |
| `LeadScoreSnapshot` | see 10 · Leads — the output of the weights |
| `LeadRecommendation` | see 10 · Leads — the output of the thresholds |

### Flow

```mermaid
flowchart TD
    subgraph CFG["Configuration (ADMIN / STORE_MANAGER)"]
        R1["PUT /crm/rules/config"] --> R2{"scopeType"}
        R2 -->|GLOBAL| R3["Applies to every store"]
        R2 -->|STORE| R4["Overrides for one branch"]
        R3 --> R5["weights + thresholds, version++"]
        R4 --> R5
    end

    R5 --> SCORE["leadScoringService<br/>applies the weights"]
    SCORE --> SNAP["LeadScoreSnapshot<br/>score + reasonCodes + breakdown"]
    SCORE --> REC["recommendationService<br/>applies the thresholds"]
    REC --> LR["LeadRecommendation<br/>action · priority · confidence"]

    LR --> STAFF["Staff act on it<br/>(any role)"]
    STAFF --> OUT["Lead stage advances or is lost"]

    OUT --> AN["Funnel analytics<br/>GET /crm/analytics/funnel"]
    OUT --> OV["Overview summary<br/>GET /crm/analytics/overview"]
    AN --> TUNE{"Conversion<br/>good enough?"}
    OV --> TUNE
    TUNE -->|no| R1
    TUNE -->|yes| KEEP["Leave the rules alone"]

    OV --> EXP["POST /crm/analytics/export"]
    SEG["customerFilterService"] --> CR["CampaignRecommendation<br/>topSegments"]
    CR --> CAMP["Campaign builder<br/>pre-filled audience"]
```

### Notes & gaps

- **`weights` and `thresholds` are untyped JSON.** Their shape is defined in
  `services/crm/crmRuleConfigService.ts` and `leadScoringService.ts`, not in the schema — so the
  rules screen and the scoring service must be kept in step by hand.
- **Versioning without rollback.** `version` increments and `isActive` marks the current row, but
  there is no endpoint to restore an earlier version.
- **Store overrides are per store, not per role or per user.**
- This whole module is **absent from the original `Docs/`** — the written spec has no scoring,
  no recommendations and no configurable rules. See the implementation limits in Modules and features.

## 14 · Quotes · Reservations · Waitlists

**Purpose.** The three ways a customer can be mid-purchase without a sale existing yet: they have a
written price, they have stock held for them, or they are waiting for stock to arrive.

**Roles.** All three.

**API prefix.** `/api/v1/quotes`, `/api/v1/inventory-workflows`
**Frontend.** no dedicated tab — surfaced through the Action Center and CRM screens.

> None of this is in the original `Docs/`. It is entirely additional to the written spec.

---

### Features

#### Quotes — a written price with a shelf life
- Auto-numbered (`quoteNumber`, unique) and tied to a customer, optionally to a lead
- Line detail: inventory type and item, phone variant, `unitPrice`, `quantity`, `discountAmount`,
  `totalAmount`
- A `paymentMethod` and a shareable `paymentLink`
- `validUntil` date and free-text `notes`
- A full engagement trail: `sharedAt` → `viewedAt` → `acceptedAt` → `convertedAt`
- Links to the `Sale` it became (`saleId`)
- Status transitions via `PATCH /quotes/:id/status` (default `DRAFT`)

#### Reservations — stock held for a named customer
- Holds a specific inventory item or phone variant for a customer until `reservedUntil`
- Optional link to the lead that prompted it, plus a note
- **Converts straight into a sale** — `convertedSaleId` points at the resulting `Sale`
- Status via `PATCH /inventory-workflows/reservations/:id/status` (default `ACTIVE`)
- **Expiring reservations appear in the Action Center** at `reservationExpiringHours` (default 12 h)

#### Waitlists — demand for stock that is not there
- Registers a customer's interest in a brand/model (or an inventory type) with a budget range
- When matching stock arrives, the match is recorded: `matchedInventoryType`,
  `matchedInventoryId`, `matchedPhoneVariantId`, `matchedAt`
- **Waitlist matches appear in the Action Center** so someone calls the customer
- Status via `PATCH /inventory-workflows/waitlists/:id/status` (default `WAITING`)

### Screens

No `app/(tabs)/quotes/` or `.../inventory-workflows/` route group exists. These records surface in:

| Where | Path |
|---|---|
| Action Center — expiring reservations, waitlist matches | `app/(tabs)/settings/action-center.tsx` |
| Lead profile — quotes and holds for that lead | `crm/leads/LeadProfile.tsx`, `sales/leads/LeadProfile.tsx` |
| Customer profile | `customers/CustomerProfile.tsx` |

### API endpoints

| Method | Path | All roles |
|---|---|:--:|
| GET | `/quotes` | Yes |
| POST | `/quotes` | Yes |
| PATCH | `/quotes/:id/status` | Yes |
| GET | `/inventory-workflows/reservations` | Yes |
| POST | `/inventory-workflows/reservations` | Yes |
| PATCH | `/inventory-workflows/reservations/:id/status` | Yes |
| GET | `/inventory-workflows/waitlists` | Yes |
| POST | `/inventory-workflows/waitlists` | Yes |
| PATCH | `/inventory-workflows/waitlists/:id/status` | Yes |

Scoped to the caller's store for non-admins, as everywhere else.

### Data model

| Model | Key fields | Default status |
|---|---|---|
| `Quote` | `quoteNumber` (unique) · `customerId` · `leadId` · `saleId` · `inventoryType` · `inventoryId` · `phoneVariantId` · `unitPrice` · `quantity` · `discountAmount` · `totalAmount` · `paymentMethod` · `paymentLink` · `validUntil` · `sharedAt` · `viewedAt` · `acceptedAt` · `convertedAt` | `DRAFT` |
| `InventoryReservation` | `customerId` · `leadId` · `inventoryType` · `inventoryId` · `phoneVariantId` · `reservedUntil` · `note` · `convertedSaleId` | `ACTIVE` |
| `InventoryWaitlist` | `customerId` · `leadId` · `inventoryType` · `brand` · `model` · `budgetMin` · `budgetMax` · `note` · `matchedInventoryType` · `matchedInventoryId` · `matchedPhoneVariantId` · `matchedAt` | `WAITING` |

All three carry `storeId`, `createdById` and `isActive`.

### Flow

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
    R3 --> R4[" Action Center item<br/>'reservation expiring'"]
    R4 --> R5{"Outcome"}
    R5 -->|"returns"| R6["Convert → convertedSaleId"]
    R5 -->|"no show"| R7["Released — stock freed"]
    R6 --> SALE

    WHY -->|"we don't have it in stock"| W1["Create a Waitlist entry<br/>brand · model · budget range"]
    W1 --> W2["WAITING"]
    W2 --> W3{"Matching stock arrives?"}
    W3 -->|yes| W4["Match recorded<br/>matchedAt + matched* fields"]
    W4 --> W5[" Action Center item<br/>'waitlist match' → call the customer"]
    W5 --> W6{"Still interested?"}
    W6 -->|yes| SALE
    W6 -->|no| W7["Closed"]
    W3 -->|"never"| W7

    SALE(["Sale recorded"])
```

### Notes & gaps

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

## 15 · Dashboards & Analytics

**Purpose.** Answer "how are we doing" for whichever slice of the business the caller is allowed to
see, fast enough to open on a phone.

**Roles.** All three — but **which sections you get depends on your role**.

**API prefix.** `/api/v1/dashboard`, `/api/v1/salesAnalytics`
**Frontend.** `admin-home/Dashboard`, `admin-home/Analytics`, `manager-home/*`, `employee-home`

---

### Features

#### One endpoint, six opt-in sections
`GET /dashboard/admin?include=kpis,analytics,...` returns only the sections asked for.
The allowed set is gated by role (`dashboardController.ts:25-29`):

| Section | ADMIN | STORE_MANAGER | EMPLOYEE | Contains |
|---|:--:|:--:|:--:|---|
| `kpis` | Yes | Yes | Yes | Headline numbers — revenue, sale count, stock totals |
| `analytics` | Yes | Yes | **No** | Charts — trends and breakdowns |
| `recentSales` | Yes | Yes | Yes | The latest sales, cursor-paginated |
| `inventory` | Yes | Yes | Yes | New-phone, old-phone and accessory counts |
| `tasks` | Yes | Yes | **No** | Pending and in-progress tasks |
| `discountRequests` | Yes | Yes | **No** | Pending approvals |

Default when `include` is omitted: `kpis, analytics`. An invalid section name returns a 400 naming it.

#### Period filters & pagination
- Periods: `7d` · `30d` · `90d` · `12m` (default `30d`)
- Cursor pagination on list sections, default 10 rows, maximum 25

#### Caching
- A 45-second in-memory cache keyed by role, store, includes and period
- **ETag revalidation** — an unchanged payload returns `304`, so the app refreshes cheaply
- Cache hits and misses are counted in `metricsService` and exposed on `/health/metrics`
- Slow-query warnings at 300 ms, critical at 1000 ms

#### Pre-aggregated rollups
Rather than scanning `Sale` for every chart, the system maintains:
- **`DailyStoreSales`** — unique on `[storeId, salesDate, inventoryType]`
- **`MonthlyStoreSales`** — unique on `[storeId, yearMonth, inventoryType]`
- **`SalesSummaryRefreshTask`** — a queue of stores/dates needing recalculation, drained every
  minute (up to 120 at a time), with a nightly reconcile at 01:30 to catch anything missed

#### The full analytics family
`/salesAnalytics/*` — total, by date, by month, by store, by brand, by all brands, by employee,
summary, trends (ADMIN and STORE_MANAGER only).
Per-module analytics also exist for new phones,
old phones and accessories.

### Screens

| Screen | Path |
|---|---|
| Admin home (KPIs + badge) | `app/(tabs)/admin-home/index.tsx` |
| Admin dashboard | `app/(tabs)/admin-home/Dashboard.tsx` |
| Admin analytics | `app/(tabs)/admin-home/Analytics.tsx` |
| Manager home | `app/(tabs)/manager-home/index.tsx` |
| Manager dashboard | `app/(tabs)/manager-home/Dashboard.tsx` |
| Manager analytics | `app/(tabs)/manager-home/Analytics.tsx` |
| Employee home | `app/(tabs)/employee-home.tsx` |
| Sales analysis | `app/(tabs)/sales/analysis.tsx` |
| CRM analysis | `app/(tabs)/crm/dashboard/analysis.tsx` |

Chart components live in `frontend/components/dashboard/`.

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/dashboard/admin` | Yes 6 sections | Yes 6 sections | Yes 3 sections |
| GET | `/salesAnalytics/*` (9 read endpoints) | Yes | Yes | No |
| POST | `/salesAnalytics/export` | Yes | Yes | Yes |

See 07 · Sales & Billing for the full analytics list.

### Data model

| Model | Purpose |
|---|---|
| `DailyStoreSales` | `storeId` × `salesDate` × `inventoryType` → `totalSales`, `totalQuantity`, `totalRevenue` |
| `MonthlyStoreSales` | the same, by `yearMonth` |
| `SalesSummaryRefreshTask` | `storeId` · `salesDate` · `status` · `attempts` · `error` — the recalculation queue |

Read through `services/salesSummaryService.ts`
(`querySummaryDailyRows`, `querySummaryMonthlyRows`).

### Flow

```mermaid
flowchart TD
    REQ["GET /dashboard/admin?include=...&period=30d"] --> ROLE["Resolve role + scopedStoreId"]
    ROLE --> FILTER["Drop any include the role may not have<br/>EMPLOYEE → kpis, recentSales, inventory"]
    FILTER --> KEY["Cache key = role + store + includes + period"]
    KEY --> HIT{"Cache hit<br/>(< 45 s old)?"}

    HIT -->|"yes, ETag matches"| C304["304 Not Modified<br/>cacheHit++"]
    HIT -->|"yes"| C200["200 from cache<br/>cacheHit++"]
    HIT -->|no| BUILD["cacheMiss++ → build the payload"]

    BUILD --> SRC{"Per section"}
    SRC -->|kpis| K["Read DailyStoreSales / MonthlyStoreSales<br/>(pre-aggregated, fast)"]
    SRC -->|analytics| A["Trend + breakdown queries"]
    SRC -->|recentSales| RS["Sale, cursor-paginated (≤ 25)"]
    SRC -->|inventory| I["Counts: NewPhone · OldPhone · OtherInventory"]
    SRC -->|tasks| T["Task where PENDING / IN_PROGRESS"]
    SRC -->|discountRequests| D["DiscountRequest where PENDING"]

    K & A & RS & I & T & D --> TIME{"Elapsed"}
    TIME -->|"> 1000 ms"| CRIT[" critical slow-query log"]
    TIME -->|"> 300 ms"| WARN["Limited warn"]
    TIME -->|ok| STORE["Cache with a fresh ETag"]
    CRIT --> STORE
    WARN --> STORE
    STORE --> RESP["200 { success, data }"]

    subgraph KEEP["Keeping the rollups fresh"]
        SALE["A sale is written<br/>event SALE_COMPLETED"] --> Q["SalesSummaryRefreshTask queued"]
        Q --> M1["Every minute: drain up to 120"]
        M1 --> AGG["Recompute DailyStoreSales<br/>+ MonthlyStoreSales"]
        N1["Nightly 01:30: full reconcile"] --> AGG
    end
    AGG -.-> K
```

### Notes & gaps

- **The cache is per process and in memory.** With more than one API instance, each has its own
  cache, so two users can see figures up to 45 seconds apart. The Phase-4 timeline specified Redis;
  the code uses a `Map` (`services/dashboardCacheService.ts:6`). See
  the implementation limits in Modules and features.
- **The route is still called `/dashboard/admin`** even though managers and employees use it.
- **Employees get a deliberately thin dashboard** — no analytics, no tasks, no approvals. Their home
  screen instead shows their own recent sales and the inventory they added.
- **Rollup freshness is eventual.** A sale appears in `recentSales` immediately but in the KPI
  figures only after the next minute's refresh task runs.

## 16 · Tasks & Action Center

**Purpose.** One place that answers "what needs attention right now", assembled automatically from
every module, with configurable SLAs.

**Roles.** Action Center: all three · **Task board and ops rules: ADMIN and STORE_MANAGER only**.

**API prefix.** `/api/v1/admin-tasks`, `/api/v1/tasks`, `/api/v1/ops`
**Frontend.** `admin-home/Tasks`, `manager-home/Tasks`, `settings/action-center`

---

### Features

#### Tasks
- Title, description, four priorities (`LOW` · `MEDIUM` · `HIGH` · `CRITICAL`)
- Status `PENDING → IN_PROGRESS → RESOLVED | REJECTED`
- Assignee (`assignedToId`) and author (`createdById`), a `dueDate`, an `adminComment`
- A link back to where it came from: `relatedEntity` + `relatedId`
- **Task board** grouped by status · **bulk status update** · delete
- Anyone can **create** a task (`POST /tasks/add`); only ADMIN/MANAGER can list, update, resolve or delete

#### Action Center — the live list
`GET /ops/action-center` assembles, on every call, everything currently past its SLA or needing a
human. The item types built by `services/opsService.ts`:

| Item type | Raised when |
|---|---|
| `DISCOUNT_APPROVAL` | A discount request has been pending too long |
| `FOLLOW_UP_OVERDUE` | A follow-up slipped past its escalation window |
| `STALE_LEAD` | A lead has had no activity |
| `RESERVATION_EXPIRING` | A held reservation is about to lapse |
| `WAITLIST_MATCH` | Stock arrived that matches an open waitlist entry |
| `CAMPAIGN_REVIEW` | A campaign has sat in draft too long |
| `EXPORT_RETRY` | An export job failed and can be retried |
| `RETENTION_DUE` | A customer is due a retention touch |
| `TASK` | An open task |
| `NOTIFICATION` | An unread notification needing action |

Items are ranked by a priority weight (`HIGH` 3 · `MEDIUM` 2 · …).

#### Ops rules — the SLA thresholds
`GET /ops/rules` reads them; `PUT /ops/rules` writes them (ADMIN/MANAGER), per store.

| Rule | Default | Governs |
|---|---|---|
| `discountApprovalHours` | **4 h** | How long a discount request may sit pending |
| `followUpEscalationMinutes` | **30 min** | How late a follow-up may be before escalating |
| `leadResponseHours` | **4 h** | First response to a new lead |
| `staleLeadHours` | **24 h** | No-activity window before a lead is stale |
| `reservationExpiringHours` | **12 h** | Warning window before a reservation lapses |
| `campaignDraftHours` | **24 h** | How long a campaign may stay in draft |
| `retentionDueHours` | **24 h** | Retention-touch window |

Each is bounded by the Zod schema (`schemas/opsSchema.ts`) — e.g. `discountApprovalHours` must be
1–168, `campaignDraftHours` 1–720.

#### Automation
- `POST /ops/automation/run` — run the sweep on demand (all roles)
- **Every 30 minutes**, `cron/index.ts` runs `runOpsAutomation()` once per store for every active
  ADMIN/STORE_MANAGER with a store posting. The sweep creates notifications and tasks for anything
  past SLA, without duplicating ones it already raised (`createNotificationIfMissing`).

### Screens

| Screen | Path |
|---|---|
| Task board (admin) | `app/(tabs)/admin-home/Tasks.tsx` |
| Task board (manager) | `app/(tabs)/manager-home/Tasks.tsx` |
| Action Center | `app/(tabs)/settings/action-center.tsx` |
| Add an action | `app/modal/add_action.tsx` |
| Pending-task badge | `app/(tabs)/_layout.tsx:125-150` — polls every 60 s, ADMIN/MANAGER only |

Task components live in `frontend/components/tasks/`.

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/admin-tasks` | Yes | Yes | No |
| GET | `/admin-tasks/board` | Yes | Yes | No |
| PATCH | `/admin-tasks/bulk` | Yes | Yes | No |
| PATCH | `/admin-tasks/:id` | Yes | Yes | No |
| DELETE | `/admin-tasks/:id` | Yes | Yes | No |
| POST | `/tasks/add` | Yes | Yes | **Yes** |
| GET | `/tasks` · `/tasks/:id` | Yes | Yes | No |
| PATCH | `/tasks/:id` · `/tasks/resolve/:id` | Yes | Yes | No |
| DELETE | `/tasks/:id` | Yes | Yes | No |
| GET | `/ops/action-center` | Yes | Yes | Yes |
| GET | `/ops/rules` | Yes | Yes | Yes |
| POST | `/ops/automation/run` | Yes | Yes | Yes |
| **PUT** | **`/ops/rules`** | Yes | Yes | **No** |

### Data model

**`Task`** — `title` · `description` · `priority` · `status` · `createdById` · `assignedToId` ·
`storeId` · `relatedEntity` · `relatedId` · `dueDate` · `resolvedAt` · `adminComment` · `isActive`.

Indexed on `[storeId, status, isActive, createdAt]` and `[relatedEntity, relatedId]` — the second
is what stops the automation sweep raising the same task twice.

Ops rules are **not a dedicated model** — they are stored as JSON and read through
`getOpsRulesForStore()` / `updateOpsRulesForStore()` in `services/opsService.ts`.

### Flow

#### Task lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: created manually or by the ops sweep
    PENDING --> IN_PROGRESS: someone picks it up
    PENDING --> REJECTED: not actually needed
    IN_PROGRESS --> RESOLVED: done (resolvedAt + adminComment)
    IN_PROGRESS --> REJECTED: can't or won't
    IN_PROGRESS --> PENDING: handed back
    RESOLVED --> [*]
    REJECTED --> [*]
    note right of PENDING
        PENDING + IN_PROGRESS feed the
        tab-bar badge, polled every 60 s
    end note
```

#### How the Action Center fills

```mermaid
flowchart TB
    subgraph RULES["Ops rules (per store, ADMIN/MANAGER)"]
        R["discountApprovalHours 4h · followUpEscalationMinutes 30m<br/>leadResponseHours 4h · staleLeadHours 24h<br/>reservationExpiringHours 12h · campaignDraftHours 24h<br/>retentionDueHours 24h"]
    end

    subgraph SRC["Live sources, read on every call"]
        S1["DiscountRequest — PENDING"]
        S2["FollowUp — overdue"]
        S3["Lead — no recent activity"]
        S4["InventoryReservation — near reservedUntil"]
        S5["InventoryWaitlist — matched"]
        S6["Campaign — DRAFT"]
        S7["ExportJob — FAILED"]
        S8["Customer — retention due"]
        S9["Task — open"]
        S10["Notification — unread"]
    end

    R --> BUILD["buildActionCenter(user)<br/>GET /ops/action-center"]
    S1 & S2 & S3 & S4 & S5 --> BUILD
    S6 & S7 & S8 & S9 & S10 --> BUILD
    BUILD --> RANK["Rank by priority weight<br/>HIGH 3 · MEDIUM 2 · LOW 1"]
    RANK --> UI[" Action Center screen"]

    subgraph AUTO["Automation"]
        CR["Every 30 min, per store:<br/>runOpsAutomation()"]
        CR --> CHK{"Past SLA?"}
        CHK -->|yes| MK["createNotificationIfMissing()<br/>+ raise a Task"]
        CHK -->|no| NO["Nothing to do"]
    end
    R --> CR
    MK --> S9
    MK --> S10
```

### Notes & gaps

- **The Action Center is computed, not stored.** Every call rebuilds the list from live data, so
  there is nothing to go stale — but it is also one of the heaviest endpoints in the product.
- **Employees see the Action Center but cannot work the task board.** They can create a task and
  read their action items; updating, resolving and deleting tasks is ADMIN/MANAGER only. In practice
  an employee's action items are things they act on in the originating module.
- **Two overlapping task routers.** `/admin-tasks` (board, bulk) and `/tasks` (CRUD) both operate on
  the same `Task` model with slightly different role rules — `POST /tasks/add` is the one endpoint
  employees may call.
- **Ops rules have no UI of their own in the task screens** — they are edited from
  `crm/dashboard/rules.tsx` alongside the CRM rule config.
- The original `Docs/` Phase 5 asked for *"Pending Admin Actions"* with auto-flagging of overdue
  items (>48 h). The code implements this with per-store configurable SLAs that are **tighter** than
  48 hours by default.

## 17 · Notifications

**Purpose.** Tell the right person that something needs them — in the app, on their phone, by email
or over WhatsApp.

**Roles.** All three.

**API prefix.** `/api/v1/notifications` · **Frontend.** `crm/notifications/`,
`sales/notifications/`, `settings/notifications`

---

### Features

- **In-app notification list** with title, message, type, priority and a link to the entity
  (`entity` + `entityId`)
- **Unread count** — polled every 60 seconds by the tab bar and shown as a badge
- **Mark one read** · **mark all read**
- **Four channels** (`NotificationChannel`): `IN_APP` · `PUSH` · `EMAIL` · `WHATSAPP`
- **Four priorities** (`NotificationPriority`): `LOW` · `NORMAL` · `HIGH` · `CRITICAL`
- **Push device registration** — the app registers its Expo push token on first launch after login
  and can unregister it; tokens are stored per device in `UserDevice` with the platform
- **Scheduled notifications** — `ScheduledNotification` rows with a `sendAt`, optionally tied to a
  customer, a user, a follow-up and a message template; dispatched by the per-minute cron
- **Delivery records** — `NotificationDelivery` logs one row per device token with its channel,
  status and any error
- **Event queue** — `NotificationEvent` holds raw events with `processed`, `retryCount` and
  `lastError`, so a failed fan-out can be retried
- **Recipient resolution** — `workers/notifications/recipientResolver.ts` decides who should receive
  an event, and `pushEligibleTypes.ts` which types are allowed to go out as push

### Screens

| Screen | Path |
|---|---|
| Notification list (CRM) | `app/(tabs)/crm/notifications/index.tsx` |
| Notification list (Sales) | `app/(tabs)/sales/notifications/index.tsx` |
| Notification settings | `app/(tabs)/settings/notifications.tsx` |
| Unread badge + push registration | `app/(tabs)/_layout.tsx:104-179` |

Push plumbing lives in `frontend/lib/pushNotifications.ts`
(`registerForPushToken`, `setNotificationHandler`, `getNotificationPlatform`).

### API endpoints

All inherit `authorize(['ADMIN','EMPLOYEE','STORE_MANAGER'])`.

| Method | Path | All roles |
|---|---|:--:|
| GET | `/notifications` | Yes |
| GET | `/notifications/unread-count` | Yes |
| PATCH | `/notifications/:id/read` | Yes |
| PATCH | `/notifications/read-all` | Yes |
| POST | `/notifications/devices` | Yes |
| DELETE | `/notifications/devices` | Yes |

Related: `POST /offer-notifications/send` and `/schedule` — see
12 · Campaigns.

### Data model

| Model | Key fields |
|---|---|
| `Notification` | `userId` · `title` · `message` · `type` · `entity` · `entityId` · `read` · `readAt` · `priority` · `isActive` |
| `NotificationEvent` | `eventType` · `entity` · `entityId` · `payload` (JSON) · `processed` · `processedAt` · `retryCount` · `lastError` |
| `NotificationDelivery` | `notificationId` · `userId` · `deviceToken` · `channel` · `status` · `error` |
| `UserDevice` | `userId` · `token` (unique) · `platform` · `isActive` |
| `ScheduledNotification` | `customerId` · `userId` · `templateId` · `followUpId` · `channel` · `sendAt` · `status` (default `PENDING`) |

### Flow

```mermaid
sequenceDiagram
    autonumber
    participant MOD as Any module
    participant EV as eventEmitter
    participant Q as NotificationEvent queue
    participant RR as recipientResolver
    participant DB as PostgreSQL
    participant W as worker: notifications
    participant EXPO as Expo Push
    participant APP as  Device

    MOD->>EV: emit SALE_COMPLETED / DISCOUNT_REQUEST_CREATED / …
    EV->>Q: NotificationEvent (processed = false)
    Q->>RR: who should hear about this?
    RR->>DB: resolve by role + store + ownership
    DB-->>RR: recipient user ids
    RR->>DB: insert Notification rows (IN_APP)
    Note over DB: the bell badge updates on the next 60 s poll

    RR->>RR: is this type push-eligible?
    alt push-eligible
        RR->>DB: queue a push dispatch
        W->>DB: read the queue + each user's UserDevice tokens
        W->>EXPO: send to device tokens
        EXPO-->>APP:  banner + sound
        W->>DB: NotificationDelivery (status, error)
    end

    opt Scheduled for later
        MOD->>DB: ScheduledNotification (sendAt, channel, template)
        Note over DB: every minute: processScheduledNotifications()
        DB->>W: due rows dispatched on their channel
    end

    APP->>DB: PATCH /notifications/:id/read
    DB-->>APP: unread count drops
```

### Notes & gaps

- **Push needs the worker.** With `worker:notification` stopped, in-app notifications still appear
  (they are written synchronously) but nothing reaches the device.
- **`NotificationEvent.retryCount` and `lastError` exist, but there is no retry cron.** A failed
  fan-out stays unprocessed until something runs the queue again.
- **`ScheduledNotification.status` is a plain string** defaulting to `"PENDING"`.
- **Unread count is polled, not pushed.** The tab bar calls `/notifications/unread-count` every
  60 seconds (`_layout.tsx:118`); there is no websocket. The Phase-4 timeline listed
  "real-time UI refresh using polling or websocket" — polling is what shipped.
- Email as a notification channel is enumerated but the main email path in the codebase is
  transactional auth mail (`services/sendEmail.ts`, `services/emailService.ts`).

## 18 · Exports

**Purpose.** Let any user pull a dataset out of the system as a file, without blocking the app while
a large query runs.

**Roles.** All three.

**API prefix.** `/api/v1/exports` · **Frontend.** `app/(tabs)/settings/export-jobs.tsx`

---

### Features

- **Queue an export** — pick a dataset `type` and a `format` (`CSV` · `XLSX` · `JSON`), with the
  current filters captured as `filtersJson` so the file matches what was on screen
- **Track progress** — `status` (`QUEUED` → `PROCESSING` → `COMPLETED` | `FAILED`) with a
  `progress` percentage, `totalRows`, `startedAt` and `finishedAt`
- **Download** — the finished file is written to Supabase Storage; `objectPath`, `fileName` and
  `mimeType` are recorded and the file is served by signed URL
- **Retry** a failed job without re-entering the filters
- **Delete** a job
- **Rate limited** — create, retry and delete go through `analyticsScopedRateLimiter`
- **Processed by a dedicated worker** (`workers/exports/`), not by the request thread
- **Failed exports surface in the Action Center** as `EXPORT_RETRY` items

#### What can be exported
Most modules expose their own `POST /<module>/export`, which queues a job here:
new phones · old phones (all / purchased only) · sales · sales analytics · customers · leads ·
follow-ups · campaigns · templates · stores · users · CRM analytics overview.

### Screens

| Screen | Path |
|---|---|
| Export jobs list | `app/(tabs)/settings/export-jobs.tsx` |
| Failed-export items | `app/(tabs)/settings/action-center.tsx` |

Each module's list screen has its own export button, which calls that module's `/export` endpoint.

### API endpoints

| Method | Path | All roles | Rate limited |
|---|---|:--:|:--:|
| POST | `/exports/jobs` | Yes | Yes |
| GET | `/exports/jobs` | Yes | — |
| GET | `/exports/jobs/:jobId` | Yes | — |
| POST | `/exports/jobs/:jobId/retry` | Yes | Yes |
| DELETE | `/exports/jobs/:jobId` | Yes | Yes |

### Data model

**`ExportJob`** (table `export_jobs`) — `userId` · `type` · `format` (`ExportFormat`) ·
`filtersJson` (JSON) · `status` (`ExportJobStatus`) · `progress` · `objectPath` · `fileName` ·
`mimeType` · `totalRows` · `error` · `startedAt` · `finishedAt`.

Indexed on `[userId, createdAt]` and `[status, createdAt]` — the first powers "my exports",
the second the worker's queue scan.

### Flow

```mermaid
stateDiagram-v2
    [*] --> QUEUED: POST /exports/jobs (or a module's /export)
    note right of QUEUED
        type · format · filtersJson captured
        owned by the requesting user
    end note

    QUEUED --> PROCESSING: worker claims it
    note right of PROCESSING
        startedAt set · progress 0 to 100
        rows streamed · totalRows counted
    end note

    PROCESSING --> COMPLETED: file written to Supabase
    note right of COMPLETED
        objectPath · fileName · mimeType · finishedAt
        downloadable by signed URL
    end note

    PROCESSING --> FAILED: query or write error
    note right of FAILED
        error recorded
        appears in the Action Center as EXPORT_RETRY
    end note

    FAILED --> QUEUED: POST /exports/jobs/:jobId/retry
    COMPLETED --> [*]: DELETE /exports/jobs/:jobId
    FAILED --> [*]: DELETE /exports/jobs/:jobId
```

```mermaid
flowchart LR
    UI["Any list screen<br/>→ Export"] --> API["POST /&lt;module&gt;/export<br/>filters captured"]
    API --> JOB["ExportJob · QUEUED"]
    JOB --> W["worker: exports"]
    W --> GEN{"Format"}
    GEN -->|CSV| F1["Comma-separated"]
    GEN -->|XLSX| F2["Excel via the xlsx package"]
    GEN -->|JSON| F3["Raw JSON"]
    F1 & F2 & F3 --> SB["Supabase Storage"]
    SB --> DL["Signed download URL<br/>settings/export-jobs"]
    W -.->|"on error"| AC["Action Center → EXPORT_RETRY"]
```

### Notes & gaps

- **The router has `authenticate` but no `authorize`.** `exportJobRoute.ts:15` applies
  `router.use(authenticate)` and nothing else, so any signed-in user of any role may call every
  endpoint. Ownership is enforced inside `exportJobController` via `ExportJob.userId`.
- **Exports are per user, not per store.** `ExportJob.userId` owns the job; there is no `storeId` on
  the model — scoping happens when the data is queried, using the requester's role and store.
- **If `worker:exports` is not running, jobs sit at `QUEUED` indefinitely** with no error. Check
  worker liveness before debugging a "stuck export".
- XLSX generation uses the `xlsx` package (a backend dependency).
- There is no retention or cleanup job for finished export files in Supabase — they accumulate
  until deleted by hand or by a job that does not exist yet.
- `ExportJob.type` is a plain string, so the valid dataset names live in
  `services/exportJobService.ts` rather than in the schema.
- The original `Docs/` mention exporting segments to CSV (Phase-4 Day 16) but not an async job
  system — this module is broader than the spec.

## 19 · Audit & Settings

**Purpose.** A record of who changed what, and the user-facing settings surface.

**Roles.** Audit log: **ADMIN and STORE_MANAGER only** · settings: all three.

**API prefix.** `/api/v1/audit-logs` · **Frontend.** `app/(tabs)/settings/`

---

### Features

#### Audit log
- One row per recorded action: `action`, `entity`, `entityId`, the acting `userId`, a JSON `details`
  payload, the caller's `ipAddress`, and a `priority` (reusing `TaskPriority`)
- Scoped by `storeId` so a manager sees only their branch's activity
- Written by `services/auditService.ts`; read through `GET /audit-logs`
- The client IP comes from the `ipExtractor` middleware

#### Settings surface — 12 screens
| Screen | What it does |
|---|---|
| Settings home | Entry point and navigation |
| Profile | View own profile (`GET /users/me`) |
| Edit profile | Update own details and change password |
| Action Center | See 16 · Tasks & Action Center |
| Export jobs | See 18 · Exports |
| Notifications | Notification preferences |
| Privacy | Privacy controls |
| Privacy policy | Legal text |
| Terms | Legal text |
| Storage | Local storage / cache management |
| Help | Support content |
| About | App version and build info |

### Screens

| Screen | Path |
|---|---|
| Settings home | `app/(tabs)/settings/index.tsx` |
| Profile | `app/(tabs)/settings/profile.tsx` |
| Edit profile | `app/(tabs)/settings/edit-profile.tsx` |
| Notifications | `app/(tabs)/settings/notifications.tsx` |
| Action Center | `app/(tabs)/settings/action-center.tsx` |
| Export jobs | `app/(tabs)/settings/export-jobs.tsx` |
| Privacy | `app/(tabs)/settings/privacy.tsx` |
| Privacy policy | `app/(tabs)/settings/privacy-policy.tsx` |
| Terms | `app/(tabs)/settings/terms.tsx` |
| Storage | `app/(tabs)/settings/storage.tsx` |
| Help | `app/(tabs)/settings/help.tsx` |
| About | `app/(tabs)/settings/about.tsx` |

There is **no audit-log screen** in the frontend — the endpoint exists but nothing in
`app/` calls it. See notes.

### API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/audit-logs` | Yes | Yes | No |

Settings screens use endpoints owned by other modules: `/users/me`, `/auth/change-password`,
`/notifications/*`, `/ops/action-center`, `/exports/jobs`.

### Data model

**`AuditLog`** — `action` · `entity` · `entityId` · `userId` · `details` (JSON) · `ipAddress` ·
`priority` · `storeId` · `createdAt`.

Indexed on `[entity, entityId]`, `userId`, `storeId` and `priority`.

### Flow

```mermaid
flowchart LR
    ACT["Create / update / delete<br/>in any module"] --> SVC["auditService.ts"]
    IP["ipExtractor middleware"] --> SVC
    USR["req.user → userId, storeId"] --> SVC
    SVC --> ROW["AuditLog row<br/>action · entity · entityId<br/>details JSON · ipAddress · priority"]
    ROW --> READ["GET /audit-logs<br/>ADMIN + STORE_MANAGER"]
    READ --> SCOPE{"role"}
    SCOPE -->|ADMIN| ALL["Every store's activity"]
    SCOPE -->|STORE_MANAGER| ONE["Own store only"]
```

### Notes & gaps

- **The audit log has an API but no UI.** `GET /audit-logs` is implemented and role-gated, but no
  screen in `frontend/app/` reads it. The Phase-4 timeline (Day 23) called for an
  *"Audit log view for admins"* — that view does not exist yet. See
  the implementation limits in Modules and features.
- **Audit coverage is partial.** `auditService` is called from some controllers, not all — the log
  is not a complete record of every mutation.
- **No field-level encryption.** The Phase-4 timeline (Day 23) also specified
  *"Encryption for sensitive fields (phone/email)"*; phone numbers, emails, Aadhaar and PAN numbers
  are stored in plain columns.
- Several settings screens (privacy, storage, help, about) are presentation-only and call no API.

## 20 · Platform Jobs — Cron, Workers, Sync & Health

**Purpose.** Everything that runs without a user: scheduled work, queue processors, POS ingestion,
and the endpoints that tell you the system is alive.

**Roles.** System — no app UI.

**API prefix.** `/api/v1/sync`, `/api/v1/health`

---

### Features

#### Cron — inside the API process (`backend/src/cron/index.ts`)

| Cron | Schedule | Work |
|---|---|---|
| `* * * * *` | every minute | `processScheduledNotifications()` · `processPendingSalesSummaryRefreshTasks(120)` |
| `*/10 * * * *` | every 10 minutes | `processMissedFollowUps()` |
| `*/30 * * * *` | every 30 minutes | `runOpsAutomation()` once per store, for every active ADMIN/STORE_MANAGER with a `storeId` (`distinct: ['storeId']`) |
| `30 1 * * *` | daily 01:30 | `runNightlyLeadScoreBackfill(500)` · `runNightlySalesSummaryReconcile()` |

`startCrons()` / `stopCrons()` control the lot.

#### Workers — separate processes

| Worker | Start command | Path | Does |
|---|---|---|---|
| Notifications | `bun run worker:notification` | `workers/notifications/` | Resolves recipients, dispatches Expo push, writes `NotificationDelivery` |
| WhatsApp (Meta) | `bun run worker:whatsapp` | `workers/whatsapp/` | Meta Cloud API client, dispatcher and its own rate limiter |
| Gupshup | — | `workers/gupshup/` | Alternative WhatsApp provider: client, dispatcher, types |
| Exports | — | `workers/exports/` | Drains the `ExportJob` queue, writes files to Supabase |

`bun run dev:all` / `bun run start:all` run the API plus the notification and WhatsApp workers.

#### POS sync
- `POST /sync/inventory` → `RawInventory`
- `POST /sync/sales` → `RawSales`

These land third-party point-of-sale data in staging tables keyed by the POS's own identifiers
(`itemID`, `branchRef`, `itemCode`, `mrpRef`), with an optional `storeId` mapping.

| Table | Shape |
|---|---|
| `RawInventory` | `branchMRPID` · `itemID` · `itemCode` · `itemName` · `mrpRef` · `branchRef` · `branchName` · `gstRate` · `brand` · `category` · `features` · `currentStock` · `storeId` — unique on `[itemID, branchRef]` |
| `RawSales` | `tranType` · `entryTime` · `branchMRPID` · `itemID` · `itemCode` · `mrpRef` · `branchRef` · `customerName` · `customerAddress` · `city` · `gstin` · `amount` · `gstAmount` · `discountAmount` · `billNetAmount` · `quantity` · `inventoryItemCode` · `storeId` |

#### Health & metrics
`GET /api/v1/health` · `/health/ready` · `/health/live` · `/health/metrics` ·
`/health/metrics/prom` (Prometheus format). All public.
`services/metricsService.ts` tracks dashboard cache hits and misses among other counters.

#### Middleware stack
`backend/src/middlewares/` — `rateLimiter` · `correlationId` · `ipExtractor` · `requestMetrics` ·
`timeout` · `validateRequest` · `auth` · `errorHandler` · `notFound`.
Security hardening: `helmet`, `hpp`, `cors`, `compression`, `cookie-parser`, CSP config
(`configs/csp.ts`).

### API endpoints

| Method | Path | Auth |
|---|---|---|
| POST | `/sync/inventory` | **none** |
| POST | `/sync/sales` | **none** |
| GET | `/health` · `/health/ready` · `/health/live` · `/health/metrics` · `/health/metrics/prom` | public (intentional) |

### Flow

```mermaid
flowchart TB
    subgraph API["API process"]
        direction TB
        C1["every 1 min<br/>scheduled notifications<br/>+ drain up to 120 summary-refresh tasks"]
        C2["every 10 min<br/>processMissedFollowUps()"]
        C3["every 30 min<br/>runOpsAutomation() per store"]
        C4["daily 01:30<br/>lead-score backfill (500)<br/>+ sales-summary reconcile"]
    end

    DB[("PostgreSQL")]
    C1 --> DB
    C2 --> DB
    C3 --> DB
    C4 --> DB

    subgraph WORK["Worker processes"]
        W1["worker: notifications"]
        W2["worker: whatsapp (Meta)"]
        W3["worker: gupshup"]
        W4["worker: exports"]
    end
    DB <--> W1
    DB <--> W2
    DB <--> W3
    DB <--> W4
    W1 --> EXPO["Expo Push"]
    W2 --> META["Meta Cloud API"]
    W3 --> GS["Gupshup"]
    W4 --> SB["Supabase Storage"]

    subgraph SYNC["POS ingestion — no auth"]
        POS["Shop POS system"] -->|"POST /sync/inventory"| RI[("RawInventory")]
        POS -->|"POST /sync/sales"| RS[("RawSales")]
    end
    RI --> DB
    RS --> DB

    subgraph OBS["Observability — public"]
        H1["/health · /ready · /live"]
        H2["/health/metrics · /metrics/prom"]
    end
    API --> H1
    API --> H2
```

### Notes & gaps

-  **`POST /sync/inventory` and `POST /sync/sales` have no authentication of any kind.**
  `syncRoute.ts` imports no `authenticate` or `authorize`, and the controller has no API-key or
  header check. Anyone who can reach the API can write to `RawInventory` and `RawSales`. This is the
  single most significant finding in this documentation —
  see the implementation limits in Modules and features.
- **Cron runs in the API process.** With more than one API instance, every instance runs every
  schedule — the 30-minute ops sweep, the lead-score backfill and the summary reconcile would all
  run N times. There is no leader election or distributed lock.
- **The raw tables are staging only.** Nothing in the codebase promotes `RawInventory` / `RawSales`
  rows into `NewPhone`, `PhoneVariant` or `Sale` — the ETL step either runs elsewhere or is not
  built yet.
- **Workers are not supervised by the API.** If one dies, the API keeps serving and the relevant
  queue silently backs up; `/health` does not report worker liveness.
- The original `Docs/` mention a 12-hour inventory refresh cron (Phase-5 Day 4). The shipped
  schedules are different and finer-grained.

## Implementation limits

Things that work, but not the way the docs or the naming would lead you to expect.

| Observation | Detail |
|---|---|
| **The Purchase tab goes to Old Phones.** | `app/(tabs)/_layout.tsx:309` sets `href: isManager \|\| isAdmin ? '/(tabs)/oldPhone' : null` on the `purchase` tab, so the tab labelled "Purchase" navigates to the Old Phone list. `app/(tabs)/purchase.tsx` exists but the tab never opens it. |
| **Customers and Users are routes, not tabs.** | Both are registered with `href: null` (`_layout.tsx:300` and `:360`). They are only reachable by pushing to them from another screen or from master search. |
| **Employees can export analytics they cannot read.** | `POST /salesAnalytics/export` allows `EMPLOYEE` (`saleAnalyticRoute.ts:41`) while all nine `GET` endpoints on that router do not (`:47-89`). |
| **Four screen groups are duplicated.** | Leads, follow-ups, campaigns, templates, customers, activities, notifications and discount requests each exist twice — once under `crm/` or `admin-home/`, once under `sales/`. They call the same endpoints. |
| **`/dashboard/admin` serves all three roles.** | The path name is historical; the role gate is inside the controller. |
| **Two overlapping task routers.** | `/admin-tasks` (board, bulk update) and `/tasks` (CRUD) both act on the same `Task` model with different role rules. |
| **Legacy sale aliases.** | `POST /sales/add` and `POST /sales/bulk-add` both route to the *old-phone* sale handlers (`saleRoute.ts:134,142`). |
| **`expiresAt` on discount requests is never enforced.** | The field is stored, but no cron or query flips an unused approval to expired. |
| **Reservations do not reserve stock.** | Creating an `InventoryReservation` does not decrement `PhoneVariant.stock`, so two reservations can be taken on the last unit. |
| **Waitlist matching is manual.** | The `matched*` fields and the Action Center item exist, but no scheduled job scans incoming stock against open waitlists. |
| **No retry cron for notification events.** | `NotificationEvent.retryCount` and `lastError` exist with nothing scheduled to retry them. |
| **Cron has no leader election.** | All four schedules run inside the API process, so N replicas run every job N times. |
| **Raw sync tables have no ETL.** | Nothing promotes `RawInventory`/`RawSales` rows into the live tables. |
| **`purchaseStatus.APPROVED` is ambiguous.** | The functional trade-in gate is `pricingMin`/`pricingMax` being set and then `isPurchased`; the `APPROVED` enum value is not clearly the controlling state. |
| **Many state fields are strings, not enums.** | `Sale.status`, `Lead.pipelineStage`, `Lead.status`, `FollowUp.status`, `Quote.status`, `InventoryReservation.status`, `InventoryWaitlist.status`, `CustomerJourney.status`, `ScheduledNotification.status`, `CampaignRecipient.status`, `ExportJob.type`, `CustomerActivity.activityType` — their valid values live in service code or Zod schemas rather than the database. |
| **The Phase-5 document calls itself "Phase 4".** | `Docs/Phase-Timeline/Phase-5-Admin-and-StoreManager-Dashboard-Timeline.docx` opens with *"Phase 4 – Analytics, Inventory, Intelligence & Store Manager Dashboard"*. The filename is the reliable one. |
| **The Phase-4 CRM doc assumes a web admin.** | It specifies routes at `/admin/crm` with a sidebar. The product is a mobile app with tabs; the CRM lives at `app/(tabs)/crm/`. |
| **Accessories have analytics but no CRUD endpoints.** | `/otherInventory` exposes only four analytics reads. |
