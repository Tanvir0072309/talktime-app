# 12 · Campaigns · Templates · WhatsApp

**Purpose.** Reach many customers at once over WhatsApp, push or email — with pre-approved message
templates and a full delivery audit trail.

**Roles.** All three (permanent delete of a campaign: ADMIN only).

**API prefix.** `/api/v1/campaigns`, `/api/v1/templates`, `/api/v1/offer-notifications`,
public `/webhooks/whatsapp`
**Frontend.** `crm/campaigns/`, `crm/templates/`, `sales/campaigns/`, `sales/templates/`

---

## Features

### Campaigns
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

### Message templates
- Structured WhatsApp template: `headerType` + `headerContent`, `bodyContent`, `footerContent`,
  `buttons` (JSON)
- `variables[]` with `sampleValues` — e.g. customer name, model, discount
- `language` (default `en`) and `category`: `MARKETING` · `UTILITY` · `AUTHENTICATION`
- **Approval lifecycle** — `DRAFT → PENDING_APPROVAL → APPROVED | REJECTED`, with a
  `rejectionReason` and the provider's `whatsappTemplateId` / `whatsappTemplateName`
- **Preview** with sample values · **duplicate** an existing template
- `GET /templates/approved` — the picker used by the campaign builder
- Scoped per store (`storeId`) or global

### WhatsApp delivery
- Two providers, both implemented: **Meta Cloud API** (`workers/whatsapp/`) and
  **Gupshup** (`workers/gupshup/`), each with its own client, dispatcher and types;
  the WhatsApp worker has its own rate limiter
- Credentials are **per store** — see [02 · Stores](02-stores.md)
- Every message is logged in `WhatsAppMessageLog` with a provider `messageId`, the content,
  the status, timestamps for sent/delivered/read/failed, a `failureReason`, and a `retryCount`
- **Inbound webhook** — `GET /webhooks/whatsapp` (Meta's verification handshake) and
  `POST /webhooks/whatsapp` (incoming messages and status callbacks), both **public, unauthenticated**
  because Meta must be able to reach them; replies are linked back to the customer by phone number
- A **simulator service** (`services/whatsappSimulatorService.ts`) for testing without a live number

### Offer notifications
- `POST /offer-notifications/send` — a one-off offer to a customer or segment
- `POST /offer-notifications/schedule` — the same, scheduled for later

## Screens

| Screen | CRM path | Sales path |
|---|---|---|
| Campaign list | `crm/campaigns/index.tsx` | `sales/campaigns/index.tsx` |
| Campaign profile (counters) | `crm/campaigns/CampaignProfile.tsx` | `sales/campaigns/CampaignProfile.tsx` |
| Create campaign | `crm/campaigns/AddCampaign.tsx` | `sales/campaigns/AddCampaign.tsx` |
| Template list | `crm/templates/index.tsx` | `sales/templates/index.tsx` |
| Template profile | `crm/templates/TemplateProfile.tsx` | `sales/templates/TemplateProfile.tsx` |
| Create template | `crm/templates/AddTemplate.tsx` | `sales/templates/AddTemplate.tsx` |

## API endpoints

### Campaigns — `router.use(authorize(['ADMIN','EMPLOYEE','STORE_MANAGER']))`

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/campaigns` | ✅ | ✅ | ✅ |
| GET | `/campaigns` · `/campaigns/:id` | ✅ | ✅ | ✅ |
| PATCH | `/campaigns/:id` | ✅ | ✅ | ✅ |
| DELETE | `/campaigns/:id` | ✅ | ✅ | ✅ |
| DELETE | `/campaigns/:id/permanent` | ✅ | ⛔ | ⛔ |
| POST | `/campaigns/:id/recipients` | ✅ | ✅ | ✅ |
| POST | `/campaigns/:id/filter-recipients` | ✅ | ✅ | ✅ |
| POST | `/campaigns/preview-filter` | ✅ | ✅ | ✅ |
| GET | `/campaigns/filter-options` | ✅ | ✅ | ✅ |
| POST | `/campaigns/:id/send` | ✅ | ✅ | ✅ |
| POST | `/campaigns/:id/send-whatsapp` | ✅ | ✅ | ✅ |
| POST | `/campaigns/recommendations/preview` | ✅ | ✅ | ✅ |
| POST | `/campaigns/export` | ✅ | ✅ | ✅ |

### Templates & messaging

| Method | Path | All roles |
|---|---|:--:|
| POST | `/templates` | ✅ |
| GET | `/templates` · `/templates/:id` · `/templates/approved` | ✅ |
| PATCH | `/templates/:id` | ✅ |
| DELETE | `/templates/:id` | ✅ |
| POST | `/templates/:id/submit-for-approval` | ✅ |
| POST | `/templates/:id/duplicate` | ✅ |
| POST | `/templates/:id/preview` | ✅ |
| POST | `/templates/export` | ✅ |
| POST | `/offer-notifications/send` · `/schedule` | ✅ |
| GET / POST | `/webhooks/whatsapp` | **public** |

## Data model

| Model | Key fields |
|---|---|
| `Campaign` | `title` · `message` · `offerLink` · `mediaType` · `mediaUrl` · `channel` · `status` · `scheduledAt` · `sentAt` · `filterCriteria` (JSON) · `messageTemplateId` · `whatsappTemplateName` · `sentToCount` · `deliveredCount` · `readCount` · `failedCount` · `storeId` · `createdById` |
| `CampaignRecipient` | unique on `[campaignId, customerId]` · `status` · `deliveryStatus` · `sentAt` · `deliveredAt` · `readAt` · `failureReason` · `whatsappMessageId` |
| `MessageTemplate` | `name` (unique) · `displayName` · `type` · `category` · `language` · `headerType`/`headerContent` · `bodyContent` · `footerContent` · `buttons` · `variables[]` · `sampleValues` · `whatsappStatus` · `whatsappTemplateId` · `whatsappTemplateName` (unique) · `rejectionReason` · `storeId` |
| `WhatsAppMessageLog` | `campaignId` · `customerId` · `storeId` · `phoneNumber` · `templateName` · `messageId` (unique) · `messageContent` · `mediaUrl` · `status` · sent/delivered/read/failed timestamps · `failureReason` · `retryCount` · `lastRetryAt` |
| `CampaignRecommendation` | `storeId` · `campaignContext` (JSON) · `topSegments` (JSON) · `generatedAt` · `expiresAt` |

## Flow

### Campaign lifecycle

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

### Template approval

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

### Send and receive

```mermaid
sequenceDiagram
    autonumber
    participant UI as 📱 App
    participant API as API
    participant DB as PostgreSQL
    participant W as worker: whatsapp / gupshup
    participant WA as WhatsApp (Meta / Gupshup)
    participant Cust as 🚶 Customer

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

    WA->>Cust: 💬 message delivered
    WA->>API: POST /webhooks/whatsapp (status: delivered)
    API->>DB: deliveryStatus = DELIVERED · deliveredAt<br/>campaign.deliveredCount++
    Cust->>WA: reads it
    WA->>API: POST /webhooks/whatsapp (status: read)
    API->>DB: READ · readAt · campaign.readCount++

    opt Customer replies
        Cust->>WA: 💬 "is it still available?"
        WA->>API: POST /webhooks/whatsapp (inbound message)
        API->>DB: match by phoneNumber → link to Customer<br/>log the reply · raise a notification
    end

    opt Send fails
        W->>DB: FAILED · failureReason · retryCount++<br/>campaign.failedCount++
    end
```

## Notes & gaps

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
