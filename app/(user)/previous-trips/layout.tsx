import type { Metadata } from "next";

const TITLE = "Previous Trips & Expeditions | Boundless";
const DESCRIPTION =
  "Relive past student-led trips, Himalayan treks, and coastal expeditions organized by Boundless, the IITM BS Travel Society across India.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://boundless.iitmbs.org/previous-trips",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://boundless.iitmbs.org/previous-trips",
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

export default function PreviousTripsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
