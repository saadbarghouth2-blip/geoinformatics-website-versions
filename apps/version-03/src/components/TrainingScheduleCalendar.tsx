import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  MapPin,
  RotateCcw,
  Ticket,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  SCHEDULE_REFERENCE_TODAY,
  UPCOMING_TRAINING_SESSIONS,
  type LiveDeliveryFormat,
  type LiveSessionType,
  type LiveTrainingSession,
} from "../data/trainingScheduleData";
import { TRAINING_CATEGORY_TABS, type TrainingCourseCategory } from "../data/coursesData";
import {
  SCHEDULE_STORAGE_KEY,
  WAITLIST_STORAGE_KEY,
  buildBookingReference,
  buildCalendarMonthGrid,
  computeScheduleTotals,
  formatDateRangeLabel,
  getAvailableSeats,
  getReservedCountForSession,
  getSeatAvailabilityStatus,
  getSessionsInMonth,
  getUpcomingMonths,
  validateSeatReservation,
  type SeatReservationRecord,
} from "../utils/trainingScheduleHelpers";
import {
  SectionHeader,
  SectionParallaxBackdrop,
  SpringCountValue,
} from "./ScrollPrimitives";
import ModalPortal from "./ModalPortal";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const SESSION_TYPES: ("All" | LiveSessionType)[] = [
  "All",
  "Workshop",
  "Bootcamp",
  "Cohort",
];
const DELIVERY_FORMATS: ("All" | LiveDeliveryFormat)[] = [
  "All",
  "Dokki Lab (In-Person)",
  "Live Online",
  "Hybrid",
];

