import type { Metadata } from "next";

const TITLE = "City Meetups & Local Events | Boundless";
const DESCRIPTION =
  "Explore IITM BS Boundless city meetups, one-day trips, and regional community events hosted across India.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://boundless.iitmbs.org/city-meetups",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://boundless.iitmbs.org/city-meetups",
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

export default function CityMeetupsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
