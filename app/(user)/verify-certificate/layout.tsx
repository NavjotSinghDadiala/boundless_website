import type { Metadata } from "next";

const TITLE = "Verify Certificate | Boundless";
const DESCRIPTION =
  "Verify official participation and contribution certificates issued by Boundless, the IITM BS Travel Society.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://boundless.iitmbs.org/verify-certificate",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://boundless.iitmbs.org/verify-certificate",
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

export default function VerifyCertificateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
