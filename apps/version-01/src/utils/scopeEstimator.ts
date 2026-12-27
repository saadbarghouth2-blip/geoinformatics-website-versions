export type ScopeSector = "corridor" | "urban" | "environment" | "coastal";
export type ScopeScale = "site" | "municipal" | "national";
export type ScopeDeliverable = "mapping" | "sdi" | "twin";

export interface ScopeSpecification {
  sectorLabel: string;
  scaleLabel: string;
  deliverableLabel: string;
  recommendedSensor: string;
  spatialResolution: string;
  crsDatum: string;
  deliveryFormats: string[];
  qaStandard: string;
  estimatedDuration: string;
  crewComposition: string;
  recommendedServiceTitle: string;
  briefSummary: string;
}

const SECTOR_META: Record<
  ScopeSector,
  {
    label: string;
    crs: string;
    baseSensor: Record<ScopeDeliverable, string>;
    formats: Record<ScopeDeliverable, string[]>;
    service: Record<ScopeDeliverable, string>;
  }
> = {
  corridor: {
    label: "National Transport Corridor",
    crs: "WGS 84 / UTM Zone 36N (EPSG:32636)",
    baseSensor: {
      mapping: "UAV RTK/PPK Photogrammetry + Geodetic Total Station",
      sdi: "Mobile Mapping LiDAR + Enterprise Geodatabase Sync",
      twin: "Corridor Airborne LiDAR + BIM Civil 3D / IFC Bridge Integration",
    },
    formats: {
      mapping: ["GeoTIFF Orthomosaic", "DTM Contours", "DWG/DXF Alignment"],
      sdi: ["ArcGIS Utility/Road GDB", "PostGIS Schema", "OGC WFS Services"],
      twin: ["LAS/LAZ Point Cloud", "OGC 3D Tiles", "Civil BIM-GIS Portal"],
    },
    service: {
      mapping: "Precision Drone Mapping & LiDAR",
      sdi: "Enterprise GIS & Web Mapping",
      twin: "3D Digital Twins & Smart Cities",
    },
  },
  urban: {
    label: "Smart City & Utility Grid",
    crs: "Egypt Red Belt (EPSG:22992) / WGS 84 UTM 36N",
    baseSensor: {
      mapping: "Urban Oblique UAV Capture + Underground GPR Control",
      sdi: "ArcGIS Utility Network + Branch-Versioned SDE",
      twin: "Revit/CityEngine LoD-3 BIM + Live IoT Telemetry Feed",
    },
    formats: {
      mapping: ["Vector Parcels GDB", "True-Ortho Imagery", "As-Built Utility CAD"],
      sdi: ["PostGIS Utility Graph", "ArcGIS Portal Dashboards", "REST Geo-APIs"],
      twin: ["CityGML LoD-3", "I3S Scene Layer", "Real-Time IoT Stream"],
    },
    service: {
      mapping: "Spatial Data Engineering & QA/QC",
      sdi: "Digital Utility & Network Engineering",
      twin: "3D Digital Twins & Smart Cities",
    },
  },
  environment: {
    label: "Environmental & Satellite Monitoring",
    crs: "WGS 84 / UTM Zone 37N–38N (EPSG:32638)",
    baseSensor: {
      mapping: "WorldView-3 VHR Imagery + Sentinel-2 Multi-Spectral",
      sdi: "Automated Raster Mosaic + ArcGIS Image Server",
      twin: "Deep-Learning LULC + Multi-Temporal SAR Change Detection",
    },
    formats: {
      mapping: ["COG Multi-Spectral Raster", "NDVI Indices", "Watershed Polygons"],
      sdi: ["WMS/WCS Time-Series", "GeoParquet Analytics", "Compliance Dashboards"],
      twin: ["GeoAI Detection Masks", "Hydrological Risk Surfaces", "Automated Alerts API"],
    },
    service: {
      mapping: "GeoAI & Deep Learning Extraction",
      sdi: "GeoAI & Deep Learning Extraction",
      twin: "GeoAI & Deep Learning Extraction",
    },
  },
  coastal: {
    label: "Hydrographic & Coastal Survey",
    crs: "WGS 84 / UTM Zone 40N (EPSG:32640)",
    baseSensor: {
      mapping: "Single/Multibeam Echosounder + RTK GNSS Tide Gauge",
      sdi: "Marine Bathymetric GDB + Dredging Volume Engine",
      twin: "Topobathymetric LiDAR + Shoreline Erosion 3D Simulator",
    },
    formats: {
      mapping: ["Bathymetric Contours", "Isopach Sediment Maps", "IHO S-57 ENC"],
      sdi: ["PostGIS Marine Layers", "Tidal Telemetry Portal", "OGC WMS Bathymetry"],
      twin: ["3D Seabed TIN Mesh", "Hydrodynamic Twin", "OGC 3D Tiles"],
    },
    service: {
      mapping: "Precision Drone Mapping & LiDAR",
      sdi: "Spatial Data Engineering & QA/QC",
      twin: "3D Digital Twins & Smart Cities",
    },
  },
};

