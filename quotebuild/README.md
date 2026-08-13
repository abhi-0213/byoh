# QuoteBuild

A mobile-first quotation and customer management SaaS for small contractors and
service businesses in India — interior designers, painting contractors, civil
contractors, electricians, plumbers, carpenters, false-ceiling contractors,
modular kitchen and home renovation businesses.

QuoteBuild lets a contractor create a professional quotation in minutes, share
it with a customer on WhatsApp, track whether it's been viewed/accepted, and
record payments against it — all from a phone.

## Features

- **Authentication** — Clerk-based sign in/sign up; every business owns its
  own isolated set of customers, quotations and payments.
- **Dashboard** — greeting, "Create Quotation" CTA, summary cards (total /
  pending / accepted quotations, outstanding payments), recent quotations and
  a recent activity feed (payments + status changes).
- **Customers** — search, add/edit/delete, per-customer quotation and payment
  history with totals (value, paid, outstanding).
- **Quotations** — multi-section create/edit form (customer, project, dynamic
  line items, discount/tax/total, validity, notes & terms), all financial
  values recalculated server-side.
- **Quotation detail** — professional preview, "Mark as Sent", "Edit",
  "Duplicate", "Download PDF", "Share on WhatsApp", "Send Payment Reminder",
  "Record Payment".
- **Public quotation page** (`/quote/[publicId]`) — no account needed;
  customer can accept or request changes. View/accept are tracked with
  timestamps and the quotation status updates automatically (`SENT` →
  `VIEWED` → `ACCEPTED`/`REJECTED`, with automatic `EXPIRED` handling).
- **Payments** — record payments (amount, date, method, reference, notes),
  automatic paid/outstanding calculation, overpayment guard, delete with
  confirmation.
- **WhatsApp sharing** — "Share on WhatsApp" and "Send Payment Reminder"
  generate a pre-filled `wa.me` link (no WhatsApp API integration).
- **PDF generation** — a professional PDF of the quotation matching the
  on-screen preview, downloadable by the business or the customer.
- **Settings** — business profile (name, owner, contact, GSTIN, logo) and
  quotation defaults (validity, tax %, notes, terms).
- Loading, empty and error states throughout; toast notifications for
  successful actions.

### Deliberately out of scope (for this MVP)

Per the product brief, the following are **not** built yet: a public
marketplace, AI features, and payment gateway integration. The data model and
server actions are structured so Razorpay and AI can be layered on later
without a rewrite (e.g. `Payment.paymentMethod` already has room to add an
`ONLINE`/gateway method, and quotations/customers are already normalized).

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)
- [PostgreSQL](https://www.postgresql.org) + [Prisma ORM](https://www.prisma.io) (v7, with `@prisma/adapter-pg`)
- [Clerk](https://clerk.com) for authentication
- [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) for forms/validation
- [Lucide](https://lucide.dev) icons
- [@react-pdf/renderer](https://react-pdf.org) for PDF generation

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string, e.g. `postgresql://postgres:postgres@localhost:5432/quotebuild?schema=public` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Set to `/login` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | Set to `/dashboard` |
| `NEXT_PUBLIC_APP_URL` | Public base URL used to build shareable `/quote/...` links and WhatsApp messages |
| `SEED_CLERK_USER_ID` | Optional — your own Clerk user id, so the demo seed data is attached to an account you can log in as |

`.env` files are gitignored (except `.env.example`) — never commit real
secrets.

## Database setup

1. Create a local PostgreSQL database (or use a hosted one, e.g. Neon/Supabase/RDS):

   ```bash
   createdb quotebuild
   ```

2. Set `DATABASE_URL` in `.env.local` (and `.env`, which Prisma CLI reads via
   `prisma.config.ts`).

3. Apply migrations:

   ```bash
   npx prisma migrate dev
   ```

4. Generate the Prisma client (also runs automatically on `npm install` /
   `prisma migrate dev`):

   ```bash
   npx prisma generate
   ```

### Seed data

Seed a demo business with 3 customers, 5 quotations (draft/sent/viewed/
accepted/rejected), line items and payments using realistic Indian data:

```bash
npm run db:seed
```

To be able to sign in and see this data, either set `SEED_CLERK_USER_ID` in
`.env` to your own Clerk user id before seeding, or sign up once through
`/login` and update the seeded `Business.clerkUserId` column to match your
Clerk user id.

Other useful Prisma commands:

```bash
npm run db:migrate   # create/apply a new migration in dev
npm run db:studio    # open Prisma Studio to browse data
```

## Development

```bash
npm install
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000). Visiting `/`
redirects signed-in users to `/dashboard`; everyone else sees the marketing
landing page with a link to `/login`.

## Production build

```bash
npm run build
npm run start
```

Before shipping, this project should pass:

```bash
npx tsc --noEmit   # TypeScript
npm run lint       # ESLint
npm run build      # production build
```

## Clerk setup

1. Create an application at [dashboard.clerk.com](https://dashboard.clerk.com).
2. Copy the publishable key and secret key into `.env.local`.
3. In Clerk's settings, no extra configuration is required — QuoteBuild uses
   Clerk's own hosted `<SignIn />` / `<SignUp />` components embedded at
   `/login`, and `src/proxy.ts` (Clerk's Next.js middleware) protects
   `/dashboard`, `/customers`, `/quotations` and `/settings`.
4. Every first-time sign-in auto-provisions a `Business` row scoped to that
   Clerk user id (see `src/lib/business.ts`) — there is no separate signup
   flow to build.

## PDF setup

PDF generation uses `@react-pdf/renderer` and needs no external service or
API key. Fonts (Noto Sans, for reliable Unicode/₹ rendering) are embedded as
base64 data URLs directly in `src/lib/pdf/quotation-pdf.tsx`, so PDF
generation works the same in local dev and in serverless deployments without
any filesystem access at runtime.

- Business PDF: `GET /quotations/[id]/pdf` (authenticated, scoped to the
  signed-in business).
- Customer-facing PDF: `GET /quote/[publicId]/pdf` (public, scoped by the
  unguessable `publicId`; draft quotations are not exposed).

## Security notes

- Every server action and route handler derives the business from Clerk's
  server session via `requireBusiness()` — the client never supplies a
  `userId`.
- All reads/writes to `Customer`, `Quotation`, `QuotationItem` and `Payment`
  are scoped with `where: { ..., userId: business.id }` (or transitively via
  the parent quotation), so one business can never read or mutate another
  business's data (no IDOR).
- The public quotation page/PDF/actions are intentionally unauthenticated but
  are only reachable via an unguessable `publicId` (a `cuid()`), never expose
  internal database ids, and refuse access to quotations still in `DRAFT`.
- All financial totals (item amounts, subtotal, tax, grand total, paid/
  outstanding) are recalculated server-side from raw inputs — client-supplied
  totals are never trusted.

## Project structure

```
prisma/                     Prisma schema, migrations, seed script
src/
  app/
    (app)/                  Protected app shell: dashboard, customers, quotations, settings
    quote/[publicId]/       Public, unauthenticated customer-facing quotation page
    login/                  Clerk sign-in/sign-up
  components/               Reusable UI (forms, dialogs, app shell, quotation document, etc.)
  lib/                      Prisma client, business/auth helpers, validation schemas, formatting, WhatsApp, PDF
```
