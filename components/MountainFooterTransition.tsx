import { Mail, Linkedin, Youtube, Instagram, ArrowUpRight } from "lucide-react";

const SOCIAL_LINKS = [
  {
    name: "Email",
    sublabel: "boundless.club@study.iitm.ac.in",
    href: "mailto:boundless.club@study.iitm.ac.in",
    ariaLabel: "Email Boundless Travel Society at boundless.club@study.iitm.ac.in",
    icon: Mail,
    external: false,
  },
  {
    name: "LinkedIn",
    sublabel: "Boundless IITM BS",
    href: "https://www.linkedin.com/company/boundless-iitm-bs-travel-club/",
    ariaLabel: "Visit Boundless Travel Society on LinkedIn",
    icon: Linkedin,
    external: true,
  },
  {
    name: "YouTube",
    sublabel: "@boundlesstravelclub",
    href: "https://youtube.com/@boundlesstravelclub?si=CpWZufQvCLX-UKKI",
    ariaLabel: "Watch Boundless Travel Society on YouTube",
    icon: Youtube,
    external: true,
  },
  {
    name: "Instagram",
    sublabel: "@boundless_iitmbs",
    href: "https://www.instagram.com/boundless_iitmbs?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
    ariaLabel: "Follow Boundless Travel Society on Instagram",
    icon: Instagram,
    external: true,
  },
] as const;

export default function MountainFooterTransition() {
  return (
    <section
      aria-label="Stay Connected"
      className="relative -mt-px w-full overflow-hidden min-h-[460px] sm:min-h-[500px] md:min-h-0 flex flex-col justify-end md:block"
    >
      {/* Boundless mountain artwork — full cover on narrow mobile, natural 1676:939 aspect ratio on md+ */}
      <img
        src="/Boundless-mountain-path-footer.webp"
        alt="Boundless mountain pathway"
        width={1676}
        height={939}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center md:static md:block md:h-auto md:w-full md:object-contain"
      />

      {/* Organic flowing wave transition from warm yellow (#FFE878) -> cream -> mountain sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 w-full leading-none"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block w-full h-[54px] sm:h-[72px] md:h-[92px] lg:h-[112px]"
        >
          {/* Soft cream intermediate wave feathering into the sky */}
          <path
            d="M0,0 L1440,0 L1440,68 C1320,108 1200,32 1080,68 C960,104 840,36 720,72 C600,108 480,32 360,68 C240,104 120,38 0,74 Z"
            fill="#FFF9ED"
            fillOpacity="0.72"
          />
          {/* Primary warm yellow wave continuing seamlessly from Amazing Team */}
          <path
            d="M0,0 L1440,0 L1440,44 C1310,82 1190,12 1060,48 C930,84 810,16 680,50 C550,84 430,14 300,48 C180,80 80,22 0,48 Z"
            fill="#FFE878"
          />
        </svg>
        <div
          className="h-12 sm:h-16 md:h-20 w-full -mt-4"
          style={{
            background:
              "linear-gradient(to bottom, rgba(255,249,237,0.45) 0%, transparent 100%)",
          }}
        />
      </div>

      {/* Subtle lower readability wash so links and heading remain crisp over the lower mountain path */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-60 sm:h-64 md:h-56 lg:h-64"
        style={{
          background:
            "linear-gradient(to top, rgba(255,249,237,0.88) 0%, rgba(255,249,237,0.52) 55%, transparent 100%)",
        }}
      />

      {/* Overlay positioned in the bottom half of the mountain artwork: Links -> Heading -> Decorative Line */}
      <div className="relative z-20 px-4 pt-48 pb-7 sm:px-6 sm:pt-56 sm:pb-8 md:absolute md:inset-x-0 md:bottom-0 md:pt-0 md:pb-7 lg:pb-10">
        <div className="mx-auto max-w-4xl text-center">
          {/* 1. Four official social & contact links */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
            {SOCIAL_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  aria-label={item.ariaLabel}
                  {...(item.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group flex min-w-0 items-center gap-2.5 rounded-2xl border border-[#3B001B]/15 bg-[#FFF9ED]/90 px-3 py-2.5 text-[#3B001B] shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3B001B] hover:bg-[#3B001B] hover:text-[#FFF9ED] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B001B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF9ED] sm:gap-3 sm:px-3.5 sm:py-3"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#3B001B] text-[#FFE878] transition-colors duration-200 group-hover:bg-[#FFE878] group-hover:text-[#3B001B] sm:h-9 sm:w-9">
                    <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block text-xs font-bold leading-tight sm:text-sm">
                      {item.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-[#3B001B]/70 transition-colors duration-200 group-hover:text-[#FFF9ED]/80 sm:text-[11px]">
                      {item.sublabel}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="hidden h-3.5 w-3.5 shrink-0 text-[#3B001B]/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FFE878] sm:block"
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </div>

          {/* 2. Single Stay Connected heading */}
          <h2 className="mt-5 text-2xl font-black tracking-tight text-[#3B001B] drop-shadow-[0_1px_2px_rgba(255,249,237,0.9)] sm:mt-6 sm:text-3xl">
            Stay Connected
          </h2>

          {/* 3. Small subtle decorative horizontal line */}
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-[2px] w-14 rounded-full bg-[#3B001B]/55"
          />
        </div>
      </div>
    </section>
  );
}
