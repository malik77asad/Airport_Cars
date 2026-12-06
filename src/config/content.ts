/*
 * Page copy for the site's sections and pages. Business details (airport, terminals, lead time)
 * are read from their own config so the copy never drifts out of sync.
 */
import { siteConfig } from "@/config/site";
import { MIN_LEAD_TIME_HOURS } from "@/lib/booking-search";
import {
  FIXED_MILES,
  formatPrice,
  modelList,
  RATES,
  VEHICLE_IDS,
  type VehicleId,
} from "@/lib/pricing";

const { airport } = siteConfig;

// "Saloon £35, Estate £40, ...", from the tariff so the copy never drifts from the prices.
const minimumFares = VEHICLE_IDS.map(
  (vehicle) => `${RATES[vehicle].name} ${formatPrice(RATES[vehicle].fixed)}`,
).join(", ");

type Service = {
  readonly id: string;
  readonly title: string;
  // One short line for the compact list on phones.
  readonly summary: string;
  readonly description: string;
  // Long-form copy for the services page.
  readonly body: string;
  readonly tellUs: readonly string[];
};

type Step = {
  readonly title: string;
  readonly description: string;
};

type Vehicle = {
  readonly slug: VehicleId;
  readonly name: string;
  readonly example: string;
  readonly passengers: number;
  readonly bags: number;
  // The price for the first FIXED_MILES miles, and each mile after.
  readonly fromPrice: number;
  readonly perMile: number;
  readonly description: string;
};

type Route = {
  readonly slug: string;
  readonly area: string;
  readonly approxTime: string;
  readonly fare?: number;
};

export const areaSlugs = [
  "manchester-city-centre",
  "salford",
  "stockport",
  "wilmslow",
  "altrincham",
  "didsbury",
  "sale",
] as const;

type AreaSlug = (typeof areaSlugs)[number];

export function areaPath(slug: AreaSlug) {
  return `/taxi-to-manchester-airport/${slug}`;
}

type Area = Route & {
  readonly slug: AreaSlug;
  readonly intro: string;
  // Main roads or motorways, listed only where the usual route is certain.
  readonly roads: readonly string[];
  readonly notes: readonly string[];
  readonly faq: readonly Faq[];
  readonly nearby: readonly AreaSlug[];
};

type Faq = {
  readonly question: string;
  readonly answer: string;
};

type FaqGroup = {
  readonly title: string;
  readonly faqs: readonly Faq[];
};

export const steps: readonly Step[] = [
  {
    title: "See your price",
    description:
      "Put in any pickup and drop-off address or postcode. You see the price for every car straight away.",
  },
  {
    title: "Book in a minute",
    description:
      "Pick a car, add your name, mobile and email, and pay by card or choose cash to the driver.",
  },
  {
    title: "Meet your driver",
    description:
      "Your driver is there at the agreed time and place. On airport pickups we follow your flight.",
  },
];

const fleetDescriptions: Record<VehicleId, string> = {
  saloon: "Our standard car. Right for most trips when you travel light.",
  estate: "Saloon seating with a bigger boot for larger cases.",
  executive: "A higher-spec car for business travel or a little more comfort.",
  minibus: "For families and groups who want to travel in one vehicle.",
};

// Names, seats, bags, cars and starting prices all come from the tariff in lib/pricing.
export const fleet: readonly Vehicle[] = VEHICLE_IDS.map((slug) => ({
  slug,
  name: RATES[slug].name,
  example: `${modelList(slug)} or similar`,
  passengers: RATES[slug].passengers,
  bags: RATES[slug].bags,
  fromPrice: RATES[slug].fixed,
  perMile: RATES[slug].perMile,
  description: fleetDescriptions[slug],
}));

const terminalsOr = airport.terminals.join(" or ");

function vehicle(slug: string) {
  const match = fleet.find((item) => item.slug === slug);
  if (!match) throw new Error(`No vehicle with the slug "${slug}" in the fleet`);
  return match;
}

const minibus = vehicle("minibus");
const executive = vehicle("executive");

