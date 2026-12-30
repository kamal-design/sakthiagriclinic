# sakthiagriclinic

Unified Next.js App Router + PostgreSQL + Prisma platform for **Sakthi Agri Clinic** (Karamadai, Coimbatore), combining the bilingual English/Tamil storefront (`(storefront)/[locale]`), `/my-farm` farmer portal (with PostgreSQL Row-Level Security), AI Crop Doctor, and the edge-protected RBAC Staff Admin Console (`(admin)/admin`).

## Branches & Promotion Workflow
- `development` — Active development branch (all new changes and agent commits go here)
- `master` — Final preview branch (no direct development; promoted from `development` via **Pull Request** only)
- `main` — Protected production branch (no direct agent pushes; promoted from `master` via **Pull Request** only)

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
3. Push schema, install RLS policies, and seed data:
   ```bash
   npx prisma db push
   docker exec -i sakthiagriclinic-postgres psql -U sakthi -d sakthiagriclinic < prisma/rls-policies.sql
   npx tsx prisma/seed.ts
   ```

## Staff Admin Roles & Routes (`/admin`)
Protected by HMAC-signed HTTP-only `sac_session` cookies in `src/middleware.ts`:
- `SUPER_ADMIN` (`9442253021` — P. Balasubramanian): Full access, compliance locks, GSTR-1 CSV export (`/api/admin/export-gstr1`), ESG quotes
- `LAB_TECH` (`9442253022` — Dr. S. Ravichandran): `/admin/soil-reports`, `/admin/farmers`
- `AGRONOMIST` (`9442253023` — B. Uma Maheswari): `/admin/farm-visits`, `/admin/ai-escalations`, `/admin/farmers`
- `DISPATCHER` (`9442253024` — K. Shiva): `/admin/sales`, `/admin/nursery-rfqs`, `/admin/farmers`

## Farmer Portal (`/my-farm`)
- Seeded demo farmers: `9842211111` (Senthil Kumar R., published soil report + order + visit), `9842222222` (Muruganandam K.)
- Protected by PostgreSQL RLS (`farmer_own_soil_reports`, `farmer_own_orders`)

## Razorpay & WhatsApp Secrets (Add When Ready)
Add server-only secrets to `.env` before enabling live payments and Meta Cloud API:
- `AUTH_SECRET`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`
- `SARVAM_API_KEY`
