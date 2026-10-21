/*
 * Page copy for the site's sections and pages. Business details (airport, terminals, lead time)
 * are read from their own config so the copy never drifts out of sync.
 */
import { siteConfig } from "@/config/site";
import { MIN_LEAD_TIME_HOURS } from "@/lib/booking-search";

const { airport } = siteConfig;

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
  readonly slug: string;
  readonly name: string;
  readonly example: string;
  // Typical capacities, to be confirmed with the operator before launch.
  readonly passengers: number;
  readonly bags: number;
  readonly image: string;
  readonly imageAlt: string;
  // Crop focus for the photo when it is shown in a landscape frame.
  readonly imagePosition: string;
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
    title: "Send your journey",
    description:
      "Fill in the form and send it on WhatsApp, or call us with where, when and how many.",
  },
  {
    title: "Get your quote",
    description: "We reply with the price and check the details with you before you book.",
  },
  {
    title: "Meet your driver",
    description:
      "Your driver is there at the agreed time and place. On airport pickups we follow your flight.",
  },
];

export const fleet: readonly Vehicle[] = [
  {
    slug: "saloon",
    name: "Saloon",
    example: "Standard saloon or similar",
    passengers: 4,
    bags: 2,
    image: "/vehicles/saloon.jpg",
    imageAlt: "Black four-door saloon parked in front of trees and a glass-fronted building",
    imagePosition: "50% 60%",
    description: "Our standard car. Right for most trips when you travel light.",
  },
  {
    slug: "estate",
    name: "Estate",
    example: "Estate car or similar",
    passengers: 4,
    bags: 4,
    image: "/vehicles/estate.jpg",
    imageAlt: "Silver estate car parked at the roadside with open countryside behind",
    imagePosition: "50% 78%",
    description: "Saloon seating with a bigger boot for larger cases.",
  },
  {
    slug: "executive",
    name: "Executive",
    example: "Mercedes E-Class or similar",
    passengers: 3,
    bags: 3,
    image: "/vehicles/executive.jpg",
    imageAlt:
      "Rear view of a white Mercedes-Benz E-Class saloon parked on a tarmac drive with trees behind",
    imagePosition: "45% 50%",
    description: "A higher-spec car for business travel or a little more comfort.",
  },
  {
    slug: "mpv",
    name: "MPV",
    example: "Mercedes Vito or similar",
    passengers: 8,
    bags: 8,
    image: "/vehicles/mpv.jpg",
    imageAlt:
      "Black Mercedes-Benz van parked at the kerb on a city street with its sliding side door open",
    imagePosition: "50% 50%",
    description: "For families and groups who want to travel in one vehicle.",
  },
];

const terminalsOr = airport.terminals.join(" or ");

function vehicle(slug: string) {
  const match = fleet.find((item) => item.slug === slug);
  if (!match) throw new Error(`No vehicle with the slug "${slug}" in the fleet`);
  return match;
}

const mpv = vehicle("mpv");
const executive = vehicle("executive");

export const services: readonly Service[] = [
  {
    id: "airport-transfers",
    title: "Airport transfers",
    summary: "Your door to the airport and back.",
    description: `Your door to ${airport.name} and back, at a fare agreed before you book.`,
    body: `We drive you from your door to ${airport.name}, ${terminalsOr}, and collect you from the terminal when you come home. We quote your fare before you book. If the journey changes on the day, for example extra stops or a different drop-off, the fare may change to match. On airport pickups we monitor your flight, so the pickup is planned around when you actually land.`,
    tellUs: [
      "Pickup or drop-off address",
      "Date and time",
      "Terminal",
      "Passengers and luggage",
      "Flight number for airport pickups",
    ],
  },
  {
    id: "meet-and-greet",
    title: "Meet and greet",
    summary: "Your driver waits in the arrivals hall.",
    description: "Your driver waits for you in the arrivals hall, so there is no car park to find.",
    body: "Your driver waits for you in the arrivals hall, so you do not have to find the car park on your own. We monitor your flight, so the driver is there for when you actually land, not the original schedule. Waiting time arrangements are confirmed when you book.",
    tellUs: ["Flight number", "Terminal", "Passengers and luggage"],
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
    summary: "MPVs and minibuses for families and groups.",
    description: "MPVs and minibuses for families and groups who want to travel together.",
    body: `MPVs and minibuses for families and groups who want to travel together with their luggage. Our MPV is a ${mpv.example}, with room for up to ${mpv.passengers} passengers and ${mpv.bags} bags. Tell us the size of your group and your luggage, and we confirm the vehicle and the fare before you book.`,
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
    body: `Executive cars for business trips and corporate travel. Our executive car is a ${executive.example}. As with every journey, the fare is quoted before you book.`,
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
          "Many people do, especially for early flights or with heavy luggage. You get a quote in advance and a driver at your door at the agreed time.",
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
        answer:
          "We quote the fare for your journey before you book. If the journey changes on the day, for example extra stops or a different drop-off address, the fare may change to match the new journey.",
      },
      {
        question: "When can I call or message you?",
        answer: "Any time. We are open 24 hours a day, every day, on the phone and on WhatsApp.",
      },
      {
        question: "How far in advance should I book?",
        answer: `Bookings are made by WhatsApp or phone, and we need at least ${MIN_LEAD_TIME_HOURS} hours' notice. Booking earlier is always best, especially for early-morning flights and busy holiday periods.`,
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
        answer: `${airport.name} now has two terminals, ${airport.terminals.join(" and ")}. Terminal 1 is closed. Most airlines use Terminal 2 and Ryanair uses Terminal 3. To be sure, check your booking confirmation or ask your airline. If you are not sure, choose "Not sure" or tell us your airline and we will help.`,
      },
      {
        question: "Can I request child seats?",
        answer:
          "Yes. Let us know when you book how many child seats you need and the ages of the children travelling.",
      },
    ],
  },
  {
    title: "Payment and changes",
    faqs: [
      {
        question: "How do I pay?",
        answer:
          "You do not pay anything on this website. Payment is arranged when you book with us by WhatsApp or phone, and the payment terms are confirmed at that point.",
      },
      {
        question: "How do I change or cancel a booking?",
        answer:
          "Message us on WhatsApp or call us as early as possible with your booking details. Change and cancellation terms are confirmed when you book.",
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
  "Terminal",
  "Passengers and luggage",
  "Flight number for airport pickups",
  "Child seats, if you need them",
];
