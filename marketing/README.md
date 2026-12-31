# Fleetbase marketing site

The marketing site is deployed separately from the Fleetbase console. It uses the console's logo, Inter typography, colors, and production branding response. Sign-in opens the existing console.

Demo sign-in opens the same console with `?demo=1`, which selects the Fleetbase Demo sign-in view. Request a demo opens the contact form for a guided walkthrough.

## Run locally

```sh
npm ci
npm run dev
npm run build
```

Use Node 22.22 or later in the Node 22 series. Local Vite requests proxy to Railway. Set `FLEETBASE_API_ORIGIN` to point local development at another API and `VITE_FLEETBASE_CONSOLE_URL` to use a different console. Vercel uses the three public rewrites in [vercel.json](vercel.json).

The demo form submits to the Railway intake through `/api/demo-requests`. The browser needs no Fleetbase API key or owner token. A `202` acknowledgement means the request was accepted. The production intake deduplicates retries and stores requests in a private table. A signed-in Hythe VC owner can retrieve the requests through the authenticated [Railway API](../deploy/railway/README.md). Use a local fixture or the server's honeypot for tests so test requests do not enter the production inbox.

## Design references

The freight photography and Fleetbase styles are original to this site. The visual references include [United Carriers on Mobbin](https://mobbin.com/sites/sections/37385ce8-62bc-44ac-8235-cdf2a9c8c5ca), [Chargetrip on Refero](https://refero.design/pages/7c4547f7-4617-4a0d-badf-dba158f344db), and the [Analytics Bento on 21st](https://21st.dev/@romanvasnev/components/analytics-bento). The site uses Radix Tabs for the product tour and labels the sample operations in both public previews. Workflow descriptions reflect available Fleetbase features.
