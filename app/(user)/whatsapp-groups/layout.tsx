import type { Metadata } from "next";

const TITLE = "WhatsApp Groups & Travel Communities | Boundless";
const DESCRIPTION =
  "Join state-wise and city-wise WhatsApp travel communities for IITM BS students organized by Boundless Travel Society.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://boundless.iitmbs.org/whatsapp-groups",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://boundless.iitmbs.org/whatsapp-groups",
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

export default function WhatsAppGroupsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
