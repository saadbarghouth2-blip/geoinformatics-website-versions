import React from "react";

interface GlyphProps {
  className?: string;
}

const COURSE_MARKS: Record<string, React.ReactNode> = {
  "gis-core-techniques": <><path d="m5 24 15-7 15 7-15 8z" fill="currentColor" fillOpacity=".13"/><path d="m5 30 15 7 15-7"/><path d="M27 12c0 5-7 12-7 12S13 17 13 12a7 7 0 1 1 14 0Z" fill="currentColor" fillOpacity=".2"/><circle cx="20" cy="12" r="2.3"/></>,
  "spatial-analysis-qa-qc": <><rect x="5" y="20" width="5" height="12" rx="1" fill="currentColor" fillOpacity=".2"/><rect x="14" y="9" width="5" height="23" rx="1" fill="currentColor" fillOpacity=".13"/><circle cx="27" cy="22" r="7" fill="currentColor" fillOpacity=".15"/><path d="m32 27 5 6M24 22l2 2 4-4"/></>,
  "applied-qgis-spatial-management": <><rect x="5" y="5" width="30" height="30" rx="5" fill="currentColor" fillOpacity=".1"/><path d="M9 27c7-16 12 7 22-12M9 18c7-14 12 5 22-7M10 33c9-13 12 1 21-10"/><circle cx="22" cy="18" r="3" fill="currentColor" fillOpacity=".25"/></>,
  "remote-sensing-geospatial-integration": <><g transform="rotate(-35 20 18)"><rect x="14" y="11" width="12" height="14" rx="2" fill="currentColor" fillOpacity=".2"/><path d="M5 12h9v12H5zM26 12h9v12h-9z" fill="currentColor" fillOpacity=".1"/><path d="M9.5 12v12M30.5 12v12M20 7v4"/></g><path d="M16 30c2 2 5 3 8 2M12 34c4 3 9 4 14 2"/></>,
  "advanced-digital-image-processing": <><path d="M9 8h25v23H9z" fill="currentColor" fillOpacity=".08"/><rect x="4" y="13" width="25" height="23" rx="3" fill="currentColor" fillOpacity=".2"/><path d="m5 31 7-8 6 6 4-4 7 7"/><circle cx="22" cy="20" r="2" fill="currentColor" stroke="none"/></>,
  "sar-oil-spill-detection": <><circle cx="20" cy="19" r="14" fill="currentColor" fillOpacity=".1"/><path d="M20 19V5a14 14 0 0 1 12 7Z" fill="currentColor" fillOpacity=".22"/><path d="M20 10a9 9 0 1 0 9 9M20 19l12-7M7 36h26"/><path d="M14 24c3-2 8-1 9 1s-2 4-5 4-6-3-4-5Z" fill="currentColor" fillOpacity=".25"/></>,
  "cloud-gis-google-earth-engine": <><circle cx="17" cy="25" r="11" fill="currentColor" fillOpacity=".12"/><path d="M6 25h22M17 14c-5 6-5 16 0 22 5-6 5-16 0-22"/><path d="M23 17h10a5 5 0 0 0 0-10 6 6 0 0 0-11-2 6 6 0 0 0 1 12Z" fill="currentColor" fillOpacity=".2"/></>,
  "web-gis-arcgis-online": <><rect x="4" y="6" width="32" height="24" rx="3" fill="currentColor" fillOpacity=".1"/><path d="M4 12h32M14 36h12M20 30v6"/><path d="M10 17h8v8h-8z" fill="currentColor" fillOpacity=".2"/><path d="M23 18h7M23 23h5"/><circle cx="8" cy="9" r=".8" fill="currentColor" stroke="none"/></>,
  "gis-workflow-automation-modelbuilder": <><path d="M20 12v8M9 20h22M9 20v7M31 20v7"/><rect x="14" y="3" width="12" height="10" rx="2" fill="currentColor" fillOpacity=".22"/><rect x="3" y="27" width="12" height="10" rx="2" fill="currentColor" fillOpacity=".1"/><rect x="25" y="27" width="12" height="10" rx="2" fill="currentColor" fillOpacity=".1"/><path d="m17 8 2 2 4-4"/></>,
  "python-gis-data-science-automation": <><rect x="4" y="6" width="32" height="28" rx="4" fill="currentColor" fillOpacity=".1"/><path d="M4 13h32M14 19l-5 5 5 5M26 19l5 5-5 5M22 18l-4 12"/><path d="M9 9.5h3"/></>,
  "gis-electricity-fundamentals": <><path d="m20 4-9 32h18z" fill="currentColor" fillOpacity=".13"/><path d="M6 14h28M9 22h22M13 31l14-9M27 31l-14-9M8 36h24"/><path d="M9 14v4M31 14v4M20 4v7"/></>,
  "ui-ux-gis-web-mapping": <><rect x="4" y="5" width="32" height="27" rx="3" fill="currentColor" fillOpacity=".1"/><path d="M4 11h32M9 16h9v10H9z" fill="currentColor" fillOpacity=".12"/><path d="M23 17h7M23 22h5"/><path d="m24 25 10 5-5 2-2 5z" fill="currentColor" fillOpacity=".3"/></>,
};

