import type { TrainingCourseCategory } from "./coursesData";

export type LiveSessionType = "Workshop" | "Bootcamp" | "Cohort";
export type LiveDeliveryFormat = "Dokki Lab (In-Person)" | "Live Online" | "Hybrid";

export interface LiveTrainingSession {
  id: string;
  code: string;
  courseId: string;
  title: string;
  trackCategory: TrainingCourseCategory;
  sessionType: LiveSessionType;
  format: LiveDeliveryFormat;
  locationLabel: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  timeWindow: string;
  instructorDesk: string;
  totalSeats: number;
  bookedSeats: number;
  summary: string;
  deliverableTag: string;
}

export const SCHEDULE_REFERENCE_TODAY = "2026-12-11";

export const UPCOMING_TRAINING_SESSIONS: LiveTrainingSession[] = [
  {
    id: "ws-2026-12-qgis-dem",
    code: "WS-1201",
    courseId: "qgis-open-source",
    title: "QGIS DEM & Watershed Modeling Intensive",
    trackCategory: "GIS",
    sessionType: "Workshop",
    format: "Dokki Lab (In-Person)",
    locationLabel: "Dokki Lab B · Giza",
    startDate: "2026-12-15",
    endDate: "2026-12-16",
    timeWindow: "10:00 – 15:30 EET",
    instructorDesk: "Terrain & Open-Source GIS Desk",
    totalSeats: 16,
    bookedSeats: 11,
    summary:
      "Hands-on 2-day hydrology lab covering DEM sink-fill conditioning, Strahler stream ordering, and AHP site-suitability weighting in QGIS 3.40.",
    deliverableTag: "Watershed Delineation & AHP Package",
  },
  {
    id: "bc-2026-12-python-geoai",
    code: "BC-1202",
    courseId: "python-gis-data-science-automation",
    title: "Python GeoPandas & Rasterio Automation Bootcamp",
    trackCategory: "Web & Automation",
    sessionType: "Bootcamp",
    format: "Live Online",
    locationLabel: "Live Cloud Lab · EET (UTC+2)",
    startDate: "2026-12-19",
    endDate: "2026-12-23",
    timeWindow: "18:00 – 21:00 EET",
    instructorDesk: "GeoAI & Python Engineering Desk",
    totalSeats: 20,
    bookedSeats: 18,
    summary:
      "Five-evening coding bootcamp transforming manual shapefile workflows into reproducible GeoPandas, Rasterio, and Folium automation scripts.",
    deliverableTag: "Automated Python ETL Pipeline",
  },
  {
    id: "ws-2026-12-sar-marine",
    code: "WS-1203",
    courseId: "sar-oil-spill-detection",
    title: "Sentinel-1 SAR Oil-Spill Signature Workshop",
    trackCategory: "Remote Sensing",
    sessionType: "Workshop",
    format: "Hybrid",
    locationLabel: "Dokki Lab + Remote Stream",
    startDate: "2026-12-27",
    endDate: "2026-12-28",
    timeWindow: "11:00 – 16:00 EET",
    instructorDesk: "Active Microwave & Radar Desk",
    totalSeats: 12,
    bookedSeats: 12,
    summary:
      "Calibration, Lee speckle filtering, and dark-spot look-alike separation on dual-pol Sentinel-1 GRD scenes in ESA SNAP.",
    deliverableTag: "SAR Drift & ESI Impact Map",
  },
  {
    id: "ch-2027-01-gis-core",
    code: "CH-0101",
    courseId: "gis-core-techniques",
    title: "GIS Core Techniques & Cartography Cohort",
    trackCategory: "GIS",
    sessionType: "Cohort",
    format: "Dokki Lab (In-Person)",
    locationLabel: "Dokki Lab A · Giza",
    startDate: "2027-01-05",
    endDate: "2027-01-09",
    timeWindow: "10:00 – 14:30 EET",
    instructorDesk: "Foundational Cartography Faculty",
    totalSeats: 18,
    bookedSeats: 9,
    summary:
      "Five-day flagship cohort building clean File Geodatabases, coordinate transformations, topology snapping, and print-ready thematic maps.",
    deliverableTag: "Municipal Geodatabase + Map Atlas",
  },
  {
    id: "bc-2027-01-gee-cloud",
    code: "BC-0102",
    courseId: "cloud-earth-observation-gee",
    title: "Google Earth Engine Planetary Analytics Bootcamp",
    trackCategory: "Remote Sensing",
    sessionType: "Bootcamp",
    format: "Live Online",
    locationLabel: "GEE Cloud Classroom · EET",
    startDate: "2027-01-12",
    endDate: "2027-01-16",
    timeWindow: "17:30 – 20:30 EET",
    instructorDesk: "Cloud Earth Observation Desk",
    totalSeats: 24,
    bookedSeats: 16,
    summary:
      "Process multi-year Sentinel-2 and Landsat archives in GEE JavaScript & Python APIs for drought indices and land-cover time series.",
    deliverableTag: "Published GEE Change App",
  },
  {
    id: "ws-2027-01-spatial-qaqc",
    code: "WS-0103",
    courseId: "spatial-analysis-qa-qc",
    title: "Geodatabase Topology & QA/QC Gate Workshop",
    trackCategory: "GIS",
    sessionType: "Workshop",
    format: "Hybrid",
    locationLabel: "Dokki Lab + Remote Stream",
    startDate: "2027-01-21",
    endDate: "2027-01-22",
    timeWindow: "10:00 – 15:30 EET",
    instructorDesk: "ISO 19157 Spatial QA Desk",
    totalSeats: 14,
    bookedSeats: 12,
    summary:
      "Configure enterprise topology rule sets, Attribute Rules validation, and automated QA error remediation tables in ArcGIS Pro.",
    deliverableTag: "ISO 19157 Audit Sign-off Report",
  },
  {
    id: "ch-2027-01-electricity",
    code: "CH-0104",
    courseId: "gis-electricity-fundamentals",
    title: "Electrical Distribution GIS & CAD Migration Cohort",
    trackCategory: "Specialist Courses",
    sessionType: "Cohort",
    format: "Dokki Lab (In-Person)",
    locationLabel: "Utility Engineering Lab · Giza",
    startDate: "2027-01-25",
    endDate: "2027-01-29",
    timeWindow: "10:00 – 14:30 EET",
    instructorDesk: "Power Grid & Utilities Desk",
    totalSeats: 16,
    bookedSeats: 7,
    summary:
      "Hands-on utility modeling covering substation feeders, CAD-to-GIS schema mapping, feeder trace QA/QC, and conceptual Utility Network architecture.",
    deliverableTag: "MV/LV Distribution Network Schema",
  },
  {
    id: "bc-2027-02-agol-webgis",
    code: "BC-0201",
    courseId: "web-gis-arcgis-online",
    title: "ArcGIS Online Web GIS & Field Apps Bootcamp",
    trackCategory: "Web & Automation",
    sessionType: "Bootcamp",
    format: "Hybrid",
    locationLabel: "Dokki Lab + Remote Stream",
    startDate: "2027-02-02",
    endDate: "2027-02-05",
    timeWindow: "16:00 – 20:00 EET",
    instructorDesk: "Enterprise Web GIS Desk",
    totalSeats: 18,
    bookedSeats: 8,
    summary:
      "End-to-end hosted feature service deployment wired into Survey123 forms, Field Maps offline sync, and executive Operations Dashboards.",
    deliverableTag: "Live Field-to-Dashboard Suite",
  },
  {
    id: "ws-2027-02-rs-fusion",
    code: "WS-0202",
    courseId: "advanced-digital-image-processing",
    title: "Multispectral Radiometric Calibration & Fusion Lab",
    trackCategory: "Remote Sensing",
    sessionType: "Workshop",
    format: "Live Online",
    locationLabel: "Live Cloud Lab · EET (UTC+2)",
    startDate: "2027-02-11",
    endDate: "2027-02-12",
    timeWindow: "14:00 – 18:30 EET",
    instructorDesk: "Optical Image Processing Desk",
    totalSeats: 16,
    bookedSeats: 6,
    summary:
      "Atmospheric compensation, pan-sharpening evaluation, change-vector detection, and seamless orthomosaic color balancing.",
    deliverableTag: "Calibrated Surface Reflectance Mosaic",
  },
  {
    id: "ch-2027-02-modelbuilder",
    code: "CH-0203",
    courseId: "gis-workflow-automation-modelbuilder",
    title: "ArcGIS Pro ModelBuilder Automation Cohort",
    trackCategory: "Web & Automation",
    sessionType: "Cohort",
    format: "Dokki Lab (In-Person)",
    locationLabel: "Dokki Lab A · Giza",
    startDate: "2027-02-16",
    endDate: "2027-02-22",
    timeWindow: "10:00 – 14:00 EET",
    instructorDesk: "Geoprocessing Automation Faculty",
    totalSeats: 14,
    bookedSeats: 5,
    summary:
      "Seven-day deep dive into parameterized ModelBuilder tools, feature/workspace iterators, inline variable substitution, and branching.",
    deliverableTag: "Reusable Toolbox (.atbx)",
  },
  {
    id: "bc-2027-03-rs-gis-sync",
    code: "BC-0301",
    courseId: "remote-sensing-geospatial-integration",
    title: "EO Imagery-to-Vector Integration Bootcamp",
    trackCategory: "Remote Sensing",
    sessionType: "Bootcamp",
    format: "Hybrid",
    locationLabel: "Dokki Lab + Remote Stream",
    startDate: "2027-03-07",
    endDate: "2027-03-10",
    timeWindow: "10:00 – 15:00 EET",
    instructorDesk: "EO & GIS Integration Desk",
    totalSeats: 20,
    bookedSeats: 4,
    summary:
      "Bridge satellite classification outputs directly with vector parcels through accuracy kappa matrices and clean polygon generalization.",
    deliverableTag: "Verified Land-Cover Atlas",
  },
  {
    id: "ws-2027-03-uiux-gis",
    code: "WS-0302",
    courseId: "ui-ux-gis-web-mapping",
    title: "Spatial UI/UX & Operational Map Design Workshop",
    trackCategory: "Specialist Courses",
    sessionType: "Workshop",
    format: "Live Online",
    locationLabel: "Design Studio Stream · EET",
    startDate: "2027-03-18",
    endDate: "2027-03-19",
    timeWindow: "17:00 – 20:30 EET",
    instructorDesk: "Cartographic UI/UX Practice",
    totalSeats: 22,
    bookedSeats: 19,
    summary:
      "Early preview workshop covering high-density layer switchers, map viewport telemetry HUDs, and accessible dark/light basemap systems.",
    deliverableTag: "Interactive Map UI Kit",
  },
];
