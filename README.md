# Airport Cars

Website for a taxi business based at Manchester Airport. Customers enter any UK pickup and
drop-off address or postcode, see the price for every car, and book online, paying by card
(Stripe) or in cash to the driver. Each booking is emailed and WhatsApped to the owner; the
customer gets a confirmation email. There is no database: the messages and Stripe hold the
bookings.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 and shadcn/ui. Site pages
are generated at build time; the address search, quote, booking and Stripe webhook API routes run
on demand.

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
| `npm run test`         | Run unit and API tests               |

## Environment variables

Every setting is described in `.env.example`; copy it to `.env.local` for local work and add the
same values in Vercel (Project → Settings → Environment Variables) for the live site. Pages are
built ahead of time, so redeploy after changing them.

| Setting                                               | Needed for                         |
| ----------------------------------------------------- | ---------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                | Always (the live domain)           |
| `GOOGLE_MAPS_API_KEY` (or the free `ORS_API_KEY`)     | Address search and road miles      |
| `RESEND_API_KEY`, `BOOKING_FROM_EMAIL`, `OWNER_EMAIL` | Booking emails to owner + customer |
| `CALLMEBOT_PHONE`, `CALLMEBOT_API_KEY`                | WhatsApp alert to the owner        |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`          | Card payments (optional)           |

In production, online booking is switched off (customers are asked to call) until at least one
owner channel, email or WhatsApp, is set up. Without the Stripe settings only cash is offered. In
development with no channels set, each booking is printed in the server log instead.

## Running costs: keeping it free

Every service the site uses has a free plan that covers a small taxi firm. None needs a monthly
fee; only card payments cost anything, and that is taken from each payment, not billed.

| Service                    | Free allowance                                 | What happens past it                         |
| -------------------------- | ---------------------------------------------- | -------------------------------------------- |
| Google Places autocomplete | 10,000 searches a month                        | The site switches to OpenRouteService (free) |
| Google Routes              | 10,000 routes a month                          | Same: ORS when both places came from ORS     |
| OpenRouteService           | 1,000 searches and 2,000 routes a day, no card | Searches pause until the next day            |
| Resend email               | 3,000 emails a month (100 a day)               | Emails pause; WhatsApp alerts still go       |
| CallMeBot WhatsApp         | Free                                           | —                                            |
| Stripe card payments       | No monthly fee; about 1.5% + 20p per UK card   | —                                            |

The site never spends more than 300 Google searches and 300 Google routes a day per server
(31 × 300 = 9,300 a month, inside the 10,000), then uses OpenRouteService. Because Vercel can run
more than one server, also set the hard cap in Google itself, so a bill is impossible:

1. Google Cloud Console → APIs & Services → **Places API (New)** → Quotas: set the daily request
   limit for Autocomplete to **300**.
2. Same for **Routes API**: set the daily limit for ComputeRoutes to **300**.
3. Billing → Budgets & alerts: add a budget of **£1** with email alerts, so any charge is noticed
   at once.
4. Restrict the key (Credentials → the key) to those two APIs only.

Without a Google key at all, the site runs on OpenRouteService alone (free, no card needed); UK
house-number results are a little less complete than Google's.

## Security

- Card details never touch this site: customers pay on Stripe's own checkout page, and the owner
  is told about a card booking only after Stripe confirms the payment (signed webhook, amount
  checked against the booking).
- Prices are worked out on the server from a signed distance; the browser cannot change a price,
  an address or the miles.
- Bookings, quotes and address searches are refused when sent from another website, and each is
  rate limited per visitor.
- All keys are server-only (never sent to the browser). Strict security headers (CSP, HSTS,
  no framing) are set in `next.config.ts`.
- Customer details are kept only in the owner's email/WhatsApp and Stripe; the site has no
  database to leak.

## How booking works

1. **Journey** (home page): pickup and drop-off address search (any UK address, postcode or
   airport, with a one-tap Manchester Airport shortcut), pickup date and time (at least 2 hours
   ahead) and passengers.
2. **Prices**: `/api/quote` works out the road distance and returns a price for each car, plus a
   signed quote so the price cannot be changed in the browser.
3. **Car and details**: the customer picks a car (and, optionally, a preferred model in that
   class), then gives name, mobile, email, optional flight number and notes, and chooses card or
   cash.
4. **Booking**: `/api/bookings` checks the signed quote and prices the booking again on the
   server. Cash: the owner is messaged and the confirmation shows at once. Card: the customer pays
   on Stripe's page; Stripe calls `/api/stripe/webhook`, the owner is messaged, and the customer
   lands on `/booking/confirmed`.

## Changing rates and cars

Prices, seats, bags and the cars listed in each class are in `src/lib/pricing.ts`. Each class has
a price for the first 10 miles (`fixed`) and a rate per mile after that (`perMile`); road miles are
rounded up to whole miles. The fleet page and FAQ read the same file.

## Contact buttons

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
- **Booking messages**: `src/lib/booking.ts` (the booking checks and the lines in every booking
  message) and `src/lib/notify.ts` (email and WhatsApp sending). WhatsApp contact links:
  `src/lib/booking-search.ts`.
- **Colours and fonts**: `src/app/globals.css` (brand tokens) and `src/app/layout.tsx`.

Quote prices are estimates for the route details shown. Waiting time or a change of route can
affect the final fare. Tolls and child seats are confirmed when booking.

## Vehicle and hero photos

The four vehicle photos are in `public/vehicles/` (`saloon-toyota-corolla.webp`,
`estate-skoda-octavia.webp`, `executive-bmw-5-series.webp`, `minibus-mercedes-v-class.webp`) and are
shown by `src/components/vehicle-photo.tsx` in the quote results, the fleet cards, the fleet page and
the "Why" panel. They are front three-quarter photos from Wikimedia Commons by Vauxford, licensed
CC BY-SA 4.0, cropped to the same 1600 × 864 frame with every car facing left. The licence needs
the credit, so keep the "Photo credits" section on `/fleet` (linked from the footer) in step with
`photoCredits` in `vehicle-photo.tsx`. To use the client's own cars instead, crop each photo to
1600 × 864, replace the file and its alt text, and remove its credit.

Large screens show `public/images/hero.jpg` behind the headline (its crop is the `object-[...]`
class in `src/components/hero.tsx`); phones and tablets show the headline on a plain dark band, so
they never download the hero photo.

Next.js caches resized images by file name. After replacing the hero photo with one of the same
name, delete `.next/cache/images` (or use a new file name) so the old version is not served.

## Developer

Malik Asad Hayat (OG)
