# PRIME. Estates & Plots — Website + CRM

A production real-estate website and CRM: a public property-listing site backed by a
full admin panel (properties, leads/CRM pipeline, site visits, reports, settings).
Built with Next.js (App Router) + TypeScript + Tailwind + Supabase (Postgres, Auth,
Storage), with every table designed to be **multi-tenant SaaS-ready** from day one
(see [Architecture](#architecture--multi-tenant-design) below).

A visual/UX reference prototype (single HTML file, no backend) lives at
`prime-estates-prototype.html` in the repo root — the real app mirrors its design system
and information architecture.

## Tech stack

- Next.js (App Router) + TypeScript
- Tailwind CSS v4 (CSS-variable-driven theme — see `app/globals.css`)
- Supabase: Postgres (SQL migrations in `supabase/migrations/`), Auth (email/password),
  Storage (`property-images`, `site-assets` buckets)
- Zod validation on every form/server action
- `@dnd-kit` for the leads Kanban and image reordering
- `recharts` for dashboard/report charts
- Vitest for unit tests

## Prerequisites

- Node.js 20+
- A Supabase project ([supabase.com](https://supabase.com)) — the free tier is enough
  for this demo

## Setup

### 1. Create a Supabase project

Create a new project at [supabase.com](https://supabase.com) and grab, from
**Project Settings → API**:
- Project URL
- `anon` public key
- `service_role` secret key (server-only, never expose this to the browser)

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
`SUPABASE_SERVICE_ROLE_KEY` from step 1. Leave `DEFAULT_TENANT_SLUG` as
`prime-estates` unless you changed it, and set `SEED_ADMIN_EMAIL` /
`SEED_ADMIN_PASSWORD` to whatever you want your first admin login to be.

### 3. Run the database migrations

Using the Supabase SQL editor (simplest): open each file in
`supabase/migrations/` in order (`0001_init.sql`, `0002_rls.sql`,
`0003_storage.sql`) and run it.

Or, if you have the Supabase CLI linked to your project:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

### 4. Create storage buckets

`0003_storage.sql` inserts the bucket rows, but bucket-level settings (like the 5 MB
file-size limit) are easiest to apply via the Storage API:

```bash
npm install
npm run setup-storage
```

This creates the `property-images` and `site-assets` buckets (public read,
authenticated write) if they don't already exist.

### 5. Seed demo data

```bash
npm run seed
```

This creates:
- One tenant (`prime-estates`)
- One admin user (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from `.env.local`)
- Default settings (branding, theme, hero copy, stats, testimonials)
- 12 demo properties (flats, plots, a villa, shops — Lucknow localities, INR pricing)
- 8 demo leads spread across every pipeline stage, with activity timelines

Re-running the seed script clears and re-inserts properties/leads for the tenant (safe
to run repeatedly); it does not delete the tenant, admin user, or settings.

### 6. Run the app

```bash
npm run dev
```

Visit `http://localhost:3000` for the public site and `http://localhost:3000/admin`
for the CRM (log in with the seed admin credentials).

## Tests

```bash
npm run test
```

Covers EMI-calculator math and lead/phone validation.

## Folder structure

```
app/
  (site)/            Public website — home, listings, property detail
  admin/             CRM — protected by middleware.ts + server-side session checks
  actions/           Server actions (Zod-validated writes for leads, properties, settings)
app/globals.css      Design tokens as CSS variables (Settings → Appearance overrides these)
components/
  site/              Public-site presentational components
  admin/             CRM presentational components (sidebar, kanban, drawers, forms)
  ui/                Shared primitives (buttons, pills, cards, modals)
lib/
  supabase/          Browser / server / service-role Supabase clients + hand-written DB types
  data/               Read helpers (public + admin) used by Server Components
  tenant.ts          Resolves the current tenant (subdomain/custom domain → falls back
                     to DEFAULT_TENANT_SLUG for single-tenant use today)
  auth.ts            requireAdminProfile() guard for admin server code
  validation/         Zod schemas shared by client forms and server actions
  format.ts, emi.ts  Formatting + EMI-calculator utilities (unit-tested)
middleware.ts        Protects /admin/*, refreshes Supabase session cookies
scripts/
  seed.ts            Demo data + admin user
  setup-storage.ts   Creates Supabase Storage buckets
supabase/migrations/ SQL schema, RLS policies, storage bucket policies
```

## Default admin login

Whatever you set as `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env.local` before
running `npm run seed` (defaults to `owner@primeestates.in` / `demo12345` if unset).

## Architecture — multi-tenant design

This is a **single-tenant deployment today**, but every table (`properties`,
`property_images`, `leads`, `activities`, `profiles`, `settings`, `search_alerts`)
carries a `tenant_id` foreign key to a `tenants` table, and every RLS policy filters by
it (see `lib/supabase/current_tenant_id()` in `0002_rls.sql`). Storage paths are
namespaced per tenant (`property-images/{tenant_id}/...`,
`site-assets/{tenant_id}/...`). All branding/copy/theme lives in the per-tenant
`settings` table — nothing is hard-coded in components.

`lib/tenant.ts` resolves the current tenant per request; today it always falls back to
`DEFAULT_TENANT_SLUG`, but the `host` header is already being read there so wiring up
real subdomain/custom-domain resolution later is a one-function change, not a schema
migration.

## Roadmap

- ✅ **Phase 1** (this build) — Website + CRM, multi-tenant-ready schema, single tenant live
- ◻ **Phase 2** — Multi-tenant SaaS: tenant signup/billing, super-admin panel, custom
  domain / subdomain onboarding UI (the `tenants.custom_domain` column and
  `lib/tenant.ts` host-resolution hook already exist for this)
- ◻ **Phase 3** — Custom domains fully wired, WhatsApp Business API automation for
  lead follow-ups, multi-country support