export const services: readonly Service[] = [
  {
    id: "airport-transfers",
    title: "Airport transfers",
    summary: "Your door to the airport and back.",
    description: `Your door to ${airport.name} and back, with your price shown before you book.`,
    body: `We drive you from your door to ${airport.name}, ${terminalsOr}, and collect you from the terminal when you come home. You see an estimated price before you book. Waiting time or a change of route can affect the final fare. On airport pickups we monitor your flight, so the pickup is planned around when you actually land.`,
    tellUs: [
      "Pickup or drop-off address",
      "Date and time",
      "Passengers and luggage",
      "Flight number for airport pickups, so we go to the right terminal",
    ],
  },
  {
    id: "town-to-town",
    title: "Town to town",
    summary: "Any address or postcode to any other.",
    description:
      "Not flying? We drive from any address or postcode to any other, such as Manchester to Liverpool or Leeds.",
    body: `Not every trip starts or ends at the airport. We drive from any address or postcode to any other, such as Manchester to Liverpool or Leeds. Put both addresses in the booking form and you see the price for every car before you book: one price for the first ${FIXED_MILES} miles, then a rate for each mile after that.`,
    tellUs: ["Pickup and drop-off address or postcode", "Date and time", "Passengers and luggage"],
  },
  {
    id: "meet-and-greet",
    title: "Meet and greet",
    summary: "Your driver waits in the arrivals hall.",
    description: "Your driver waits for you in the arrivals hall, so there is no car park to find.",
    body: "Your driver waits for you in the arrivals hall, so you do not have to find the car park on your own. We monitor your flight, so the driver is there for when you actually land, not the original schedule. Waiting time arrangements are confirmed when you book.",
    tellUs: ["Flight number", "Passengers and luggage"],
  },
  {
    id: "child-seats",
    title: "Child seats",
    summary: "Ask when you book, with the children's ages.",
    description: "Ask when you book and tell us the ages of the children travelling.",
    body: "Ask for child seats when you book and tell us the ages of the children travelling. The seats for your journey are confirmed when you book.",
    tellUs: ["How many child seats you need", "The age of each child"],
  },
  {
    id: "group-travel",
    title: "Group travel",
    summary: "Minibuses for families and groups.",
    description: "Minibuses for families and groups who want to travel together.",
    body: `Minibuses for families and groups who want to travel together with their luggage. Our minibus is a ${minibus.example}, with room for up to ${minibus.passengers} passengers and ${minibus.bags} bags. Tell us the size of your group and your luggage, and we confirm the vehicle and show you an estimated price before you book.`,
    tellUs: [
      "Total number of passengers",
      "Number and size of cases",
      "Large items such as pushchairs or golf bags",
    ],
  },
  {
    id: "executive-corporate",
    title: "Executive and corporate",
    summary: "Executive cars for business trips.",
    description: "Executive cars for business trips and corporate travel.",
    body: `Executive cars for business trips and corporate travel. Our executive car is a ${executive.example}. As with every journey, you see an estimated price before you book.`,
    tellUs: [
      "Pickup address and time",
      "Flight number for airport pickups",
      "The passenger's name if you are booking for someone else",
    ],
  },
];

