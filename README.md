# Blood Test Academy — Certificate Engine

Standalone React/TypeScript certificate-rendering engine extracted into its own repository.

## Responsibilities
- Accepts a certificate payload from the host application.
- Renders the Blood Test Academy certificate with a scannable verification QR.
- Exposes certificate ID and verification URL helpers.
- Enables PNG/PDF export only when the host application confirms payment is verified.

## Important integration boundary
This repository does **not** collect payments and does not trust a browser redirect or query-string flag as proof of payment. The main application/backend must verify the payment with the payment provider and pass `paymentVerified={true}` only after server-side confirmation.

The assessment application remains in `Blood-Test-academy/Blood-Test-academy`. This repository is the isolated certificate module only.

## Install / build
```bash
npm install
npm run build
```

The certificate layout uses its own CSS and can be imported from `src/index.ts`.
