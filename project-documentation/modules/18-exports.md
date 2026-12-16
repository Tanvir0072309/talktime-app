# 18 · Exports

**Purpose.** Let any user pull a dataset out of the system as a file, without blocking the app while
a large query runs.

**Roles.** All three.

**API prefix.** `/api/v1/exports` · **Frontend.** `app/(tabs)/settings/export-jobs.tsx`

---

## Features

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

### What can be exported
Most modules expose their own `POST /<module>/export`, which queues a job here:
new phones · old phones (all / purchased only) · sales · sales analytics · customers · leads ·
follow-ups · campaigns · templates · stores · users · CRM analytics overview.

## Screens

| Screen | Path |
|---|---|
| Export jobs list | `app/(tabs)/settings/export-jobs.tsx` |
| Failed-export items | `app/(tabs)/settings/action-center.tsx` |

Each module's list screen has its own export button, which calls that module's `/export` endpoint.

## API endpoints

| Method | Path | All roles | Rate limited |
|---|---|:--:|:--:|
| POST | `/exports/jobs` | ✅ | ✅ |
| GET | `/exports/jobs` | ✅ | — |
| GET | `/exports/jobs/:jobId` | ✅ | — |
| POST | `/exports/jobs/:jobId/retry` | ✅ | ✅ |
| DELETE | `/exports/jobs/:jobId` | ✅ | ✅ |

## Data model

**`ExportJob`** (table `export_jobs`) — `userId` · `type` · `format` (`ExportFormat`) ·
`filtersJson` (JSON) · `status` (`ExportJobStatus`) · `progress` · `objectPath` · `fileName` ·
`mimeType` · `totalRows` · `error` · `startedAt` · `finishedAt`.

Indexed on `[userId, createdAt]` and `[status, createdAt]` — the first powers "my exports",
the second the worker's queue scan.

## Flow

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

## Notes & gaps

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
