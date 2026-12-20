import type { Metadata } from "next";
import { property } from "@/content/property";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-12 leading-relaxed">
      <h1 className="font-display text-4xl font-semibold text-grove-800">Privacy</h1>
      <p className="mt-6">
        When you request a showing, {property.fullName} collects your name, mobile number, desired move-in date,
        the apartment you are interested in, and how you found our website. We use this only to contact you about
        renting at {property.fullName}.
      </p>
      <p className="mt-4">
        We may call or text you about your inquiry. Reply STOP to any text to opt out, or ask us to delete your
        information at any time{property.phoneDisplay ? ` by calling or texting ${property.phoneDisplay}` : ""}.
      </p>
      <p className="mt-4">
        We do not sell your information. We do not share your mobile number or text messaging consent with third
        parties for their marketing purposes.
      </p>
      <p className="mt-4">
        Our showing calendar is provided by Google. When you book a time, Google&apos;s privacy policy applies to
        the details you enter there.
      </p>
    </div>
  );
}