function loadSavedReservations(): Record<string, SeatReservationRecord> {
  try {
    const raw = localStorage.getItem(SCHEDULE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function loadSavedWaitlist(): Record<string, string> {
  try {
    const raw = localStorage.getItem(WAITLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function getTypeAccentClasses(sessionType: LiveSessionType): string {
  switch (sessionType) {
    case "Workshop":
      return "text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 border-cyan-200 dark:border-cyan-800/70";
    case "Bootcamp":
      return "text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/70";
    case "Cohort":
      return "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/70";
  }
}

export default function TrainingScheduleCalendar({
  onInspectCourse,
}: {
  onInspectCourse: (courseId: string) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);

  const months = useMemo(
    () => getUpcomingMonths(UPCOMING_TRAINING_SESSIONS),
    []
  );

  const [activeMonthKey, setActiveMonthKey] = useState<string>(
    months[0]?.key || "2026-12"
  );
  const [selectedDayIso, setSelectedDayIso] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<"All" | LiveSessionType>("All");
  const [formatFilter, setFormatFilter] = useState<"All" | LiveDeliveryFormat>("All");
  const [categoryFilter, setCategoryFilter] = useState<"All" | TrainingCourseCategory>("All");

  const [reservations, setReservations] = useState<Record<string, SeatReservationRecord>>(
    loadSavedReservations
  );
  const [waitlistEntries, setWaitlistEntries] = useState<Record<string, string>>(
    loadSavedWaitlist
  );

  // Modal Reservation Dialog State
  const [modalSessionId, setModalSessionId] = useState<string | null>(null);
  const [attendeeName, setAttendeeName] = useState<string>("");
  const [attendeeEmail, setAttendeeEmail] = useState<string>("");
  const [organization, setOrganization] = useState<string>("");
  const [seatsRequested, setSeatsRequested] = useState<number>(1);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedRecord, setConfirmedRecord] = useState<SeatReservationRecord | null>(
    null
  );
  const [waitlistConfirmedEmail, setWaitlistConfirmedEmail] = useState<string | null>(
    null
  );

  useEffect(() => {
    try {
      localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(reservations));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [reservations]);

  useEffect(() => {
    try {
      localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(waitlistEntries));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [waitlistEntries]);

  const activeMonth = useMemo(
    () => months.find((m) => m.key === activeMonthKey) || months[0],
    [months, activeMonthKey]
  );

  const activeMonthIdx = months.findIndex((m) => m.key === activeMonth.key);

  const filteredSessions = useMemo(() => {
    return UPCOMING_TRAINING_SESSIONS.filter((s) => {
      const matchType = typeFilter === "All" || s.sessionType === typeFilter;
      const matchFormat = formatFilter === "All" || s.format === formatFilter;
      const matchCategory = categoryFilter === "All" || s.trackCategory === categoryFilter;
      return matchType && matchFormat && matchCategory;
    });
  }, [typeFilter, formatFilter, categoryFilter]);

  const monthSessions = useMemo(
    () =>
      getSessionsInMonth(filteredSessions, activeMonth.year, activeMonth.monthIndex),
    [filteredSessions, activeMonth.year, activeMonth.monthIndex]
  );

  const calendarCells = useMemo(
    () =>
      buildCalendarMonthGrid(
        activeMonth.year,
        activeMonth.monthIndex,
        monthSessions,
        SCHEDULE_REFERENCE_TODAY
      ),
    [activeMonth.year, activeMonth.monthIndex, monthSessions]
  );

  const rosterSessions = useMemo(() => {
    if (!selectedDayIso) return monthSessions;
    return monthSessions.filter(
      (s) => selectedDayIso >= s.startDate && selectedDayIso <= s.endDate
    );
  }, [monthSessions, selectedDayIso]);

  const totals = useMemo(
    () => computeScheduleTotals(filteredSessions, reservations),
    [filteredSessions, reservations]
  );

  const monthTotals = useMemo(
    () => computeScheduleTotals(monthSessions, reservations),
    [monthSessions, reservations]
  );

  const modalSession: LiveTrainingSession | null = useMemo(
    () => UPCOMING_TRAINING_SESSIONS.find((s) => s.id === modalSessionId) || null,
    [modalSessionId]
  );

  const hasActiveFilters =
    typeFilter !== "All" || formatFilter !== "All" || categoryFilter !== "All";

  const handleSelectMonth = (key: string) => {
    setActiveMonthKey(key);
    setSelectedDayIso(null);
  };

  const resetFilters = () => {
    setTypeFilter("All");
    setFormatFilter("All");
    setCategoryFilter("All");
    setSelectedDayIso(null);
  };

  const openReservationModal = (session: LiveTrainingSession) => {
    setModalSessionId(session.id);
    setSeatsRequested(1);
    setFormError(null);
    setConfirmedRecord(null);
    setWaitlistConfirmedEmail(null);
  };

  const closeReservationModal = () => {
    setModalSessionId(null);
    setFormError(null);
    setConfirmedRecord(null);
    setWaitlistConfirmedEmail(null);
  };

  const handleSubmitBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!modalSession) return;

    const currentReserved = getReservedCountForSession(modalSession.id, reservations);
    const available = getAvailableSeats(modalSession, currentReserved);
    const isSoldOut = available === 0;

    if (isSoldOut) {
      if (attendeeName.trim().length < 2) {
        setFormError("Please enter your full name for the priority waitlist.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendeeEmail.trim())) {
        setFormError("Please enter a valid work or academic email address.");
        return;
      }
      setWaitlistEntries((prev) => ({
        ...prev,
        [modalSession.id]: attendeeEmail.trim(),
      }));
      setWaitlistConfirmedEmail(attendeeEmail.trim());
      setFormError(null);
      return;
    }

    const validation = validateSeatReservation({
      fullName: attendeeName,
      email: attendeeEmail,
      seatsRequested,
      availableSeats: available,
    });

    if (!validation.valid) {
      setFormError(validation.error);
      return;
    }

    const nextRecord: SeatReservationRecord = {
      sessionId: modalSession.id,
      bookingRef: buildBookingReference(modalSession.code, Date.now()),
      seats: currentReserved + seatsRequested,
      attendeeName: attendeeName.trim(),
      attendeeEmail: attendeeEmail.trim(),
      organization: organization.trim() || "Independent Learner",
      reservedAt: new Date().toISOString(),
    };

    setReservations((prev) => ({
      ...prev,
      [modalSession.id]: nextRecord,
    }));
    setConfirmedRecord(nextRecord);
    setFormError(null);
  };

  const handleReleaseSeat = (sessionId: string) => {
    setReservations((prev) => {
      const next = { ...prev };
      delete next[sessionId];
      return next;
    });
  };

  return (
    <section
      id="live-schedule"
      ref={sectionRef}
      className="scroll-mt-24 relative overflow-x-clip py-14 md:py-20 bg-white dark:bg-blue-900 border-b border-slate-200 dark:border-slate-800/80"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="coordinate-wash"
        intensity={0.75}
        testId="training-schedule-parallax-backdrop"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Heading + Live Quantitative Seat Telemetry Strip */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
          <SectionHeader
            index="06C"
            category="Live Cohorts · Workshops · Intensive Bootcamps"
            title="Live Training Schedule &"
            highlight="Seat Availability"
            description="Browse confirmed dates across our Giza engineering labs and live cloud classrooms. Select any highlighted day or cohort to inspect remaining capacity and reserve seats."
          />

          {/* Compact Tabular Seat Availability Readout (Zero Box Nesting) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-blue-800/90 shrink-0 font-mono">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Matching Cohorts
              </div>
              <div
                data-testid="schedule-total-sessions"
                className="text-lg font-bold text-slate-950 dark:text-white tabular-nums"
              >
                <SpringCountValue value={totals.sessionCount} />
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Open Seats Left
              </div>
              <div
                data-testid="schedule-open-seats"
                className="text-lg font-bold text-blue-600 dark:text-cyan-400 tabular-nums"
              >
                <SpringCountValue value={totals.openSeatsTotal} />
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Filling Fast
              </div>
              <div className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                <SpringCountValue value={totals.fillingFastCount} />
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Your Reserved
              </div>
              <div
                data-testid="schedule-user-reserved"
                className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums"
              >
                <SpringCountValue value={totals.userReservedTotal} />
              </div>
            </div>
          </div>
        </div>

        {/* Multi-Facet Filter & Month Navigation Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          {/* Type & Format Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Filter by session type"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800"
            >
              {SESSION_TYPES.map((typeOption) => {
                const active = typeFilter === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setTypeFilter(typeOption);
                      setSelectedDayIso(null);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    {typeOption === "All" ? "All Types" : `${typeOption}s`}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="schedule-format-select" className="sr-only">
                Filter by delivery format
              </label>
              <select
                id="schedule-format-select"
                value={formatFilter}
                onChange={(e) => {
                  setFormatFilter(e.target.value as "All" | LiveDeliveryFormat);
                  setSelectedDayIso(null);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {DELIVERY_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt === "All" ? "All Delivery Formats" : fmt}
                  </option>
                ))}
              </select>

              <label htmlFor="schedule-track-select" className="sr-only">
                Filter by curriculum track
              </label>
              <select
                id="schedule-track-select"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value as "All" | TrainingCourseCategory);
                  setSelectedDayIso(null);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {TRAINING_CATEGORY_TABS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Tracks" : cat}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium text-blue-600 dark:text-cyan-400 hover:bg-blue-50 dark:hover:bg-blue-800 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Month Pagination Switcher */}
          <div className="flex items-center gap-1.5 self-start lg:self-auto">
            <button
              type="button"
              disabled={activeMonthIdx <= 0}
              onClick={() =>
                activeMonthIdx > 0 && handleSelectMonth(months[activeMonthIdx - 1].key)
              }
              aria-label="Previous schedule month"
              className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-blue-500 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              role="tablist"
              aria-label="Schedule months"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-blue-800 border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full"
            >
              {months.map((m) => {
                const isSelected = m.key === activeMonth.key;

                return (
                  <button
                    key={m.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectMonth(m.key)}
                    className={`relative px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <span>{m.label}</span>
                    <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true"/>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={activeMonthIdx >= months.length - 1}
              onClick={() =>
                activeMonthIdx < months.length - 1 &&
                handleSelectMonth(months[activeMonthIdx + 1].key)
              }
              aria-label="Next schedule month"
              className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-blue-500 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 12-Column Interactive Calendar Grid + Live Session Availability Roster */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Interactive Monthly Calendar Surface */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 overflow-hidden shadow-sm">
            {/* Month Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-blue-900/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CalendarIcon
                  className="w-4 h-4 text-blue-600 dark:text-cyan-400"
                  aria-hidden="true"
                />
                <h3 className="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white">
                  {activeMonth.fullLabel}
                </h3>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  ({monthSessions.length} session{monthSessions.length === 1 ? "" : "s"} ·{" "}
                  {monthTotals.openSeatsTotal} seats open)
                </span>
              </div>

              {/* Clean Status Legend */}
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-cyan-400" />
                  <span>Open</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>≤3 Left</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span>Waitlist</span>
                </span>
              </div>
            </div>

            {/* Weekday Header Row */}
            <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-blue-900/40 text-center">
              {WEEKDAY_LABELS.map((wd) => (
                <div
                  key={wd}
                  className="py-2 text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Monthly 7-Column Grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeMonth.key}-${typeFilter}-${formatFilter}-${categoryFilter}`}
                initial={{ opacity: 0.65, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.65, y: -4 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/80"
              >
                {calendarCells.map((cell) => {
                  const hasActive = cell.activeSessions.length > 0;
                  const isPinned = selectedDayIso === cell.isoDate;

                  // Primary session starting or running on this cell
                  const leadSession =
                    cell.startingSessions[0] || cell.activeSessions[0] || null;
                  const leadAvailable = leadSession
                    ? getAvailableSeats(
                        leadSession,
                        getReservedCountForSession(leadSession.id, reservations)
                      )
                    : 0;
                  const leadStatus = leadSession
                    ? getSeatAvailabilityStatus(leadAvailable, leadSession.totalSeats)
                    : "available";

                  const dotColor =
                    leadStatus === "sold_out"
                      ? "bg-rose-500"
                      : leadStatus === "low"
                      ? "bg-amber-500"
                      : "bg-blue-600 dark:bg-cyan-400";

                  const dayAriaLabel = leadSession
                    ? `${cell.isoDate} — ${cell.activeSessions.length} active session (${leadSession.title}, ${leadAvailable} seats open)`
                    : cell.isoDate;

                  return (
                    <button
                      key={cell.isoDate}
                      type="button"
                      disabled={!hasActive}
                      onClick={() =>
                        setSelectedDayIso((prev) =>
                          prev === cell.isoDate ? null : cell.isoDate
                        )
                      }
                      aria-label={dayAriaLabel}
                      aria-pressed={isPinned}
                      className={`relative min-h-[76px] sm:min-h-[92px] p-1.5 sm:p-2 text-left flex flex-col justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset ${
                        !cell.isCurrentMonth
                          ? "bg-slate-50/60 dark:bg-blue-900/50 text-slate-400 dark:text-slate-600 cursor-default"
                          : isPinned
                          ? "bg-blue-600/10 dark:bg-blue-500/20 ring-1 ring-inset ring-blue-600 dark:ring-cyan-400"
                          : hasActive
                          ? "bg-white dark:bg-blue-800 hover:bg-blue-50/70 dark:hover:bg-slate-800/70 cursor-pointer"
                          : "bg-white dark:bg-blue-800 cursor-default"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 w-full">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            cell.isToday
                              ? "inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-blue-600 text-white font-bold"
                              : cell.isCurrentMonth
                              ? hasActive
                                ? "font-bold text-slate-950 dark:text-white"
                                : "text-slate-500 dark:text-slate-400"
                              : "text-slate-300 dark:text-slate-700"
                          }`}
                        >
                          {cell.dayNumber}
                        </span>

                        {hasActive && (
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`}
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      {cell.startingSessions.length > 0 ? (
                        <div className="mt-1 space-y-0.5 w-full">
                          <div className="hidden sm:block text-[10px] font-semibold leading-tight text-slate-900 dark:text-slate-100 truncate">
                            {cell.startingSessions[0].code}
                          </div>
                          <div className="text-[10px] font-mono tabular-nums text-blue-600 dark:text-cyan-400 truncate">
                            {leadAvailable === 0 ? "Full" : `${leadAvailable} left`}
                          </div>
                        </div>
                      ) : hasActive && cell.isCurrentMonth ? (
                        <div className="mt-1 w-full">
                          <div
                            className={`h-1.5 rounded-full w-full ${
                              leadStatus === "sold_out"
                                ? "bg-rose-500/35"
                                : leadStatus === "low"
                                ? "bg-amber-500/45"
                                : "bg-blue-600/35 dark:bg-cyan-400/35"
                            }`}
                          />
                          <div className="hidden sm:block text-[9px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            In Progress
                          </div>
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right 5 Cols: Live Roster & Seat Availability Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-mono text-slate-600 dark:text-slate-300">
                {selectedDayIso
                  ? `Sessions running on ${selectedDayIso}`
                  : `${activeMonth.fullLabel} Lineup (${rosterSessions.length})`}
              </div>

              {selectedDayIso && (
                <button
                  type="button"
                  onClick={() => setSelectedDayIso(null)}
                  className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
                >
                  Show All in {activeMonth.label}
                </button>
              )}
            </div>

            {rosterSessions.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-blue-800 p-7 text-center space-y-3">
                <div className="font-display font-semibold text-base text-slate-950 dark:text-white">
                  No workshops or bootcamps match this view
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Switch to another upcoming month or clear your active delivery/track filters.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                  >
                    Reset Schedule Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3.5">
                {rosterSessions.map((session) => {
                  const userReserved = getReservedCountForSession(
                    session.id,
                    reservations
                  );
                  const waitlistedEmail = waitlistEntries[session.id];
                  const available = getAvailableSeats(session, userReserved);
                  const status = getSeatAvailabilityStatus(
                    available,
                    session.totalSeats
                  );
                  const filledPercent = Math.min(
                    100,
                    Math.round(
                      ((session.totalSeats - available) / session.totalSeats) * 100
                    )
                  );

                  return (
                    <article
                      key={session.id}
                      data-testid={`session-card-${session.id}`}
                      className={`rounded-xl border p-4 sm:p-5 space-y-3.5 transition-colors ${
                        userReserved > 0
                          ? "border-emerald-500/70 bg-emerald-50/30 dark:bg-emerald-950/15"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 hover:border-blue-500/50"
                      }`}
                    >
                      {/* Top Meta Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-mono font-semibold ${getTypeAccentClasses(
                              session.sessionType
                            )}`}
                          >
                            {session.sessionType}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {session.code} · {session.trackCategory}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                          {session.format === "Live Online" ? (
                            <Video className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
                          ) : (
                            <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
                          )}
                          <span>{session.locationLabel}</span>
                        </span>
                      </div>

                      {/* Title & Brief */}
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-base text-slate-950 dark:text-white leading-snug">
                          {session.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {session.summary}
                        </p>
                      </div>

                      {/* Date + Time Row */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarIcon className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
                          <span>{formatDateRangeLabel(session.startDate, session.endDate)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                          <span>{session.timeWindow}</span>
                        </span>
                      </div>

                      {/* Live Seat Availability Gauge */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                            <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <span>Seat Availability</span>
                          </span>
                          <span
                            data-testid={`seat-counter-${session.id}`}
                            className={`font-mono font-bold tabular-nums ${
                              status === "sold_out"
                                ? "text-rose-600 dark:text-rose-400"
                                : status === "low"
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-blue-600 dark:text-cyan-400"
                            }`}
                          >
                            {available === 0
                              ? `0 / ${session.totalSeats} seats left · Full`
                              : `${available} / ${session.totalSeats} seats left`}
                          </span>
                        </div>

                        <div
                          aria-hidden="true"
                          className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                        >
                          <motion.div
                            initial={false}
                            animate={{ width: `${filledPercent}%` }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className={`h-full rounded-full ${
                              status === "sold_out"
                                ? "bg-rose-500"
                                : status === "low"
                                ? "bg-amber-500"
                                : "bg-blue-600 dark:bg-cyan-400"
                            }`}
                          />
                        </div>
                      </div>

                      {/* Actions Footer */}
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectCourse(session.courseId)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-400 whitespace-nowrap"
                        >
                          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View Course Syllabus</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {userReserved > 0 && (
                            <>
                              <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Reserved ({userReserved})</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleReleaseSeat(session.id)}
                                aria-label={`Release reservation for ${session.title}`}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                              >
                                Release
                              </button>
                            </>
                          )}

                          {available > 0 ? (
                            <button
                              type="button"
                              onClick={() => openReservationModal(session)}
                              aria-label={`Reserve seat for ${session.title}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap transition-colors"
                            >
                              <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{userReserved > 0 ? "Add Seat" : "Reserve Seat"}</span>
                            </button>
                          ) : waitlistedEmail ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                              <span>On Waitlist</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openReservationModal(session)}
                              aria-label={`Join waitlist for ${session.title}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 hover:border-rose-500 text-rose-700 dark:text-rose-300 text-xs font-semibold whitespace-nowrap transition-colors"
                            >
                              <span>Join Waitlist</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Seat Reservation / Waitlist Modal */}
      <ModalPortal isOpen={Boolean(modalSession)} onClose={closeReservationModal}>
        {modalSession && (() => {
          const userReserved = getReservedCountForSession(modalSession.id, reservations);
          const available = getAvailableSeats(modalSession, userReserved);
          const maxSelectable = Math.min(4, available);
          const isSoldOut = available === 0;

          return (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="seat-reservation-title"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-blue-600 dark:text-cyan-400">
                    {modalSession.code} · {modalSession.sessionType} ·{" "}
                    {formatDateRangeLabel(modalSession.startDate, modalSession.endDate)}
                  </div>
                  <h3
                    id="seat-reservation-title"
                    className="font-display font-bold text-lg text-slate-950 dark:text-white mt-0.5"
                  >
                    {isSoldOut ? "Join Priority Cohort Waitlist" : "Reserve Live Cohort Seat"}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {modalSession.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeReservationModal}
                  aria-label="Close reservation dialog"
                  className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-500 hover:text-slate-950 dark:hover:text-white shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {confirmedRecord ? (
                <div className="p-6 space-y-5">
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-display font-bold text-base">
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      <span>Seat Reservation Confirmed</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      Held {confirmedRecord.seats} seat{confirmedRecord.seats === 1 ? "" : "s"} for{" "}
                      <strong>{confirmedRecord.attendeeName}</strong> ({confirmedRecord.attendeeEmail}).
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-300 border-t border-emerald-200/70 dark:border-emerald-800/50">
                      <span>Ref: {confirmedRecord.bookingRef}</span>
                      <span>
                        Remaining Cohort Capacity: {available} / {modalSession.totalSeats}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={closeReservationModal}
                      className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : waitlistConfirmedEmail ? (
                <div className="p-6 space-y-5">
                  <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/70 space-y-2">
                    <div className="flex items-center gap-2 text-blue-700 dark:text-cyan-300 font-display font-bold text-base">
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      <span>Added to Priority Waitlist</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      We registered <strong>{waitlistConfirmedEmail}</strong> for{" "}
                      {modalSession.code}. If a seat opens up or a second section is added, our Dokki Academy desk will notify you first.
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={closeReservationModal}
                      className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitBooking} noValidate className="p-6 space-y-4">
                  {/* Live capacity snapshot inside modal */}
                  <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500 dark:text-slate-400">
                      {modalSession.locationLabel} · {modalSession.timeWindow}
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        isSoldOut
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-blue-600 dark:text-cyan-400"
                      }`}
                    >
                      {available} / {modalSession.totalSeats} seats left
                    </span>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="px-3.5 py-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-medium"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="reserve-full-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      Full Name
                    </label>
                    <input
                      id="reserve-full-name"
                      type="text"
                      required
                      value={attendeeName}
                      onChange={(e) => setAttendeeName(e.target.value)}
                      placeholder="Dr. Karim Mansour"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="reserve-email"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                      >
                        Work or Academic Email
                      </label>
                      <input
                        id="reserve-email"
                        type="email"
                        required
                        value={attendeeEmail}
                        onChange={(e) => setAttendeeEmail(e.target.value)}
                        placeholder="name@organization.org"
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    {!isSoldOut && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="reserve-seats-count"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                        >
                          Seats to Hold
                        </label>
                        <select
                          id="reserve-seats-count"
                          value={seatsRequested}
                          onChange={(e) => setSeatsRequested(Number(e.target.value))}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          {Array.from({ length: maxSelectable }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? "Seat" : "Seats"}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="reserve-organization"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      Organization / University (Optional)
                    </label>
                    <input
                      id="reserve-organization"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Ministry, Engineering Authority, or University"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={closeReservationModal}
                      className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
                    >
                      <span>{isSoldOut ? "Confirm Waitlist Request" : "Confirm Seat Hold"}</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          );
        })()}
      </ModalPortal>
    </section>
  );
}
