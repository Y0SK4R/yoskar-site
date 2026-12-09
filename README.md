# yoskar.com

Personal portfolio for Yoskar, website builder & marketer. Astro, static, deployed on Vercel.

- Content lives in `src/data/content.ts`. To add a website: add an entry and two screenshots (desktop 1440×900, phone 390×844) to `src/assets/screens/`.
- `npm run dev`: local preview
- `npm test`: content checks
- `npm run test:e2e`: builds and checks the page in a real browser (phone, desktop, keyboard, no-JS)

## Publishing

The repo is connected to the `yoskar` project on Vercel. Every push to `main` publishes https://yoskar.vercel.app; every other branch gets its own preview link. To undo a bad release, promote the previous deployment in the Vercel dashboard.
