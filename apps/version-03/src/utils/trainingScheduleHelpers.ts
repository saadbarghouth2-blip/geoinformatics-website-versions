import type {
  LiveDeliveryFormat,
  LiveSessionType,
  LiveTrainingSession,
} from "../data/trainingScheduleData";
import type { TrainingCourseCategory } from "../data/coursesData";

export type SeatAvailabilityStatus = "available" | "low" | "sold_out";

export interface ScheduleMonthOption {
  key: string; // YYYY-MM
  year: number;
  monthIndex: number; // 0-11
  label: string; // e.g., "Dec 2026"
  fullLabel: string; // e.g., "December 2026"
  sessionCount: number;
}

export interface CalendarDayCell {
  isoDate: string; // YYYY-MM-DD
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  startingSessions: LiveTrainingSession[];
  activeSessions: LiveTrainingSession[];
}

export interface SessionFilterState {
  typeFilter: "All" | LiveSessionType;
  formatFilter: "All" | LiveDeliveryFormat;
  categoryFilter: "All" | TrainingCourseCategory;
}

export interface SeatReservationRecord {
  sessionId: string;
  bookingRef: string;
  seats: number;
  attendeeName: string;
  attendeeEmail: string;
  organization: string;
  reservedAt: string;
}

export interface SeatReservationInput {
  fullName: string;
  email: string;
  seatsRequested: number;
  availableSeats: number;
}

export type SeatReservationValidationResult =
  | { valid: true }
  | { valid: false; error: string };

export const SCHEDULE_STORAGE_KEY = "geoinformatics-schedule-reservations-v1";
export const WAITLIST_STORAGE_KEY = "geoinformatics-schedule-waitlist-v1";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function formatDateRangeLabel(startIso: string, endIso: string): string {
  const [sy, sm, sd] = startIso.split("-").map(Number);
  const [ey, em, ed] = endIso.split("-").map(Number);
  if (!sy || !sm || !sd) return startIso;

  const sMonth = SHORT_MONTHS[sm - 1] || "";
  const eMonth = SHORT_MONTHS[em - 1] || "";

  if (startIso === endIso) {
    return `${sMonth} ${sd}, ${sy}`;
  }
  if (sy === ey && sm === em) {
    return `${sMonth} ${sd}–${ed}, ${sy}`;
  }
  if (sy === ey) {
    return `${sMonth} ${sd} – ${eMonth} ${ed}, ${sy}`;
  }
  return `${sMonth} ${sd}, ${sy} – ${eMonth} ${ed}, ${ey}`;
}

export function getReservedCountForSession(
  sessionId: string,
  reservations: Record<string, SeatReservationRecord>
): number {
  return reservations[sessionId]?.seats ?? 0;
}

export function getAvailableSeats(
  session: LiveTrainingSession,
  userReservedSeats = 0
): number {
  return Math.max(0, session.totalSeats - (session.bookedSeats + Math.max(0, userReservedSeats)));
}

export function getSeatAvailabilityStatus(
  availableSeats: number,
  totalSeats: number
): SeatAvailabilityStatus {
  if (availableSeats <= 0) return "sold_out";
  if (availableSeats <= 3 || availableSeats / Math.max(1, totalSeats) <= 0.25) {
    return "low";
  }
  return "available";
}

export function getUpcomingMonths(
  sessions: LiveTrainingSession[]
): ScheduleMonthOption[] {
  const map = new Map<string, ScheduleMonthOption>();

  const sorted = [...sessions].sort((a, b) => a.startDate.localeCompare(b.startDate));
  for (const session of sorted) {
    const [yearStr, monthStr] = session.startDate.split("-");
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    const key = `${yearStr}-${monthStr}`;
    const existing = map.get(key);
    if (existing) {
      existing.sessionCount += 1;
    } else {
      map.set(key, {
        key,
        year,
        monthIndex,
        label: `${SHORT_MONTHS[monthIndex]} ${year}`,
        fullLabel: `${FULL_MONTHS[monthIndex]} ${year}`,
        sessionCount: 1,
      });
    }
  }

  return Array.from(map.values());
}

