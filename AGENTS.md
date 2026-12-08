# Agents / AI in this repo

- UI conventions (Clash Display typography on headings, `brand` / `brand-hover` tokens, dashboard layout, Team-style tabs): see **`.cursor/rules/arkapp-design-system.mdc`** (Cursor attaches it when working on `app/**/*.tsx`, `components/**/*.tsx` and `app/globals.css`).
- Human-readable summary: **`docs/design-system.md`**.

## Security

- **Mandatory standards** for every new function, API route or authentication change: **`docs/security-standards.md`** (local only, not in the repository).
- Before creating or modifying an API route, read the standards document and tick the §11 checklist.
- Key rules:
  1. Every API route that touches business data calls `getUser()` first and returns 401 without a session.
  2. Always verify that the `businessId` belongs to the authenticated user (owner or staff of the business).
  3. Error messages sent to the client are generic; the real detail goes only to `console.error`.
  4. Invitation/reset tokens: valid ≤ 48 h, check `expires_at`, mark `used: true` once consumed.
  5. Incoming webhooks verify the `Authorization: Bearer <WEBHOOK_SECRET>` header.
  6. No `console.log` with sensitive data in production (tokens, emails, full API responses).
  7. New Supabase tables: RLS enabled + SELECT/INSERT/UPDATE/DELETE policies in the same migration.
