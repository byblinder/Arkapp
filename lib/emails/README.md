# Email templates (Resend)

The HTML the app sends with **Resend** lives in this folder, one file per message type. API routes import `@/lib/email-templates`, which re-exports from here.

## Password recovery (Arkapp flow)

The "Forgot your password?" link in the app calls **`POST /api/auth/request-password-reset`**, stores a hashed token in the **`password_reset_tokens`** table and sends the email with the [`password-reset-request.ts`](password-reset-request.ts) template. The email link points only to your **`NEXT_PUBLIC_SITE_URL`** (e.g. `/reset-password?token=...`), not to `supabase.co`.

Apply the SQL migration in Supabase before using it: [`supabase/migrations/20260407120000_password_reset_tokens.sql`](../../supabase/migrations/20260407120000_password_reset_tokens.sql).

## Account confirmation (email and password sign-up)

Sign-up does **not** use Supabase's confirmation email. Flow:

1. **`POST /api/auth/register`**: creates the user with the **Admin API** (`email_confirm: false`), stores a token in **`email_verification_tokens`** and sends the email with [`email-verification-request.ts`](email-verification-request.ts). The link is `{NEXT_PUBLIC_SITE_URL}/auth/verify-email?token=...` (same domain as the Resend sender, better deliverability).

2. **`GET /auth/verify-email`**: validates the token, marks the email as confirmed and generates a **magic link** with the Admin API (`generateLink`); the browser follows Supabase's `action_link` and returns to **`/auth/confirm`**, where the session is opened on the server and the user is redirected to **onboarding** or **dashboard** without typing the password again. The welcome email is sent only from **`/auth/confirm`** (not duplicated here). If `generateLink` fails, the user is redirected to login with `success=email_verified` (the account is already active).

3. **`POST /api/auth/resend-signup`**: resends that same email (tokens + Resend).

Migration: [`supabase/migrations/20260408120000_email_verification_tokens.sql`](../../supabase/migrations/20260408120000_email_verification_tokens.sql).

Requires **`RESEND_API_KEY`**, **`SUPABASE_SERVICE_ROLE_KEY`** and a **`NEXT_PUBLIC_SITE_URL`** matching the public URL.

## Supabase dashboard (Auth)

- **Confirm email** (Authentication → Providers → Email): you can leave it **on**; Gotrue's automatic sending applies mainly to the **client `signUp`**, and password sign-up already goes only through **`/api/auth/register`** (Admin API), without triggering that email.

- If **a second confirmation email** shows up: check whether you have **custom SMTP in Supabase** on top of Resend in the app (duplication). Adjust so only one channel sends the confirmation.

- **Redirect URLs**: include **`{SITE_URL}/auth/confirm`** (Google OAuth, magic link after `/auth/verify-email`, server-side confirmation). Keep **`{SITE_URL}/auth/callback`** for the **hash** fallback. The link in the Resend email is still **`/auth/verify-email`**.

## Other Supabase Auth emails

Magic link or other flows that still use the Supabase client can keep being configured in the Supabase project.

## Limitation: native `resetPasswordForEmail`

The **anon key** is public on the client. Anyone could call `supabase.auth.resetPasswordForEmail` against your project and trigger Supabase's **native** email (`*.supabase.co` link), even though your UI no longer uses it.

**Practical mitigations:** in Supabase tighten the Authentication **rate limits**; in the "Reset password" SMTP template, state that the official channel is the app; monitor for abuse. A strong mitigation would be an Auth Hook or restrictions your plan allows.

## Deliverability (Resend and DNS)

Full guide for arkapp.es: [`docs/email-deliverability.md`](../docs/email-deliverability.md).

1. **Domain in Resend**: verified; sender aligned with `RESEND_FROM_EMAIL`.
2. **DNS**: **SPF**, **DKIM** and **DMARC** as Resend specifies.
3. Correct **Redirect URLs** and **Site URL** for OAuth and legacy routes.

Useful variable: `NEXT_PUBLIC_SITE_URL` (also feeds `SITE_URL` in the templates).
