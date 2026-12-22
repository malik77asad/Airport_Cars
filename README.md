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
| `ORS_API_KEY` (free, no card)                         | Street search and road miles       |
| `RESEND_API_KEY`, `BOOKING_FROM_EMAIL`, `OWNER_EMAIL` | Booking emails to owner + customer |
| `CALLMEBOT_PHONE`, `CALLMEBOT_API_KEY`                | WhatsApp alert to the owner        |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`          | Card payments (optional)           |

In production, online booking is switched off (customers are asked to call) until at least one
owner channel, email or WhatsApp, is set up. Without the Stripe settings only cash is offered. In
development with no channels set, each booking is printed in the server log instead.

## Running costs: keeping it free

Apart from hosting and the domain, nothing here costs money, and **no service needs a card**.
Only card payments cost anything, and Stripe takes that from each payment; nothing is billed.

| Service                          | What it does here                                                 | Free allowance, no card                      | Past the allowance                                                                     |
| -------------------------------- | ----------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------- |
| postcodes.io                     | Postcodes and towns                                               | No key, no account, no set limit             | —                                                                                      |
| Built in                         | Manchester, Liverpool, Leeds airports, Piccadilly and Lime Street | No lookup at all                             | —                                                                                      |
| OpenRouteService (`ORS_API_KEY`) | Street addresses and road miles                                   | 1,000 searches and 2,000 routes a day        | Street search pauses (postcodes and towns still work); routes ask the customer to call |
| Resend email                     | Booking emails                                                    | 3,000 a month (100 a day)                    | Emails pause; WhatsApp alerts still go                                                 |
| CallMeBot WhatsApp               | Owner alert                                                       | Free                                         | —                                                                                      |
| Stripe card payments             | Card payment                                                      | No monthly fee; about 1.5% + 20p per UK card | —                                                                                      |

The site keeps itself under the OpenRouteService allowance (at most 800 street searches and 1,500
routes a day per server, and the same search or route is answered from memory).

To get the OpenRouteService key: sign up at openrouteservice.org with an email (no card), open the
dashboard, copy the key and set it as `ORS_API_KEY` in the hosting settings.

**Google Maps is not used.** Google needs a card on a Google Cloud billing account even inside its
free allowance, so it is off unless `MAPS_PROVIDER=google` is set on purpose. If the client ever
chooses it, set the Google Cloud daily quotas (Places Autocomplete 300, Routes ComputeRoutes 300)
and a £1 budget alert first; the site then also caps itself at 300 of each a day and sends
postcodes to postcodes.io, never to Google.

Postcode and town data: Contains OS data © Crown copyright and database right. Contains Royal Mail
data © Royal Mail copyright and database right. Contains National Statistics data © Crown
copyright and database right. The site shows this on `/fleet#photo-credits`, linked under the
booking form.

## Security

- Card details never touch this site: customers pay on Stripe's own checkout page, and the owner
  is told about a card booking only after Stripe confirms the payment (signed webhook, amount
  checked against the booking).
- Prices are worked out on the server from a signed distance; the browser cannot change a price,
  an address or the miles. Tests check every class's price to the penny for every distance from
  0 to 1,000 miles against the client's tariff.
- Every field is checked again on the server: name in letters, a mobile number that can be rung
  (UK or international), a real email, a flight number in airline form, a pickup at least 2 hours
  and at most a year ahead, enough seats for the passengers, and a car from the list. A wrong
  value is refused with a message; nothing is booked or sent.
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

- **Large screens**: the floating navbar carries Call and WhatsApp as round icon links beside the
  "Book a taxi" button.
- **Phones and tablets**: round Call and WhatsApp buttons float on the bottom right of every page,
  and the navbar keeps a "Book" button that leads back to the booking card.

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

## Vehicle photos

The four vehicle photos are in `public/vehicles/` and end in `-studio.webp`. They are shown by
`src/components/vehicle-photo.tsx` in the quote results, the fleet cards and the fleet page. They
are front three-quarter photos from Wikimedia Commons by Vauxford, licensed CC BY-SA 4.0, cut out
of their backgrounds with a soft shadow added, in one 1680 × 960 transparent frame with every car
facing left. The files without `-studio` are the originals they were made from. The `-dusk` files
are the same cars on a dark background, for the services tiles and page. The licence needs the
credit, so keep the "Photo and data credits" section on `/fleet` (linked from the footer) in step
with `photoCredits` in `vehicle-photo.tsx`. To use the client's own cars instead, cut each photo out
to 1680 × 960, replace the file and its alt text, and remove its credit.

## The hero aircraft

The aircraft is a 3D model built in code (`src/components/aircraft/aircraft-model.ts`), so there is
no model file to download and no airline's design in it. `aircraft-scene.ts` lights it and sets the
camera (`HERO_VIEW`), and `aircraft.worker.ts` draws it in a Web Worker so the page stays responsive.

- Everyone first sees a still picture, `public/images/aircraft-hero.webp`, rendered from that same
  scene. Phones, tablets, reduced motion and data saving keep the still and never load the 3D code.
- On large screens the live aircraft takes over from the still once the page has settled. It stops
  while it is off screen, and goes back to the still if the device cannot keep up.
- The two must match: after changing the model, the lights or `HERO_VIEW`, render the still again at
  1600 × 1000 with a transparent background.

The other pictures in `public/images/` (skies, clouds, the evening road, the aircraft in the "Why"
and closing panels) were also rendered for this site and need no credit. Next.js caches resized
images by file name, so after replacing one under the same name delete `.next/cache/images`.

## Developer

Malik Asad Hayat (OG)
