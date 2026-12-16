# 11 · Follow-ups

**Purpose.** The queue of people who need to be contacted today — the operational half of the CRM.

**Roles.** All three (permanent delete: ADMIN only).

**API prefix.** `/api/v1/followUps` · **Frontend.** `crm/followups/`, `sales/followups/`

---

## Features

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

## Screens

| Screen | Path |
|---|---|
| Follow-up queue (CRM) | `app/(tabs)/crm/followups/index.tsx` |
| Follow-up queue (Sales) | `app/(tabs)/sales/followups/index.tsx` |
| Quick action → Follow-ups "Today Queue" | `app/(tabs)/quick-action.tsx` |
| Escalations | `app/(tabs)/settings/action-center.tsx` |

## API endpoints

All inherit `authorize(['ADMIN','EMPLOYEE','STORE_MANAGER'])` from `router.use`.

| Method | Path | ADMIN | MANAGER | EMPLOYEE |
|---|---|:--:|:--:|:--:|
| POST | `/followUps` | ✅ | ✅ | ✅ |
| GET | `/followUps` | ✅ | ✅ | ✅ |
| GET | `/followUps/today` | ✅ | ✅ | ✅ |
| GET | `/followUps/overdue` | ✅ | ✅ | ✅ |
| GET | `/followUps/missed` | ✅ | ✅ | ✅ |
| GET | `/followUps/summary` | ✅ | ✅ | ✅ |
| GET | `/followUps/employee/:employeeId` | ✅ | ✅ | ✅ |
| PATCH | `/followUps/:id/done` | ✅ | ✅ | ✅ |
| PATCH | `/followUps/:id/reschedule` | ✅ | ✅ | ✅ |
| POST | `/followUps/export` | ✅ | ✅ | ✅ |
| DELETE | `/followUps/:id/permanent` | ✅ | ⛔ | ⛔ |

## Data model

**`FollowUp`** — `customerId` · `leadId` · `createdById` · `assignedToId` · `storeId` ·
`followUpDate` · `status` (string, default `"PENDING"`) · `type` · `note` · `isActive`.
Children: `ScheduledNotification[]`.

Indexed on `followUpDate`, `status`, `[storeId, isActive]`, `customerId` and `leadId` — the four
queue endpoints all read off these.

## Flow

```mermaid
stateDiagram-v2
    [*] --> Pending: POST /followUps
    note right of Pending
        customer + optional lead
        followUpDate · type · note
        assigned to a staff member
        🔔 event FOLLOW_UP_CREATED
    end note

    Pending --> DueToday: followUpDate = today
    DueToday --> Done: PATCH /:id/done
    DueToday --> Rescheduled: PATCH /:id/reschedule
    Rescheduled --> Pending

    DueToday --> Overdue: date passes, not done
    Overdue --> Escalated: past followUpEscalationMinutes (30 min)
    note right of Escalated
        10-min cron: processMissedFollowUps()
        🔔 event FOLLOW_UP_OVERDUE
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

### The daily queue

```mermaid
flowchart LR
    SIGNIN["Staff signs in"] --> TODAY["GET /followUps/today"]
    TODAY --> WORK["Call / WhatsApp each customer"]
    WORK --> OUT{"Outcome"}
    OUT -->|"contacted, no action"| D1["Mark done · log an activity"]
    OUT -->|"wants to come in"| D2["Mark done · create a reservation or quote"]
    OUT -->|"not now"| D3["Reschedule to a later date"]
    OUT -->|"no answer"| D4["Leave open → becomes overdue"]
    D4 --> ESC["⚠️ Action Center after 30 min<br/>manager can reassign"]
    D1 & D2 & D3 --> STAGE["Lead pipeline stage updated"]
```

## Notes & gaps

- **`status` is a plain string** defaulting to `"PENDING"` — the `DONE` / `MISSED` values come from
  service code, not the schema.
- **Everyone sees everyone's queue.** `GET /followUps` and `/followUps/employee/:id` are open to all
  three roles within a store; there is no "only my follow-ups" restriction at the route level.
- **The 30-minute SLA is configurable per store** through `followUpEscalationMinutes` in the ops
  rules — see [16 · Tasks & Action Center](16-tasks-action-center.md).
- The original `Docs/` Phase 4 asked for *"Weekly / Monthly WhatsApp Reminders"* as the follow-up
  mechanism. The code implements a date-based queue with escalation instead, with the recurring
  messaging handled by [campaigns](12-crm-campaigns-templates-whatsapp.md) — functionally broader,
  but there is no "every week" recurring-schedule setting per lead.