export const areas: readonly Area[] = [
  {
    slug: "manchester-city-centre",
    area: "Manchester City Centre",
    approxTime: "25 to 40 min",
    intro: `We collect from homes, hotels and offices in Manchester city centre and take you to ${airport.name}. The airport is to the south of the centre, and most of the drive is on main roads and motorway.`,
    roads: ["A5103 (Princess Road and Princess Parkway)", "M56"],
    notes: [
      "The usual route heads south on Princess Road and Princess Parkway, then joins the M56 for the last part of the journey.",
      "Weekday morning and evening rush hours make Princess Parkway and the M56 slower, so leave more time for flights at those times.",
      "Staying at a hotel? Send us its name and street so your driver goes to the right entrance.",
    ],
    faq: [
      {
        question: "Can you collect me from a city centre hotel?",
        answer:
          "Yes. Send us the hotel name and street when you book, and we will confirm the pickup point with you.",
      },
      {
        question: "How long is the drive from the city centre to the airport?",
        answer:
          "Usually around 25 to 40 minutes. It depends on the traffic and on where in the centre you start.",
      },
    ],
    nearby: ["salford", "didsbury", "sale"],
  },
  {
    slug: "salford",
    area: "Salford",
    approxTime: "25 to 45 min",
    intro:
      "Salford is a city in its own right, stretching from Salford Quays and MediaCityUK out to Eccles, Swinton and Walkden. Wherever you are in Salford, we drive you to Terminal 2 or Terminal 3.",
    roads: ["M60", "M56"],
    notes: [
      "Salford covers a wide area, so the journey time depends a lot on where you start.",
      "For pickups at Salford Quays or MediaCityUK, include the building name so the driver can find the right entrance.",
    ],
    faq: [
      {
        question: "Do you collect from Salford Quays and MediaCityUK?",
        answer:
          "Yes. Give us the building name and postcode, and we will agree where the driver meets you.",
      },
      {
        question: "Why does the journey time from Salford vary so much?",
        answer:
          "A pickup near the Quays is a different trip from one in Swinton or Walkden, and motorway traffic changes through the day. Most journeys take around 25 to 45 minutes.",
      },
    ],
    nearby: ["manchester-city-centre", "sale", "didsbury"],
  },
  {
    slug: "stockport",
    area: "Stockport",
    approxTime: "15 to 25 min",
    intro:
      "Stockport sits on the south-east side of Greater Manchester, not far from the airport. Our drivers pick up across the town and its neighbourhoods and take you to the terminal you need.",
    roads: ["M60", "A555 (Manchester Airport Eastern Link Road)"],
    notes: [
      "The A555, also called the Manchester Airport Eastern Link Road, runs from the A6 at Hazel Grove towards the airport and is often the most direct route from the south of Stockport.",
      "From the town centre, the M60 can be the quicker choice depending on traffic.",
    ],
    faq: [
      {
        question: "Which route do you take from Stockport?",
        answer:
          "It depends on where you start and on the traffic. From the south of Stockport the A555 is often the most direct; from the town centre the M60 can be quicker.",
      },
      {
        question: "Can you pick up from Hazel Grove, Bramhall or Cheadle Hulme?",
        answer:
          "Yes. These are all part of the Stockport area. Tell us the full address when you message us.",
      },
    ],
    nearby: ["didsbury", "wilmslow", "manchester-city-centre"],
  },
  {
    slug: "wilmslow",
    area: "Wilmslow",
    approxTime: "10 to 20 min",
    intro:
      "Wilmslow is in Cheshire, just south of the airport, so it is one of the shortest airport trips on our list. We also pick up from Handforth and Styal.",
    roads: [],
    notes: [
      "Because Wilmslow is so close, journeys are usually around 10 to 20 minutes.",
      "A short trip does not mean a small car: tell us how many cases you have so we send a vehicle with enough boot space.",
    ],
    faq: [
      {
        question: "Is it worth booking a taxi for such a short trip?",
        answer:
          "Many people do, especially for early flights or with heavy luggage. You see an estimated price in advance and a driver at your door at the agreed time.",
      },
      {
        question: "Do you cover Handforth and Styal?",
        answer:
          "Yes. Both are close to Wilmslow. Send us your postcode and we will reply with a price.",
      },
    ],
    nearby: ["altrincham", "stockport", "didsbury"],
  },
  {
    slug: "altrincham",
    area: "Altrincham",
    approxTime: "15 to 25 min",
    intro:
      "Altrincham is a market town in Trafford, to the west of the airport. Along with Altrincham itself, we cover Hale, Hale Barns and Timperley.",
    roads: [],
    notes: [
      "The drive stays south of Manchester and does not go near the city centre.",
      "Hale Barns lies between Altrincham and the airport, so pickups there are among the quickest in the area.",
    ],
    faq: [
      {
        question: "Is the journey from Altrincham affected by city centre traffic?",
        answer:
          "No. The route stays south of Manchester, although the M56 and local roads can still be busy at peak times. Expect around 15 to 25 minutes.",
      },
      {
        question: "Do you also cover Hale, Hale Barns and Timperley?",
        answer:
          "We do. Message us with the street and postcode and we will come back to you with a quote.",
      },
    ],
    nearby: ["sale", "wilmslow", "didsbury"],
  },
  {
    slug: "didsbury",
    area: "Didsbury",
    approxTime: "15 to 25 min",
    intro:
      "Didsbury is a south Manchester suburb a few miles north-east of the airport. We collect from Didsbury Village, West Didsbury and East Didsbury.",
    roads: [],
    notes: [
      "The River Mersey runs along the southern edge of Didsbury, and every route to the airport crosses it.",
      "Journeys are usually around 15 to 25 minutes, which makes Didsbury one of the closer Manchester suburbs to the terminals.",
    ],
    faq: [
      {
        question: "Which parts of Didsbury do you pick up from?",
        answer:
          "All of them, including Didsbury Village, West Didsbury and East Didsbury. Include your postcode so the driver comes to the right street.",
      },
      {
        question: "How early should I leave Didsbury for my flight?",
        answer:
          "Check your airline's check-in and bag drop times first. Then tell us your flight time and we will agree a pickup time with you.",
      },
    ],
    nearby: ["manchester-city-centre", "stockport", "sale", "wilmslow"],
  },
  {
    slug: "sale",
    area: "Sale",
    approxTime: "15 to 25 min",
    intro:
      "Sale is a town in Trafford, between Stretford and Altrincham. We pick up from Sale, Brooklands and Ashton upon Mersey.",
    roads: [],
    notes: [
      "Sale is south-west of Manchester city centre, so the journey to the airport does not go through the centre.",
      "Most journeys from Sale take around 15 to 25 minutes, depending on where you start and the time of day.",
    ],
    faq: [
      {
        question: "Do I have to go through Manchester to reach the airport from Sale?",
        answer:
          "No. Sale is south-west of the city centre and the airport lies to the south-east, so the trip stays well away from the centre.",
      },
      {
        question: "Do you cover Brooklands and Ashton upon Mersey?",
        answer: "Yes, both are part of Sale. Send your address on WhatsApp or call us for a quote.",
      },
    ],
    nearby: ["altrincham", "didsbury", "salford"],
  },
];

