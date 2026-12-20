// Everything the public site says about the property lives here.
// Edit this file to change wording. Only list facts you have confirmed.

// Google Voice number (from Andrew). NEXT_PUBLIC_PROPERTY_PHONE overrides it.
const phoneDigits = (process.env.NEXT_PUBLIC_PROPERTY_PHONE || "5202227182").replace(/\D/g, "");

export const property = {
  name: "Aspen Grove",
  fullName: "Aspen Grove Apartments",
  city: "Tucson",
  state: "AZ",
  streetAddress: "1501 S Woodland Ave", // from Andrew
  zip: "85711",
  phoneDigits,
  phoneDisplay: phoneDigits.length === 10
    ? `(${phoneDigits.slice(0, 3)}) ${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`
    : "",
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || "https://calendar.google.com/calendar/appointments/schedules/AcZssZ0Xy3ARNLEkEiLH-af39oze9UdhHvprEaKD5Z70HtsPag9LBfhWzKUGxdkwJAYf7WBVmL7zOEm5", // Yolanda's booking page (from Andrew 12/20; short link calendar.app.google/yK9yvxJap7yBfXJ59)
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://aspengroveaz.com",
  // Optional: drop a photo at public/photos/hero.jpg and set this to "/photos/hero.jpg"
  heroImage: "/photos/hero.jpg" as string, // exterior photo from Andrew, 12/20

  tagline: "A better place to call home.",
  intro:
    "Studio, one- and two-bedroom apartments in Tucson at a price that makes sense, with a manager who lives on site.",

  // Sources: [A] Andrew/Aaron (12/20 list), [L] past rental listings on Apartments.com,
  // Zumper and ForRent (Dec 2026), [S] LoopNet sale listing.
  // The four highlights get big cards; the rest show as a checklist.
  highlights: [
    { title: "Manager on site", body: "Your property manager lives here, so help is always close by." }, // [A]
    { title: "Gated community", body: "A quiet, gated complex with controlled-access entry." }, // [A][L]
    { title: "Sparkling pool", body: "Cool off all summer in the pool at the heart of the courtyard." }, // [A]
    { title: "Courtyard with barbecue", body: "Shaded outdoor space to grill, relax, and meet your neighbors." }, // [A]
  ],
  amenities: [
    "Community Wi-Fi", // [A] Andrew confirmed 12/20
    "Air conditioning", // [A]
    "Storage closets in every apartment", // [A]
    "Additional storage available", // [A]
    "On-site laundry facility", // [A][L]
    "Tile flooring in first-floor apartments", // [A]
    "Water, sewer & trash included", // [L] TODO(launch): confirm
    "Pet friendly (breed restrictions apply)", // [L] TODO(launch): confirm; listings said $200 pet fee
    "Near a major bus line", // [L]
    "Section 8 welcome", // [L] TODO(launch): confirm
  ],
  // Photo gallery (files in public/photos/gallery). First 5 show in the grid; all open on tap.
  // Photos from Aaron's Drive folder, 12/20. The first five show in the grid.
  gallery: [
    { src: "/photos/gallery/pool.jpg", alt: "The pool in the central courtyard" },
    { src: "/photos/gallery/living-dining-tile.jpg", alt: "Open living and dining area with tile floors" },
    { src: "/photos/gallery/courtyard-picnic.jpg", alt: "Shaded picnic area in the courtyard" },
    { src: "/photos/gallery/kitchen.jpg", alt: "Kitchen with full-size refrigerator and range" },
    { src: "/photos/gallery/pool-courtyard.jpg", alt: "Pool deck, lounge chairs and courtyard" },
    { src: "/photos/gallery/bedroom-ac.jpg", alt: "Bedroom with air conditioning and a closet" },
    { src: "/photos/gallery/kitchen-sink.jpg", alt: "Kitchen counter and cabinets" },
    { src: "/photos/gallery/dining-fan.jpg", alt: "Dining area with ceiling fan" },
    { src: "/photos/gallery/living-room.jpg", alt: "Living room" },
    { src: "/photos/gallery/hallway-bath.jpg", alt: "Hallway to the bathroom and kitchen" },
    { src: "/photos/gallery/kitchen-white.jpg", alt: "Kitchen with double sink" },
    { src: "/photos/gallery/gated-entry.jpg", alt: "Gated entrance to the courtyard" },
    { src: "/photos/gallery/exterior-front.jpg", alt: "Fenced building frontage on Woodland Ave" },
    { src: "/photos/gallery/balconies.jpg", alt: "Upstairs apartments with private balconies" },
    { src: "/photos/gallery/walkway.jpg", alt: "Walkway between buildings" },
    { src: "/photos/gallery/storage.jpg", alt: "Additional storage units on site" },
  ] as { src: string; alt: string }[],
  // Floor plans, for reference when adding units in /admin (sources disagree on size):
  //   8 studios: 330 sf, recent asks $695-$775
  //   12 one-bed/1 bath: 509 sf, recent asks $695-$925
  //   8 two-bed/1 bath: 676 sf, recent asks $949-$1,195
  //   Sizes from the property map Andrew shared (matches [S]); listings [L] overstated them.
  //   Most units have a 40-50 sf balcony; the pool is in the central courtyard.
  //   28 units, 2 stories, built 1980 [S]; unit addresses run 1501-1525 S Woodland, A/B [L]
  // Other listing claims not shown yet (confirm before adding):
  //   balconies are on the property map, so they can be added once confirmed per unit;
  // "certified crime free by Tucson PD" [L];
  //   $30 amenity fee and a parking fee [L, ForRent]; balconies/patios, ceiling fans, tile floors,
  //   walk-in closets, courtyard, picnic area [S]; washer/dryer hookups [L, one unit].
} as const;

export const telHref = property.phoneDigits ? `tel:+1${property.phoneDigits}` : "";
export const smsHref = property.phoneDigits ? `sms:+1${property.phoneDigits}` : "";
export const mapHref = property.streetAddress
  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${property.streetAddress}, ${property.city}, ${property.state} ${property.zip}`,
    )}`
  : "";

export const CONSENT_TEXT =
  "By requesting a showing you agree that Aspen Grove may call or text you at this number about your inquiry. Message and data rates may apply. Reply STOP to opt out.";
