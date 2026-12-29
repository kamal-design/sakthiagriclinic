# sakthiagriclinic

Bilingual (English + Tamil) agricultural platform for **Sakthi Agri Clinic** (Karamadai, Coimbatore), built with Next.js App Router, `next-intl`, Tailwind CSS v4, Prisma/PostgreSQL, GST 2.0 MRP-inclusive billing, and compliance-gated checkout.

## Branches
- `main` — Production-ready release branch
- `master` — Mirror branch kept aligned with `main`
- `development` — Active development branch

## Local PostgreSQL via Docker
1. Copy the environment template if `.env` does not exist:
   ```bash
   cp .env.example .env
   ```
2. Start PostgreSQL (`postgres:16-alpine` on port `5433`):
   ```bash
   npm run db:up
   ```
   To stop: `npm run db:down` | To view logs: `npm run db:logs`

3. Push schema when Prisma CLI is installed:
   ```bash
   npx prisma db push
   ```

## Razorpay Secrets (Add When Ready)
Add your server-only secrets to `.env` before testing live UPI verification and webhooks:
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET` (used by `/api/payments/verify`)
- `RAZORPAY_WEBHOOK_SECRET` (used by `/api/webhooks/razorpay`)

## Key Routes
- `/` & `/ta` — Dual-CTA hero, Crop & Problem discovery, Bio-First inputs
- `/shop`, `/shop/[slug]`, `/passport/[sku]` — Bio-First store, legal labels & Safe-Dose QR Passport
- `/crop-doctor` — AI leaf photo & Tamil voice triage with off-label chemical guardrail
- `/nursery` — SAB Nursery spacing & 10-year CO₂ calculator (`Red Sandalwood` & `Rosewood` strictly `OFFLINE_RESTRICTED`)
- `/book-farm-visit` — 5-step intake across 38 TN districts
- `/advisory-services`, `/sustainability`, `/sustainability/industrial` — Soil Lab, Drip planner & Corporate ESG portal
- `/checkout`, `/orders`, `/contact` — Shipping-class router, GST 2.0 breakdown & Trust Hub