const SCALE_LABELS: Record<ScopeScale, string> = {
  site: "Site / Masterplan (< 25 km²)",
  municipal: "Municipal / Corridor (25–500 km²)",
  national: "National / Regional (> 500 km²)",
};

const DELIVERABLE_LABELS: Record<ScopeDeliverable, string> = {
  mapping: "2D/3D Survey & Orthomosaic",
  sdi: "Enterprise ArcGIS / PostGIS SDI",
  twin: "BIM-GIS Digital Twin & GeoAI",
};

export function buildScopeSpecification(
  sector: ScopeSector,
  scale: ScopeScale,
  deliverable: ScopeDeliverable
): ScopeSpecification {
  const sectorMeta = SECTOR_META[sector];

  const spatialResolution =
    sector === "environment"
      ? scale === "site"
        ? "0.30 m VHR Pan-Sharpened · 4-Band Spectral"
        : "0.50 m VHR + 10 m Sentinel-2 Time-Series"
      : sector === "coastal"
      ? scale === "site"
        ? "±1.0 cm Vertical Bathymetric Sounding"
        : "IHO Special Order Multibeam Swath Grid"
      : scale === "site"
      ? "1.5 cm/px GSD · ±2.0 cm RTK Accuracy"
      : scale === "municipal"
      ? "3.0 cm/px GSD · 450 pts/m² LiDAR Density"
      : "0.15 m Aerial + Sub-Meter Corridor Control";

  const durationTable: Record<ScopeScale, Record<ScopeDeliverable, string>> = {
    site: {
      mapping: "3–5 weeks",
      sdi: "6–9 weeks",
      twin: "8–12 weeks",
    },
    municipal: {
      mapping: "6–10 weeks",
      sdi: "12–16 weeks",
      twin: "16–22 weeks",
    },
    national: {
      mapping: "12–18 weeks",
      sdi: "20–28 weeks",
      twin: "24–36 weeks",
    },
  };

  const crewTable: Record<ScopeScale, string> = {
    site: "2 Field Survey Engineers · 1 GIS Specialist · 1 QA/QC Reviewer",
    municipal: "4 Geomatics Engineers · 2 GIS/PostGIS Architects · 1 GeoAI Lead · 1 ISO QA Lead",
    national: "8 Field & UAV Crews · 3 Cloud SDI Architects · 2 GeoAI Scientists · Dedicated PM",
  };

  const qaStandard =
    deliverable === "twin"
      ? "ISO 19115 / ISO 19157 & OGC 3D Tiles Topology Compliance"
      : sector === "coastal"
      ? "IHO S-44 Hydrographic Standards & ISO 19115 Metadata"
      : "ASPRS Class I Positional Accuracy & ISO 19115 QA/QC";

  const briefSummary = `Project Scope Inquiry — Sector: ${sectorMeta.label} | Scale: ${SCALE_LABELS[scale]} | Target Deliverable: ${DELIVERABLE_LABELS[deliverable]} | Sensor Stack: ${sectorMeta.baseSensor[deliverable]} | Projected CRS: ${sectorMeta.crs}.`;

  return {
    sectorLabel: sectorMeta.label,
    scaleLabel: SCALE_LABELS[scale],
    deliverableLabel: DELIVERABLE_LABELS[deliverable],
    recommendedSensor: sectorMeta.baseSensor[deliverable],
    spatialResolution,
    crsDatum: sectorMeta.crs,
    deliveryFormats: sectorMeta.formats[deliverable],
    qaStandard,
    estimatedDuration: durationTable[scale][deliverable],
    crewComposition: crewTable[scale],
    recommendedServiceTitle: sectorMeta.service[deliverable],
    briefSummary,
  };
}
