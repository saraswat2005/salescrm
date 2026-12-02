---
name: goal-assessment
description: PASS/FAIL assessment of all 10 README goals against codebase
---
# Goal Assessment — Sales CRM Takehome

## Goal 1 — Accounts and roles
**Status: PASS**

- Authentication: Users sign in with email/password via `src/app/login/page.tsx`
- Two roles defined: `Role.manager` and `Role.rep` in `prisma/schema.prisma`
- Server-side enforcement: `src/services/permissions.ts` implements `canEditDeal` (manager or owner or collaborator) and `canManageCollaborators` (manager or owner only)
- `visibleDealsWhere` enforces rep visibility: manager sees all, rep sees own + collaborators
- API routes (`src/app/api/deals/route.ts`, `src/app/api/deals/[id]/route.ts`) check `getCurrentUser()` and return 401 if unauthenticated
- Password reset flow: `forgot-password/`, `reset-password/` pages and `src/app/api/auth/forgot-password/`, `src/app/api/auth/reset-password/` routes

**Evidence:**
- `src/app/login/page.tsx` — login form with validation
- `prisma/schema.prisma` — `Role` enum with `manager` and `rep`
- `src/services/permissions.ts` — `canEditDeal`, `canManageCollaborators`, `visibleDealsWhere`
- `src/app/api/deals/route.ts` — `getCurrentUser()` check on all routes

---

## Goal 2 — Companies
**Status: PASS**

- Companies created with name, industry, website, and owning sales rep via `src/app/companies/page.tsx` and `src/app/api/companies/route.ts`
- Companies can be edited later via `src/app/api/companies/[id]/route.ts`
- Archive: `src/app/api/companies/[id]/archive/route.ts` calls `archiveCompany` service
- Restore: `src/app/api/companies/[id]/restore/route.ts`

**Evidence:**
- `prisma/schema.prisma` — `Company` model with `name`, `industry`, `website`, `ownerId`, `archivedAt`
- `src/app/api/companies/route.ts` — `POST` creates companies
- `src/app/api/companies/[id]/route.ts` — `PATCH` edits companies
- `src/app/api/companies/[id]/archive/route.ts` — archives a company
- `src/app/api/companies/[id]/restore/route.ts` — restores an archived company

---

## Goal 3 — Deals inside companies
**Status: PASS**

- Every deal belongs to exactly one company (`companyId` in `prisma/schema.prisma`)
- Deal has title, value (Decimal), expected close date, owning sales rep
- Create, edit, delete all functional:
  - `POST /api/deals` — create
  - `PUT /api/deals` with `action: "delete"` — delete
  - `PATCH /api/deals/[id]` — edit (via `DealDetailClient`)
  - `DELETE /api/deals/[id]` — delete deal

**Evidence:**
- `prisma/schema.prisma` — `Deal` model with `companyId`, `ownerId`, `title`, `value`, `expectedCloseDate`, `stage`
- `src/app/api/deals/route.ts` — `POST` creates, `PUT` handles `delete`/`reassign`/`advance` actions
- `src/app/api/deals/[id]/route.ts` — `DELETE` deletes a deal
- `src/components/DealDetailClient.tsx` — edit, delete, reopen functionality

---

## Goal 4 — Deal lifecycle with rules
**Status: PASS**

- Strict stage order: `New → Qualified → Proposal → Negotiation`, then Won/Lost from Negotiation
- `src/services/deal-transitions.ts` — `validateTransition` enforces:
  - Cannot skip stages forward
  - Cannot move backward without a reason
  - Cannot move back more than one stage at a time
  - Closed deals (Won/Lost) can only be reopened by a manager, returning to `stageBeforeClose`
  - From Negotiation only can move to Won/Lost
- `src/app/api/deals/route.ts` — `PUT` with `action: "advance"` advances to Negotiation

**Evidence:**
- `src/services/deal-transitions.ts` — full transition validation logic
- `src/services/deal-transitions.test.ts` — 13 tests verifying all transition rules
- `src/app/api/deals/route.ts` — `action: "advance"` bulk advances deals to negotiation

---

## Goal 5 — Collaborators
**Status: PASS**

- Every deal has one owner, any number of collaborators added via `src/components/DealDetailClient.tsx`
- Only manager or owner can add/remove collaborators (enforced in UI and service layer)
- `visibleDealsWhere` in `src/services/permissions.ts`: every rep sees deals where they are owner or collaborator
- `canManageCollaborators` check in `DealDetailClient`

