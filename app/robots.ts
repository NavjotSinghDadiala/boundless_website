import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/admin-login",
          "/admin-verify",
          "/secret",
          "/secret/",
          "/api/",
          "/coordinator",
          "/my-trips",
          "/profile",
        ],
      },
    ],
    sitemap: "https://boundless.iitmbs.org/sitemap.xml",
  };
}
