import type { MetadataRoute } from "next";
import { adminDb } from "@/lib/firebase-admin";
import { CACHE_KEYS, CACHE_TTLS, getOrSetCache } from "@/lib/cache/redisCache";
import { getMemberSlug } from "@/lib/teamProfiles";

const BASE_URL = "https://boundless.iitmbs.org";

interface CachedTeamMemberDoc {
  id: string;
  name?: string;
  slug?: string;
  type?: string;
  createdAt?: string | { toDate?: () => Date } | null;
  updatedAt?: string | { toDate?: () => Date } | null;
}

function parseReliableDate(value: unknown): Date | undefined {
  if (!value) return undefined;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === "object" && value !== null && "toDate" in value) {
    const fn = (value as { toDate?: () => Date }).toDate;
    if (typeof fn === "function") {
      const d = fn();
      if (d instanceof Date && !Number.isNaN(d.getTime())) return d;
    }
  }
  if (typeof value === "string" || typeof value === "number") {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "monthly", priority: 1.0 },
    { url: `${BASE_URL}/city-meetups`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/whatsapp-groups`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/previous-trips`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/trip-registration`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/team-members`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/verify-certificate`, changeFrequency: "never", priority: 0.6 },
  ];

  const profileRoutes: MetadataRoute.Sitemap = [];

  try {
    // Use dedicated sitemap cache key (`boundless:v1:team:sitemap`) so partial
    // sitemap projections never overwrite the full `boundless:v1:team:all` API cache.
    const members = await getOrSetCache<CachedTeamMemberDoc[]>(
      CACHE_KEYS.TEAM_SITEMAP,
      CACHE_TTLS.TEAM,
      async () => {
        const snap = await adminDb
          .collection("team_members")
          .orderBy("sortOrder", "asc")
          .get();
        return snap.docs.map((d) => {
          const raw = d.data() || {};
          return {
            id: d.id,
            name: raw.name,
            slug: raw.slug,
            type: raw.type,
            createdAt: raw.createdAt?.toDate
              ? raw.createdAt.toDate().toISOString()
              : (raw.createdAt ?? null),
            updatedAt: raw.updatedAt?.toDate
              ? raw.updatedAt.toDate().toISOString()
              : (raw.updatedAt ?? null),
          };
        });
      }
    );

    const seenSlugs = new Set<string>();
    for (const member of Array.isArray(members) ? members : []) {
      if (member?.type !== "council" && member?.type !== "dept_head") continue;
      if (!member?.name || !String(member.name).trim()) continue;

      const slug = getMemberSlug({
        slug: member.slug,
        name: member.name,
        id: member.id,
      });
      if (!slug || seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);

      const lastModified =
        parseReliableDate(member.updatedAt) ?? parseReliableDate(member.createdAt);

      profileRoutes.push({
        url: `${BASE_URL}/team-members/${slug}`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch (err) {
    console.warn("[Sitemap] Failed to load team member profiles:", err);
  }

  return [...staticRoutes, ...profileRoutes];
}