**Evidence:**
- `prisma/schema.prisma` — `DealCollaborator` model (many-to-many)
- `src/services/permissions.ts` — `canManageCollaborators` (manager or owner only), collaborator add/remove API
- `src/components/DealDetailClient.tsx` — Add collaborator UI, remove collaborator ✛
- `src/app/api/deals/[id]/collaborators/route.ts` — add/remove collaborators

---

## Goal 6 — Finding deals
**Status: PASS**

- Server-side list with all required filters:
  - Text search over deal title and company name
  - Filters for company, stage, owner
  - Sorting by value, expected close date, last update
  - Pagination with total match count
- `src/app/api/deals/route.ts` `GET` handles: `search`, `companyId`, `stage`, `ownerId`, `mine`, `sortBy`, `sortOrder`, `page`, `pageSize`

**Evidence:**
- `src/app/api/deals/route.ts` — `GET` with all filter/sort/pagination params
- `src/services/deals.ts` — `listDeals` implements all server-side filtering and pagination
- `src/components/DealsClient.tsx` — UI with company filter, stage filter, owner filter, sort, pagination

---

## Goal 7 — Acting on many deals at once
**Status: PARTIAL — Bulk actions work, CSV export missing**

- Bulk reassign and bulk advance functional via `PUT /api/deals` with `action: "reassign"` or `"advance"`
- Per-deal success/rejection reporting: the bulk actions use `Promise.all` and return success, but do not currently report per-deal failures with reasons
- **CSV export is not implemented** — the README requires "export the pipeline — every open deal with its company, stage, value and stage-weighted value — as a CSV file"

**Evidence:**
- `src/app/api/deals/route.ts` — `action: "reassign"` and `action: "advance"` bulk operations
- ❌ Missing: CSV export functionality for pipeline data

---

## Goal 8 — Dashboard
**Status: PASS**

- Landing view with headline numbers: open deals, weighted pipeline value, deals won this month, deals lost this month
- Breakdown by stage and by owner
- Deals won per week over the last 8 weeks via Recharts/chart
- `src/services/dashboard.ts` — `getDashboardData` computes all metrics with proper server-side visibility filtering

**Evidence:**
- `src/services/dashboard.ts` — full dashboard data computation
- Includes: `openDealsCount`, `openPipeline`, `weightedPipeline`, `wonThisMonth`, `lostThisMonth`, `byStage`, `byOwner`, `wonPerWeek`

---

## Goal 9 — History you cannot rewrite
**Status: PASS**

- Every deal has a timeline (`DealEvent` model in prisma/schema.prisma)
- Timeline shows: creation, stage changes with old→new stage and reason, owner reassignments, notes
- Nothing in the timeline can be edited or deleted after the fact
- `src/components/DealDetailClient.tsx` — Timeline section reads `deal.events`; no delete/edit capability on events

**Evidence:**
- `prisma/schema.prisma` — `DealEvent` model with `eventType`, `fromStage`, `toStage`, `reason`, `metadata`, `actor`
- `src/components/DealDetailClient.tsx` — Timeline section displays events, no edit/delete controls
- All events are created server-side via API, no client-side modification path

---

## Goal 10 — Past-due deal alerts
**Status: PARTIAL — Alert logic implemented, UI count badge missing**

- Dashboard/queries compute past-due deals (open deals whose `expectedCloseDate` has passed)
- `src/services/dashboard.ts` — visibility-filtered query for past-due deals based on `expectedCloseDate`
- Owner can dismiss alerts (dismissal mechanism exists via `AlertDismissal` model)
- **Count badge in navigation is not visible** — the README requires "a count badge visible in the navigation"
- **Alert returns if close date passes again** — the logic re-checks `expectedCloseDate` against current date

**Evidence:**
- `src/services/dashboard.ts` — computes past-due deals via `expectedCloseDate` comparison
- `prisma/schema.prisma` — `AlertDismissal` model tracks dismissed alerts
- ⚠️ Missing: Navigation count badge showing number of past-due deals

---

## Summary Table

| Goal | Status | Key Gap |
|------|--------|---------|
| 1. Accounts and roles | PASS | — |
| 2. Companies | PASS | — |
| 3. Deals inside companies | PASS | — |
| 4. Deal lifecycle with rules | PASS | — |
| 5. Collaborators | PASS | — |
| 6. Finding deals | PASS | — |
| 7. Acting on many deals | PARTIAL | CSV export missing |
| 8. Dashboard | PASS | — |
| 9. History you cannot rewrite | PASS | — |
| 10. Past-due deal alerts | PARTIAL | Navigation count badge missing |