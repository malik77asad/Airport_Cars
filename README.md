# Airport Cars

Website for an airport taxi business serving Manchester Airport. Customers can get an instant fare
and complete their booking by WhatsApp or phone; the site has no database or online payments.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 and shadcn/ui. Site pages
are generated at build time; quote and address-search API routes run on demand.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Scripts

| Script                 | Purpose                              |
| ---------------------- | ------------------------------------ |
| `npm run dev`          | Start the development server         |
| `npm run build`        | Production build                     |
| `npm run start`        | Serve the production build           |
| `npm run lint`         | ESLint                               |
| `npm run typecheck`    | TypeScript type check                |
| `npm run format`       | Format all files with Prettier       |
| `npm run format:check` | Check formatting without changing it |
| `npm run test`         | Run pricing unit tests               |

## Environment variables

- `NEXT_PUBLIC_SITE_URL`: the public address of the site without a trailing slash (for example
  `https://www.your-domain.co.uk`). It is used for canonical URLs, the sitemap and structured
  data. Locally it can be `http://localhost:3000`.
- `MAPS_PROVIDER`: `ors` (default) or `google`. Selects the server-side autocomplete and driving
  route provider.
- `ORS_API_KEY`: server-only OpenRouteService key, used when `MAPS_PROVIDER=ors`.
- `GOOGLE_MAPS_API_KEY`: server-only Google key, used when `MAPS_PROVIDER=google`. It is never
  exposed to the browser.

Add values to `.env.local` for local development. A production deployment fails to build if
`NEXT_PUBLIC_SITE_URL` is missing or points to localhost.

### OpenRouteService free key

Create a free account at [openrouteservice.org](https://openrouteservice.org/) and generate an API
key in the dashboard. Add it as `ORS_API_KEY` in `.env.local`; no Google Cloud account or credit
card is needed for the ORS provider. The key stays on the server and is used by `/api/places` and
`/api/quote`.

To switch to Google later, set `MAPS_PROVIDER=google` and configure `GOOGLE_MAPS_API_KEY` with
Places and Routes API access. Both calls run on the server, so no browser key is used.

## How customers get in touch

- **Instant quote card** (home page): the visitor chooses a direction and enters the journey in
  clearly labelled **From** and **To** fields. Manchester Airport is fixed at the airport end;
  its terminal selector appears in that same field. The other end uses UK-only address
  autocomplete. A swap control reverses the direction without discarding the entered address,
  terminal, date/time or passenger count. The server calls the configured maps provider and
  returns an instant fare for every suitable vehicle. Selecting a vehicle opens WhatsApp with the
  complete route (including the airport terminal) and quoted price.

## Changing rates

Vehicle fixed rates, per-mile rates, capacities and the 10-mile fixed-fare threshold are in
`src/lib/pricing.ts`. Set `ROUND_MILES_UP` to `true` to round route miles up to the next whole
mile, or `false` to keep the API's decimal miles.

- **Large screens**: the sticky header carries the Call Now and WhatsApp buttons, so no other pair
  is shown on the page at the same time.
- **Phones and tablets**: round Call and WhatsApp buttons float on the bottom right of every page.
  On the home page a "Get a quote" pill on the bottom left brings the visitor back to the booking
  card once it has scrolled away.

## Editing the site

- **Business details**: `src/config/site.ts` (name, phone, WhatsApp number, optional email,
  social links and company details, licence status, airport and terminals, navigation).
  Optional values are only shown on the site when they are set.
- **Page content**: `src/config/content.ts` (services, fleet, how it works, FAQs, popular routes
  and the area pages under `/taxi-to-manchester-airport/...`).
- **WhatsApp messages**: `src/lib/booking-search.ts` (the booking form's checks and the message
  text it sends).
- **Colours and fonts**: `src/app/globals.css` (brand tokens) and `src/app/layout.tsx`.

Quote prices are fixed one-way fares for the route details shown. Tolls, waiting time and child
seats are confirmed when booking, and changes to the journey can change the quoted fare.

## Photos

Vehicle photos are examples; the actual vehicle may vary. Vehicle images are shared by the fleet
and instant-quote cards.

| File                            | Vehicle   | Pexels photo                                                                                                      |
| ------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------- |
| `public/vehicles/saloon-genesis-example.jpg` | Saloon | [Black Genesis saloon (Pexels photo 3786091)](https://images.pexels.com/photos/3786091/pexels-photo-3786091.jpeg) |
| `public/vehicles/estate-example.jpg`    | Estate    | [White Mercedes E-Class estate](https://www.pexels.com/photo/white-mercedes-e-class-18837782/)           |
| `public/vehicles/executive-example.jpg` | Executive | [White Mercedes E-Class](https://www.pexels.com/photo/white-mercedes-e-class-17233277/)                  |
| `public/vehicles/mpv-example.jpg`       | MPV       | [Black Mercedes-Benz Vito](https://www.pexels.com/photo/black-mercedes-benz-vito-in-back-view-17455630/) |

These photos are from [Pexels](https://www.pexels.com/license/) and may be used for free, including
commercial use; attribution is not required. Keep vehicle photos at 1600 × 1067 pixels (3:2
landscape), avoid readable number plates, and update the matching alt text in `src/config/content.ts`.
Large screens show `hero.jpg` behind the headline (its crop is the `object-[...]` class in
`src/components/hero.tsx`); phones and tablets show a drawn route illustration instead
(`src/components/hero-route-visual.tsx`), so they never download the hero photo.

Next.js caches resized images by file name. After replacing a photo with one of the same name,
delete `.next/cache/images` (or use a new file name) so the old version is not served.

## Developer

Malik Asad Hayat (OG)
