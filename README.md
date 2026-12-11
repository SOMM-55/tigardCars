# Tigard Cars

Bilingual (English / Farsi) luxury car showroom and operations platform for the Iranian market — built around the high-class cars actually sold in Iran: **Lucano, Fownix, Haval, GAC and KMC**, with images, films, guide prices, test-drive booking, customer accounts and a departmental admin panel.

## Features

- **Public site, English + Farsi** (`/` and `/fa`): home, model catalog with class filters, detailed model pages (specs, gallery, video), a dedicated **price list** page, company profile, test-drive booking, contact, sign-in / sign-up and customer account pages.
- **Light and dark themes** with a persisted toggle.
- **Admin panel with department cartables**: dashboard, vehicle catalog, test drives, inquiries, finance deals (finance), service workshop queue (service), marketing campaigns (marketing), automated review logs and registered users — each department only sees its own sections.
- **Authentication**: customers (email + password, httpOnly JWT cookies) and department-scoped staff sessions.
- **Prisma + SQLite** data layer, seeded with a realistic Iranian-market lineup and demo workflow data.
- **Preserved proforma invoice page** at `/price.html` (the original standalone Persian price page, kept from the previous version and linked from the homepage and footer).

## Stack

Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS 4 · Prisma 6 + SQLite · jose (JWT) · bcryptjs · framer-motion · Lenis. Fonts are **self-hosted** (Inter for Latin, Estedad for Farsi) — no external font CDNs, builds work offline.

## Getting started

```bash
npm install
cp .env.example .env        # then edit AUTH_SECRET / REVIEW_KEY
npm run db:migrate          # apply the Prisma migration
npm run db:seed             # seed the demo lineup and accounts
npm run dev                 # http://localhost:3000
```

- English site: `/` · Farsi site: `/fa` · Admin panel: `/admin/login`
- Build for production: `npm run build && npm start`

## Demo accounts (seeded — change before any real use)

| Role | Email | Password |
| --- | --- | --- |
| Management (full access) | admin@tigardcars.com | TigardAdmin2026! |
| Sales | sales@tigardcars.com | TigardSales2026! |
| Finance | finance@tigardcars.com | TigardFinance2026! |
| Service | service@tigardcars.com | TigardService2026! |
| Marketing | marketing@tigardcars.com | TigardMarketing2026! |
| Customer | sara.ahmadi@example.com | TigardUser2026! |

## Project structure

```
app/(site)/     English public pages        app/fa/       Farsi public pages
app/admin/      Admin login + cartables     app/api/      Route handlers
components/     site / admin / ui components
lib/            i18n, auth, session, prisma, utils, constants
prisma/         schema, migrations, seed
proxy.ts        Auth middleware (Next.js 16's middleware)
public/         Car images and films
app/fonts/      Self-hosted Inter + Estedad (OFL licensed)
```

## Notes

Guide prices are demo market estimates (billions of toman) and the showroom contact details are placeholders — replace them with real data before going live.
