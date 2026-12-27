import type { CareerPathProfile, TrainingCourse } from "../data/coursesData";
import { getCoursesForCareerPath } from "../data/coursesData";

export interface CareerPathSummary {
  courses: TrainingCourse[];
  totalHours: number;
  totalDays: number;
  topTools: string[];
  capstoneCount: number;
}

export interface CourseProgressionLinks {
  prerequisites: TrainingCourse[];
  unlocks: TrainingCourse[];
}

export function computeCareerPathSummary(
  courses: TrainingCourse[],
  pathId: CareerPathProfile["id"]
): CareerPathSummary {
  const ordered = getCoursesForCareerPath(courses, pathId);
  let totalHours = 0;
  let totalDays = 0;
  let capstoneCount = 0;
  const toolSet = new Set<string>();

  for (const c of ordered) {
    if (typeof c.trainingHours === "number") totalHours += c.trainingHours;
    if (typeof c.durationDays === "number") totalDays += c.durationDays;
    if (c.practicalProject) capstoneCount += 1;
    for (const tool of c.tools) {
      for (const token of tool.split("·")) {
        const clean = token.trim();
        if (clean) toolSet.add(clean);
      }
    }
  }

  return {
    courses: ordered,
    totalHours,
    totalDays,
    topTools: Array.from(toolSet).slice(0, 8),
    capstoneCount,
  };
}

function matchesPrerequisiteTitle(prereqText: string, candidate: TrainingCourse): boolean {
  const hay = prereqText.toLowerCase();
  const titleNeedle = candidate.title
    .toLowerCase()
    .replace(/\s*\([^)]*\)/g, "")
    .trim();
  return titleNeedle.length >= 6 && hay.includes(titleNeedle);
}

export function getCourseProgressionLinks(
  courses: TrainingCourse[],
  courseId: string
): CourseProgressionLinks {
  const current = courses.find((c) => c.id === courseId);
  if (!current) {
    return { prerequisites: [], unlocks: [] };
  }

  const prerequisites = courses.filter(
    (candidate) =>
      candidate.id !== current.id &&
      current.prerequisites.some((req) => matchesPrerequisiteTitle(req, candidate))
  );

  const unlocks = courses.filter(
    (candidate) =>
      candidate.id !== current.id &&
      candidate.prerequisites.some((req) => matchesPrerequisiteTitle(req, current))
  );

  return { prerequisites, unlocks };
}
