/**
 * Shared client & pure helper for determining whether announced upcoming trips exist.
 *
 * Source of truth: GET /api/trip (Firestore `trips` collection backed by
 * in-memory tripCache + Upstash Redis static metadata + live status fields).
 *
 * Rules:
 * - Uses the existing canonical active-trip fields (`!isCompleted && !finalRosterSaved`)
 *   and defensively excludes explicit draft/unpublished/cancelled statuses if present.
 * - NEVER uses `totalSeats`, `totalJoined`, or remaining seat availability as a
 *   visibility condition (a fully booked announced trip remains visible).
 * - Deduplicates concurrent /api/trip fetches across Header and page components.
 * - Zero hashing.
 */

export interface TripEligibilityCandidate {
  id?: string;
  isCompleted?: boolean;
  finalRosterSaved?: boolean;
  isPublished?: boolean;
  published?: boolean;
  isDraft?: boolean;
  isCancelled?: boolean;
  isCanceled?: boolean;
  status?: string | null;
  totalSeats?: number;
  totalJoined?: number;
  registrationOpen?: boolean;
  [key: string]: any;
}

const INACTIVE_STATUSES = new Set([
  "completed",
  "cancelled",
  "canceled",
  "draft",
  "unpublished",
  "archived",
]);

/**
 * Returns true if the trip is an announced, active upcoming trip.
 * Does NOT depend on seat capacity or remaining seats.
 */
export function isEligibleUpcomingTrip(trip: TripEligibilityCandidate | null | undefined): boolean {
  if (!trip || typeof trip !== "object") return false;
  if (trip.isCompleted === true) return false;
  if (trip.finalRosterSaved === true) return false;
  if (trip.isPublished === false || trip.published === false) return false;
  if (trip.isDraft === true) return false;
  if (trip.isCancelled === true || trip.isCanceled === true) return false;

  if (typeof trip.status === "string" && trip.status.trim()) {
    if (INACTIVE_STATUSES.has(trip.status.trim().toLowerCase())) {
      return false;
    }
  }

  return true;
}

export function getEligibleUpcomingTrips<T extends TripEligibilityCandidate>(
  trips: readonly T[] | null | undefined
): T[] {
  if (!Array.isArray(trips)) return [];
  return trips.filter((t) => isEligibleUpcomingTrip(t));
}

export function hasEligibleUpcomingTrips(
  trips: readonly TripEligibilityCandidate[] | null | undefined
): boolean {
  return getEligibleUpcomingTrips(trips).length > 0;
}

const CLIENT_CACHE_TTL_MS = 30_000;

let cachedTrips: TripEligibilityCandidate[] | null = null;
let cachedAtMs = 0;
let inFlightRequest: Promise<TripEligibilityCandidate[]> | null = null;

export function resetUpcomingTripsClientCache(): void {
  cachedTrips = null;
  cachedAtMs = 0;
  inFlightRequest = null;
}

/**
 * Fetches all trips from /api/trip (deduplicated + short-TTL cached in-memory)
 * and returns only eligible announced upcoming trips.
 * Fails safely to [] on error so UI never stays stuck loading.
 */
export async function fetchEligibleUpcomingTrips<
  T extends TripEligibilityCandidate = TripEligibilityCandidate,
>(options?: { forceRefresh?: boolean; fetchImpl?: typeof fetch }): Promise<T[]> {
  const forceRefresh = Boolean(options?.forceRefresh);
  const fetchFn = options?.fetchImpl || fetch;
  const now = Date.now();

  if (!forceRefresh && cachedTrips !== null && now - cachedAtMs < CLIENT_CACHE_TTL_MS) {
    return cachedTrips as T[];
  }

  if (!forceRefresh && inFlightRequest) {
    return (await inFlightRequest) as T[];
  }

  const req = (async () => {
    try {
      const res = await fetchFn("/api/trip");
      if (!res.ok) {
        return [];
      }
      const data = await res.json();
      const eligible = getEligibleUpcomingTrips<TripEligibilityCandidate>(data?.trips);
      cachedTrips = eligible;
      cachedAtMs = Date.now();
      return eligible;
    } catch {
      return [];
    } finally {
      inFlightRequest = null;
    }
  })();

  inFlightRequest = req;
  return (await req) as T[];
}
