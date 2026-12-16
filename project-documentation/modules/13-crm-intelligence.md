# 13 · CRM Intelligence

**Purpose.** The configuration and analytics layer that makes lead scoring, recommendations and SLA
automation tunable per store instead of hard-coded.

**Roles.** All three can read and run analytics · **writing the rule config is ADMIN and
STORE_MANAGER only**.

**API prefix.** `/api/v1/crm` · **Frontend.** `crm/dashboard/rules`, `crm/dashboard/analysis`,
`crm/dashboard/filters`

---

## Features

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

## Screens

| Screen | Path |
|---|---|
| CRM dashboard | `app/(tabs)/crm/dashboard/index.tsx` |
| Rules editor | `app/(tabs)/crm/dashboard/rules.tsx` |
| Funnel / analysis | `app/(tabs)/crm/dashboard/analysis.tsx` |
| Segment filters | `app/(tabs)/crm/dashboard/filters.tsx` |
| CRM landing | `app/(tabs)/crm/index.tsx` |

## API endpoints

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| GET | `/crm/rules/config` | ✅ | ✅ | ✅ |
| **PUT** | **`/crm/rules/config`** | ✅ | ✅ | **⛔** |
| GET | `/crm/analytics/funnel` | ✅ | ✅ | ✅ |
| GET | `/crm/analytics/overview` | ✅ | ✅ | ✅ |
| POST | `/crm/analytics/export` | ✅ | ✅ | ✅ |
| POST | `/crm/campaigns/recommendations/preview` | ✅ | ✅ | ✅ |

This router sets roles **per endpoint** rather than via `router.use` — the read endpoints list all
three roles explicitly (`crmIntelligenceRoute.ts:27-61`).

## Data model

| Model | Key fields |
|---|---|
| `CRMRuleConfig` | `scopeType` (`GLOBAL`/`STORE`) · `storeId` · `version` · `weights` (JSON) · `thresholds` (JSON) · `isActive` · `createdById` — indexed on `[scopeType, storeId, isActive]` |
| `CampaignRecommendation` | `storeId` · `campaignContext` (JSON) · `topSegments` (JSON) · `generatedAt` · `expiresAt` |
| `LeadScoreSnapshot` | see [10 · Leads](10-crm-leads.md) — the output of the weights |
| `LeadRecommendation` | see [10 · Leads](10-crm-leads.md) — the output of the thresholds |

## Flow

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

## Notes & gaps

- **`weights` and `thresholds` are untyped JSON.** Their shape is defined in
  `services/crm/crmRuleConfigService.ts` and `leadScoringService.ts`, not in the schema — so the
  rules screen and the scoring service must be kept in step by hand.
- **Versioning without rollback.** `version` increments and `isActive` marks the current row, but
  there is no endpoint to restore an earlier version.
- **Store overrides are per store, not per role or per user.**
- This whole module is **absent from the original `Docs/`** — the written spec has no scoring,
  no recommendations and no configurable rules. See [05-Gap-Analysis.md](../05-Gap-Analysis.md).
