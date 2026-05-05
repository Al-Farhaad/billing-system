# Farhaad Billing System

Production-ready invoice and distribution management web app for Farhaad Dairy Distribution, built with Next.js 16 App Router, TypeScript, Supabase SSR auth, Tailwind CSS v4, shadcn-style UI primitives, React Hook Form, Zod, TanStack Table, Recharts, Zustand, Sonner, and `@react-pdf/renderer`.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

3. Apply the database schema in Supabase SQL editor using [supabase/migration.sql](/c:/Users/Admin/Downloads/billing-system/supabase/migration.sql).

4. Create a user first in Supabase Authentication, then seed development data with [supabase/seed.sql](/c:/Users/Admin/Downloads/billing-system/supabase/seed.sql).
   The seed script attaches all records to the email in `v_seed_email`, so update that value if you want the dashboard data to appear for a different account.

5. Start the app:

```bash
npm run dev
```

## Stack Notes

- Next.js 16 App Router only
- Server Components for page data fetching
- Server Actions for mutations
- Supabase SSR auth for protected routes
- `proxy.ts` for route protection
- Tailwind v4 with Plus Jakarta Sans to match the reference dashboard feel

## Project Structure

- `app/` route tree for auth and dashboard pages
- `components/` reusable UI, layout, and feature modules
- `lib/actions/` all server actions
- `lib/data.ts` server-side read helpers
- `lib/supabase/` SSR and browser client setup
- `lib/validations/` Zod input contracts
- `types/` app and database types
- `supabase/` migration and seed files

## Verification

Run:

```bash
npm run lint
npm run build
```

If image uploads are added later, make sure your Supabase storage bucket is public or provide signed URLs through the server.
