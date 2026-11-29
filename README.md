# Mosaiva Store — Phase 1 Foundation

React + TypeScript storefront foundation using Vite and Tailwind CSS 4, prepared for GitHub and Vercel.

**Important:** Mosaiva is a provisional brand name. This is a visual development preview, not a live store. Product categories are placeholders; no Printify connection, checkout, payment processing, or customer data collection exists yet.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally
```bash
npm install
npm run dev
```

## Verify
```bash
npm run typecheck
npm run build
```

## Deploy to Vercel
1. Import this GitHub repository into Vercel.
2. Select Vite as the framework preset.
3. No environment variables are needed for this preview.
4. Deploy to receive a free vercel.app address.

## Security
- Never commit .env files.
- Never put Printify, payment-provider, or Supabase service-role secrets in frontend code.
- VITE_ variables are public in the browser bundle.
- Private integrations will use trusted server-side functions in a later phase.

The store owner should control merchant accounts, payment onboarding, business registration, and domain purchases. Never share passwords or API tokens in chat.