export function filterTrainingSessions(
  sessions: LiveTrainingSession[],
  filters: SessionFilterState
): LiveTrainingSession[] {
  return sessions.filter((s) => {
    const matchType = filters.typeFilter === "All" || s.sessionType === filters.typeFilter;
    const matchFormat = filters.formatFilter === "All" || s.format === filters.formatFilter;
    const matchCategory =
      filters.categoryFilter === "All" || s.trackCategory === filters.categoryFilter;
    return matchType && matchFormat && matchCategory;
  });
}

export function getSessionsInMonth(
  sessions: LiveTrainingSession[],
  year: number,
  monthIndex: number
): LiveTrainingSession[] {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  return sessions
    .filter((s) => s.startDate.startsWith(prefix) || s.endDate.startsWith(prefix))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function buildCalendarMonthGrid(
  year: number,
  monthIndex: number,
  sessions: LiveTrainingSession[],
  todayIso: string
): CalendarDayCell[] {
  const firstDayOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const firstWeekday = firstDayOfMonth.getUTCDay(); // 0 = Sun
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(Date.UTC(year, monthIndex, 1 - firstWeekday + i));
    const cYear = cellDate.getUTCFullYear();
    const cMonth = cellDate.getUTCMonth();
    const cDay = cellDate.getUTCDate();
    const isoDate = formatIsoDate(cYear, cMonth, cDay);

    const startingSessions = sessions.filter((s) => s.startDate === isoDate);
    const activeSessions = sessions.filter(
      (s) => isoDate >= s.startDate && isoDate <= s.endDate
    );

    cells.push({
      isoDate,
      dayNumber: cDay,
      isCurrentMonth: cYear === year && cMonth === monthIndex,
      isToday: isoDate === todayIso,
      startingSessions,
      activeSessions,
    });
  }

  return cells;
}

export function validateSeatReservation(
  input: SeatReservationInput
): SeatReservationValidationResult {
  const cleanName = input.fullName.trim();
  const cleanEmail = input.email.trim();

  if (cleanName.length < 2) {
    return { valid: false, error: "Please enter an attendee name (at least 2 characters)." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { valid: false, error: "Please enter a valid work or academic email address." };
  }
  if (!Number.isInteger(input.seatsRequested) || input.seatsRequested < 1) {
    return { valid: false, error: "Please select at least 1 seat to reserve." };
  }
  if (input.availableSeats <= 0) {
    return { valid: false, error: "This cohort is currently at full capacity." };
  }
  if (input.seatsRequested > input.availableSeats) {
    return {
      valid: false,
      error: `Only ${input.availableSeats} seat${input.availableSeats === 1 ? "" : "s"} remaining for this session.`,
    };
  }

  return { valid: true };
}

export function buildBookingReference(sessionCode: string, timestampMs: number): string {
  const suffix = String(timestampMs).slice(-4);
  return `GEO-${sessionCode}-${suffix}`;
}

export function computeScheduleTotals(
  sessions: LiveTrainingSession[],
  reservations: Record<string, SeatReservationRecord>
) {
  let openSeatsTotal = 0;
  let totalCapacity = 0;
  let userReservedTotal = 0;
  let fillingFastCount = 0;

  for (const s of sessions) {
    const reserved = getReservedCountForSession(s.id, reservations);
    const avail = getAvailableSeats(s, reserved);
    openSeatsTotal += avail;
    totalCapacity += s.totalSeats;
    userReservedTotal += reserved;
    if (getSeatAvailabilityStatus(avail, s.totalSeats) === "low") {
      fillingFastCount += 1;
    }
  }

  return {
    sessionCount: sessions.length,
    openSeatsTotal,
    totalCapacity,
    userReservedTotal,
    fillingFastCount,
  };
}
