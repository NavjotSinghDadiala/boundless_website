import type { Metadata } from "next";
import Link from "next/link";
import "@/app/globals.css";
import Header from "@/components/Header.jsx";

const SITE_TITLE = "Boundless | IITM BS Travel Society";
const SITE_DESCRIPTION =
  "Discover India with Boundless, the IITM BS Travel Society. Explore student-led adventures, upcoming trips, mountain treks and travel experiences across India.";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    "boundless",
    "iitm boundless",
    "iitm bs travel society",
    "boundless travel society",
    "student trips india",
    "mountain treks",
    "adventure travel",
  ],
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "https://boundless.iitmbs.org",
    siteName: "Boundless | IITM BS Travel Society",
    locale: "en_IN",
    images: [
      {
        url: "/Logo Bound.png",
        alt: "Boundless — IITM BS Travel Society",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/Logo Bound.png"],
  },
};

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // We remove <html> and <body> here because they are already in app/layout.tsx
    <>
      <Header />
      <nav
        aria-label="Primary Site Navigation"
        className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:top-3 focus-within:left-3 focus-within:z-[10000] focus-within:bg-[#3B001B] focus-within:text-[#FFF9ED] focus-within:px-4 focus-within:py-3 focus-within:rounded-2xl focus-within:shadow-2xl focus-within:border focus-within:border-[#FFE878]/40"
      >
        <ul className="flex flex-wrap gap-3 text-xs font-semibold">
          <li><Link href="/" className="underline-offset-2 focus:underline focus:outline-none">Boundless Home</Link></li>
          <li><Link href="/trip-registration" className="underline-offset-2 focus:underline focus:outline-none">Upcoming Trips &amp; Registration</Link></li>
          <li><Link href="/previous-trips" className="underline-offset-2 focus:underline focus:outline-none">Previous Trips &amp; Expeditions</Link></li>
          <li><Link href="/team-members" className="underline-offset-2 focus:underline focus:outline-none">Our Team &amp; Council</Link></li>
          <li><Link href="/city-meetups" className="underline-offset-2 focus:underline focus:outline-none">City Meetups &amp; Local Events</Link></li>
          <li><Link href="/verify-certificate" className="underline-offset-2 focus:underline focus:outline-none">Verify Certificate</Link></li>
          <li><Link href="/whatsapp-groups" className="underline-offset-2 focus:underline focus:outline-none">WhatsApp Travel Groups</Link></li>
        </ul>
      </nav>
      <div className="pt-20">{children}</div>
    </>
  );
}