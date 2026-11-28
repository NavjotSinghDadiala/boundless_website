import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";
import {
  CACHE_KEYS,
  CACHE_TTLS,
  getCache,
  setCache,
} from "@/lib/cache/redisCache";
import {
  getMemberSlug,
  normalizeTeamMember,
  slugifyMemberName,
  type TeamMemberRecord,
} from "@/lib/teamProfiles";
import {
  findPreviewProfileForSlug,
  PREVIEW_FALLBACK_MEMBERS,
} from "@/data/memberProfilePreviews";
import MemberProfileTemplate from "@/components/team/MemberProfileTemplate";

export const dynamic = "force-dynamic";

/**
 * Strictly read-only public team member lookup by slug, backed by Upstash Redis cache
 * (`boundless:v1:team:profile:{slug}`, TTL 1800s) with fail-open Firestore fallback.
 * Wrapped in React `cache()` to deduplicate generateMetadata + Page calls per request.
 *
 * 1. Checks Redis cache (`boundless:v1:team:profile:{slug}`).
 * 2. On MISS or Redis error: queries `team_members` by explicit `slug` field first,
 *    then safe read-time fallback for legacy records without `slug`.
 * 3. Caches only valid public member records (never caches `null` or private/auth data).
 * 4. Returns null for unknown slugs -> triggers Next.js notFound().
 */
const resolveMemberBySlug = cache(async (rawSlug: string): Promise<TeamMemberRecord | null> => {
  const slug = slugifyMemberName(decodeURIComponent(rawSlug || ""));
  if (!slug) return null;

  const cacheKey = CACHE_KEYS.teamProfile(slug);

  // 1. Read-through from shared Redis cache (fails open to null on miss/error)
  const cachedMember = await getCache<TeamMemberRecord>(cacheKey);
  if (cachedMember && cachedMember.id && cachedMember.name) {
    return cachedMember;
  }

  let resolved: TeamMemberRecord | null = null;

  try {
    // 2. Direct indexed Firestore query by explicit `slug` field (avoids full-collection scan)
    const bySlugSnap = await adminDb
      .collection("team_members")
      .where("slug", "==", slug)
      .limit(1)
      .get();

    if (!bySlugSnap.empty) {
      const doc = bySlugSnap.docs[0];
      const member = normalizeTeamMember(doc.id, doc.data() || {});
      if (!member.profile) {
        const preview = findPreviewProfileForSlug(member.slug);
        if (preview) member.profile = preview;
      }
      resolved = member;
    } else {
      // 3. Safe read-time fallback: match normalized name for legacy records without `slug` field
      const allSnap = await adminDb.collection("team_members").get();
      for (const doc of allSnap.docs) {
        const data = doc.data() || {};
        const candidateSlug = getMemberSlug({
          slug: data.slug,
          name: data.name,
          id: doc.id,
        });
        if (candidateSlug === slug || doc.id === rawSlug) {
          const member = normalizeTeamMember(doc.id, data);
          if (!member.profile) {
            const preview = findPreviewProfileForSlug(member.slug);
            if (preview) member.profile = preview;
          }
          resolved = member;
          break;
        }
      }
    }
  } catch (error) {
    console.error("Error resolving team member by slug:", error);
  }

  if (resolved) {
    // Best-effort write to Redis; never fails the request if Redis errors
    await setCache(cacheKey, resolved, CACHE_TTLS.TEAM).catch(() => {});
    return resolved;
  }

  // 4. Local preview fallback (zero Firestore writes, not cached in Redis)
  if (PREVIEW_FALLBACK_MEMBERS[slug]) {
    return PREVIEW_FALLBACK_MEMBERS[slug];
  }

  return null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = await resolveMemberBySlug(slug);

  if (!member) {
    return {
      title: "Member Not Found | Boundless Travel Society",
      description: "Explore the core team behind Boundless Travel Society, IIT Madras BS.",
    };
  }

  const displayRole = member.profile?.currentPosition || member.role;
  const description =
    member.profile?.yearbookQuote ||
    `${member.name} — ${displayRole} at Boundless Travel Society, IIT Madras BS.`;

  const canonicalUrl = `https://boundless.iitmbs.org/team-members/${member.slug}`;

  return {
    title: `${member.name} — ${displayRole} | Boundless Travel Society`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${member.name} | Boundless Travel Society`,
      description,
      url: canonicalUrl,
      type: "profile",
      images: member.image ? [{ url: member.image }] : ["/Logo Bound.png"],
    },
  };
}

export default async function TeamMemberProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = await resolveMemberBySlug(slug);

  if (!member) {
    notFound();
  }

  return <MemberProfileTemplate member={member} />;
}
