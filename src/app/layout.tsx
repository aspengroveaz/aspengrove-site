import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { property } from "@/content/property";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(property.siteUrl),
  title: {
    default: `${property.fullName} | Apartments for rent in ${property.city}, ${property.state}`,
    template: `%s | ${property.fullName}`,
  },
  description: `${property.intro} See available apartments and request a showing.`,
  openGraph: { siteName: property.fullName, type: "website" },
};

export const viewport: Viewport = { themeColor: "#2f5240" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
