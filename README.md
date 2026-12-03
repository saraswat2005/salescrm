# Sales CRM

## Demo Login Credentials

**Live application:** https://sales-w7gk.onrender.com/login

Use the following seeded demo accounts to sign in:

| Role | Email | Password |
|---|---|---|
| **Sales Manager** | `manager@crm.local` | `password123` |
| Sales Representative | `alice@crm.local` | `password123` |
| Sales Representative | `bob@crm.local` | `password123` |
| Sales Representative | `carol@crm.local` | `password123` |

> These are demo credentials for evaluation. Do not use them for real accounts or leave them enabled on a public production deployment.

---

A role-based Sales Customer Relationship Management (CRM) application built to help sales teams manage companies, deals, pipeline activity, and performance from one place.

The project is based on the **Assignment 14 — Sales CRM** take-home brief. It uses a Next.js application, Prisma ORM, and PostgreSQL.

## Overview

Sales CRM provides a shared workspace for sales managers and sales representatives. Managers can oversee the full pipeline, while representatives work with the companies and deals they own or collaborate on.

The application is designed around a structured deal lifecycle, server-side access control, pipeline reporting, and a persistent activity history.

## Key capabilities

- **Authentication and roles:** Email/password login with manager and sales-representative roles.
- **Company management:** Create, update, archive, and restore company records.
- **Deal management:** Manage deals associated with companies, including deal value, ownership, expected close date, and stage.
- **Deal lifecycle:** Track deals through New, Qualified, Proposal, Negotiation, Won, and Lost.
- **Collaboration:** Add sales representatives as deal collaborators.
- **Pipeline discovery:** Search, filter, sort, and paginate deal records.
- **Bulk operations:** Perform manager-level bulk actions on selected deals and review per-deal outcomes.
- **Dashboard and reporting:** Review pipeline metrics and deal performance.
- **Activity history:** Keep a timeline of deal events and ownership or stage changes.
- **Past-due alerts:** Surface open deals whose expected close dates have passed.
- **CSV export:** Export open pipeline data for reporting.

> Feature availability and edge cases should be validated against the running application before production use. See [Submission notes](./SUBMISSION.md).

## Technology stack

| Layer | Technology |
|---|---|
| Application framework | Next.js |
| UI | React |
| Language | TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Authentication utilities | bcryptjs and server-managed sessions |
| Charts | Recharts |
| Styling | Tailwind CSS |
| Testing | Vitest |

## Getting started

### Prerequisites

- Node.js (LTS recommended)
- npm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/saraswat2005/salescrm.git
cd salescrm
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local `.env` file using `.env.example` as a reference:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
SESSION_SECRET="replace-with-a-long-random-secret"
```

Use your own database credentials and a strong random session secret. Never commit `.env` or production secrets.

### 4. Generate the Prisma client and apply migrations

```bash
npx prisma generate
npx prisma migrate deploy
```

For a local development database where migrations need to be created or adjusted, use the Prisma development workflow appropriate to your setup.

### 5. Seed demo data

```bash
npm run db:seed
```

The seed script creates demo users, companies, and sample deals. It uses upsert for demo users and avoids creating a second batch of deals when deals already exist.

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo login credentials

The demo credentials are listed at the top of this README and are defined by the repository's Prisma seed script. They are for evaluation/demo use only.

## Useful commands

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm test` | Run the Vitest test suite |
| `npm run db:seed` | Seed demo users and sample CRM data |
| `npx prisma generate` | Generate the Prisma client |
| `npx prisma migrate deploy` | Apply pending migrations |

## Repository structure

```text
.
├── docs/                 # Architecture, schema, decisions, plan and AI notes
├── prisma/
│   ├── migrations/       # Database migrations
│   ├── schema.prisma     # Data model
│   └── seed.ts           # Demo data
├── src/
│   ├── app/              # Next.js pages and API routes
│   ├── components/       # UI components
│   ├── lib/              # Shared utilities and session handling
│   └── services/         # Business logic and data access
├── .env.example          # Environment variable template
├── README.md
└── SUBMISSION.md         # Take-home submission details
```

## Documentation

The `docs/` directory is intended to capture the engineering decisions and implementation process:

- [Architecture](./docs/architecture.md)
- [Database schema](./docs/schema.md)
- [Implementation plan](./docs/plan.md)
- [Technical decisions](./docs/decisions.md)
- [AI prompts and corrections](./docs/ai-prompts.md)

These documents should reflect the actual development process and should be completed/updated by the author rather than filled with assumptions.

## Security and deployment notes

- Keep `.env` files, database URLs, session secrets, and real credentials out of version control.
- Use HTTPS and strong secrets in deployed environments.
- Replace demo credentials and review seeded data before making the application public.
- Apply database migrations before starting a newly deployed instance.
- Configure database backups, monitoring, and appropriate access policies before production use.

## Project status

This repository contains the application source and take-home project documentation. A successful local setup, production build, complete end-to-end test pass, and live deployment should be verified in the target environment; this README does not claim those checks have passed.

## Repository

[https://github.com/saraswat2005/salescrm](https://github.com/saraswat2005/salescrm)