export const routes: readonly Route[] = [
  ...areas,
  { slug: "bolton", area: "Bolton", approxTime: "35 to 55 min" },
];

export const faqGroups: readonly FaqGroup[] = [
  {
    title: "Fares and booking",
    faqs: [
      {
        question: "How is the fare worked out?",
        answer: `By road distance and car. Each car has a price that covers the first ${FIXED_MILES} miles (${minimumFares}), then a rate for every mile after that. You see the full price before you book. Waiting time, extra stops or a change of route can change the fare.`,
      },
      {
        question: "When can I call or message you?",
        answer: "Any time. We are open 24 hours a day, every day, on the phone and on WhatsApp.",
      },
      {
        question: "How far in advance should I book?",
        answer: `You can book online up to ${MIN_LEAD_TIME_HOURS} hours before pickup. For anything sooner, call or WhatsApp us. Booking earlier is always best, especially for early-morning flights and busy holiday periods.`,
      },
    ],
  },
  {
    title: "Pickups and flights",
    faqs: [
      {
        question: "What happens if my flight is delayed?",
        answer:
          "We monitor your flight, so your pickup is planned around when you actually land rather than the original schedule. Waiting time arrangements are confirmed when you book.",
      },
      {
        question: "Which terminal should I choose?",
        answer: `${airport.name} now has two terminals, ${airport.terminals.join(" and ")}. Terminal 1 is closed. Most airlines use Terminal 2 and Ryanair uses Terminal 3. To be sure, check your booking confirmation or ask your airline. When you book, add your flight number and we will go to the right terminal.`,
      },
      {
        question: "Can I request child seats?",
        answer:
          "Yes. Add it in the notes for the driver when you book, with how many seats you need and the ages of the children travelling.",
      },
    ],
  },
  {
    title: "Payment and changes",
    faqs: [
      {
        question: "How do I pay?",
        answer:
          "When you book you choose: pay by card online on a secure Stripe payment page, or pay the driver in cash at the end of the journey.",
      },
      {
        question: "How do I change or cancel a booking?",
        answer:
          "Call or WhatsApp us as early as possible and quote your booking reference (it starts with AC-). It is in your confirmation email.",
      },
    ],
  },
];

export const faqs: readonly Faq[] = faqGroups.flatMap((group) => group.faqs);

// The four questions people ask most, shown on the home page.
const homeFaqQuestions = new Set([
  "How is the fare worked out?",
  "What happens if my flight is delayed?",
  "Which terminal should I choose?",
  "How far in advance should I book?",
]);

export const homeFaqs = faqs.filter(({ question }) => homeFaqQuestions.has(question));

// What to include when messaging or calling, shown on the contact page.
export const messageChecklist: readonly string[] = [
  "Pickup or drop-off address",
  "Date and time",
  "Passengers and luggage",
  "Flight number for airport pickups",
  "Child seats, if you need them",
];
