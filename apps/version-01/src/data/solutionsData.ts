import { imageUrl } from "../utils/imageUrl";
export interface PlatformProduct {
  id: string;
  code: string;
  name: string;
  tagline: string;
  category: "Enterprise Portal" | "Workflow & Permitting" | "Command & Safety" | "3D Digital Twin" | "Field Mobility" | "Earth Observation";
  summary: string;
  architecture: string;
  deploymentModes: string[];
  capabilities: string[];
  metrics: { label: string; value: string }[];
  securitySpec?: string;
  apiProtocol?: string;
  image: string;
}

export interface IndustryBlueprint {
  id: string;
  index: string;
  name: string;
  tagline: string;
  summary: string;
  challenges: string[];
  solutions: string[];
  platformsUsed: string[];
  outcomes: string[];
  relatedProjectIds: string[];
  complianceStandards?: string;
  deploymentCadence?: string;
  image: string;
}

export const GEO_PLATFORMS: PlatformProduct[] = [
  {
    id: "geocore-sdi",
    code: "PLT-01",
    name: "GeoCore SDI & Portal",
    tagline: "Enterprise Spatial Data Infrastructure & Role-Based Web Mapping",
    category: "Enterprise Portal",
    summary:
      "GeoInformatics' flagship web and mobile mapping suite enabling ministries and enterprises to govern multi-terabyte spatial databases, enforce granular OGC security rules, and publish tailored workspaces for field officers, analysts, and executives.",
    architecture: "PostGIS / ArcGIS Enterprise · GeoServer · OGC API Guardian · React WebGL",
    deploymentModes: ["On-Premise Sovereign", "Private Cloud (K8s)", "Managed SaaS"],
    capabilities: [
      "Unified Field Collector, Operational Analyst & Executive Board editions",
      "Attribute & spatial Guardian gateway enforcing role-based OGC WMS/WFS permissions",
      "Real-time multi-user branch versioning and conflict resolution",
      "High-speed vector tile caching for million-feature cadastre layers",
      "Automated ISO 19115 metadata lineage cataloging and audit logs",
    ],
    metrics: [
      { label: "Concurrent Sessions", value: "5,000+ Users" },
      { label: "Spatial Latency", value: "< 120 ms" },
      { label: "OGC Interoperability", value: "WMS / WFS / 3D Tiles" },
    ],
    securitySpec: "ISO 27001 / SAML 2.0 SSO + Attribute-Level RLS",
    apiProtocol: "OGC API Features · REST · Vector Tiles (MVT)",
    image: imageUrl("geo_enterprise_dashboard_1796547607612.jpg"),
  },
  {
    id: "geoflow-bpm",
    code: "PLT-02",
    name: "GeoFlow Permitting & BPM",
    tagline: "Location-Aware Workflow, Land Administration & Permitting Engine",
    category: "Workflow & Permitting",
    summary:
      "Multi-tenant Spatial Business Process Management suite engineered to automate land allocation, construction permits, right-of-way clearances, and SLA tracking with strict topological parcel verification at every approval gate.",
    architecture: "Dynamic BPMN 2.0 Engine · PostGIS Topology Validator · REST / GraphQL",
    deploymentModes: ["Government Private Cloud", "Hybrid Municipal Portal"],
    capabilities: [
      "Automated spatial conflict, setback, and overlap checks prior to permit submission",
      "Digital land administration lifecycle from parcel subdivision to title issuance",
      "Configured role-based approval routing with automated SLA escalation timers",
      "Integrated e-signature, document DMS binding, and fee assessment",
      "Executive bottleneck analytics mapped across administrative districts",
    ],
    metrics: [
      { label: "Permit Approval Cycle", value: "-65% Lead Time" },
      { label: "Boundary Overlap Errors", value: "0% Unchecked" },
      { label: "Multi-Tenant Isolation", value: "Row-Level RLS" },
    ],
    securitySpec: "Audit-Logged BPMN Trail + Encrypted Parcel DMS",
    apiProtocol: "BPMN 2.0 REST Webhook · PostGIS Topology RPC",
    image: imageUrl("geo_ops_team_studio_1796644725262.jpg"),
  },
  {
    id: "geoguard-ics",
    code: "PLT-03",
    name: "GeoGuard Command & Dispatch (ICS)",
    tagline: "Smart Incident Command Center & Public Safety Spatial Platform",
    category: "Command & Safety",
    summary:
      "Mission-critical situational awareness and Computer-Aided Dispatch (CAD) platform built for municipal control rooms, civil defense, and industrial security operations centers.",
    architecture: "Real-Time Telemetry Broker · Routing Solver · Common Operational Picture",
    deploymentModes: ["Air-Gapped Command Center", "Redundant Active-Active HA"],
    capabilities: [
      "Live AVL patrol/ambulance tracking with automated closest-unit dispatch routing",
      "Dynamic geofencing alerts around strategic energy and municipal assets",
      "Multi-agency Common Operational Picture (COP) syncing control rooms and field units",
      "Flood inundation, fire plume, and evacuation corridor simulation overlays",
      "Post-incident spatial forensics timeline and SLA compliance scorecards",
    ],
    metrics: [
      { label: "Dispatch Turnaround", value: "< 18 Seconds" },
      { label: "Unit Telemetry Refresh", value: "1 Hz Live Feed" },
      { label: "Availability Target", value: "99.95% Uptime" },
    ],
    securitySpec: "Air-Gapped On-Premise Support · RBAC Redundancy",
    apiProtocol: "MQTT / WebSocket AVL · Dijkstra Corridor Routing",
    image: imageUrl("geo_corridor_lidar_1796644724326.jpg"),
  },
  {
    id: "geotwin-city",
    code: "PLT-04",
    name: "GeoTwin Command 3D",
    tagline: "Unified BIM-GIS-IoT Digital Twin & Smart Utility Console",
    category: "3D Digital Twin",
    summary:
      "Unified 3D spatial operations platform fusing LoD-3 city models, underground utility networks, architectural BIM models, and live SCADA/IoT telemetry into one engineering command environment.",
    architecture: "Cesium 3D Tiles · CityGML / IFC · ArcGIS Utility Network · MQTT/Kafka",
    deploymentModes: ["Smart City Command Hub", "GPU Cloud Virtualization"],
    capabilities: [
      "Subsurface utility clash detection across water, power, gas, fiber, and sewer mains",
      "Upstream/downstream valve and feeder isolation trace modeling",
      "Live IoT pressure, smart-meter, air-quality, and traffic loop bindings",
      "3D solar irradiation, line-of-sight, and urban shadow volumetric analysis",
      "Seamless transition from macro city scale down to indoor Revit MEP rooms",
    ],
    metrics: [
      { label: "3D Model Precision", value: "LoD-2 / LoD-3 BIM" },
      { label: "Trace Calculation", value: "< 400 ms" },
      { label: "Sensor Ingestion", value: "100k+ Msg / Sec" },
    ],
    image: imageUrl("geo_digital_twin_1796547607832.jpg"),
  },
  {
    id: "geoinspect-field",
    code: "PLT-05",
    name: "GeoInspect & Field Tracker",
    tagline: "Offline RTK Field Capture, Site Compliance & Portfolio Tracker",
    category: "Field Mobility",
    summary:
      "Rugged offline-first mobile data collection and multi-site project tracking suite connecting field surveyors directly to enterprise QA/QC geodatabases.",
    architecture: "Cross-Platform Mobile SDK · NTRIP RTK Receiver Link · Conflict-Free Sync",
    deploymentModes: ["iOS / Android Rugged Tablets", "Enterprise Sync Server"],
    capabilities: [
      "Direct Bluetooth pairing with GNSS RTK rovers for sub-2 cm field vertices",
      "Smart conditional inspection forms with geotagged photos and barcode/RFID scans",
      "Offline basemap & vector tile packages with automatic delta sync on reconnect",
      "Real-time project execution progress vs. baseline schedule dashboards",
      "Automated contractor rework ticketing tied directly to defect coordinates",
    ],
    metrics: [
      { label: "Positional Precision", value: "±1.5 cm RTK" },
      { label: "Field QA Rework", value: "-55% Reduction" },
      { label: "Offline Sync", value: "Delta Vector" },
    ],
    image: imageUrl("geo_drone_lidar_1796547607724.jpg"),
  },
  {
    id: "geowatch-sar",
    code: "PLT-06",
    name: "GeoWatch Satellite & SAR Monitor",
    tagline: "Automated Multi-Spectral, Crop & Maritime Spill Intelligence",
    category: "Earth Observation",
    summary:
      "Automated Earth Observation processing pipeline combining optical VHR constellations and Sentinel-1 SAR radar for continuous land encroachment, agricultural health, and marine oil spill monitoring.",
    architecture: "PyTorch GeoAI · SNAP SAR Engine · COG Cloud Raster Store · Automated Alerts",
    deploymentModes: ["Automated EO Cloud Pipeline", "On-Premise GPU Cluster"],
    capabilities: [
      "All-weather day/night SAR radar slick detection for coastal & offshore oil spills",
      "Automated illegal urban construction and corridor ROW encroachment alerts",
      "Weekly multi-spectral NDVI / NDWI / EVI crop vigor and soil moisture indexing",
      "InSAR millimetric ground subsidence and bridge deck deformation tracking",
      "Instant vector polygon delivery into GeoCore SDI and compliance queues",
    ],
    metrics: [
      { label: "SAR Revisit Monitoring", value: "24/7 Cloud-Free" },
      { label: "AI Extraction Speed", value: "10,000 km² / Hr" },
      { label: "Change Recall Rate", value: "> 94% Validated" },
    ],
    securitySpec: "Sovereign On-Premise GPU Inference Option",
    apiProtocol: "STAC Catalog · COG Raster · Automated GeoJSON",
    image: imageUrl("geo_sar_maritime_1796644722735.jpg"),
  },
];

