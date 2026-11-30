import { adminDb } from "@/lib/firebase-admin";
import {
  CACHE_KEYS,
  CACHE_TTLS,
  getOrSetCacheWithMeta,
} from "@/lib/cache/redisCache";

export interface TeamMemberApiRecord {
  id: string;
  name?: string;
  slug?: string;
  role?: string;
  image?: string;
  type?: string;
  term?: string;
  sortOrder?: number;
  departmentTeam?: Array<{ id: string; name: string }>;
  profile?: Record<string, any> | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  [key: string]: any;
}

/**
 * Shared server-side loader for the complete normalized `team_members` dataset.
 * Uses the canonical `CACHE_KEYS.TEAM_ALL` (`boundless:v1:team:all`) Redis cache
 * with fail-open Firestore fallback. Reused by both `/api/team-members` and SSR
 * `/team-members` so the Firestore query and cached payload shape are never duplicated.
 */
export async function getAllTeamMembersWithMeta(options?: {
  onCacheMissBeforeQuery?: () => Promise<void>;
}): Promise<{
  members: TeamMemberApiRecord[];
  cacheStatus: "HIT" | "MISS" | "BYPASS";
}> {
  const { data: members, cacheStatus } = await getOrSetCacheWithMeta<TeamMemberApiRecord[]>(
    CACHE_KEYS.TEAM_ALL,
    CACHE_TTLS.TEAM,
    async () => {
      if (options?.onCacheMissBeforeQuery) {
        await options.onCacheMissBeforeQuery();
      }

      const querySnapshot = await adminDb
        .collection("team_members")
        .orderBy("sortOrder", "asc")
        .get();

      const list: TeamMemberApiRecord[] = querySnapshot.docs.map((d) => {
        const raw = d.data() || {};
        return {
          id: d.id,
          ...raw,
          createdAt: raw.createdAt?.toDate
            ? raw.createdAt.toDate().toISOString()
            : (raw.createdAt ?? null),
          updatedAt: raw.updatedAt?.toDate
            ? raw.updatedAt.toDate().toISOString()
            : (raw.updatedAt ?? null),
        };
      });

      list.sort((a, b) => {
        const orderA = typeof a.sortOrder === "number" ? a.sortOrder : Number(a.sortOrder) || 0;
        const orderB = typeof b.sortOrder === "number" ? b.sortOrder : Number(b.sortOrder) || 0;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        const timeA = new Date(a.createdAt || 0).getTime();
        const timeB = new Date(b.createdAt || 0).getTime();
        return timeB - timeA;
      });

      return list;
    }
  );

  return {
    members: Array.isArray(members) ? members : [],
    cacheStatus,
  };
}

export async function getAllTeamMembers(): Promise<TeamMemberApiRecord[]> {
  try {
    const { members } = await getAllTeamMembersWithMeta();
    return members;
  } catch (err) {
    console.error("[TeamMembersSSR] Failed to load team members:", err);
    return [];
  }
}
