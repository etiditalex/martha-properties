# Martha Properties — Figma frontend integration

Approved design: https://www.figma.com/design/yGOCstyr5ridUQRqUSgKHD

## Changes
- Responsive public pages: home, for-sale, about, blogs and contact (desktop, tablet, mobile).
- Shared navigation, original logo, gold/black/cream palette, Inter typography, property cards, hero and section layouts.
- Homepage search routes to /for-sale with location, type and budget parameters; For Sale filters include location, type, size, min/max price and status. Empty results provide a reset action. Existing listing detail and enquiry links remain.
- Live listing and blog hooks remain connected to their existing APIs. Exact original fallback listing photos and static Figma assets are locally packaged; newly managed listing images remain dynamic.
- Existing enquiry form POST logic, property prefill, settings lookup, error/success states, booking route, reviews component, admin pages, middleware, database schema, API routes and SEO metadata remain.
- Home enquiry form remains available in an expandable section. Mobile navigation menu retained alongside the design's booking CTA.

## Run locally
Requires Node.js 20.9+ and existing deployment environment variables. Copy your existing .env.local into this folder (not included; see .env.example). Then:
```sh
npm ci
npm run dev
```
Open http://localhost:3000. Production: npm run build && npm start.

## Verification
TypeScript and Next.js production build passed. Full browser interaction and live Supabase writes were not verified in this environment (Chromium runtime unavailable and no production credentials). Before deployment, test booking and enquiry submissions using a test database, property filters, responsive layouts and admin updates. No production website changes have been deployed.
