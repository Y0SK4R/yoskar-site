# yoskar.com

Personal portfolio for Yoskar, website builder & marketer. Astro, static, deployed on Vercel.

- Content lives in `src/data/content.ts`. To add a website: add an entry and two screenshots (desktop 1440×900, phone 390×844) to `src/assets/screens/`.
- `npm run dev`: local preview
- `npm test`: content and card checks
- `npm run test:e2e`: builds and checks the page in a real browser (phone, desktop, keyboard, no-JS)
- `npm run card`: rebuilds the business card in `card/out/` (`yoskar-card.pdf` is the print file: 85×55 mm + 3 mm bleed)

The printed QR code opens `https://yoskar.com/card`, which `vercel.json` redirects to `/#work`. Never delete that redirect: it's printed on every card.
