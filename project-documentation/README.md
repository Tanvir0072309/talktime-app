# TalkTime — System Documentation

Documentation of the **TalkTime Mobile Shop Management** platform **as it is actually built**
(Expo / React Native app + Express / Prisma / PostgreSQL API), reverse-engineered from
`Talktime-App/` and cross-checked against the original specs in `Docs/*.docx`.

> **As-built, not as-planned.** Where the original `Docs/` promised something the code does not do,
> it is listed in [05-Gap-Analysis.md](05-Gap-Analysis.md) — never silently included here.

---

## Read in this order

| # | File | Answers |
|---|---|---|
| 1 | **[01-System-Flow.md](01-System-Flow.md)** | How does the software flow, end to end? Architecture, request lifecycle, role routing, the walk-in journey, store scoping, events. |
| 2 | **[02-Module-List.md](02-Module-List.md)** | What modules exist and what does each one do? Catalogue + dependency map + links to 20 detail files. |
| 3 | **[03-Role-Flows.md](03-Role-Flows.md)** | What can each role do, and what is their flow? Per-role sitemap, daily journey, feature list, and the full permission matrix. |
| 4 | **[04-Diagrams.md](04-Diagrams.md)** | All 26 diagrams in one place, for quick reference. |
| 5 | **[05-Gap-Analysis.md](05-Gap-Analysis.md)** | Where do the old `Docs/` and the shipped code disagree? |

Module detail lives in **[`modules/`](modules/)** — one file per module, all using the same
template (Purpose → Features → Screens → API endpoints → Data model → Flow → Notes & gaps).

---

## The system in one paragraph

TalkTime is a **multi-store mobile phone retail operations app**. Staff sign in on a phone/tablet
and, scoped to their store, sell new phones and accessories, take in used phones as trade-ins,
raise discount requests for approval, and capture every non-buying visitor as a CRM lead that the
system then follows up on over WhatsApp. Managers and admins approve discounts and trade-in prices,
watch stock and sales analytics, assign tasks, and configure CRM automation rules.

**Three roles:** `ADMIN` (all stores), `STORE_MANAGER` (one store, approval powers),
`EMPLOYEE` (one store, front-desk operations).

---

## Facts at a glance

| | |
|---|---|
| Frontend | Expo / React Native, `expo-router` file-based routing, NativeWind (Tailwind) |
| Frontend screens | 111 screens across 7 route groups (`frontend/app/`) |
| Backend | Express + TypeScript, run on **Bun**, built with `tsup` |
| API base path | `/api/v1` (plus public `/webhooks/whatsapp` and `/api/v1/health`) |
| Route groups | 29 mounted in `backend/src/routes/index.ts` |
| Controllers | 34 |
| Database | PostgreSQL via Prisma — **44 models**, **30 enums** |
| Roles | 3 (`ADMIN`, `EMPLOYEE`, `STORE_MANAGER`) |
| Auth | JWT access + refresh token, email OTP for signup & password reset |
| Background work | 4 cron schedules in-process + 4 standalone worker processes |
| External services | Supabase Storage (media), Expo Push, WhatsApp (Meta Cloud + Gupshup), SMTP mail |

---

## How to read the diagrams

Every diagram is a **Mermaid** code block. They render automatically in:

- **GitHub / GitLab** — just open the `.md` file
- **VS Code** — install *Markdown Preview Mermaid Support*, then `Ctrl+Shift+V`
- **Notion / Obsidian** — paste the `mermaid` block
- **Browser** — paste into <https://mermaid.live>

If a diagram does not render, you are looking at the raw Markdown — the text inside is still
readable as an indented outline.

---

## Source of truth

Nothing here is invented. Each statement traces to one of:

| Claim type | Source |
|---|---|
| Roles & permissions | `backend/src/middlewares/auth.ts`, every `authorize([...])` in `backend/src/routes/*.ts` |
| Endpoints | `backend/src/routes/index.ts` + each route file |
| State machines | the 30 enums in `backend/prisma/schema.prisma` |
| Data model | the 44 models in `backend/prisma/schema.prisma` |
| Screens & navigation | `frontend/app/**`, especially `app/(tabs)/_layout.tsx` |
| Background work | `backend/src/cron/index.ts`, `backend/src/workers/*`, `backend/src/events/eventTypes.ts` |
| Original intent | `Docs/Mobile Shop Management.docx`, `Docs/Mobile-App Work Flow.docx`, `Docs/Phase-Timeline/*.docx` |

Line references in this documentation point at the code as of **15 December 2026**.
