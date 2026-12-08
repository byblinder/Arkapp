# Arkapp (appointment-crm)

Management dashboard for businesses: appointments, clients, team, time tracking, documents and signatures. Stack: **Next.js (App Router)**, **Supabase**, **Resend**.

## Requirements

- Node.js 20+
- [pnpm](https://pnpm.io/)

## Local setup

1. Clone the repository and install dependencies:

   ```bash
   pnpm install
   ```

2. Create your environment file **from the template** (do not share the resulting file):

   ```bash
   cp .env.example .env.local
   ```

3. Edit `.env.local` and fill in the variables. The [`.env.example`](.env.example) template describes each one. At a minimum you need **Supabase** (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`), **`RESEND_API_KEY`** and **`NEXT_PUBLIC_SITE_URL`** for the password recovery email, and **`CLOCK_IN_SECRET`** (at least 16 characters) for QR clock-in.

4. In the Supabase SQL Editor, run the migration [`supabase/migrations/20260407120000_password_reset_tokens.sql`](supabase/migrations/20260407120000_password_reset_tokens.sql) (password reset tokens table).

5. Start the development server:

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Teamwork and secrets

- **Do not commit** `.env`, `.env.local` or keys to the repository.
- [`.env.example`](.env.example) **is versioned**: names and comments only, no secret values.
- Real keys are shared through a secure channel (secrets manager, hosting variables), or each developer uses their own Supabase staging project.

More on emails (Resend vs Supabase Auth templates): [`lib/emails/README.md`](lib/emails/README.md).

## Scripts

| Command      | Description        |
| ------------ | ------------------ |
| `pnpm dev`   | Development server |
| `pnpm build` | Production build   |
| `pnpm start` | Production server  |
| `pnpm lint`  | ESLint             |

## Deployment

Set the same variables as in `.env.example` in your provider (e.g. Vercel), using **production** values. Vercel injects `VERCEL_URL` automatically; set `NEXT_PUBLIC_SITE_URL` to your final domain.
