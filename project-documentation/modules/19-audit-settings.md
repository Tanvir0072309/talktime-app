# 19 · Audit & Settings

**Purpose.** A record of who changed what, and the user-facing settings surface.

**Roles.** Audit log: **ADMIN and STORE_MANAGER only** · settings: all three.

**API prefix.** `/api/v1/audit-logs` · **Frontend.** `app/(tabs)/settings/`

---

## Features

### Audit log
- One row per recorded action: `action`, `entity`, `entityId`, the acting `userId`, a JSON `details`
  payload, the caller's `ipAddress`, and a `priority` (reusing `TaskPriority`)
- Scoped by `storeId` so a manager sees only their branch's activity
- Written by `services/auditService.ts`; read through `GET /audit-logs`
- The client IP comes from the `ipExtractor` middleware

### Settings surface — 12 screens
| Screen | What it does |
|---|---|
| Settings home | Entry point and navigation |
| Profile | View own profile (`GET /users/me`) |
| Edit profile | Update own details and change password |
| Action Center | See [16 · Tasks & Action Center](16-tasks-action-center.md) |
| Export jobs | See [18 · Exports](18-exports.md) |
| Notifications | Notification preferences |
| Privacy | Privacy controls |
| Privacy policy | Legal text |
| Terms | Legal text |
| Storage | Local storage / cache management |
| Help | Support content |
| About | App version and build info |

## Screens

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

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/audit-logs` | ✅ | ✅ | ⛔ |

Settings screens use endpoints owned by other modules: `/users/me`, `/auth/change-password`,
`/notifications/*`, `/ops/action-center`, `/exports/jobs`.

## Data model

**`AuditLog`** — `action` · `entity` · `entityId` · `userId` · `details` (JSON) · `ipAddress` ·
`priority` · `storeId` · `createdAt`.

Indexed on `[entity, entityId]`, `userId`, `storeId` and `priority`.

## Flow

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

## Notes & gaps

- **The audit log has an API but no UI.** `GET /audit-logs` is implemented and role-gated, but no
  screen in `frontend/app/` reads it. The Phase-4 timeline (Day 23) called for an
  *"Audit log view for admins"* — that view does not exist yet. See
  [05-Gap-Analysis.md](../05-Gap-Analysis.md).
- **Audit coverage is partial.** `auditService` is called from some controllers, not all — the log
  is not a complete record of every mutation.
- **No field-level encryption.** The Phase-4 timeline (Day 23) also specified
  *"Encryption for sensitive fields (phone/email)"*; phone numbers, emails, Aadhaar and PAN numbers
  are stored in plain columns.
- Several settings screens (privacy, storage, help, about) are presentation-only and call no API.
