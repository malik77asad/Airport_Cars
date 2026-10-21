# Airport Cars

Static website for an airport taxi business serving Manchester Airport. Customers get a quote by
sending their journey on WhatsApp or by phone; the site has no database, backend or payments.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 and shadcn/ui. Every page
is generated at build time.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Scripts

| Script              | Purpose                        |
| ------------------- | ------------------------------ |
| `npm run dev`       | Start the development server   |
| `npm run build`     | Production build               |
| `npm run start`     | Serve the production build     |
| `npm run lint`      | ESLint                         |
| `npm run typecheck` | TypeScript type check          |
| `npm run format`    | Format all files with Prettier |

## Environment variable

There is one: `NEXT_PUBLIC_SITE_URL`, the public address of the site without a trailing slash
(for example `https://www.your-domain.co.uk`). It is used for canonical URLs, the sitemap and
structured data. Locally it can be `http://localhost:3000`. A production deployment on Vercel
fails to build if it is missing or points to localhost.

## Editing the site

- **Business details**: `src/config/site.ts` (name, phone, WhatsApp number, optional email,
  social links and company details, licence status, airport and terminals, navigation).
  Optional values are only shown on the site when they are set.
- **Page content**: `src/config/content.ts` (services, fleet, how it works, FAQs, popular routes
  and the area pages under `/taxi-to-manchester-airport/...`).
- **Colours and fonts**: `src/app/globals.css` (brand tokens) and `src/app/layout.tsx`.

## Photos

| File                            | Used for   | Recommended size            |
| ------------------------------- | ---------- | --------------------------- |
| `public/images/hero.jpg`        | Home hero  | 2400 px wide, 3:2 landscape |
| `public/vehicles/saloon.jpg`    | Fleet card | 1600 px wide                |
| `public/vehicles/estate.jpg`    | Fleet card | 1600 px wide                |
| `public/vehicles/executive.jpg` | Fleet card | 1600 px wide                |
| `public/vehicles/mpv.jpg`       | Fleet card | 1600 px wide                |

Use JPEG at around quality 80, with no readable number plates, logos or text. Update the matching
alt text in `src/config/content.ts` (vehicles) or `src/components/hero.tsx` (hero).

Next.js caches resized images by file name. After replacing a photo with one of the same name,
delete `.next/cache/images` (or use a new file name) so the old version is not served.
## Developer
Malik Asad Hayat
