# Still Autos — harvested facts
Source: instagram.com/stillautos, read 1 December 2026.
Everything below is quoted from, or legible in, the business's own posts.
Items marked (?) still need confirming.

## Identity
- Instagram: @stillautos — verified · 4,643 posts · 776K followers
- Profile name: "MR STILL". Personal account: @mrstilll
- Category: Entrepreneur
- Bio, verbatim:
    "BORN TO SELL CARS!
     We deal in brand new and foreign-used vehicles, You can also
     pre-order your dream car at unbeatable prices."
- Flags in bio: China, USA, UAE, Canada
- Story highlights: Canada, Addis Ababa, Scotland, UK, Qatar, China
- Address: 18 Lawal Street Igbara, Lekki, Lagos, Nigeria
- Threads: stillautos
- Phone found in a post caption: +234 813 275 1469
- Signage in photographs: "STILL AUTOS" wordmark, gold on black

## The proposition
- Imports by the container: "we offloaded 2 containers in the middle of
  the night, steady shipping steady delivery"
- Pre-order: "You can also pre-order your dream car"
- Repeated price wording on listings: "to door step" / "to door" —
  a landed price rather than an ex-port one. This is the thing worth
  building the site around; Nigerian buyers are used to clearing costs
  appearing after the quote.

## Stock legible in their own posts
| Vehicle | Price as posted |
|---|---|
| Audi Q8 | 39m to door step |
| Changan CS75 Plus, 2022 | 21m to door |
| Changan CS75 Plus, 2026 | 32m |
| Changan (model unread, VIP plate) | (?) |
| Tesla Cybertruck | 155m |
| Mercedes-Benz GLA | 17.5m |
| Mercedes-Benz G500, 2022 | 145m, read off the photograph supplied |
| Mercedes-Benz GLE 43, 2019 | (?) |
| Hyundai Sonata, 2019 | (?) |
| Rolls-Royce Ghost, 2015 | pre-order |

| Changan Z6, 2023 | 27m, read off the photograph supplied |
| Lexus LX | (?) |
| Lexus RX F Sport | (?) |
| Toyota Grand Highlander | (?) |
| Toyota Hilux | (?) |
| Honda HR-V | (?) |

A pink McLaren 750S appears as a customer delivery (an anniversary
gift), not as stock.

## Photographs supplied 1 December 2026
Fifteen frames, processed at native resolution or smaller and kept in
`site/img/`. Six cars now carry their own photograph; the Changan Z6
carries four (front, side, rear, interior).

Two of them have the price burnt into the frame by the dealership —
"2023 Changan Z6 27m" and the G 500 — which is where those two figures
come from. They are the dealer's own published numbers, not estimates.

**Needs the client's word:** seven of the frames supplied for Still
Autos were supplied the day before for the MooreRide gallery. The same
car cannot credibly sit on two dealers' sites. Only the six that are
unambiguously Still Autos stock are used here; the rest are left out
rather than guessed at.

## From the brand document (client-supplied, approved copy)
- Tagline: "Driven by Excellence. Defined by Trust."
- Sub: "More than a car. A better experience."
- Six "why" pillars, seven services, a seven-step customer journey,
  mission, vision and philosophy — all quoted or lightly trimmed from
  the document, nothing invented.
- Founder: **Bubu Anis**, "Entrepreneur · Founder, Still Autos ·
  ADEBAYO Group", with the quote "If you don't build your dreams today,
  someone else will hire you to build theirs."
- Still Society: named in the document as a community initiative with
  six listed intentions. The document does not say it is running, so
  the site says plainly that it is not live yet and that no rewards
  have been set. A test fails if a percentage, a discount or a tier
  ever appears in that section.

**Conflict to resolve:** the brand document names the founder Bubu Anis,
while the Instagram account's profile name is "MR STILL" (@mrstilll).
One of these is the person's public name and the other may be a second
business or a handle. Not guessed at — the site uses the document's
name because the document is the approved source, but this needs
confirming before launch.

## What this means for the build
A dealership's stock turns over constantly, so the site is built around
an inventory file the business maintains rather than a fixed list. The
rows above are the seed, dated, and every one of them traces to a post.


## Links the site makes that are not from the business
- The "Get directions" link and the footer location pill are a Google
  Maps **search** for the street address, not a link to a verified
  Google Business Profile. We have not confirmed the business has one.
  If they do, replace `BIZ.maps` in `site/data.js` with the real listing.


## Instagram, read live on 1 December 2026
Read directly off instagram.com/stillautos on the date above, not from
memory and not from the earlier harvest.

- Verified account. Profile name "MR STILL". Category: Entrepreneur.
- **4,643 posts, 776K followers, 1,637 following.**
- Bio, verbatim: "BORN TO SELL CARS!" / "We deal in brand new and
  foreign-used vehicles, You can also pre-order your dream car at..."
- Address on profile: 18 lawal street igbara, Lekki, Lagos, Nigeria
- Story highlights: Canada, Addis Ababa, Scotland, UK, Qatar, China.
  These are the markets they travel to buy in, and they match
  `BIZ.origins`.
- Three reels are pinned to the top of their own grid. Those three are
  what the site shows, because pinning is the business saying what it
  wants seen first:
  - "Container offloading"
  - "This wasn't posted when the deal happened... Celebrity client.
    Deal sealed."
  - "MUMMY TRUSTED US FROM DAY ONE, TODAY, MUMMY CAME TO PICK HER BABY
    ... NO STORIES. NO STRESS. JUST PURE DELIVERY AS PROMISED"
- Most recent grid posts are dated 30 November 2026.

**How the captions are presented.** Quoted in the business's own words
with the emoji removed and the shouting capitals set in sentence case.
Nothing is reworded.

**Why there is no live feed.** A live feed needs Instagram Basic
Display API credentials the business has not issued. The site therefore
shows a dated selection and says on the page that it is one. Replacing
the static block with a real feed is a data-layer change only.
