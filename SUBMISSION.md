# Sales CRM — Take-Home Submission

## Demo Login Credentials

**Live application:** https://sales-w7gk.onrender.com/login

| Role | Email | Password |
|---|---|---|
| **Sales Manager** | `manager@crm.local` | `password123` |
| Sales Representative | `alice@crm.local` | `password123` |
| Sales Representative | `bob@crm.local` | `password123` |
| Sales Representative | `carol@crm.local` | `password123` |

> Demo-only credentials for reviewer access. Do not use these credentials for real accounts.

---

## Links

- **GitHub repository:** https://github.com/saraswat2005/salescrm
- **Live application:** https://sales-w7gk.onrender.com/login

## Project summary

Sales CRM is a role-based customer relationship management application for a small sales team. It provides separate manager and sales-representative access, company and deal management, a structured sales pipeline, collaboration, reporting, and activity tracking.

The implementation uses Next.js, React, TypeScript, Prisma, and PostgreSQL.

## Demo credentials

The following accounts are created by `prisma/seed.ts`. The seed script assigns `password123` to the demo accounts. Credentials are also displayed at the top of this submission for quick reviewer access.

| Role | Email | Password |
|---|---|---|
| Sales Manager | `manager@crm.local` | `password123` |
| Sales Representative | `alice@crm.local` | `password123` |
| Sales Representative | `bob@crm.local` | `password123` |
| Sales Representative | `carol@crm.local` | `password123` |

These are demo-only credentials. Do not use them for real users or leave them enabled on a public production deployment.

## Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend and application framework | Next.js, React | Application pages, user interface, and server-rendered routes |
| Language | TypeScript | Application implementation |
| Backend | Next.js Route Handlers and server-side services | API endpoints, authentication, authorization, and business logic |
| Database | PostgreSQL | Persistent application data |
| ORM | Prisma | Database schema, migrations, and data access |
| Charts | Recharts | Dashboard visualisations |
| Styling | Tailwind CSS | UI styling |
| Testing | Vitest | Automated tests |
| Hosting | Not yet documented | Add provider and deployed URL after deployment |

## Assignment goal checklist

The repository contains code for the areas below. The status column is intentionally conservative: code presence alone is not proof that every acceptance criterion has passed end-to-end testing.

| # | Goal | Status | Notes |
|---|---|---|---|
| 1 | Accounts and roles | Implemented in code; verification pending | Manager and rep roles, email/password login, server-side services |
| 2 | Companies | Implemented in code; verification pending | Company management and archive/restore support |
| 3 | Deals inside companies | Implemented in code; verification pending | Company-linked deals with value, owner, stage, and close date |
| 4 | Deal lifecycle with rules | Implemented in code; verification pending | Deal stages, close/reopen fields, and lifecycle service logic |
| 5 | Collaborators | Implemented in code; verification pending | Deal collaborator model and related service/API logic |
| 6 | Finding deals | Implemented in code; verification pending | Deal listing with search/filter/sort/pagination support |
| 7 | Bulk actions and CSV export | Implemented in code; verification pending | Bulk deal endpoint and pipeline export functionality |
| 8 | Dashboard | Implemented in code; verification pending | Dashboard data service and charts |
| 9 | Immutable history | Implemented in code; verification pending | Deal event timeline model and event recording |
| 10 | Past-due alerts | Implemented in code; verification pending | Alert dismissal model and alert service |

## Setup

1. Install dependencies with `npm install`.
2. Create `.env` using `.env.example` and configure `DATABASE_URL` and `SESSION_SECRET`.
3. Generate Prisma Client with `npx prisma generate`.
4. Apply migrations with `npx prisma migrate deploy`.
5. Seed demo data with `npm run db:seed`.
6. Start the app with `npm run dev`.

See [README.md](./README.md) for the full setup guide.

## Notes for the reviewer

- The repository includes a Prisma seed script for one manager, three sales representatives, six sample companies, and approximately forty sample deals.
- The demo credentials above are sourced from that seed script.
- A live deployment URL has not been added here. Please treat the application as source-code submitted until a working deployment is available.
- Build, migration, and end-to-end behavior should be verified in the review environment. No claim is made here that all ten goals have passed acceptance testing.
- The `docs/` files describe the architecture, schema, implementation plan, technical decisions, and AI-assisted workflow. They should be completed with the actual authoring history and decisions before final evaluation.

## How much time did you actually spend?

To be completed by the author with the actual time spent. Do not estimate retrospectively unless clearly labelled as an estimate.

## What would you do next, with another 12 hours?

1. Run the full build and automated test suite, then fix any failures.
2. Verify each assignment acceptance criterion with role-specific end-to-end tests.
3. Review database migrations against a clean PostgreSQL database and a database containing existing data.
4. Complete and validate the deployment, environment variables, and demo login flow.
5. Complete the engineering notes in `docs/` using the actual development history.

## What are you least happy with in this codebase, and why?

To be completed by the author after reviewing the running application and test results. Be specific about the weakest area, its impact, and the next corrective step.
