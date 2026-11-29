import type { Metadata } from "next";
import React from "react";
import BoundlessExperienceSection from "@/components/3d/BoundlessExperienceSection";
import Hero from "@/components/Hero1";
import TripsPlanned from "@/components/tripsPlanned";
import Gallery from "@/components/Gallery";
import Prev from "@/components/Prev";
import Section from "@/components/Section";
import CityMeetup from "@/components/cityMeetup";
import Proud from "@/components/Proud";
import About from "@/components/About";
import AmazingTeam from "@/components/AmazingTeam";
import MountainFooterTransition from "@/components/MountainFooterTransition";

const HOMEPAGE_TITLE = "Boundless | IITM BS Travel Society";
const HOMEPAGE_DESCRIPTION =
  "Discover India with Boundless, the IITM BS Travel Society. Explore student-led adventures, upcoming trips, mountain treks and travel experiences across India.";

export const metadata: Metadata = {
  title: HOMEPAGE_TITLE,
  description: HOMEPAGE_DESCRIPTION,
  alternates: {
    canonical: "https://boundless.iitmbs.org",
  },
  openGraph: {
    title: HOMEPAGE_TITLE,
    description: HOMEPAGE_DESCRIPTION,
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
    title: HOMEPAGE_TITLE,
    description: HOMEPAGE_DESCRIPTION,
    images: ["/Logo Bound.png"],
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://boundless.iitmbs.org/#organization",
      name: "Boundless — IITM BS Travel Society",
      alternateName: ["Boundless", "Boundless Travel Society"],
      url: "https://boundless.iitmbs.org",
      logo: {
        "@type": "ImageObject",
        url: "https://boundless.iitmbs.org/Logo%20Bound.png",
      },
      email: "boundless.club@study.iitm.ac.in",
      description: HOMEPAGE_DESCRIPTION,
      sameAs: [
        "https://www.linkedin.com/company/boundless-iitm-bs-travel-club/",
        "https://youtube.com/@boundlesstravelclub",
        "https://www.instagram.com/boundless_iitmbs",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://boundless.iitmbs.org/#website",
      url: "https://boundless.iitmbs.org",
      name: "Boundless | IITM BS Travel Society",
      alternateName: "Boundless Travel Society",
      description: HOMEPAGE_DESCRIPTION,
      publisher: {
        "@id": "https://boundless.iitmbs.org/#organization",
      },
    },
    {
      "@type": "ItemList",
      "@id": "https://boundless.iitmbs.org/#sitenavigation",
      name: "Boundless Key Sections",
      itemListElement: [
        {
          "@type": "SiteNavigationElement",
          position: 1,
          name: "Upcoming Trips & Registration",
          url: "https://boundless.iitmbs.org/trip-registration",
        },
        {
          "@type": "SiteNavigationElement",
          position: 2,
          name: "Previous Trips",
          url: "https://boundless.iitmbs.org/previous-trips",
        },
        {
          "@type": "SiteNavigationElement",
          position: 3,
          name: "Our Team",
          url: "https://boundless.iitmbs.org/team-members",
        },
        {
          "@type": "SiteNavigationElement",
          position: 4,
          name: "City Meetups",
          url: "https://boundless.iitmbs.org/city-meetups",
        },
        {
          "@type": "SiteNavigationElement",
          position: 5,
          name: "Verify Certificate",
          url: "https://boundless.iitmbs.org/verify-certificate",
        },
        {
          "@type": "SiteNavigationElement",
          position: 6,
          name: "WhatsApp Groups",
          url: "https://boundless.iitmbs.org/whatsapp-groups",
        },
      ],
    },
  ],
};

export default function BoundlessTravelSociety() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      {/* 3D Immersive Spatial Continuum & Virtual Scroll Journey */}
      <BoundlessExperienceSection />

      {/* Semantic Content Sections (Managed seamlessly by Document Scroll & Lenis) */}
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 relative z-10 shadow-2xl">
        {/* Organic flowing scalloped/arched boundary emerging smoothly from the dark cosmic section */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-0 right-0 bottom-full -mb-[2px] w-full overflow-hidden leading-none"
        >
          <svg
            viewBox="0 0 1440 110"
            preserveAspectRatio="none"
            className="block w-full h-[46px] sm:h-[62px] md:h-[78px] lg:h-[92px]"
            style={{ filter: "drop-shadow(0 -8px 20px rgba(4, 2, 7, 0.45))" }}
          >
            <path
              d="M0,78 C60,78 72,22 144,22 C216,22 228,78 288,78 C348,78 360,22 432,22 C504,22 516,78 576,78 C636,78 648,22 720,22 C792,22 804,78 864,78 C924,78 936,22 1008,22 C1080,22 1092,78 1152,78 C1212,78 1224,22 1296,22 C1368,22 1380,78 1440,78 L1440,112 L0,112 Z"
              fill="#fffbeb"
            />
          </svg>
        </div>

        <Hero />

        <div id="upcoming-trips">
          <TripsPlanned />
        </div>
        <div id="gallery">
          <Gallery />
        </div>
        <div id="previous-trips">
          <Prev />
        </div>
        <div id="city-meetups">
          <Section
            svgFill="#FAE0BE"
            sectionHeading="City Meetups"
            headingStyle="text-brown"
          >
            <CityMeetup />
          </Section>
        </div>
        <div id="stats">
          <Proud />
        </div>
        <div id="about">
          <About />
        </div>
        <div id="team">
          <AmazingTeam />
        </div>
        <div>
          <MountainFooterTransition />
        </div>
      </div>
    </>
  );
}
