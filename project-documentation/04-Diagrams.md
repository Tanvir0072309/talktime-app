# 4 · Diagram Index

All 26 diagrams in this documentation, with where each one lives. Every diagram is Mermaid — see
[README § How to read the diagrams](README.md#how-to-read-the-diagrams) for rendering.

| # | Diagram | Type | Where |
|---|---|---|---|
| 1 | System architecture | flowchart | [01 §1.1](01-System-Flow.md#11-system-architecture) |
| 2 | Request & auth lifecycle | sequence | [01 §1.2](01-System-Flow.md#12-request-lifecycle) |
| 3 | App boot & role routing | flowchart | [01 §1.3](01-System-Flow.md#13-app-boot--role-routing) |
| 4 | End-to-end walk-in journey | flowchart | [01 §1.4](01-System-Flow.md#14-the-end-to-end-walk-in-journey) |
| 5 | Store scoping decision | flowchart | [01 §1.5](01-System-Flow.md#15-store-scoping--the-one-rule-that-shapes-everything) |
| 6 | Cross-module event flow | flowchart | [01 §1.6](01-System-Flow.md#16-cross-module-event-flow) |
| 7 | Cron & worker schedule | flowchart | [01 §1.7](01-System-Flow.md#17-background-work) |
| 8 | Module map & dependencies | flowchart | [02 §2.1](02-Module-List.md#21-module-map) |
| 9 | Core data model | erDiagram | [02 §2.4](02-Module-List.md#24-core-data-model) |
| 10 | ADMIN sitemap | flowchart | [03 §3.1](03-Role-Flows.md#31-admin) |
| 11 | ADMIN daily journey | flowchart | [03 §3.1](03-Role-Flows.md#31-admin) |
| 12 | STORE_MANAGER sitemap | flowchart | [03 §3.2](03-Role-Flows.md#32-store_manager) |
| 13 | STORE_MANAGER daily journey | flowchart | [03 §3.2](03-Role-Flows.md#32-store_manager) |
| 14 | EMPLOYEE sitemap | flowchart | [03 §3.3](03-Role-Flows.md#33-employee) |
| 15 | EMPLOYEE daily journey | flowchart | [03 §3.3](03-Role-Flows.md#33-employee) |
| 16 | Discount approval handoff | sequence | [03 §3.4](03-Role-Flows.md#34-where-roles-hand-work-to-each-other) |
| 17 | Trade-in pricing handoff | sequence | [03 §3.4](03-Role-Flows.md#34-where-roles-hand-work-to-each-other) |
| 18 | Auth state machine | stateDiagram | [modules/01](modules/01-auth-identity.md#flow) |
| 19 | Store lifecycle | stateDiagram | [modules/02](modules/02-stores.md#flow) |
| 20 | Staff onboarding & deactivation | flowchart | [modules/03](modules/03-users-staff.md#flow) |
| 21 | New-phone stock lifecycle | flowchart | [modules/04](modules/04-new-phone-inventory.md#flow) |
| 22 | **Old-phone trade-in state machine** | stateDiagram | [modules/05](modules/05-old-phone-tradein.md#flow) |
| 23 | Accessory stock flow | flowchart | [modules/06](modules/06-other-inventory.md#flow) |
| 24 | **Sale wizard & consequences** | flowchart | [modules/07](modules/07-sales-billing.md#flow) |
| 25 | **Discount request state machine** | stateDiagram | [modules/08](modules/08-discount-approval.md#flow) |
| 26 | Customer record flow | flowchart | [modules/09](modules/09-customers.md#flow) |
| 27 | **Lead pipeline** | stateDiagram | [modules/10](modules/10-crm-leads.md#flow) |
| 28 | Lead scoring & recommendation loop | flowchart | [modules/10](modules/10-crm-leads.md#how-a-lead-is-worked-day-to-day) |
| 29 | Follow-up lifecycle | stateDiagram | [modules/11](modules/11-crm-followups.md#flow) |
| 30 | Daily follow-up queue | flowchart | [modules/11](modules/11-crm-followups.md#the-daily-queue) |
| 31 | Campaign lifecycle | stateDiagram | [modules/12](modules/12-crm-campaigns-templates-whatsapp.md#campaign-lifecycle) |
| 32 | Message-template approval | stateDiagram | [modules/12](modules/12-crm-campaigns-templates-whatsapp.md#template-approval) |
| 33 | **WhatsApp send & inbound webhook** | sequence | [modules/12](modules/12-crm-campaigns-templates-whatsapp.md#send-and-receive) |
| 34 | CRM rules → scoring → analytics loop | flowchart | [modules/13](modules/13-crm-intelligence.md#flow) |
| 35 | Quote / reservation / waitlist paths | flowchart | [modules/14](modules/14-inventory-workflows.md#flow) |
| 36 | Dashboard request & cache | flowchart | [modules/15](modules/15-dashboards-analytics.md#flow) |
| 37 | Task lifecycle | stateDiagram | [modules/16](modules/16-tasks-action-center.md#task-lifecycle) |
| 38 | Action Center assembly | flowchart | [modules/16](modules/16-tasks-action-center.md#how-the-action-center-fills) |
| 39 | **Notification delivery pipeline** | sequence | [modules/17](modules/17-notifications.md#flow) |
| 40 | Export job lifecycle | stateDiagram | [modules/18](modules/18-exports.md#flow) |
| 41 | Export generation path | flowchart | [modules/18](modules/18-exports.md#flow) |
| 42 | Audit write & read path | flowchart | [modules/19](modules/19-audit-settings.md#flow) |
| 43 | Platform jobs overview | flowchart | [modules/20](modules/20-platform-jobs.md#flow) |

**Bold** = the diagrams most people need first.

---

## Every state machine on one page

A quick reference for the state fields across the product. Values in `CODE` are Prisma enums;
values in *italics* are plain strings whose valid set lives in service code.

| Entity | Field | States |
|---|---|---|
| Old phone | `purchaseStatus` | `PENDING` → `APPROVED` / `REJECTED` (plus `isPurchased` + `purchasedAt`) |
| Discount request | `status` | `PENDING` → `APPROVED` / `MODIFIED` / `REJECTED` |
| Lead | `pipelineStage` | *NEW_LEAD* → *CONTACTED* → *INTERESTED* → *QUALIFIED* → *PROPOSAL_SENT* → *WON* / *LOST* |
| Lead recommendation | `status` | `OPEN` → `ACTED` / `DISMISSED` / `EXPIRED` |
| Follow-up | `status` | *PENDING* → *DONE* / *MISSED* (rescheduled resets it) |
| Campaign | `status` | `DRAFT` → `SCHEDULED` → `SENDING` → `SENT` / `FAILED` / `CANCELLED` |
| Campaign recipient | `deliveryStatus` | `PENDING` → `SENT` → `DELIVERED` → `READ` / `FAILED` |
| WhatsApp message | `status` | `PENDING` → `SENT` → `DELIVERED` → `READ` / `FAILED` |
| Message template | `whatsappStatus` | `DRAFT` → `PENDING_APPROVAL` → `APPROVED` / `REJECTED` |
| Task | `status` | `PENDING` → `IN_PROGRESS` → `RESOLVED` / `REJECTED` |
| Export job | `status` | `QUEUED` → `PROCESSING` → `COMPLETED` / `FAILED` |
| Scheduled notification | `status` | *PENDING* → dispatched |
| Notification delivery | `status` | *(string, set by the worker)* |
| Quote | `status` | *DRAFT* → shared → viewed → accepted → converted |
| Reservation | `status` | *ACTIVE* → converted / released |
| Waitlist | `status` | *WAITING* → matched / closed |
| Customer journey | `status` | *PENDING* → completed |
| Sale | `status` | *COMPLETED* (default) |
| Sales summary refresh | `status` | *PENDING* → processed |
| Everything soft-deletable | `isActive` | `true` → `false` (then ADMIN hard-delete) |

---

**Next:** [05-Gap-Analysis.md](05-Gap-Analysis.md)
