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
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://aspengroveaz.com",
  // Optional: drop a photo at public/photos/hero.jpg and set this to "/photos/hero.jpg"
  heroImage: "/photos/hero.jpg" as string, // exterior photo from Andrew, 12/20

  tagline: "A better place to call home.",
  intro:
    "Studio, one- and two-bedroom apartments in Tucson at a price that makes sense, with a manager who lives on site.",

  // Sources: [A] Andrew / project notes, [L] past rental listings on Apartments.com,
  // Zumper and ForRent (Dec 2026), [S] LoopNet sale listing.
  // TODO(launch): Andrew/Yolanda confirm every [L]/[S] item is still true, or delete it.
  amenities: [
    { title: "Swimming pool", body: "A place to cool off through the Tucson summer." }, // [A][L][S]
    { title: "Water, sewer & trash included", body: "Fewer bills each month. You only pay electric." }, // [L]
    { title: "On-site laundry", body: "A laundry room right on the property." }, // [L][S]
    { title: "Gated community", body: "Controlled-access entry to the property." }, // [L][S]
    { title: "Pet friendly", body: "Pets welcome, with some breed restrictions." }, // [L] ($200 non-refundable pet fee)
    { title: "Near a major bus line", body: "Easy to get around Tucson without a car." }, // [L]
    { title: "Section 8 welcome", body: "Housing Choice Vouchers are welcome here." }, // [L]
    { title: "Manager on site", body: "Your property manager lives here, so help is close by." }, // [A]
  ],
  // Floor plans, for reference when adding units in /admin (sources disagree on size):
  //   8 studios: 330 sf, recent asks $695-$775
  //   12 one-bed/1 bath: 509 sf, recent asks $695-$925
  //   8 two-bed/1 bath: 676 sf, recent asks $949-$1,195
  //   Sizes from the property map Andrew shared (matches [S]); listings [L] overstated them.
  //   Most units have a 40-50 sf balcony; the pool is in the central courtyard.
  //   28 units, 2 stories, built 1980 [S]; unit addresses run 1501-1525 S Woodland, A/B [L]
  // Other listing claims not shown yet (confirm before adding):
  //   balconies are on the property map, so they can be added once confirmed per unit;
  //   wifi included [L, Zumper and one Apartments.com unit only]; "certified crime free by Tucson PD" [L];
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