export const INDUSTRY_SOLUTIONS: IndustryBlueprint[] = [
  {
    id: "oil-gas",
    index: "01",
    name: "Oil & Gas",
    tagline: "Pipeline Network of Record, ROW Surveillance & SAR Spill Detection",
    summary:
      "Upstream, midstream, and downstream geospatial intelligence covering linear pipeline assets, right-of-way encroachment monitoring, offshore SAR oil spill detection, and laser-scanned refinery digital twins.",
    challenges: [
      "Aging legacy CAD pipeline drawings fragmented across exploration and operations teams",
      "Unmonitored third-party construction encroaching on high-pressure pipeline ROW corridors",
      "Delayed coastal & marine hydrocarbon slick detection during cloud cover or night hours",
    ],
    solutions: [
      "Unified PODS / UPDM pipeline geodatabase with linear referencing & pigging inspection linkage",
      "Bi-weekly VHR satellite & UAV corridor change detection with automated ROW encroachment alerts",
      "Sentinel-1 Synthetic Aperture Radar (SAR) all-weather oil spill plume detection & trajectory mapping",
    ],
    platformsUsed: ["GeoWatch SAR Monitor", "GeoCore SDI", "GeoInspect Mobile"],
    outcomes: [
      "100% unified pipeline & refinery asset register",
      "Early ROW encroachment intervention within 48 hours of satellite pass",
      "Zero manual digitization backlog across field survey handovers",
    ],
    relatedProjectIds: ["10", "12", "6"],
    complianceStandards: "PODS 7.0 · UPDM · OGC WMS/WFS · IOGP EPSG",
    deploymentCadence: "10–14 Weeks · 24/7 SAR Alerting",
    image: imageUrl("geo_sar_maritime_1796644722735.jpg"),
  },
  {
    id: "utilities",
    index: "02",
    name: "Utilities & Energy",
    tagline: "Water, Electricity, Gas, Sewer & Telecom Utility Network Engineering",
    summary:
      "Next-generation Utility Network architectures engineered to model connected infrastructure topology, localize outages, synchronize SCADA telemetry, and protect underground corridors.",
    challenges: [
      "Lack of connectivity rules leading to blind excavation hits and prolonged outage isolation",
      "Disconnected customer billing/CRM records and field maintenance crew dispatches",
      "Unmanaged non-revenue water losses across aging distribution mains",
    ],
    solutions: [
      "True connectivity Utility Network schemas enforcing terminal paths, phases, and containment rules",
      "One-click upstream/downstream isolation valve and switchgear trace analytics",
      "Bi-directional SCADA/AMI pressure and smart-meter dashboards layered over subsurface 3D BIM",
    ],
    platformsUsed: ["GeoTwin Command 3D", "GeoCore SDI", "GeoInspect Mobile"],
    outcomes: [
      "45% faster valve/feeder isolation during network incidents",
      "Full 3D subsurface clash detection prior to trenching permits",
      "Automated mobile crew work-order synchronization",
    ],
    relatedProjectIds: ["14", "15", "16"],
    complianceStandards: "ArcGIS Utility Network · IFC/CityGML · OPC-UA",
    deploymentCadence: "12–16 Weeks · Live SCADA Sync",
    image: imageUrl("geo_utility_subsurface_1796644724086.jpg"),
  },
  {
    id: "agriculture",
    index: "03",
    name: "Agriculture & Land Resources",
    tagline: "Crop Mapping AI, Vegetation Indexing & Soil Salinity GIS",
    summary:
      "Precision Earth Observation and soil informatics empowering ministries of agriculture, mega-reclamation zones, and agribusinesses to map crop types, measure stress early, and optimize irrigation quotas.",
    challenges: [
      "Inaccurate manual crop area estimates across millions of fragmented agricultural parcels",
      "Late visual detection of water stress, salinity buildup, or pest clusters",
      "Inefficient flood irrigation depleting strategic groundwater aquifers",
    ],
    solutions: [
      "Automated deep-learning parcel boundary delineation & multi-season crop classification",
      "Time-series Sentinel-2 NDVI, NDWI & thermal evapotranspiration stress dashboards",
      "Geostatistical soil salinity interpolation & Variable Rate Application (VRA) zone prescriptions",
    ],
    platformsUsed: ["GeoWatch SAR Monitor", "GeoCore SDI", "GeoInspect Mobile"],
    outcomes: [
      "40% reduction in excessive fertilizer & irrigation runoff",
      "National-scale seasonal crop inventory delivered in days vs. months",
      "Direct support for reclamation projects in Toshka, Upper Egypt & Delta",
    ],
    relatedProjectIds: ["10", "11", "7"],
    complianceStandards: "OGC SensorThings · GeoTIFF · Sentinel-2 L2A",
    deploymentCadence: "8–12 Weeks · Seasonal Crop Sync",
    image: imageUrl("geo_precision_ag_1796644722800.jpg"),
  },
  {
    id: "public-safety",
    index: "04",
    name: "Public Safety & Security",
    tagline: "Geographic Security Systems, Incident Command & Hazard Response",
    summary:
      "Mission-critical spatial command platforms for civil protection, smart city security directorates, and disaster response teams requiring sub-second dispatch visibility and predictive risk zones.",
    challenges: [
      "Siloes between CCTV/sensor feeds, 911/emergency call-taking, and live patrol positions",
      "Static paper evacuation maps that ignore real-time traffic, floodways, and road closures",
      "Difficulty coordinating multi-agency field responders during large-scale infrastructure events",
    ],
    solutions: [
      "Real-time Computer-Aided Dispatch (CAD) & Common Operational Picture (COP) war-room wall",
      "Closest-responder impedance routing with dynamic roadblocks and slope/flood constraints",
      "Automated hydrological flash-flood modeling & geofenced critical facility security perimeters",
    ],
    platformsUsed: ["GeoGuard Command (ICS)", "GeoTwin Command 3D", "GeoInspect Mobile"],
    outcomes: [
      "Sub-20s incident-to-dispatch geolocation routing",
      "Unified multi-agency visual situational awareness",
      "Proactive flash-flood evacuation corridor validation across arid wadis",
    ],
    relatedProjectIds: ["8", "9", "14"],
    complianceStandards: "OGC SOS / WMS · CAD/AVL Real-Time · ISO 22320",
    deploymentCadence: "10–14 Weeks · 24/7 Operations Center",
    image: imageUrl("geo_enterprise_dashboard_1796547607612.jpg"),
  },
  {
    id: "government",
    index: "05",
    name: "Government & Municipalities",
    tagline: "National SDI, Cadastral Registry, Tax Mapping & E-Permitting",
    summary:
      "Sovereign enterprise GIS, land administration, automated permitting, and municipal 3D twins trusted by ministries of housing, transport, environment, and New Urban Communities authorities.",
    challenges: [
      "Duplicated spatial datasets locked across disconnected municipal directorates",
      "Manual paper-based building and land permitting workflows prone to overlap disputes",
      "Rapid informal urbanization outpacing decennial census and base-map cycles",
    ],
    solutions: [
      "ISO 19115 / OGC-compliant National Spatial Data Infrastructure (NSDI) hub",
      "Location-aware GeoFlow permitting automating setback & zoning rules against verified parcels",
      "Automated VHR change detection flagging unpermitted construction and tracking revenue gaps",
    ],
    platformsUsed: ["GeoCore SDI", "GeoFlow Permitting BPM", "GeoWatch SAR Monitor"],
    outcomes: [
      "60%+ reduction in cross-department spatial approval turnaround",
      "100% standardized national parcel and urban planning schemas",
      "Trusted operational backbone across 45+ smart urban community deployments",
    ],
    relatedProjectIds: ["14", "15", "16"],
    complianceStandards: "ISO 19115 · ISO 19152 LADM · OGC SDI",
    deploymentCadence: "12–20 Weeks · On-Premise Sovereign",
    image: imageUrl("geo_urban_3d_buildings_1796644724534.jpg"),
  },
  {
    id: "transportation",
    index: "06",
    name: "Transportation & Corridors",
    tagline: "Highway & Rail Geodetic Control, Mobile LiDAR & Fleet Routing",
    summary:
      "End-to-end engineering surveying, UAV/Mobile LiDAR corridor mapping, Nile bridge bathymetry, and linear asset GIS supporting mega-highway, rail, and port logistics authorities.",
    challenges: [
      "Datum inconsistencies across multi-hundred-kilometer highway & bridge contractors",
      "High safety risks and traffic disruptions caused by manual total-station lane closures",
      "Fragmented asphalt condition, signage, and structural maintenance logs",
    ],
    solutions: [
      "CORS-anchored geodetic control networks (RMSE <= 1.5 cm) tying entire national axes",
      "High-density Mobile Mapping & UAV LiDAR producing continuous DTM, cross-sections, and cut/fill",
      "Multibeam bathymetry for Nile bridge piers paired with Linear Referencing System (LRS) asset BI",
    ],
    platformsUsed: ["GeoInspect Mobile", "GeoCore SDI", "GeoGuard Command (ICS)"],
    outcomes: [
      "15x faster corridor topographic capture vs. conventional field crews",
      "100% datum synchronization across mega-axes (El-Dabaa, Kalabsha, Qous, Ring Road)",
      "15% fleet fuel optimization via Network Analyst routing engines",
    ],
    relatedProjectIds: ["1", "2", "3", "4", "5"],
    complianceStandards: "ASPRS Class I LiDAR · IHO S-44 · Linear LRS",
    deploymentCadence: "6–14 Weeks · Field + Portal Rollout",
    image: imageUrl("geo_corridor_lidar_1796644724326.jpg"),
  },
];

