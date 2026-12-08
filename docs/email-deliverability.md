# Email deliverability (Resend + arkapp.es)

Transactional emails (invitations, reset, verification) are sent **only from the app** via **Resend**, not from Supabase Auth.

## Vercel variables (Production)

```env
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=Arkapp <hello@arkapp.es>
NEXT_PUBLIC_SITE_URL=https://partners.arkapp.es
```

- `RESEND_FROM_EMAIL`: address on the **domain verified** in Resend (`@arkapp.es`).
- `NEXT_PUBLIC_SITE_URL`: domain of the links in the email (partners). It does not affect SPF/DKIM, but matching your brand improves trust.

## Cloudflare Email Routing (photo 2)

Only affects **incoming mail** (`hello@arkapp.es` → Gmail). It **does not send** invitations. You can leave it on.

## DNS in Cloudflare — checklist (arkapp.es)

Resend uses the **`send`** subdomain as Return-Path (MAIL FROM). Requires **SPF + DKIM**; DMARC is optional but recommended.

### 1. DKIM — CRITICAL: a single record

DNS has **two** TXT records at `resend._domainkey.arkapp.es`. That breaks DKIM and Gmail shows **unverified sender**.

**Action:** Resend → Domains → arkapp.es → copy the current DKIM. In Cloudflare **delete the old TXT** and keep **only one**.

Check:

```bash
dig +short TXT resend._domainkey.arkapp.es
```

It must return **one** `p=MIGfMA...` line.

### 2. SPF on the `send` subdomain — MISSING

Resend requires a TXT at **`send.arkapp.es`**:

| Type | Name | Content |
|------|------|---------|
| TXT | `send` | `v=spf1 include:amazonses.com ~all` |

You already have an MX on `send` → `feedback-smtp.eu-west-1.amazonses.com`. The SPF TXT is missing (checked: `dig +short TXT send.arkapp.es` is empty).

### 3. SPF on the root `arkapp.es`

To **receive** with Cloudflare Email Routing:

```txt
v=spf1 include:amazonses.com include:_spf.mx.cloudflare.net ip4:46.225.77.49 ~all
```

Only **one** SPF record per name. Do not duplicate SPF TXT records on `arkapp.es`.

### 4. DMARC (already in place)

```txt
_dmarc.arkapp.es  →  v=DMARC1; p=none;
```

Optional: add reports with `rua=mailto:hello@arkapp.es`.

### 5. Do not mix sending with the VPS

The A records for `panel`, `n8n`, etc. **do not send** the app's email. Sending goes Resend → Amazon SES.

## After changing DNS

1. Resend → **Verify DNS** for arkapp.es.
2. Wait for propagation (5–30 min).
3. Test on [mail-tester.com](https://www.mail-tester.com) (target ≥ 9/10).
4. Resend a test invitation to Gmail.
5. In Gmail: "Not spam" + add the sender to contacts (first few days).

## Supabase

No SMTP is needed in Supabase if all email goes through Resend. Sign-up and reset use `/api/auth/register` and `/api/auth/request-password-reset`.

## Code

Sender is centralized: `getResendFromEmail()` in [`lib/emails/resend-config.ts`](../lib/emails/resend-config.ts).
