# Per-Goal PASS/FAIL Table — Goals 1-10

| # | Goal | Status | Key Evidence |
|---|------|--------|--------------|
| 1 | Accounts and roles | **PASS** | Two roles (manager, rep) in `prisma/schema.prisma`; server-side auth via `getCurrentUser()`; `visibleDealsWhere` enforces rep visibility; `canEditDeal`/`canManageCollaborators` in `src/services/permissions.ts` |
| 2 | Companies | **PASS** | Create/edit/archive/restore via `src/app/api/companies/route.ts`, `[id]/route.ts`, `[id]/archive/route.ts`, `[id]/restore/route.ts`; `Company` model with name, industry, website, owner, archivedAt |
| 3 | Deals inside companies | **PASS** | Every deal belongs to one company (`companyId`); create via `POST /api/deals`, edit via PATCH, delete via `DELETE /api/deals/[id]`; company deals visible on company page |
| 4 | Deal lifecycle with rules | **PASS** | Strict stage order `New → Qualified → Proposal → Negotiation` → Won/Lost; `validateTransition` in `src/services/deal-transitions.ts` enforces no-skip, one-stage-back-with-reason, closed-deal reopen by manager only; 13/13 tests pass |
| 5 | Collaborators | **PASS** | One owner + any number of collaborators via `DealCollaborator` model; only manager/owner can add/remove; every rep sees deals where they are owner or collaborator via `visibleDealsWhere` |
| 6 | Finding deals | **PASS** | Server-side list with text search, company/stage/owner filters, sorting (value, expectedCloseDate, updatedAt), pagination with total count; `listDeals` in `src/services/deals.ts`; UI in `DealsClient.tsx` |
| 7 | Acting on many deals at once | **PARTIAL** | Bulk reassign and bulk advance functional via `PUT /api/deals` with `action: "reassign"`/`"advance"`; **CSV export is missing** — README requires "export the pipeline...as a CSV file" |
| 8 | Dashboard | **PASS** | Headline numbers: open deals, weighted pipeline, deals won/lost this month; breakdown by stage and by owner; deals won per week over last 8 weeks via `src/services/dashboard.ts` with Recharts |
| 9 | History you cannot rewrite | **PASS** | `DealEvent` model tracks creation, stage changes (with reason), owner reassignments, notes; timeline in `DealDetailClient.tsx` reads events; no edit/delete capability on events after creation |
| 10 | Past-due deal alerts | **PARTIAL** | Alert logic: open deals whose `expectedCloseDate` has passed, computed server-side in `dashboard.ts`; dismissal via `AlertDismissal` model; **navigation count badge is missing** — README requires "a count badge visible in the navigation" |

## Summary

- **8 goals PASS**, **2 goals PARTIAL**
- **No goals FAIL**
- Partial goals have implementable gaps: Goal 7 needs CSV export; Goal 10 needs navigation count badge
- Build compiles successfully (`npm run build`)
- All 13 unit tests pass (`npm test`)