export const TRAINING_TIER_MODELS = [
  {
    id: "standard",
    code: "TR-STD",
    title: "Standard Certified Courses",
    subtitle: "Core Spatial Foundations & Production Tools",
    audience: "Fresh graduates, GIS specialists, and civil/geomatics engineers",
    description:
      "Instructor-led laboratory modules mastering coordinate reference systems, ArcGIS Pro, QGIS, multi-user geodatabases, and OGC cartographic standards.",
    highlights: ["GIS Fundamentals & Topology", "Spatial Database (PostGIS / SDE)", "QGIS & GeoServer Stack"],
  },
  {
    id: "specialized",
    code: "TR-SPC",
    title: "Specialized Industry Tracks",
    subtitle: "GeoAI, Utility Networks & Remote Sensing Automation",
    audience: "Senior GIS analysts, utility engineers, and RS scientists",
    description:
      "Deep domain tracks covering ArcPy & Python automation, Deep Learning earth observation extraction, Network Analyst routing, and BIM-GIS 3D twins.",
    highlights: ["QC & Python/ArcPy Automation", "Satellite & SAR Processing", "Utility Network & 3D Analysis"],
  },
  {
    id: "tailored",
    code: "TR-ENT",
    title: "Tailored Corporate Bootcamps",
    subtitle: "Custom Agency & Enterprise Curriculum Engineering",
    audience: "Ministries, authorities, oil & gas operators, and engineering consultancies",
    description:
      "Bespoke on-site or Giza Lab bootcamps built around your organization's live schemas, legacy CAD migrations, and operational SOP workflows.",
    highlights: ["Needs-Assessment Curriculum", "Trained on Your Actual Schemas", "Post-Handover SOP Playbooks"],
  },
];

export function filterServicesByCategory(
  services: { category?: string }[],
  category: string
) {
  if (!category || category === "All") return services;
  return services.filter((s) => s.category === category);
}
