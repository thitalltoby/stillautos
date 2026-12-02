/* Still Autos, every fact and every word the site states.
 *
 * Two sources, kept apart deliberately:
 *   • the brand document supplied by the client, which is approved
 *     copy and is used as written or lightly trimmed;
 *   • the stock, read off the business's own posts and photographs.
 *
 * A dealership's stock turns over weekly, so STOCK is the thing the
 * business maintains and the app is built to read. Add a car and it
 * appears in the catalogue, the filters, the search, the counts and
 * the comparison with no other change.
 *
 * Where a price has not been set, `price` is null and the card says
 * so. On a car at a hundred and forty-five million, a wrong figure
 * is not a rounding error.
 */

export const BIZ = {
  name: 'Still Autos',
  tagline: 'Driven by Excellence. Defined by Trust.',
  sub: 'More than a car. A better experience.',
  promise: 'Quality vehicles, honest information and a purchase that '
    + 'holds no surprises.',
  whatsapp: '2348132751469',
  phoneDisplay: '0813 275 1469',
  instagram: 'stillautos',
  personal: 'mrstilll',
  followers: '776K',
  address: '18 Lawal Street Igbara, Lekki, Lagos',
  /* A search for the address, not a claim to a verified listing, we
     have not confirmed the business has a Google Business Profile. */
  maps: 'https://www.google.com/maps/search/?api=1&query='
    + encodeURIComponent('18 Lawal Street Igbara, Lekki, Lagos, Nigeria'),
  origins: [
    { code: 'CN', name: 'China', flag: '🇨🇳' },
    { code: 'US', name: 'United States', flag: '🇺🇸' },
    { code: 'AE', name: 'UAE', flag: '🇦🇪' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
    { code: 'QA', name: 'Qatar', flag: '🇶🇦' },
  ],
};

export const CONDITIONS = [
  { id: 'new', label: 'Brand new' },
  { id: 'foreign', label: 'Foreign used' },
];

/* Condition and availability are separate. A car can be brand new
   and still three weeks away on a ship, and a buyer needs both facts
   before they transfer anything. */
export const STATUSES = [
  { id: 'instock', label: 'In the showroom', note: 'On the floor in Lekki. Come and see it.' },
  { id: 'transit', label: 'In transit', note: 'On the water. Ask for the arrival window.' },
  { id: 'preorder', label: 'Pre-order', note: 'Sourced to your specification from one of our markets.' },
];

export const BODIES = ['SUV', 'Saloon', 'Pickup', 'Coupe'];

/* `price` is the price TO YOUR DOORSTEP, duty paid, cleared,
   delivered, because that is how the business quotes. Mixing in an
   ex-port figure would make the whole catalogue meaningless. */
export const STOCK = [
  {
    id: 'g500-2022', make: 'Mercedes-Benz', model: 'G 500', year: 2022,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'AE',
    price: 145000000,
    blurb: 'The G-Wagon, in black, with the wide-arch body kit and the '
      + 'cream interior. Nothing else parks quite like one.',
    tags: ['Body kit', 'Cream interior', 'Low mileage'],
    photos: [
      { src: 'img/g500-front.jpg', alt: 'A black Mercedes-Benz G 500 with a wide-arch body kit, photographed head-on indoors.' },
      { src: 'img/g500-side.jpg', alt: 'The same black G 500 in profile, showing the arches and polished wheels.' },
    ],
  },
  {
    id: 'changan-z6-2023', make: 'Changan', model: 'Z6', year: 2023,
    body: 'SUV', condition: 'new', status: 'instock', origin: 'CN',
    price: 27000000,
    blurb: 'A modern Chinese SUV with a cabin that embarrasses cars at '
      + 'twice the money: twin screens across the dash and red quilted '
      + 'leather throughout.',
    tags: ['Twin screens', 'Red leather', 'Panoramic roof'],
    photos: [
      { src: 'img/z6-front.jpg', alt: 'A silver-grey Changan Z6 photographed head-on in a showroom.' },
      { src: 'img/z6-side.jpg', alt: 'The Changan Z6 in profile, showing the wheels and roofline.' },
      { src: 'img/z6-rear.jpg', alt: 'The rear of the Changan Z6 with its full-width light bar.' },
      { src: 'img/z6-interior.jpg', alt: 'The Z6 interior: twin dashboard screens and red quilted leather seats.' },
    ],
  },
  {
    id: 'changan-cs75-2026', make: 'Changan', model: 'CS75 Plus', year: 2026,
    body: 'SUV', condition: 'new', status: 'instock', origin: 'CN',
    price: 32000000,
    blurb: 'Brand new, straight off the container. The newest CS75 Plus, '
      + 'with the equipment list a German SUV charges three times for.',
    tags: ['Brand new', 'Factory warranty'],
    photos: [],
  },
  {
    id: 'changan-cs75-2022', make: 'Changan', model: 'CS75 Plus', year: 2022,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'CN',
    price: 21000000,
    blurb: 'The sport trim in white, with the red valance and the black '
      + 'alloys. The sensible way into a modern SUV.',
    tags: ['Sport trim', 'Reverse camera'],
    photos: [
      { src: 'img/cs75-front.jpg', alt: 'A white Changan CS75 Plus in sport trim with a red front valance, photographed head-on.' },
    ],
  },
  {
    id: 'audi-q8', make: 'Audi', model: 'Q8', year: null,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'US',
    price: 39000000,
    blurb: 'Full-size coupe-SUV. Does the school run and the airport '
      + 'pickup without apologising for either.',
    tags: ['Quattro', 'Air suspension'],
    photos: [],
  },
  {
    id: 'lexus-lx', make: 'Lexus', model: 'LX', year: null,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'AE',
    price: null,
    blurb: 'The Land Cruiser underneath, the Lexus cabin on top. The '
      + 'long-distance Nigerian SUV, and the one that holds its money.',
    tags: ['V8', 'Full-size'],
    photos: [{ src: 'img/lx-front.jpg', alt: 'A black Lexus LX photographed head-on on a paved forecourt, headlights lit.' }],
  },
  {
    id: 'grand-highlander', make: 'Toyota', model: 'Grand Highlander', year: null,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'US',
    price: null,
    blurb: 'Three rows that adults actually fit in, in white. The family '
      + 'car for people who have stopped pretending a five-seater is enough.',
    tags: ['Three rows', 'Roof rails'],
    photos: [
      { src: 'img/gh-front.jpg', alt: 'A white Toyota Grand Highlander head-on, headlights lit, on a marble forecourt.' },
      { src: 'img/gh-threequarter.jpg', alt: 'The same white Grand Highlander from the front three-quarter.' },
    ],
  },
  {
    id: 'lexus-rx', make: 'Lexus', model: 'RX F Sport', year: null,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'US',
    price: null,
    blurb: 'The F Sport in red, with the spindle grille and the darker '
      + 'trim. Quiet, quick enough, and cheap to live with.',
    tags: ['F Sport', 'Red'],
    photos: [{ src: 'img/rx-front.jpg', alt: 'A red Lexus RX F Sport photographed head-on in a showroom forecourt.' }],
  },
  {
    id: 'honda-hrv', make: 'Honda', model: 'HR-V', year: null,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'US',
    price: null,
    blurb: 'Blacked out, compact and easy. The crossover for Lagos '
      + 'traffic and Lagos parking.',
    tags: ['Compact', 'Easy to park'],
    photos: [
      { src: 'img/hrv-front.jpg', alt: 'A black Honda HR-V photographed head-on on a marble forecourt.' },
      { src: 'img/hrv-rear.jpg', alt: 'The black Honda HR-V from the rear three-quarter.' },
    ],
  },
  {
    id: 'hilux-gr', make: 'Toyota', model: 'Hilux', year: null,
    body: 'Pickup', condition: 'new', status: 'instock', origin: 'AE',
    price: null,
    blurb: 'The double cab with the silver bonnet scoop and the block '
      + 'TOYOTA grille. Work truck, site truck, weekend truck.',
    tags: ['Double cab', '4x4'],
    photos: [{ src: 'img/hilux-front.jpg', alt: 'A black Toyota Hilux double cab with a silver bonnet insert, head-on.' }],
  },
  {
    id: 'mercedes-gla', make: 'Mercedes-Benz', model: 'GLA', year: null,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'AE',
    price: 17500000,
    blurb: 'The compact Mercedes that fits Lagos streets and still says '
      + 'Mercedes on the gate.',
    tags: ['Compact', 'Leather'],
    photos: [],
  },
  {
    id: 'tesla-cybertruck', make: 'Tesla', model: 'Cybertruck', year: null,
    body: 'Pickup', condition: 'new', status: 'preorder', origin: 'US',
    price: 155000000,
    blurb: 'Nothing else on a Lagos road looks like it, which is the '
      + 'whole point. Sourced to order from the United States.',
    tags: ['Electric', 'Sourced to order'],
    photos: [],
  },
  {
    id: 'mercedes-gle43', make: 'Mercedes-Benz', model: 'GLE 43', year: 2019,
    body: 'SUV', condition: 'foreign', status: 'instock', origin: 'US',
    price: null,
    blurb: 'AMG-tuned GLE. Quick, comfortable and quieter than it has '
      + 'any right to be.',
    tags: ['AMG line', 'V6 biturbo'],
    photos: [],
  },
  {
    id: 'hyundai-sonata', make: 'Hyundai', model: 'Sonata', year: 2019,
    body: 'Saloon', condition: 'foreign', status: 'instock', origin: 'US',
    price: null,
    blurb: 'The sensible one. Cheap to run, cheap to fix, and nobody '
      + 'ever regretted buying one.',
    tags: ['Economical', 'Easy parts'],
    photos: [],
  },
  {
    id: 'rolls-ghost', make: 'Rolls-Royce', model: 'Ghost', year: 2015,
    body: 'Saloon', condition: 'foreign', status: 'preorder', origin: 'GB',
    price: null,
    blurb: 'Sourced on pre-order. Tell us the specification and the '
      + 'budget and we will tell you what it lands at.',
    tags: ['Pre-order', 'Sourced to spec'],
    photos: [],
  },
];

export const PRICE_GAPS = STOCK.filter((c) => c.price == null)
  .map((c) => [c.year, c.make, c.model].filter(Boolean).join(' '));
export const PHOTO_GAPS = STOCK.filter((c) => !c.photos?.length)
  .map((c) => [c.year, c.make, c.model].filter(Boolean).join(' '));

/* What "to your doorstep" covers. The single most useful thing this
   site can explain: a quote that excludes clearing is not a quote,
   and every buyer in Lagos has been caught by one. */
export const DOORSTEP = {
  included: ['The vehicle', 'Shipping to Nigeria', 'Customs duty',
    'Clearing and port charges', 'Delivery to your address'],
  excluded: ['Registration and plates', 'Insurance',
    'Anything added after the quote is agreed'],
};

/* Said before anyone has to ask for it. Taken from the client's own
   commitments on transparency and inspection, turned into the
   specific things a buyer actually wants confirmed. */
export const DISCLOSURES = [
  'Whether the car is brand new or foreign used, in plain words.',
  'Which market it came from, and whether it has landed yet.',
  'The VIN, so you can run your own history check.',
  'Photographs of the actual car, not a catalogue picture.',
  'What the price includes, and the three things it does not.',
  'Anything visible that you would rather hear from us than find yourself.',
];

export const WHY = [
  { t: 'Confidence', b: 'Every customer deserves the information, guidance and clarity needed to make a confident decision.' },
  { t: 'Quality', b: 'We place value on the vehicles we offer, the service we deliver and the standards we uphold.' },
  { t: 'Personalisation', b: 'Every customer is different. Our approach is built around understanding what you actually need.' },
  { t: 'Convenience', b: 'From discovery and sourcing to purchase and delivery, we keep looking for ways to make it easier.' },
  { t: 'Trust', b: 'Relationships are built through honesty, consistency and delivering on commitments.' },
  { t: 'Transparency', b: 'You should understand what you are buying, the terms of it, and what happens next.' },
];

export const SERVICES = [
  { id: 'sales', icon: 'car', name: 'Vehicle Sales',
    short: 'A curated selection of automobiles suited to different lifestyles, preferences and needs.',
    body: 'Our inventory runs from practical everyday vehicles to premium, luxury, performance and '
      + 'utility automobiles. The sales experience is meant to be straightforward, professional and personal.',
    points: ['Carefully selected inventory', 'Detailed specifications', 'Transparent pricing',
      'Viewing and inspection arrangements', 'Purchase support', 'Delivery coordination'] },
  { id: 'sourcing', icon: 'search', name: 'Vehicle Sourcing',
    short: 'Looking for something specific? We find the vehicle that meets your requirements.',
    body: 'Some customers know exactly what they want. Others know the experience they are after and '
      + 'need help finding the car. Either way, sourcing is guided by your preferences, budget, '
      + 'intended use and expectations.',
    points: ['Understand your requirements', 'Agree specification and budget', 'Identify options',
      'Share information and recommendations', 'Coordinate inspection and verification',
      'Facilitate the acquisition', 'Coordinate delivery'] },
  { id: 'tradein', icon: 'swap', name: 'Trade-In & Upgrade',
    short: 'Your next vehicle may begin with the one you already own.',
    body: 'We assess condition, specification and market factors, and give you a clear process for '
      + 'moving from the car you have to the car you want without unnecessary complexity.',
    points: ['Condition assessment', 'Specification review', 'Market valuation', 'Clear offer',
      'Offset against your next vehicle'] },
  { id: 'advisory', icon: 'info', name: 'Automotive Advisory',
    short: 'Choosing the right vehicle takes more than comparing prices.',
    body: 'Maintenance, fuel economy, reliability, resale value, comfort, safety and running costs all '
      + 'shape the right decision. We help you weigh them.',
    points: ['Identify suitable vehicles', 'Compare makes and models', 'Understand specifications',
      'Evaluate suitability', 'Consider ownership costs', 'Explore purchasing options'] },
  { id: 'finance', icon: 'card', name: 'Financing Assistance',
    short: 'Where financing partners are available, we help you explore the options.',
    body: 'We can guide you on available arrangements, application requirements and the next steps. '
      + 'Availability, eligibility, terms and approval remain with the financial institution, not '
      + 'with us. We will never tell you something is approved when it is not.',
    points: ['Explore available options', 'Understand requirements', 'Prepare documentation',
      'Introduction to a partner where one exists'] },
  { id: 'inspection', icon: 'shield', name: 'Inspection & Verification',
    short: 'Confidence begins with information.',
    body: 'Where applicable we coordinate inspection and verification so you understand a vehicle’s '
      + 'condition, specification and history before you complete a purchase. Scope varies by vehicle '
      + 'and by what documentation exists.',
    points: ['Physical condition assessment', 'Mechanical inspection',
      'Identification and specification check', 'Documentation review',
      'Mileage and history where verifiable', 'Identification of visible concerns'] },
  { id: 'delivery', icon: 'truck', name: 'Vehicle Delivery',
    short: 'The moment you receive the car should be worth remembering.',
    body: 'Delivery is coordinated with care: the vehicle prepared, the paperwork in order and '
      + 'somebody there to walk you through it.',
    points: ['Delivery scheduling', 'Vehicle preparation', 'Documentation handover',
      'Customer walkthrough', 'Feature explanation', 'Follow-up'] },
];

export const JOURNEY = [
  { n: '01', t: 'Discover', b: 'Browse the stock or tell us what you are looking for.' },
  { n: '02', t: 'Connect', b: 'Speak to us. Questions about a car, help comparing, or a specific one to source.' },
  { n: '03', t: 'Explore', b: 'Review the specification, the price and the detail. Arrange a viewing.' },
  { n: '04', t: 'Decide', b: 'We make sure you understand the car and the process before you commit.' },
  { n: '05', t: 'Purchase', b: 'We coordinate documentation, payment arrangements and the paperwork.' },
  { n: '06', t: 'Take delivery', b: 'Receive the vehicle and complete the handover.' },
  { n: '07', t: 'Stay connected', b: 'Upgrades, trade-ins, new arrivals and support after the sale.' },
];

/* The founder, from the brand document supplied by the client. */
export const FOUNDER = {
  name: 'Bubu Anis',
  role: 'Entrepreneur · Founder, Still Autos · ADEBAYO Group',
  quote: 'If you don’t build your dreams today, someone else will hire you to build theirs.',
  portrait: { src: 'img/founder.jpg',
    alt: 'Bubu Anis in a brown embroidered suit and dark glasses, leaning against a stone pillar.' },
  body: [
    'Bubu Anis is an entrepreneur driven by ambition, vision and the belief that meaningful '
    + 'businesses are built by people willing to turn ideas into reality.',
    'His philosophy is rooted in ownership, discipline and the courage to pursue opportunities '
    + 'beyond conventional boundaries. He approaches entrepreneurship as a long game: creating '
    + 'value, developing ideas and building ventures that last.',
    'Through Still Autos he is building a modern automotive brand that goes beyond vehicle sales '
    + 'one built around customer experience, trust, quality and a real appreciation for cars. '
    + 'The objective is not simply to build an automotive business, but to build a lasting brand.',
  ],
};

export const SOCIETY = {
  name: 'Still Society',
  standfirst: 'More than customers. Part of the journey.',
  body: 'Still Society is the community side of Still Autos: a way for customers and '
    + 'enthusiasts to stay close to the brand beyond a single transaction.',
  items: ['Customer appreciation events', 'Automotive showcases', 'Exclusive vehicle previews',
    'Referral rewards', 'Loyalty initiatives', 'Member experiences'],
  /* Said plainly: this is a stated intention, not a running scheme. */
  status: 'Still Society is being built. Nothing here is live yet, and no rewards have been set. '
    + 'Register your interest and you will hear first when it opens.',
};

/* Read off instagram.com/stillautos on 1 December 2026.
 *
 * This is NOT a live feed. Pulling one needs Instagram Basic Display
 * API credentials that the business has not issued, and a page that
 * fakes a feed with stale content is worse than one that says what it
 * is. Everything below is quoted from the account; the figures and
 * the captions are updated by hand, and the page states the date it
 * was last read so nobody mistakes it for live.
 *
 * Captions are the business's own words with the emoji removed and
 * the shouting capitals set in sentence case.
 */
export const INSTAGRAM = {
  handle: 'stillautos',
  name: 'MR STILL',
  verified: true,
  read: '1 December 2026',
  stats: [
    { n: '4,643', l: 'posts' },
    { n: '776K', l: 'followers' },
    { n: '1,637', l: 'following' },
  ],
  bio: 'Born to sell cars. We deal in brand new and foreign-used vehicles. '
    + 'You can also pre-order your dream car.',
  /* The three the business has pinned to the top of its own grid,
     which is the business telling you what it wants seen first. */
  pinned: [
    { kind: 'Reel', caption: 'Container offloading.',
      url: 'https://www.instagram.com/stillautos/reel/DbOjFZHNMP1/' },
    { kind: 'Reel',
      caption: 'This wasn\u2019t posted when the deal happened. But now we\u2019re live. '
        + 'Celebrity client. Deal sealed.',
      url: 'https://www.instagram.com/stillautos/reel/DXcmh1ajBL1/' },
    { kind: 'Reel',
      caption: 'Mummy trusted us from day one. Today, mummy came to pick her baby. '
        + 'No stories. No stress. Just pure delivery as promised.',
      url: 'https://www.instagram.com/stillautos/reel/DWZSJkWDEjm/' },
  ],
  /* The story highlights on the profile, which are the markets they
     travel to buy in. They match BIZ.origins, which is the point. */
  highlights: ['Canada', 'Addis Ababa', 'Scotland', 'UK', 'Qatar', 'China'],
};

export const FAQ = [
  { q: 'What does "to your doorstep" mean?',
    a: 'The price includes the vehicle, shipping, customs duty, clearing and delivery to your '
      + 'address. It does not include registration, plates or insurance. There is no second '
      + 'invoice after the car lands. That is the point of quoting this way.' },
  { q: 'Can I buy a car that is not listed here?',
    a: 'Yes, and much of our business is exactly that. Tell us the make, model, year and budget '
      + 'and we source it from China, the United States, the UAE or Canada. The sourcing form on '
      + 'this site turns all of it into one message.' },
  { q: 'How long does sourcing take?',
    a: 'It depends on the market and the shipping window, so we give you a date range when we '
      + 'quote rather than a promise we cannot keep. Cars already in the showroom you can take '
      + 'the same day.' },
  { q: 'Can I inspect before paying?',
    a: 'Anything on the floor, yes. Come to 18 Lawal Street Igbara, Lekki. For a car still '
      + 'abroad we send photographs, the condition report and the VIN so it can be checked '
      + 'independently.' },
  { q: 'Do you take trade-ins?',
    a: 'Yes. We assess condition, specification and market factors and offset the value against '
      + 'your next vehicle. Send the details and photographs and we will come back with a figure.' },
  { q: 'Is financing available?',
    a: 'Where a financing partner is available we help you explore it and understand the '
      + 'requirements. Approval and terms sit with the financial institution, not with us.' },
  { q: 'Do you sell Nigerian-used cars?',
    a: 'No. Brand new and foreign used only.' },
];
