# Arkapp — design guide (summary)

This guide summarizes UI tokens and patterns. The rule Cursor injects automatically into UI files is in [`.cursor/rules/arkapp-design-system.mdc`](../.cursor/rules/arkapp-design-system.mdc).

## Tokens (Tailwind v4)

Defined in [`app/globals.css`](../app/globals.css):

| Token / utility | Use |
|------------------|-----|
| `font-sans` | **Space Grotesk** (`next/font` in `app/layout.tsx`): general SaaS text |
| `font-display` | **Clash Display** (Fontshare in `<head>`): "Arkapp" brand in the header, menu tooltips, section headings that use the class |
| `text-brand`, `bg-brand`, `border-brand`, `ring-brand` | Brand accent (`#3b82f6`) |
| `bg-brand-hover`, `hover:bg-brand-hover`, etc. | Brand hover (`#2563eb`) |

In the code, Tailwind's `blue-*` and the hex values `#3B82F6` / `#2563eb` in the UI were replaced with these utilities wherever the product accent applied. **HTML emails** and some **inline styles** may still use the same hex, aligned with `--brand` / `--brand-hover`.

## Typography in practice

`body` uses **`font-sans`** (Grotesk). **Clash** is applied with **`font-display`** on headings (section `h1`), on the word "Arkapp" in [`GlobalHeader`](../../components/layout/GlobalHeader.tsx) and on the labels of the [`Tooltip`](../../components/ui/tooltip.tsx) component.

## Tabbed section pattern

Canonical reference: [`components/staff/StaffClient.tsx`](../components/staff/StaffClient.tsx).

1. Header with `mb-6`, title `text-2xl font-bold` (Clash already comes from body; `font-display` optional for clarity).
2. Row-style `TabsList` with wrap, `bg-zinc-800` background.
3. `TabsContent` with `mt-6`.

## Layout

Do not repeat the horizontal padding already applied by [`components/layout/DashboardMain.tsx`](../components/layout/DashboardMain.tsx).
