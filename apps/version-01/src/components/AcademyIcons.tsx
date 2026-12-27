import React from "react";

interface GlyphProps {
  className?: string;
}

export function CourseTrackGlyph({
  courseId,
  className = "w-6 h-6",
}: {
  courseId: string;
  className?: string;
}) {
  switch (courseId) {
    case "gis-core-techniques":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 4c-3.3 0-6 2.6-6 5.9 0 4.4 6 10.6 6 10.6s6-6.2 6-10.6C22 6.6 19.3 4 16 4Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="9.8" r="2" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M6 19.5 16 24.5l10-5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 24 16 29l10-5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "spatial-analysis-qa-qc":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M6 25V16M11.5 25V10M17 25V13.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="21" cy="18.5" r="5.5" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="m25 22.5 3.5 3.5M19 18.5h4M21 16.5v4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );

    case "applied-qgis-spatial-management":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 4.5 27 10.5 16 16.5 5 10.5 16 4.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M5 16 16 22l11-6"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5 21.5 16 27.5l11-6"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="10.5" r="1.5" fill="currentColor" />
        </svg>
      );

    case "remote-sensing-geospatial-integration":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect
            x="13"
            y="12.5"
            width="6"
            height="7"
            rx="1"
            transform="rotate(-45 16 16)"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="m10.5 10.5-4.5-4.5-3 3 4.5 4.5M21.5 21.5l4.5 4.5 3-3-4.5-4.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M9 21.5c1.2 2.4 3.4 4.1 6 4.7M6 24.5c2 3.3 5.4 5.5 9.4 6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case "advanced-digital-image-processing":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="24" height="20" rx="2.5" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M4 21.5 11.5 14l5.5 5.5 4-4 7 6.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="21.5" cy="11.5" r="2.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 3v3M14.5 4.5h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case "sar-oil-spill-detection":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="15" cy="15.5" r="9.5" stroke="currentColor" strokeWidth="1.65" />
          <circle cx="15" cy="15.5" r="5.2" stroke="currentColor" strokeWidth="1.65" />
          <circle cx="15" cy="15.5" r="1.6" fill="currentColor" />
          <path
            d="M15 15.5 24 6.5M5 26.5h22"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );

    case "cloud-gis-google-earth-engine":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="14" cy="18" r="8.5" stroke="currentColor" strokeWidth="1.65" />
          <path
            d="M5.8 18h16.4M14 9.5c2.6 2.4 2.6 14.6 0 17M14 9.5c-2.6 2.4-2.6 14.6 0 17"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path
            d="M19.5 12h6.8a3.2 3.2 0 0 0 .3-6.4 4.5 4.5 0 0 0-8.7-1.1A3.4 3.4 0 0 0 19.5 12Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "web-gis-arcgis-online":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="5.5" width="24" height="17" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <path d="M11 26.5h10M16 22.5v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="16" cy="14" r="5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M11 14h10M16 9c1.6 1.5 1.6 8.5 0 10" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      );

    case "gis-workflow-automation-modelbuilder":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="12.5" y="4" width="7" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.7" />
          <rect x="4.5" y="21.5" width="7" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.7" />
          <rect x="20.5" y="21.5" width="7" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M16 9.5v5.5M8 15h16M8 15v6.5M24 15v6.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case "python-gis-data-science-automation":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="6" width="24" height="20" rx="2.5" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="m11.5 12-4 4 4 4M20.5 12l4 4-4 4M17.5 11l-3 10"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "gis-electricity-fundamentals":
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M16 4 9.5 27.5M16 4l6.5 23.5M6.5 11.5h19M8 17h16M10.5 22.5l11-5.5M21.5 22.5l-11-5.5M7 27.5h18"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "ui-ux-gis-web-mapping":
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="5.5" width="24" height="17" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <path d="M12 26.5h8M16 22.5v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <rect x="7.5" y="9.5" width="6.5" height="9" rx="1" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M17.5 11.5h6.5M17.5 15h4.5M17.5 18.5h6.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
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
