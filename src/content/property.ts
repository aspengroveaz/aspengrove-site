// Everything the public site says about the property lives here.
// Edit this file to change wording. Only list facts you have confirmed.

const phoneDigits = (process.env.NEXT_PUBLIC_PROPERTY_PHONE ?? "").replace(/\D/g, "");

export const property = {
  name: "Aspen Grove",
  fullName: "Aspen Grove Apartments",
  city: "Tucson",
  state: "AZ",
  // TODO(launch): put the real street address here. It is used for the map link.
  streetAddress: "",
  phoneDigits,
  phoneDisplay: phoneDigits.length === 10
    ? `(${phoneDigits.slice(0, 3)}) ${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`
    : "",
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://aspengroveaz.com",
  // Optional: drop a photo at public/photos/hero.jpg and set this to "/photos/hero.jpg"
  heroImage: "" as string,

  tagline: "A better place to call home.",
  intro:
    "Comfortable apartment living in Tucson at a price that makes sense, with a manager who lives on site.",

  // Confirmed features only. Candidates to confirm before adding are listed below.
  amenities: [
    { title: "Swimming pool", body: "A place to cool off through the Tucson summer." },
    { title: "Manager on site", body: "Your property manager lives here, so help is close by." },
    { title: "Easy showings", body: "Pick a showing time online in under a minute." },
    { title: "Straightforward leasing", body: "Clear pricing and a simple application process." },
  ],
  // TODO(launch): confirm and move up into `amenities` if true:
  //   on-site laundry, off-street parking, gated entry, exterior lighting, pets allowed,
  //   utilities included, A/C type, nearby bus line / shopping.
} as const;

export const telHref = property.phoneDigits ? `tel:+1${property.phoneDigits}` : "";
export const smsHref = property.phoneDigits ? `sms:+1${property.phoneDigits}` : "";
export const mapHref = property.streetAddress
  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${property.streetAddress}, ${property.city}, ${property.state}`,
    )}`
  : "";

export const CONSENT_TEXT =
  "By requesting a showing you agree that Aspen Grove may call or text you at this number about your inquiry. Message and data rates may apply. Reply STOP to opt out.";
