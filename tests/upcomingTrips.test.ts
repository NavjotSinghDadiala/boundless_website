import assert from "node:assert/strict";
import test from "node:test";
import {
  fetchEligibleUpcomingTrips,
  getEligibleUpcomingTrips,
  hasEligibleUpcomingTrips,
  isEligibleUpcomingTrip,
  resetUpcomingTripsClientCache,
} from "../lib/upcomingTrips";

test("1. Zero announced upcoming trips -> hidden", () => {
  assert.equal(hasEligibleUpcomingTrips([]), false);
  assert.equal(hasEligibleUpcomingTrips(null), false);
  assert.equal(hasEligibleUpcomingTrips(undefined), false);
});

test("2. One announced upcoming trip -> visible", () => {
  const trips = [
    { id: "t1", name: "Spiti Expedition", isCompleted: false, finalRosterSaved: false, registrationOpen: true },
  ];
  assert.equal(hasEligibleUpcomingTrips(trips), true);
  assert.equal(getEligibleUpcomingTrips(trips).length, 1);
});

test("3. Multiple announced upcoming trips -> visible", () => {
  const trips = [
    { id: "t1", name: "Spiti Expedition", isCompleted: false, finalRosterSaved: false },
    { id: "t2", name: "Meghalaya Trek", isCompleted: false, finalRosterSaved: false },
    { id: "t3", name: "Old Trip", isCompleted: true, finalRosterSaved: true },
  ];
  assert.equal(hasEligibleUpcomingTrips(trips), true);
  assert.equal(getEligibleUpcomingTrips(trips).length, 2);
});

test("4. Only completed trips -> hidden", () => {
  const trips = [
    { id: "t1", isCompleted: true, finalRosterSaved: false },
    { id: "t2", isCompleted: false, finalRosterSaved: true },
    { id: "t3", isCompleted: true, finalRosterSaved: true },
    { id: "t4", status: "completed" },
  ];
  assert.equal(hasEligibleUpcomingTrips(trips), false);
});

test("5. Only draft, unpublished, or cancelled trips -> hidden", () => {
  const trips = [
    { id: "t1", isDraft: true },
    { id: "t2", isPublished: false },
    { id: "t3", published: false },
    { id: "t4", isCancelled: true },
    { id: "t5", status: "draft" },
    { id: "t6", status: "unpublished" },
    { id: "t7", status: "cancelled" },
  ];
  assert.equal(hasEligibleUpcomingTrips(trips), false);
});

test("6. Fully booked but still announced upcoming trip -> visible (ignores totalSeats/totalJoined)", () => {
  const fullyBooked = {
    id: "t-full",
    name: "Kedarkantha Winter Trek",
    isCompleted: false,
    finalRosterSaved: false,
    registrationOpen: true,
    totalSeats: 30,
    totalJoined: 30,
  };
  assert.equal(isEligibleUpcomingTrip(fullyBooked), true);
  assert.equal(hasEligibleUpcomingTrips([fullyBooked]), true);
});

test("7 & 8. Automatic updates: new trip published -> visible; cancelled/completed -> hidden", async () => {
  resetUpcomingTripsClientCache();

  let serverTrips: any[] = [
    { id: "t-old", isCompleted: true, finalRosterSaved: true },
  ];
  let fetchCalls = 0;
  const mockFetch = (async () => {
    fetchCalls += 1;
    return {
      ok: true,
      json: async () => ({ trips: serverTrips }),
    };
  }) as unknown as typeof fetch;

  // Initially 0 eligible trips
  const initial = await fetchEligibleUpcomingTrips({ fetchImpl: mockFetch });
  assert.equal(initial.length, 0);
  assert.equal(fetchCalls, 1);

  // Deduplicated repeat read within TTL reuses cache without extra fetch
  const cached = await fetchEligibleUpcomingTrips({ fetchImpl: mockFetch });
  assert.equal(cached.length, 0);
  assert.equal(fetchCalls, 1);

  // Admin publishes a new upcoming trip -> forceRefresh sees it immediately
  serverTrips = [
    ...serverTrips,
    { id: "t-new", name: "Ladakh 2026", isCompleted: false, finalRosterSaved: false },
  ];
  const afterPublish = await fetchEligibleUpcomingTrips({
    forceRefresh: true,
    fetchImpl: mockFetch,
  });
  assert.equal(afterPublish.length, 1);
  assert.equal(afterPublish[0].id, "t-new");

  // Trip is later cancelled/completed -> visibility hides again
  serverTrips = [
    { id: "t-old", isCompleted: true, finalRosterSaved: true },
    { id: "t-new", name: "Ladakh 2026", isCompleted: true, finalRosterSaved: false },
  ];
  const afterCancel = await fetchEligibleUpcomingTrips({
    forceRefresh: true,
    fetchImpl: mockFetch,
  });
  assert.equal(afterCancel.length, 0);

  resetUpcomingTripsClientCache();
});

test("9. API error or empty response fails safely to [] (never leaves UI stuck loading)", async () => {
  resetUpcomingTripsClientCache();

  const failingFetch = (async () => {
    throw new Error("Network unavailable");
  }) as unknown as typeof fetch;

  const res = await fetchEligibleUpcomingTrips({ fetchImpl: failingFetch });
  assert.deepEqual(res, []);

  resetUpcomingTripsClientCache();
});
