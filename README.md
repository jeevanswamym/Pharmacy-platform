# LumaRx Pharmacy Intelligence

LumaRx is a web-only pharmacy search and inventory operations platform built with Next.js App Router, React, Payload CMS, Tailwind CSS, Framer Motion, and Lucide icons.

## Experiences

- **Customer / Glacier Mint:** medicine search, live availability, nearby pharmacy map, and pharmacy stock detail.
- **Pharmacist / Warm Porcelain:** protected dashboard, inventory table, near-expiry queue, and low-stock alerts.
- **Payload Admin:** manage pharmacies, medicines, inventory, batches, app users, and alerts at `/admin`.

## Architecture

This Figma Make project uses the platform-managed Next.js + Payload architecture:

```text
Next.js UI → Server Components / Server Actions → Payload Local API
            → Figma-managed database and storage
```

Payload collections replace the originally requested NestJS, TypeORM, PostgreSQL migration, Redis, and Docker Compose layers. The Make runtime owns database provisioning, secrets, deployment, and infrastructure; local database adapters, SQL migrations, and Docker Compose files must not be added to this managed template.

Operational pages are rendered at request time so inventory and alerts stay current. Public reads use Payload access controls rather than bypassing them.

## Data model

- `users` — application accounts with customer/pharmacist roles; separate from Payload Admin accounts.
- `pharmacies` — location, address, hours, contact details, and active state.
- `medicines` — brand/generic catalog, form, strength, manufacturer, and prescription status.
- `inventory` — pharmacy/medicine stock levels, aisle, and low-stock threshold.
- `batches` — batch number, quantity, and expiry date.
- `stock-alerts` — low-stock and expiry alerts with resolution state.

Low-stock alerts are created automatically when an inventory record falls below its threshold. Expiry alerts are created for positive-quantity batches entering the 30-day window.

## Local development

Figma Make starts and supervises the development server automatically.

```bash
pnpm install
```

Do not start a second development server inside Make. For a standalone checkout, the configured command is:

```bash
pnpm dev
```

## Verification

```bash
pnpm exec tsc --noEmit
figma make verify-deploy
```

The app is deployed through Figma Make’s Publish workflow. Platform-owned Payload environment variables are injected automatically and must not be copied into local files.

## Seeded data

The connected Payload backend includes three pharmacies, ten medicines, fifteen inventory listings, ten batches, and generated low-stock/expiry alerts. Starter records were created through the Payload CLI, not static frontend fixtures.

## Integrations

The current map is an accessible, responsive stock visualization that does not expose third-party keys. A future Google Maps, Mapbox, or FCM integration should use server-side environment variables collected through Make’s environment-variable flow. Never place private provider credentials in `NEXT_PUBLIC_*` variables.
