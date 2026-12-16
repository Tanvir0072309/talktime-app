# 10 · Leads

**Purpose.** Capture everyone who showed interest but did not buy, score them, and work them through
a pipeline until they buy or are written off.

**Roles.** All three · batch scoring and the automation sweep: ADMIN and STORE_MANAGER ·
permanent delete: ADMIN.

**API prefix.** `/api/v1/leads` · **Frontend.** `crm/leads/`, `sales/leads/`

---

## Features

### Capture
- Create a lead against a customer, from any of **nine sources**:
  `WALK_IN_ENTRY` (default) · `WEBSITE_FORM` · `WHATSAPP_MESSAGE` · `INSTAGRAM_DM` ·
  `FACEBOOK_AD` · `GOOGLE_LEADS` · `FACEBOOK_META_LEADS` · `PHONE_CALL` · `REFERRAL`
- Record what they want: brand, model, colour, specific `phoneVariantId`, or an accessory
- Record how they will pay: `preferredPaymentMethod` and `preferredPaymentBank`
- Qualification detail: `budgetMin`/`budgetMax` with notes, `purchaseTimeline`
  (`IMMEDIATE` · `WITHIN_7_DAYS` · `WITHIN_30_DAYS` · `WITHIN_90_DAYS` · `EXPLORING` · `UNKNOWN`),
  `isDecisionMaker`, `qualificationNotes`
- Assign an `ownerId` — the staff member responsible

### Pipeline — seven stages
`NEW_LEAD → CONTACTED → INTERESTED → QUALIFIED → PROPOSAL_SENT → WON | LOST`
Each transition stamps its own timestamp: `contactedAt`, `qualifiedAt`, `proposalSentAt`,
`wonAt`, `lostAt`, `convertedToCustomerAt`, plus `convertedById` and a `winReason` / `lossReason`.

### Scoring & intelligence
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

### Working the lead
- Add notes · set `nextFollowUp` · update stage · update the linked follow-up
- Act on a recommendation (marks it `ACTED` with `actedById`/`actedAt`)
- **Bulk import** with deduplication by phone/email · **export**
- **Automation sweep** (ADMIN/MANAGER) — re-scores, re-recommends and flags stale leads
- Soft-delete · permanently delete (ADMIN)

## Screens

| Screen | CRM path | Sales path |
|---|---|---|
| Lead list | `crm/leads/index.tsx` | `sales/leads/index.tsx` |
| Lead profile | `crm/leads/LeadProfile.tsx` | `sales/leads/LeadProfile.tsx` |
| Add lead | `crm/leads/AddLead.tsx` | `sales/leads/AddLead.tsx` |
| Funnel analysis | `crm/dashboard/analysis.tsx` | — |
| Filters | `crm/dashboard/filters.tsx` | — |

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/leads/add` | ✅ | ✅ | ✅ |
| GET | `/leads` | ✅ | ✅ | ✅ |
| GET | `/leads/:id` | ✅ | ✅ | ✅ |
| PATCH | `/leads/:id` | ✅ | ✅ | ✅ |
| PATCH | `/leads/:id/status` | ✅ | ✅ | ✅ |
| PATCH | `/leads/:id/followup` | ✅ | ✅ | ✅ |
| POST | `/leads/:id/notes` | ✅ | ✅ | ✅ |
| POST | `/leads/:id/recompute-score` | ✅ | ✅ | ✅ |
| GET | `/leads/:id/intelligence` | ✅ | ✅ | ✅ |
| POST | `/leads/:id/recommendations/:recId/act` | ✅ | ✅ | ✅ |
| POST | `/leads/import` | ✅ | ✅ | ✅ |
| POST | `/leads/export` | ✅ | ✅ | ✅ |
| **POST** | **`/leads/recompute-scores`** | ✅ | ✅ | **⛔** |
| **POST** | **`/leads/automation/run`** | ✅ | ✅ | **⛔** |
| DELETE | `/leads/:id` | ✅ | ✅ | ✅ |
| DELETE | `/leads/:id/permanent` | ✅ | ⛔ | ⛔ |

## Data model

| Model | Key fields |
|---|---|
| `Lead` | `customerId` · `leadSource` · `pipelineStage` · `status` · `ownerId` · interest (`brand`/`model`/`color`/`phoneVariantId`/`newPhoneId`/`otherInventoryId`) · budget (`budgetMin`/`budgetMax`/`budgetNotes`) · `purchaseTimeline` · `isDecisionMaker` · `qualificationNotes` · `leadScore` · `scoreUpdatedAt` · `nextFollowUp` · `reminderType` · `lastReminder` · stage timestamps · `winReason` / `lossReason` · `convertedById` · `isActive` |
| `LeadScoreSnapshot` | `leadId` · `score` · `reasonCodes[]` · `reasonBreakdown` (JSON) · `computedAt` — cascade-deleted with the lead |
| `LeadRecommendation` | `leadId` · `recommendedAction` · `priority` · `confidence` · `payload` · `status` · `generatedAt` · `actedAt` · `actedById` — cascade-deleted with the lead |

## Flow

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

### How a lead is worked day to day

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
    L -.->|"no activity past staleLeadHours (24 h)"| STALE["⚠️ Action Center: stale lead"]
```

## Notes & gaps

- **`pipelineStage` and `status` are both plain strings.** The seven valid stages are enforced by the
  Zod enum in `backend/src/schemas/leadSchema.ts:18-26`, not by the database. `status` is a separate,
  legacy field defaulting to `"PENDING"`.
- **Scoring logic lives in `services/crm/leadScoringService.ts`**, driven by the weights and
  thresholds in [`CRMRuleConfig`](13-crm-intelligence.md) — so scoring is configurable per store
  without a deploy.
- **Employees can score one lead but not a batch**, and cannot run the automation sweep — the only
  two lead endpoints that exclude them.
- The original `Docs/` Phase 4 describe leads as a simple "interested customer database" with
  weekly/monthly WhatsApp reminders and a converted/dropped flag. The shipped module is substantially
  larger: a 7-stage pipeline, numeric scoring with history, and generated recommendations are all
  additional. See [05-Gap-Analysis.md](../05-Gap-Analysis.md).
