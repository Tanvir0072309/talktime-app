# 03 · Users & Staff

**Purpose.** Staff accounts: who they are, what role they hold, and which branch they work at.

**Roles.** ADMIN (all users) · STORE_MANAGER (own store's users) · EMPLOYEE (own profile only).

**API prefix.** `/api/v1/users` · **Frontend.** `app/(tabs)/users/`, `app/(tabs)/settings/profile`

---

## Features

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

## Screens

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

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/users` | ✅ | ⛔ | ⛔ |
| POST | `/users/add` | ✅ | ✅ | ⛔ |
| GET | `/users/me` | ✅ | ✅ | ✅ |
| PATCH | `/users/me` | ✅ | ✅ | ✅ |
| GET | `/users/store` | ✅ | ✅ | ✅ |
| GET | `/users/store/:id` | ✅ | ✅ | ⛔ |
| GET | `/users/:id` | ✅ | ✅ | ⛔ |
| PUT | `/users/:id` | ✅ | ✅ | ⛔ |
| DELETE | `/users/:id` | ✅ | ✅ | ⛔ |
| DELETE | `/users/permanently/:id` | ✅ | ✅ | ⛔ |
| PUT | `/users/reactivate/:id` | ✅ | ✅ | ⛔ |
| GET | `/users/deactivated` | ✅ | ⛔ | ⛔ |
| POST | `/users/export` | ✅ | ✅ | ✅ |

## Data model

**`User`** — see [01 · Auth & Identity](01-auth-identity.md#data-model) for the auth fields.
Staff-record fields: `name` · `email` · `phoneNumber` · `role` · `storeId` · `adminId` ·
`address` · `city` · `state` · `pinCode` · `dateOfBirth` · `profilePicture` ·
`aadharNumber` · `aadharImage[]` · `panCardNumber` · `panCardImage` · `isActive` · `lastLogin`.

A `User` is referenced as the actor on: sales, old phones added and bought, new phones added,
other inventory added, discount requests raised and decided, leads owned and converted,
follow-ups created and assigned, tasks created and assigned, campaigns, quotes, reservations,
waitlists, CRM rule configs, lead recommendations acted on, export jobs, notifications and devices.

## Flow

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

## Notes & gaps

- **`DELETE /users/permanently/:id` allows `STORE_MANAGER`.** Every *other* permanent delete in the
  system is ADMIN-only. A store manager can hard-delete a user record — flagged in
  [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- **No store check in the route layer.** `authorize(['ADMIN','STORE_MANAGER'])` does not itself
  verify that `:id` belongs to the caller's store — that check lives in `userController.ts`, so
  any audit of cross-store access should read the controller, not just the route.
- `GET /users/store` is open to all three roles and returns the caller's own store's users, which is
  how the employee-facing screens list colleagues.