export function CourseTrackGlyph({ courseId, className = "w-6 h-6" }: { courseId: string; className?: string }) {
  return <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{COURSE_MARKS[courseId] || COURSE_MARKS["gis-core-techniques"]}</svg>;
}

export function CareerRoleGlyph({
  roleId,
  className = "w-6 h-6",
}: {
  roleId: string;
  className?: string;
}) {
  switch (roleId) {
    case "gis-specialist":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <circle cx="11.5" cy="9" r="3.8" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M4.5 22c0-3.5 3.1-5.8 7-5.8 1.5 0 2.9.4 4 1"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="20" cy="19.5" r="3.5" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M20 14.5v1.3M20 23.2v1.3M15 19.5h1.3M23.7 19.5H25"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "gis-analyst":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="4.5" width="21" height="15" rx="2" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M8.5 15.5v-4M13.5 15.5V9M18.5 15.5v-6M10 23.5h8M14 19.5v4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "remote-sensing-analyst":
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <rect
            x="11"
            y="10.5"
            width="6"
            height="7"
            rx="1"
            transform="rotate(-45 14 14)"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="m9.5 9.5-4-4-2.5 2.5 4 4M18.5 18.5l4 4 2.5-2.5-4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M5 20c2 2 4.5 3.2 7.2 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 3.5 17 10l7 .8-5.2 4.8 1.5 7-6.3-3.5-6.3 3.5 1.5-7L4 10.8 11 10l3-6.5Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function PhilosophyPillarGlyph({
  pillarIndex,
  className = "w-5 h-5",
}: {
  pillarIndex: number;
  className?: string;
} & Partial<GlyphProps>) {
  if (pillarIndex === 0) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M3 7.5 12 4l9 3.5-9 3.5-9-3.5Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 9.5v5.8c0 1.8 2.5 3.2 5.5 3.2s5.5-1.4 5.5-3.2V9.5M21 7.5v6.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (pillarIndex === 1) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="6" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.65" />
        <circle cx="18" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.65" />
        <circle cx="6" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.65" />
        <path
          d="M8.4 6.8 15.6 11M15.6 13 8.4 17.2"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="4" width="17" height="12" rx="2" stroke="currentColor" strokeWidth="1.65" />
      <path
        d="M7 10.5h3l1.5-2.5 2 5 1.5-2.5h2M8.5 20h7M12 16v4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Four recognizable subject marks in the same duotone geometric language. */
export function AcademyTrackMark({ track, className = "w-12 h-12" }: { track: string; className?: string }) {
  const id = track === "GIS" ? "gis-core-techniques" : track === "Remote Sensing" ? "remote-sensing-geospatial-integration" : track === "Web & Automation" ? "gis-workflow-automation-modelbuilder" : "gis-electricity-fundamentals";
  return <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><g transform="translate(4 4)">{COURSE_MARKS[id]}</g></svg>;
}
