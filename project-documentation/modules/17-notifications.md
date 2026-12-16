# 17 · Notifications

**Purpose.** Tell the right person that something needs them — in the app, on their phone, by email
or over WhatsApp.

**Roles.** All three.

**API prefix.** `/api/v1/notifications` · **Frontend.** `crm/notifications/`,
`sales/notifications/`, `settings/notifications`

---

## Features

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

## Screens

| Screen | Path |
|---|---|
| Notification list (CRM) | `app/(tabs)/crm/notifications/index.tsx` |
| Notification list (Sales) | `app/(tabs)/sales/notifications/index.tsx` |
| Notification settings | `app/(tabs)/settings/notifications.tsx` |
| Unread badge + push registration | `app/(tabs)/_layout.tsx:104-179` |

Push plumbing lives in `frontend/lib/pushNotifications.ts`
(`registerForPushToken`, `setNotificationHandler`, `getNotificationPlatform`).

## API endpoints

All inherit `authorize(['ADMIN','EMPLOYEE','STORE_MANAGER'])`.

| Method | Path | All roles |
|---|---|:--:|
| GET | `/notifications` | ✅ |
| GET | `/notifications/unread-count` | ✅ |
| PATCH | `/notifications/:id/read` | ✅ |
| PATCH | `/notifications/read-all` | ✅ |
| POST | `/notifications/devices` | ✅ |
| DELETE | `/notifications/devices` | ✅ |

Related: `POST /offer-notifications/send` and `/schedule` — see
[12 · Campaigns](12-crm-campaigns-templates-whatsapp.md).

## Data model

| Model | Key fields |
|---|---|
| `Notification` | `userId` · `title` · `message` · `type` · `entity` · `entityId` · `read` · `readAt` · `priority` · `isActive` |
| `NotificationEvent` | `eventType` · `entity` · `entityId` · `payload` (JSON) · `processed` · `processedAt` · `retryCount` · `lastError` |
| `NotificationDelivery` | `notificationId` · `userId` · `deviceToken` · `channel` · `status` · `error` |
| `UserDevice` | `userId` · `token` (unique) · `platform` · `isActive` |
| `ScheduledNotification` | `customerId` · `userId` · `templateId` · `followUpId` · `channel` · `sendAt` · `status` (default `PENDING`) |

## Flow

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
    participant APP as 📱 Device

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
        EXPO-->>APP: 🔔 banner + sound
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

## Notes & gaps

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
