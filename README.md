# Still Autos — stock catalogue

A dealership storefront for Still Autos, Lekki. Brand new and foreign-used
cars, priced to the doorstep, with a sourcing request for everything not
on the page.

## What it is

A static web app. No server, no database, no build step — serve `site/` and
it runs. That is the right shape here: the business takes every enquiry on
WhatsApp, so there is no account and no checkout. The app's job is to let
someone find the right car fast and arrive in the chat already knowing what
they want.

    site/index.html   shell and icon sprite
    site/styles.css   design system — black, white, one gold; light and dark
    site/app.js       catalogue, filters, routing, galleries, forms
    site/data.js      the stock, and everything else the site states
    site/img/         the photographs
    test.mjs          90 browser checks against the served site
    test-bundle.mjs   15 checks against the single file, opened from disk
    bundle.mjs        builds the single-file copy
    BRAND-FACTS.md    where each fact came from

## The look

Three rules, and nothing else decides it.

**Black, white, paper.** Gold appears in exactly one place, the mark,
because that is the colour of their signage. Nowhere else: not a
kicker, not a heading, not an icon, not a badge. No colour carries
meaning. Emphasis is size, weight and space:
where the headline needs a second voice it drops to weight 300 rather
than changing colour. The one colour left on the page is the green of
the single floating WhatsApp button, which is a brand people recognise
and a button they are meant to find. The same action on a card is
quiet, because fifteen bright discs down a page is the loudest thing
on it.

**Air.** The vertical rhythm is set once, in `--band`, and every other
gap is a fraction of it. Sections are given far more room than they
need, because the quickest way to make a layout look considered is to
let it breathe.

**Nothing drawn that space can do instead.** No borders, no drop
shadows, no boxes around three words, no rule before every kicker. The
page separates with tone and distance.

Typography is Archivo for display and Instrument Sans for text, both
self-hosted variable fonts. Montserrat and Inter were the previous
pair; they are the two most-used faces on the web and they make a page
read as a template whatever else is done to it.

The copy contains no em dashes. Sentences end, or take a comma or a
colon.

## The home page

The hero is the product rather than a picture of it: a pill that sets
condition, two fields that set make and budget, and a button that
writes the same filter state the chips do, so you land in a filtered
catalogue with a shareable URL. Beside it, four real vehicles, each a
link to its own page with its own price, because a dealership's hero
is a shop window.

Everything in the hero is a theme token, so the page is white on a
machine set to light and black on one set to dark.

## The catalogue is grouped, not listed

Unfiltered, the stock reads as two groups that answer the buyer's first
question before they ask it: **In the showroom** (on the floor at
Lekki) and **Arriving and to order**. The two are mutually exclusive by
`status`, so no vehicle appears twice and nothing is repeated to fill
the page; together they are the whole stock, and a test enforces both.
Each group header carries its own count, which links to that filter.
Apply any filter and the grouping collapses to one list, because a
heading would then be describing a selection the buyer already made.

## The Instagram section

Read live off the account on 1 December 2026: the real follower, post
and following counts, the bio, the six story highlights, and the three
reels the business has pinned to the top of its own grid, quoted with
the emoji removed and the capitals set in sentence case.

There are no thumbnails. Pairing a real caption with an unrelated
photograph would make a nicer picture and a false one.

It is **not** a live feed, and the page says so with the date it was
read. A live feed needs Instagram Basic Display API credentials the
business has not issued, and a page that fakes a feed with stale posts
is worse than one that says what it is. A test fails if that disclosure
or the date ever disappears, or if the section starts claiming to show
the "latest" anything.

Updating it is `INSTAGRAM` in `site/data.js`, and nothing else.

## The pages

    #/                the catalogue, with the filters in the URL
    #/car/<id>        one vehicle: gallery, spec, what the price covers,
                      what we disclose unprompted, what else is on the floor
    #/sourcing        tell us the vehicle, we find it
    #/sell            trade-in and upgrade
    #/services        the seven services
    #/about           founder, mission, vision, philosophy, where to find us
    #/saved           saved vehicles, side by side

Every form ends in one properly formed WhatsApp message, previewed on
screen before it is sent. Nothing posts to a server, because there is no
server — a contact form that quietly goes nowhere is the commonest lie on
a dealership website.

## Running it

    npm test        # 90 browser checks
    npm run bundle  # dist/still-autos.html, one self-contained file

## Changing the stock

`site/data.js`, the `STOCK` array. Add a car and it appears in the grid, the
search, the make filter, the counts, the sort and the comparison with no
other change.

    { id: 'lexus-lx-2023', make: 'Lexus', model: 'LX 600', year: 2023,
      body: 'SUV', condition: 'foreign', status: 'instock', origin: 'AE',
      price: 180000000,
      photos: [{ src: 'img/lexus-lx-front.jpg', alt: 'What is in the frame' }],
      blurb: 'One line a buyer would actually find useful.',
      tags: ['Low mileage', 'Factory warranty'] }

`price: null` means the price has not been set. The card then says "price on
request" and the car appears in a list at the foot of the catalogue naming
what still needs pricing. A test fails if a naira figure ever appears that is
not in this file.

`status` is separate from `condition` on purpose: a car can be brand new and
still three weeks away on a ship, and a buyer needs both facts before paying.

## Filters live in the URL

`#/?make=Changan&condition=new&max=35000000` is a real link. A filtered view
can be sent to a customer on WhatsApp and it opens exactly that view — tested.

## Photographs

Six of the fifteen cars have their own photographs; the Changan Z6 has four,
which gives it a gallery with thumbnails. A car with no photograph shows its
make set large on a black plate, which reads as a deliberate device rather
than a missing image, and the catalogue names those cars at the foot so the
gap is stated rather than hidden. Add a `photos` array to a car and the plate
becomes that gallery; nothing else changes.

Three frames per car — front three-quarter, interior, rear three-quarter —
at 1400px wide is what the rest of the stock needs.

## Still needed from the business

- **Which name is the founder's public name**: the brand document says Bubu
  Anis, the Instagram profile says "MR STILL". The site uses the document.
- **Whether seven of the photographs supplied are Still Autos stock**: the
  same frames were supplied the day before for MooreRide. They are not used
  here. The same car cannot sit on two dealers' sites.
- Photographs of the nine cars that have none.
- Prices for the cars listed as "price on request".
- Confirmation that the seed cars are still available — most were read off
  Instagram posts and stock turns over weekly.
- Whether Still Society is to launch, and with what. The site currently says
  plainly that it is not live and that no rewards have been set.
- Mileage, transmission and fuel for each car, if they want those on the spec
  table.
- Whether part payment or finance is offered, and on what terms.
