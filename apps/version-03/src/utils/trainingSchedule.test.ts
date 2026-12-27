import test from "node:test";
import assert from "node:assert/strict";
import {
  SCHEDULE_REFERENCE_TODAY,
  UPCOMING_TRAINING_SESSIONS,
} from "../data/trainingScheduleData.ts";
import {
  buildCalendarMonthGrid,
  computeScheduleTotals,
  filterTrainingSessions,
  formatDateRangeLabel,
  getAvailableSeats,
  getSeatAvailabilityStatus,
  getSessionsInMonth,
  getUpcomingMonths,
  validateSeatReservation,
  type SeatReservationRecord,
} from "./trainingScheduleHelpers.ts";

test("UPCOMING_TRAINING_SESSIONS spans Dec 2026 through Mar 2027 with valid seat budgets", () => {
  assert.ok(UPCOMING_TRAINING_SESSIONS.length >= 10);
  const months = getUpcomingMonths(UPCOMING_TRAINING_SESSIONS);
  assert.deepEqual(
    months.map((m) => m.key),
    ["2026-12", "2027-01", "2027-02", "2027-03"]
  );

  for (const session of UPCOMING_TRAINING_SESSIONS) {
    assert.ok(session.totalSeats >= 10);
    assert.ok(session.bookedSeats >= 0 && session.bookedSeats <= session.totalSeats);
    assert.ok(session.startDate <= session.endDate);
  }
});

test("buildCalendarMonthGrid builds aligned 7-column grid and maps active multi-day sessions", () => {
  const decSessions = getSessionsInMonth(UPCOMING_TRAINING_SESSIONS, 2026, 11);
  assert.equal(decSessions.length, 3);

  const grid = buildCalendarMonthGrid(2026, 11, decSessions, SCHEDULE_REFERENCE_TODAY);
  assert.equal(grid.length % 7, 0);

  const todayCell = grid.find((c) => c.isoDate === "2026-12-11");
  assert.ok(todayCell);
  assert.equal(todayCell.isToday, true);
  assert.equal(todayCell.isCurrentMonth, true);

  // Dec 15 starts ws-2026-12-qgis-dem and runs through Dec 16
  const dec15 = grid.find((c) => c.isoDate === "2026-12-15");
  const dec16 = grid.find((c) => c.isoDate === "2026-12-16");
  assert.equal(dec15?.startingSessions.length, 1);
  assert.equal(dec16?.startingSessions.length, 0);
  assert.equal(dec16?.activeSessions.length, 1);
  assert.equal(dec16?.activeSessions[0].id, "ws-2026-12-qgis-dem");
});

test("Seat availability calculations and status thresholds respond cleanly to user reservations", () => {
  const qgisWorkshop = UPCOMING_TRAINING_SESSIONS.find((s) => s.id === "ws-2026-12-qgis-dem")!;
  // totalSeats = 16, bookedSeats = 11 -> 5 open initially
  assert.equal(getAvailableSeats(qgisWorkshop, 0), 5);
  assert.equal(getSeatAvailabilityStatus(5, 16), "available");

  // Reserve 2 seats -> 3 left (<= 3 triggers low / filling fast)
  assert.equal(getAvailableSeats(qgisWorkshop, 2), 3);
  assert.equal(getSeatAvailabilityStatus(3, 16), "low");

  // Reserve all 5 -> 0 left -> sold_out
  assert.equal(getAvailableSeats(qgisWorkshop, 5), 0);
  assert.equal(getSeatAvailabilityStatus(0, 16), "sold_out");

  // Over-reserving clamps safely at 0
  assert.equal(getAvailableSeats(qgisWorkshop, 9), 0);
});

test("computeScheduleTotals reflects open seat decrements and user reservation totals", () => {
  const baseline = computeScheduleTotals(UPCOMING_TRAINING_SESSIONS, {});
  const reservation: Record<string, SeatReservationRecord> = {
    "ws-2026-12-qgis-dem": {
      sessionId: "ws-2026-12-qgis-dem",
      bookingRef: "GEO-WS-1201-1042",
      seats: 2,
      attendeeName: "Dr. Karim Mansour",
      attendeeEmail: "karim@geo.org",
      organization: "Nile Mapping Authority",
      reservedAt: "2026-12-11T12:00:00Z",
    },
  };
  const afterBooking = computeScheduleTotals(UPCOMING_TRAINING_SESSIONS, reservation);
  assert.equal(afterBooking.openSeatsTotal, baseline.openSeatsTotal - 2);
  assert.equal(afterBooking.userReservedTotal, 2);
});

test("validateSeatReservation enforces attendee fields and remaining capacity bounds", () => {
  assert.equal(
    validateSeatReservation({
      fullName: "",
      email: "a@b.com",
      seatsRequested: 1,
      availableSeats: 4,
    }).valid,
    false
  );
  assert.equal(
    validateSeatReservation({
      fullName: "Nadia Salem",
      email: "invalid-email",
      seatsRequested: 1,
      availableSeats: 4,
    }).valid,
    false
  );
  assert.equal(
    validateSeatReservation({
      fullName: "Nadia Salem",
      email: "nadia@gis.eg",
      seatsRequested: 5,
      availableSeats: 4,
    }).valid,
    false
  );
  assert.equal(
    validateSeatReservation({
      fullName: "Nadia Salem",
      email: "nadia@gis.eg",
      seatsRequested: 2,
      availableSeats: 4,
    }).valid,
    true
  );
});

test("filterTrainingSessions & formatDateRangeLabel support multi-facet queries and clean date spans", () => {
  const bootcamps = filterTrainingSessions(UPCOMING_TRAINING_SESSIONS, {
    typeFilter: "Bootcamp",
    formatFilter: "All",
    categoryFilter: "All",
  });
  assert.ok(bootcamps.length >= 3);
  assert.ok(bootcamps.every((s) => s.sessionType === "Bootcamp"));

  const onlineRS = filterTrainingSessions(UPCOMING_TRAINING_SESSIONS, {
    typeFilter: "All",
    formatFilter: "Live Online",
    categoryFilter: "Remote Sensing",
  });
  assert.ok(onlineRS.length >= 1);
  assert.ok(onlineRS.every((s) => s.format === "Live Online" && s.trackCategory === "Remote Sensing"));

  assert.equal(formatDateRangeLabel("2026-12-15", "2026-12-16"), "Dec 15–16, 2026");
  assert.equal(formatDateRangeLabel("2027-01-30", "2027-02-02"), "Jan 30 – Feb 2, 2027");
});
