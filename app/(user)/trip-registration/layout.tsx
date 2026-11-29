import type { Metadata } from "next";

const TITLE = "Upcoming Trips & Registration | Boundless";
const DESCRIPTION =
  "Browse upcoming student-led trips and mountain treks by Boundless, the IITM BS Travel Society, and register for your next adventure across India.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://boundless.iitmbs.org/trip-registration",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://boundless.iitmbs.org/trip-registration",
    siteName: "Boundless | IITM BS Travel Society",
    images: ["/Logo Bound.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/Logo Bound.png"],
  },
};

export default function TripRegistrationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
