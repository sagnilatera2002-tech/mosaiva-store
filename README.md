# Mosaiva Store

React + TypeScript storefront using Vite, Tailwind CSS 4, and Vercel.

**Brand note:** Mosaiva is a provisional name until the store owner approves it and completes appropriate name, domain, and trademark checks.

## Current functionality
- Responsive storefront and collection navigation
- Search and visual concept gallery
- Server-side Printify product catalogue endpoint at `/api/products`
- Product details, available variant selection, and USD price display
- Shopping bag with quantity controls and subtotal calculation

The live catalogue and shipping calculator require the store owner's Printify API token and shop ID in Vercel's server-side environment variables. The catalogue endpoint reads visible products and available variants. Both endpoints keep the API token on the server and never send it to the browser. Shipping options are calculated by Printify for the exact cart and destination; the customer-facing total is still an estimate before taxes.

## Not enabled yet
- Destination-specific shipping quotes through the Printify shipping calculator
- Taxes and final checkout total
- Payment processing
- Paid order submission to Printify
- Order tracking and customer notifications
- Admin dashboard

Do not enable checkout until shipping and payment are implemented and tested end-to-end. A browser redirect or payment success page is not proof of payment; the server must verify payment before any Printify order is submitted.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally
```bash
npm install
npm run dev
```

The Printify API route is designed for Vercel serverless functions. To test live products locally, configure server-side environment variables in a local `.env` file (never commit it):
- `PRINTIFY_API_TOKEN`
- `PRINTIFY_SHOP_ID`

## Verify
```bash
npm run typecheck
npm run build
```

## Deploy to Vercel
1. Import the GitHub repository into Vercel and select Vite.
2. Add `PRINTIFY_API_TOKEN` and `PRINTIFY_SHOP_ID` under Project Settings → Environment Variables.
3. Apply them to the Production environment (and Preview if appropriate).
4. Redeploy after adding or changing environment variables.

The Printify token must belong to the store owner and must never be placed in frontend code, a `VITE_` variable, GitHub, or chat.

## Security and operations
- Never commit `.env` files.
- Never put Printify, payment-provider, or Supabase service-role secrets in frontend code.
- `VITE_` variables are public in the browser bundle.
- Payment must be verified server-side before fulfillment.
- Use idempotency, webhook verification, and manual fulfillment approval during initial testing.
- The store owner should control merchant accounts, payment onboarding, business registration, and domain purchases.

## Official API reference
Printify product list endpoint: https://developers.printify.com/ — `GET /v1/shops/{shop_id}/products.json`.
