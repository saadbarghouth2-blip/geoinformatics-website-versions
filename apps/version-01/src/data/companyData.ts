import { imageUrl, staticAssetUrl } from "../utils/imageUrl";
export type ServiceCategory = "GIS & Engineering" | "Remote Sensing & EO";

export interface ServiceItem {
  id: string;
  index: string;
  category: ServiceCategory;
  title: string;
  subtitle: string;
  description: string;
  extendedContent: string;
  features: string[];
  process: string[];
  businessValue: string;
  tags: string[];
  image: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  category: "Transport" | "Environment" | "Private" | "NUCA";
  image: string;
  coords: string;
  shortTitle: string;
  title: string;
  entity: string;
  description: string;
  highlights: string[];
  year?: string;
  extent?: string;
  sensor?: string;
  epsg?: string;
  outcome?: string;
}

export interface InsightItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  shortDesc: string;
  longDesc: string;
  stats: string[];
  features: string[];
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  expertise: string;
  bio: string;
  education: string;
  location: string;
  image: string;
  email: string;
  linkedin: string;
  achievements: string[];
}

export interface TechItem {
  name: string;
  code: string;
  color: string;
  category: "Geospatial" | "Frontend" | "Backend" | "Cloud & DevOps" | "Mobile";
  key: string;
  level: string;
  description: string;
}

export const COMPANY_INFO = {
  name: "GeoInformatics",
  legalName: "GeoInformatics for Information Systems",
  logo: staticAssetUrl("/assets/images/93227c_755d67bf670e44d78567525fdb27b6f1~mv2.avif"),
  address: "48 Giza St, Dokki, Giza Governorate, Egypt",
  coords: "30.0384° N, 31.2115° E",
  phone: "+20 10 11789122",
  email: "Hr@geoinformatics-for-information-systems.com",
  googleMapsLink: "https://maps.app.goo.gl/eoeeYkxYTUgkKDtU9",
  website: "https://www.geoinformatics-for-information-systems.com/",
  facebook: "https://www.facebook.com/p/Geoinformatics-for-Information-Systems-61553895371998/",
  linkedin: "https://www.linkedin.com/company/geoinformatics-gis",
  hqImages: [
    staticAssetUrl("/assets/images/Screenshot 2025-12-27 032044.jpg"),
    staticAssetUrl("/assets/images/Screenshot 2025-12-27 032102.jpg"),
    staticAssetUrl("/assets/images/Screenshot 2025-12-27 032027.jpg"),
    staticAssetUrl("/assets/images/Screenshot 2025-12-27 031933.jpg")
  ]
};

export const KEY_METRICS = [
  { value: 30, suffix: "+", label: "Years of Engineering", detail: "Over 30 years serving MENA spatial infrastructure" },
  { value: 200, suffix: "+", label: "Projects Delivered", detail: "National corridors, smart cities & environmental GIS" },
  { value: 99.4, suffix: "%", label: "Spatial Accuracy", detail: "ISO 19115 & OGC compliant QA/QC pipelines" }
];

export const SERVICES: ServiceItem[] = [
  {
    id: "enterprise-gis",
    index: "01",
    category: "GIS & Engineering",
    title: "Enterprise GIS & Web Mapping",
    subtitle: "Scalable Spatial Data Infrastructures",
    description: "Designing and deploying high-availability Spatial Data Infrastructures (SDI), sovereign geo-portals, and multi-agency GIS ecosystems.",
    extendedContent: "We architect multi-tier Enterprise GIS platforms integrating PostGIS, ArcGIS Enterprise, and GeoServer with active-active federation, automated ETL pipelines, and role-based OGC API governance across ministries and utilities.",
    features: [
      "National & Municipal SDI Architecture",
      "Branch Versioning & Conflict Resolution",
      "OGC WMS / WFS / Vector Tile Gateways",
      "Role-Based Attribute & Spatial Security",
      "Automated ETL & Schema Synchronization",
      "Enterprise SSO & ERP Integration"
    ],
    process: [
      "Infrastructure Audit",
      "Geodatabase & SDI Schema Design",
      "Security & OGC Hardening",
      "Production Rollout"
    ],
    businessValue: "Eliminates cross-departmental spatial silos and accelerates decision cycles by 40%.",
    tags: ["ArcGIS Enterprise", "PostGIS", "GeoServer"],
    image: imageUrl("geo_enterprise_dashboard_1796547607612.jpg")
  },
  {
    id: "utility-networks",
    index: "02",
    category: "GIS & Engineering",
    title: "Digital Utility & Network Engineering",
    subtitle: "Water, Power, Gas & Telecom Grids",
    description: "Implementing true-connectivity Utility Network models, outage tracing, asset registers, and subsurface corridor clash analytics.",
    extendedContent: "We migrate legacy CAD/shapefile utility records into rule-enforced Utility Network schemas for electricity, water, sewage, natural gas, and fiber grids—connecting field mobile crews directly with live SCADA telemetry.",
    features: [
      "ArcGIS Utility Network Migration",
      "Upstream / Downstream Isolation Trace",
      "Subsurface Clash & Right-of-Way Checks",
      "SCADA, AMI & Smart Meter Linkage",
      "Non-Revenue Water & Load Balancing",
      "Linear Referencing for Pipelines (PODS)"
    ],
    process: [
      "CAD & Field Network Discovery",
      "Connectivity Rule Modeling",
      "Topology QA/QC Cleansing",
      "Trace & Dispatch Deployment"
    ],
    businessValue: "Cuts outage isolation times by 45% and prevents costly blind excavation damage.",
    tags: ["Utility Network", "SCADA / IoT", "UPDM / PODS"],
    image: imageUrl("geo_utility_subsurface_1796644724086.jpg")
  },
  {
    id: "digital-twins",
    index: "03",
    category: "GIS & Engineering",
    title: "3D Digital Twins & Smart Cities",
    subtitle: "BIM-GIS-IoT Live City Replicas",
    description: "Fusing Revit/IFC BIM models, 3D city meshes, subsurface infrastructure, and real-time IoT sensor streams into unified spatial twins.",
    extendedContent: "By bridging architectural BIM (IFC/Revit) with city-scale GIS and MQTT telemetry, our digital twins let urban authorities run traffic simulations, shadow/solar analysis, and facility lifecycle maintenance in real time.",
    features: [
      "BIM-to-GIS Semantic Conversion",
      "Live IoT & SCADA 3D Telemetry",
      "LoD-2 / LoD-3 CityGML Construction",
      "Solar Potential & Viewshed Simulation",
      "Urban Growth & Masterplan Staging",
      "Indoor-Outdoor Asset Navigation"
    ],
    process: [
      "Reality Capture",
      "Semantic 3D Modeling",
      "Telemetry Binding",
      "Command Console UX"
    ],
    businessValue: "Reduces infrastructure planning clashes and unifies operations across entire new cities.",
    tags: ["CityEngine", "BIM-GIS", "3D Tiles"],
    image: imageUrl("geo_digital_twin_1796547607832.jpg")
  },
  {
    id: "drone-mapping",
    index: "04",
    category: "GIS & Engineering",
    title: "Precision Drone Mapping & LiDAR",
    subtitle: "RTK/PPK Aerial & Mobile Surveying",
    description: "Centimeter-grade UAV LiDAR, oblique photogrammetry, and mobile mapping corridors for highways, construction, and volumetric audits.",
    extendedContent: "Equipped with RTK/PPK UAV payloads and terrestrial scanners, we deliver dense classified point clouds, true orthophotos, cut/fill earthwork volumes, and hydrographic bathymetry synced to CORS control networks.",
    features: [
      "High-Density LiDAR Point Clouds (LAS/LAZ)",
      "Stockpile & Cut/Fill Volumetric Audits",
      "True Orthomosaic (GSD 1.5–5 cm)",
      "As-Built vs. Design Deviation Maps",
      "Bridge & Highway Mobile Corridor Scans",
      "RTK/PPK CORS Geodetic Control"
    ],
    process: [
      "CORS Control Survey",
      "Automated UAV Flight Grid",
      "Point Cloud Classification",
      "ISO 19157 Accuracy Audit"
    ],
    businessValue: "Delivers engineering survey deliverables 15x faster than conventional field crews.",
    tags: ["UAV LiDAR", "Photogrammetry", "RTK / PPK"],
    image: imageUrl("geo_drone_lidar_1796547607724.jpg")
  },
  {
    id: "data-engineering",
    index: "05",
    category: "GIS & Engineering",
    title: "Spatial Data Engineering & QA/QC",
    subtitle: "Petabyte Pipelines & ISO Governance",
    description: "Partitioned geodatabase architecture, legacy CAD-to-GIS migration, and automated Python/ArcPy topology verification.",
    extendedContent: "We clean, normalize, and migrate multi-decade paper maps, CAD sheets, and disconnected silos into indexed PostGIS and SDE schemas guarded by automated ISO 19115 / 19157 QA/QC pipelines.",
    features: [
      "Partitioned PostGIS / SDE Schemas",
      "Automated Python & ArcPy Validation",
      "Legacy CAD & Blueprint Digitization",
      "ISO 19115 Metadata Lineage Portals",
      "Multi-Source Cloud ETL Pipelines",
      "Sub-Second GiST Spatial Indexing"
    ],
    process: [
      "Schema & Entropy Audit",
      "Automated ETL Authoring",
      "Topology Validation Gates",
      "Nightly Sync Automation"
    ],
    businessValue: "Guarantees 99.4%+ topological integrity while eliminating manual data cleansing bottlenecks.",
    tags: ["PostgreSQL", "ArcPy ETL", "ISO 19157"],
    image: staticAssetUrl("/assets/images/4.png")
  },
  {
    id: "gis-app-dev",
    index: "06",
    category: "GIS & Engineering",
    title: "GIS Application Development & Location BI",
    subtitle: "Bespoke Web, Mobile & Analytics Apps",
    description: "Custom React/Mapbox/ArcGIS SDK web portals, offline RTK mobile field apps, spatial BPM permitting systems, and Location Intelligence dashboards.",
    extendedContent: "Our full-stack geospatial software engineers build custom permitting engines, site-selection Location BI tools, Vehicle Routing solvers, and rugged iOS/Android offline capture apps tailored to your exact operational rules.",
    features: [
      "Custom Web & Mobile GIS Engineering",
      "Location-Aware Permitting & BPM Portals",
      "Vehicle Routing (VRP) & Fleet Analytics",
      "Retail Site Selection & Trade Area BI",
      "Offline Field Capture with Delta Sync",
      "REST / GraphQL Spatial Microservices"
    ],
    process: [
      "Workflow Discovery",
      "UX & Spatial API Prototyping",
      "Full-Stack Engineering",
      "Cloud CI/CD Deployment"
    ],
    businessValue: "Turns complex geoprocessing workflows into intuitive executive and field applications.",
    tags: ["React / TypeScript", "ArcGIS SDK", "Location BI"],
    image: staticAssetUrl("/assets/images/11.png")
  },
  {
    id: "geo-ai",
    index: "07",
    category: "Remote Sensing & EO",
    title: "GeoAI & Deep Learning Extraction",
    subtitle: "Automated Earth Observation Intelligence",
    description: "Training custom Vision Transformer and Mask R-CNN pipelines to extract buildings, road centerlines, and illegal land encroachments from VHR imagery.",
    extendedContent: "Our GeoAI research team automates feature extraction across thousands of square kilometers of multispectral and synthetic aperture radar (SAR) imagery—converting raw pixels into clean, attribution-ready GIS polygons.",
    features: [
      "Automated Building & Road Extraction",
      "Bi-Temporal Illegal Encroachment Alerts",
      "Multiclass LULC Deep Segmentation",
      "Solar Panel & Infrastructure Inventory",
      "Confidence Scoring & Human-in-the-Loop",
      "Cloud-Native COG / STAC Inference"
    ],
    process: [
      "Radiometric Harmonization",
      "Sample Annotation & Training",
      "GPU Batch Inference",
      "Vector Topology Cleanup"
    ],
    businessValue: "Compresses regional map update cycles from 18 months to under 72 hours.",
    tags: ["Deep Learning", "PyTorch GeoAI", "Sentinel & VHR"],
    image: imageUrl("geo_remote_sensing_1796547607619.jpg")
  },
  {
    id: "digital-maps",
    index: "08",
    category: "Remote Sensing & EO",
    title: "High-Resolution Digital Maps",
    subtitle: "Orthorectified VHR Base & Thematic Mapping",
    description: "Producing survey-accurate orthorectified satellite basemaps, multi-scale vector topomaps, and specialized thematic cartography.",
    extendedContent: "Using tri-stereo Very High Resolution (30–50 cm) optical imagery and rigorous RPC rational polynomial block adjustment with field GCPs, we deliver seamless, cloud-free digital base maps for national authorities and energy operators.",
    features: [
      "Pan-Sharpened 30 cm True Basemaps",
      "Seamless Radiometric Color Balancing",
      "1:1,000 to 1:50,000 Scale Topomaps",
      "Land Cover & Cadastral Overlays",
      "Coastal & Desert Infrastructure Mapping",
      "OGC Tile & Cloud-Optimized GeoTIFF"
    ],
    process: [
      "Constellation Tasking",
      "GCP Block Triangulation",
      "Orthorectification & Mosaicking",
      "Cartographic QA Release"
    ],
    businessValue: "Establishes a single authoritative basemap standard across multi-hundred-kilometer territories.",
    tags: ["WorldView / Pleiades", "Orthomosaic", "True-Scale"],
    image: imageUrl("geo_corridor_lidar_1796644724326.jpg")
  },
  {
    id: "dem-models",
    index: "09",
    category: "Remote Sensing & EO",
    title: "Digital Elevation Models (DEM / DSM)",
    subtitle: "3D Terrain, Hydrology & InSAR Deformation",
    description: "Generating high-accuracy Bare-Earth DTMs, First-Surface DSMs, contour intervals, watershed drainage networks, and InSAR subsidence maps.",
    extendedContent: "Derived from stereo optical constellations, airborne LiDAR, or InSAR radar interferometry, our elevation models power highway alignment design, flood-plain delineation, solar slope grading, and dam safety monitoring.",
    features: [
      "Stereo Optical & LiDAR DTM / DSM",
      "Watershed & Flash-Flood Hydrological Nets",
      "Slope, Aspect & Line-of-Sight Analysis",
      "InSAR Millimetric Ground Subsidence",
      "0.5 m to 5 m Precision Contour Suites",
      "Volume & Cut/Fill Feasibility Surfaces"
    ],
    process: [
      "Stereo Pair Matching",
      "Ground Filtering & Breaklines",
      "Hydro-Conditioning",
      "Vertical RMSE Verification"
    ],
    businessValue: "De-risks route alignment and flood protection engineering before heavy civil mobilization.",
    tags: ["DTM / DSM", "Stereo VHR", "InSAR & LiDAR"],
    image: staticAssetUrl("/assets/images/10.png")
  },
  {
    id: "building-heights",
    index: "10",
    category: "Remote Sensing & EO",
    title: "3D Building Heights & LoD Extraction",
    subtitle: "Vertical Urban Massing & Telecom RF Models",
    description: "Extracting precise rooftop elevations, floor counts, and LoD-1/LoD-2 3D building massing from stereo imagery and LiDAR.",
    extendedContent: "Normalized Digital Surface Models (nDSM = DSM − DTM) paired with AI footprint segmentation deliver citywide building height databases essential for 5G telecom RF propagation, solar capacity, tax assessment, and emergency planning.",
    features: [
      "Normalized Surface (nDSM) Height Extraction",
      "LoD-1 & LoD-2 Roofline Extrusion",
      "Automated Story / Elevation Estimation",
      "Telecom Line-of-Sight & 5G RF Clutter",
      "Solar Rooftop Irradiance Calculations",
      "Urban Canyon & Airflow Modeling"
    ],
    process: [
      "Footprint Segmentation",
      "DSM-DTM Normalization",
      "3D Multipatch Generation",
      "Height Tolerance QA"
    ],
    businessValue: "Delivers city-scale 3D structural inventories at a fraction of manned terrestrial scanning cost.",
    tags: ["nDSM", "3D CityGML", "Telecom RF"],
    image: imageUrl("geo_urban_3d_buildings_1796644724534.jpg")
  },
  {
    id: "crop-monitoring",
    index: "11",
    category: "Remote Sensing & EO",
    title: "Agricultural Crop Monitoring",
    subtitle: "Vegetation Indices, Soil Salinity & Yield AI",
    description: "Continuous multispectral and thermal monitoring of crop vigor, irrigation efficiency, parcel delineation, and harvest yield forecasting.",
    extendedContent: "Built on our proven MEDAR and national agricultural reclamation engagements, we analyze time-series Sentinel-2, Landsat, and UAV multispectral feeds to detect nutrient/water stress weeks before visible wilting.",
    features: [
      "NDVI / EVI / NDWI Vegetation Time Series",
      "Automated Crop Type Classification",
      "Irrigation & Evapotranspiration Stress Maps",
      "Soil Salinity & Moisture Interpolation",
      "Field-Boundary Parcel Digitization",
      "Pre-Harvest Tonnage Yield Forecasting"
    ],
    process: [
      "Atmospheric Calibration",
      "Phenological Curve Modeling",
      "Spectral Index Time-Series",
      "Agronomy Action Alerts"
    ],
    businessValue: "Reduces water and fertilizer waste by up to 40% while raising harvest forecasting precision.",
    tags: ["NDVI / NDWI", "Multispectral", "Precision Ag"],
    image: imageUrl("geo_precision_ag_1796644722800.jpg")
  },
  {
    id: "oil-spill-detection",
    index: "12",
    category: "Remote Sensing & EO",
    title: "Marine & Coastal Oil Spill Detection",
    subtitle: "24/7 All-Weather SAR Radar Surveillance",
    description: "Day/night Synthetic Aperture Radar (SAR) detection of offshore hydrocarbon slicks, illegal vessel bilge discharges, and shoreline dispersion risk.",
    extendedContent: "Radar backscatter dampens sharply over oil films regardless of cloud cover or darkness. Our automated GeoWatch SAR workflow ingests Sentinel-1 and commercial X-band radar to distinguish true spills from biogenic look-alikes and forecast drift vectors.",
    features: [
      "All-Weather Day/Night SAR Slick Detection",
      "Look-Alike Filtering via Wind & AIS Vectors",
      "Spill Volume & Trajectory Drift Modeling",
      "Offshore Rig & Tanker Route Surveillance",
      "Coastal Sensitivity & Mangrove Alerting",
      "Compliance Forensics Dossier Export"
    ],
    process: [
      "SAR Orbit & Calibration",
      "Dark-Spot AI Segmentation",
      "AIS & Wind Correlation",
      "Emergency Alert Dispatch"
    ],
    businessValue: "Delivers rapid maritime environmental compliance alerts across 24/7 operational windows.",
    tags: ["Sentinel-1 SAR", "AIS Correlation", "Maritime EO"],
    image: imageUrl("geo_sar_maritime_1796644722735.jpg")
  }
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "1",
    slug: "elDabaa",
    category: "Transport",
    image: staticAssetUrl("/assets/images/7.png"),
    coords: "30.8418° N, 28.4452° E",
    shortTitle: "El Dabaa Corridor",
    title: "El Dabaa Axis Strategic Mapping",
    entity: "Ministry of Transport",
    year: "2023",
    extent: "340 Linear km",
    sensor: "UAV LiDAR + CORS GNSS",
    epsg: "EPSG:22992 (ETM)",
    outcome: "60% faster corridor engineering sign-off & unified datum alignment",
    description: "Comprehensive surveying and GIS mapping for one of Egypt's most vital transport corridors.",
    highlights: [
      "High-precision geodetic surveys",
      "Digital terrain modeling (DTM)",
      "Spatial data infrastructure integration"
    ]
  },
  {
    id: "2",
    slug: "kalabsha",
    category: "Transport",
    image: staticAssetUrl("/assets/images/8.png"),
    coords: "24.5521° N, 32.9125° E",
    shortTitle: "Kalabsha Axis",
    title: "Kalabsha Upper Egypt Axis Project",
    entity: "GARBLT",
    year: "2022",
    extent: "23 km Axis + Nile Bridge",
    sensor: "Multibeam Sonar + RTK Rover",
    epsg: "EPSG:32636 (WGS84 / 36N)",
    outcome: "Zero pier-alignment deviation across Nile channel crossing",
    description: "Surveying works for the development of the Kalabsha bridge axis on the Nile.",
    highlights: [
      "Hydrographic surveying",
      "Bridge alignment control",
      "Topographic mapping"
    ]
  },
  {
    id: "3",
    slug: "qous",
    category: "Transport",
    image: staticAssetUrl("/assets/images/9.png"),
    coords: "25.9141° N, 32.7634° E",
    shortTitle: "Qous Axis",
    title: "Qous-Naqada Nile Corridor",
    entity: "GARBLT",
    year: "2022",
    extent: "19 km East-West Link",
    sensor: "Robotic Total Station + UAV",
    epsg: "EPSG:22992 (ETM)",
    outcome: "Verified land acquisition parcel register for 100% ROW clearance",
    description: "Engineering surveys for the new developmental corridor in Qena governorate.",
    highlights: [
      "Route optimization",
      "Land acquisition surveys",
      "Construction staking"
    ]
  },
  {
    id: "4",
    slug: "dahshour",
    category: "Transport",
    image: staticAssetUrl("/assets/images/10.png"),
    coords: "29.7915° N, 31.2094° E",
    shortTitle: "Dahshour Road",
    title: "Middle Ring Road - Dahshour",
    entity: "Engineering Authority",
    year: "2023",
    extent: "48 km Dual Carriageway",
    sensor: "GPR Utility Scan + LiDAR",
    epsg: "EPSG:22992 (ETM)",
    outcome: "Zero unmapped subsurface utility strikes during interchange widening",
    description: "Critical infrastructure survey for the Middle Ring Road expansion.",
    highlights: [
      "Utility mapping",
      "As-built surveys",
      "Earthwork calculations"
    ]
  },
  {
    id: "5",
    slug: "regionalRing",
    category: "Transport",
    image: imageUrl("geo_corridor_lidar_1796644724326.jpg"),
    coords: "30.2241° N, 31.3418° E",
    shortTitle: "Regional Ring Road",
    title: "National Regional Ring Road Project",
    entity: "Ministry of Transport",
    year: "2024",
    extent: "400 km Orbital Circuit",
    sensor: "Mobile Mapping + PostGIS LRS",
    epsg: "EPSG:32636",
    outcome: "Enterprise Linear Referencing asset database serving 14 directorates",
    description: "Mapping and GIS database creation for the entire Regional Ring Road circuit.",
    highlights: [
      "Mobile mapping integration",
      "Asset management GIS",
      "Traffic flow analysis"
    ]
  },
  {
    id: "6",
    slug: "qenaLuxor",
    category: "Transport",
    image: staticAssetUrl("/assets/images/12.png"),
    coords: "25.8142° N, 32.6889° E",
    shortTitle: "Qena-Luxor Axis",
    title: "Qena - Luxor Desert Road Development",
    entity: "GARBLT",
    year: "2021",
    extent: "108 km Highway Corridor",
    sensor: "Aerial Photogrammetry + IMU",
    epsg: "EPSG:32636",
    outcome: "Cut/fill balancing saved 18% earthwork haulage volume",
    description: "Surveying and design support for the desert road expansion project.",
    highlights: [
      "Aerial photogrammetry",
      "Geological survey support",
      "Road safety audits"
    ]
  },
  {
    id: "7",
    slug: "westUpperEgypt",
    category: "Environment",
    image: imageUrl("geo_precision_ag_1796644722800.jpg"),
    coords: "27.1809° N, 30.8211° E",
    shortTitle: "West Upper Egypt",
    title: "West Upper Egypt Development",
    entity: "Ministry of Agriculture",
    year: "2024",
    extent: "420,000 Feddan Zone",
    sensor: "Sentinel-2 + RTK Contouring",
    epsg: "EPSG:32636",
    outcome: "35% improvement in main canal & pivot gravity irrigation efficiency",
    description: "Soil analysis and topographic surveying for large-scale agricultural reclamation.",
    highlights: [
      "Soil classification mapping",
      "Irrigation network design",
      "Contour mapping"
    ]
  },
  {
    id: "8",
    slug: "medar",
    category: "Environment",
    image: staticAssetUrl("/assets/images/14.png"),
    coords: "31.0409° N, 30.8812° E",
    shortTitle: "MEDAR Project",
    title: "Mediterranean Agriculture Remote Sensing",
    entity: "International Partners",
    year: "2023",
    extent: "1.4M Hectares Delta Belt",
    sensor: "Sentinel-2 / Landsat-9 NDVI",
    epsg: "EPSG:4326 / UTM 36N",
    outcome: "Weekly evapotranspiration & crop yield alerts across governorates",
    description: "Using satellite imagery to monitor crop health and water consumption.",
    highlights: [
      "Remote sensing analytics",
      "NDVI vegetation indexing",
      "Yield forecasting"
    ]
  },
  {
    id: "9",
    slug: "disposalKsa",
    category: "Environment",
    image: staticAssetUrl("/assets/images/15.png"),
    coords: "24.7136° N, 46.6753° E",
    shortTitle: "Waste Management KSA",
    title: "KSA Waste Disposal Site Selection",
    entity: "KSA Municipalities",
    year: "2023",
    extent: "28 Municipal Regions",
    sensor: "Multi-Criteria GIS + DEM Hydrology",
    epsg: "EPSG:32638 (UTM 38N)",
    outcome: "100% environmental hydrology buffer compliance across KSA provinces",
    description: "Spatial analysis for optimal environmental waste site locations.",
    highlights: [
      "Multi-criteria decision analysis",
      "Environmental impact GIS",
      "Hydrological risk mapping"
    ]
  },
  {
    id: "10",
    slug: "rsKsa",
    category: "Environment",
    image: imageUrl("geo_sar_maritime_1796644722735.jpg"),
    coords: "21.4858° N, 39.1925° E",
    shortTitle: "Remote Sensing KSA",
    title: "Satellite Monitoring - Saudi Arabia",
    entity: "Environmental Authority",
    year: "2024",
    extent: "Red Sea & Coastal Belt",
    sensor: "Sentinel-1 SAR + Pleiades VHR",
    epsg: "EPSG:32637 / 32638",
    outcome: "Automated 24/7 coastal slick, encroachment & shoreline change detection",
    description: "Nationwide environmental monitoring using high-resolution satellite data.",
    highlights: [
      "Change detection analysis",
      "Coastal erosion monitoring",
      "Desertification tracking"
    ]
  },
  {
    id: "11",
    slug: "tuwaik",
    category: "Private",
    image: staticAssetUrl("/assets/images/1.png"),
    coords: "24.5912° N, 46.5210° E",
    shortTitle: "Tuwaik Project",
    title: "Tuwaik Medical Village Survey",
    entity: "Private Investor",
    year: "2023",
    extent: "420 Hectare Campus",
    sensor: "Terrestrial 3D Laser Scan (TLS)",
    epsg: "EPSG:32638 (Ain el Abd)",
    outcome: "Millimeter-grade as-built scan integrated directly into Revit BIM",
    description: "Detailed site surveying and masterplan support for a private medical complex.",
    highlights: [
      "Boundary surveys",
      "BIM integration support",
      "3D laser scanning"
    ]
  },
  {
    id: "12",
    slug: "omanMarina",
    category: "Private",
    image: staticAssetUrl("/assets/images/2.jpg"),
    coords: "23.5880° N, 58.3829° E",
    shortTitle: "Oman Marina",
    title: "Marina & Resort Development - Oman",
    entity: "Private Developer",
    year: "2024",
    extent: "14 km Coastline & Basin",
    sensor: "Multibeam Echosounder + RTK",
    epsg: "EPSG:32640 (UTM 40N)",
    outcome: "IHO S-44 Special Order dredging isopach verification charts",
    description: "Hydrographic and coastal surveys for a luxury marina project.",
    highlights: [
      "Bathymetric surveys",
      "Tidal analysis",
      "Coastal engineering support"
    ]
  },
  {
    id: "13",
    slug: "goldenBeach",
    category: "Private",
    image: staticAssetUrl("/assets/images/3.png"),
    coords: "29.0211° N, 32.6625° E",
    shortTitle: "Golden Beach",
    title: "Golden Beach Resort Infrastructure",
    entity: "Real Estate Group",
    year: "2022",
    extent: "280 Hectares Red Sea",
    sensor: "UAV Photogrammetry + GNSS",
    epsg: "EPSG:32636",
    outcome: "Unified terrain, sea-view sightlines, and utility plot staking",
    description: "Surveying support for resort infrastructure and villa positioning.",
    highlights: [
      "Topographic surveying",
      "Infrastructure staking",
      "Landscape GIS"
    ]
  },
  {
    id: "14",
    slug: "newObour",
    category: "NUCA",
    image: imageUrl("geo_utility_subsurface_1796644724086.jpg"),
    coords: "30.2412° N, 31.4820° E",
    shortTitle: "New Obour City",
    title: "New Obour Strategic GIS",
    entity: "NUCA",
    year: "2024",
    extent: "13,000+ Feddans Municipal",
    sensor: "Utility Network + Branch SDE",
    epsg: "EPSG:22992 (ETM)",
    outcome: "Unified water, sewer, power & cadastral GIS with ISO QA/QC",
    description: "Creation of a unified GIS database for city planning and utility management.",
    highlights: [
      "Parcel management system",
      "Utility network GIS",
      "Urban planning support"
    ]
  },
  {
    id: "15",
    slug: "newSuez",
    category: "NUCA",
    image: staticAssetUrl("/assets/images/5.png"),
    coords: "29.9668° N, 32.5498° E",
    shortTitle: "New Suez City",
    title: "New Suez Urban Expansion",
    entity: "NUCA",
    year: "2023",
    extent: "22,000 Feddans Industrial/Residential",
    sensor: "VHR Ortho + Municipal SDE",
    epsg: "EPSG:22992 (ETM)",
    outcome: "Complete parcel subdivision & arterial road planning basemap",
    description: "Comprehensive mapping of new residential and industrial sectors.",
    highlights: [
      "Base map creation",
      "Zoning GIS",
      "Road network planning"
    ]
  },
  {
    id: "16",
    slug: "mayCity",
    category: "NUCA",
    image: imageUrl("geo_urban_3d_buildings_1796644724534.jpg"),
    coords: "29.8452° N, 31.3654° E",
    shortTitle: "15th of May City",
    title: "15th of May City Development",
    entity: "NUCA",
    year: "2024",
    extent: "Urban Core & Extensions",
    sensor: "3D nDSM + Facility BIM-GIS",
    epsg: "EPSG:22992 (ETM)",
    outcome: "Live 3D building massing & municipal facility asset register",
    description: "Infrastructure update and digital mapping for existing urban areas.",
    highlights: [
      "Digital twin modeling",
      "Asset inventory",
      "Facility management GIS"
    ]
  }
];

export const SPATIAL_INSIGHTS: InsightItem[] = [
  {
    "id": "urban",
    "index": "01",
    "title": "Smart Urban Governance",
    "tagline": "Building the Cities of Tomorrow",
    "shortDesc": "Architecting resilient urban ecosystems using digital twins and spatial AI.",
    "longDesc": "Urbanization requires precision. We utilize GIS to create 'Digital Twins' of cities, allowing for real-time monitoring of utility grids, traffic congestion patterns, and land-use efficiency. By integrating IoT sensors with spatial data, we help municipalities reduce energy waste and predict infrastructure fatigue before it happens.",
    "stats": [
      "30% Traffic Reduction",
      "25% Power Saving",
      "Digital Twins"
    ],
    "features": [
      "BIM-GIS Integration",
      "3D Solar Potential Mapping",
      "Underground Utility Detection"
    ]
  },
  {
    "id": "environment",
    "index": "02",
    "title": "Environmental Intelligence",
    "tagline": "Planetary Health Monitoring",
    "shortDesc": "Leveraging multi-spectral satellite imagery to combat climate volatility.",
    "longDesc": "Our environmental models process terabytes of Sentinel and Landsat data to track deforestation, carbon sequestration, and wetland health. We provide decision-makers with advanced 'Change Detection' algorithms that highlight ecological shifts over decades, enabling proactive conservation rather than reactive patches.",
    "stats": [
      "Real-time Deforestation Alerts",
      "Carbon Credit Auditing",
      "Remote Sensing"
    ],
    "features": [
      "LULC Classification",
      "Coastal Erosion Analytics",
      "Hydrological Modeling"
    ]
  },
  {
    "id": "logistics",
    "index": "03",
    "title": "Autonomous Logistics",
    "tagline": "Dynamic Supply Chain Flow",
    "shortDesc": "Optimizing the global movement of goods through location intelligence.",
    "longDesc": "Logistics is a spatial puzzle. By applying Network Analysis and heuristic routing algorithms, we solve complex 'Vehicle Routing Problems' (VRP). Our systems don't just find the shortest path; they find the most fuel-efficient, weather-resilient, and time-accurate routes for global fleets.",
    "stats": [
      "15% Fuel Reduction",
      "99% Delivery Accuracy",
      "Network Analyst"
    ],
    "features": [
      "Cold-Chain Geofencing",
      "Dynamic Rerouting",
      "Warehouse Proximity Analysis"
    ]
  },
  {
    "id": "agriculture",
    "index": "04",
    "title": "Precision Bio-Systems",
    "tagline": "Data-Driven Food Security",
    "shortDesc": "Maximizing agricultural ROI through multispectral crop analysis.",
    "longDesc": "We bring GIS to the field. Using NDVI (Normalized Difference Vegetation Index) and thermal imagery, we identify crop stress before it's visible to the human eye. This allows for 'Variable Rate Application' (VRA) of water and fertilizers, drastically reducing chemical runoff and increasing harvest yields per hectare.",
    "stats": [
      "40% Less Fertilizer",
      "20% Yield Increase",
      "Precision Ag"
    ],
    "features": [
      "Soil Salinity Mapping",
      "Pest Outbreak Prediction",
      "Automated Irrigation GIS"
    ]
  },
  {
    "id": "emergency",
    "index": "05",
    "title": "Mission Critical Response",
    "tagline": "Spatial Crisis Coordination",
    "shortDesc": "Saving lives through rapid hazard mapping and situational awareness.",
    "longDesc": "When disaster strikes, spatial data is the most valuable currency. Our platforms provide a 'Common Operational Picture' (COP) that syncs ground teams with satellite updates. From modeling flood inundation zones to calculating the fastest evacuation routes, we provide the tech that protects lives.",
    "stats": [
      "Fastest Response Time",
      "Risk Zone Prediction",
      "Hazus-MH"
    ],
    "features": [
      "Evacuation Modeling",
      "Live Fire Tracking",
      "Damage Proxy Maps"
    ]
  },
  {
    "id": "strategy",
    "index": "06",
    "title": "Location Analytics",
    "tagline": "Spatial Business Intelligence",
    "shortDesc": "Unlocking market potential through demographic spatial modeling.",
    "longDesc": "We transform 'Where' into 'Why'. By overlaying psychographic data with drive-time polygons and competitor heatmaps, we help retail giants identify high-yield locations. Our spatial regression models predict revenue based on foot traffic, accessibility, and neighborhood growth trends.",
    "stats": [
      "High-Confidence ROI",
      "Market Gap Analysis",
      "Business Analyst"
    ],
    "features": [
      "Cannibalization Analysis",
      "Huff Model Processing",
      "Site Selection AI"
    ]
  }
];

export const WHY_CHOOSE_US = [
  {
    "title": "Domain Authority",
    "highlight": "Industry Leadership",
    "desc": "We don't just use GIS tools; we architect them. Our team holds specialized certifications and decades of experience in solving complex spatial challenges for global enterprises.",
    "tags": [
      "Certified Experts",
      "Proven Track Record",
      "Technical Leadership"
    ]
  },
  {
    "title": "Mission-Critical Security",
    "highlight": "Sovereign Data Protection",
    "desc": "Your spatial data is a strategic asset. We implement military-grade encryption and strict governance protocols to ensure your information remains secure and compliant.",
    "tags": [
      "ISO Compliant",
      "End-to-End Encryption",
      "Data Sovereignty"
    ]
  },
  {
    "title": "Next-Gen GeoAI",
    "highlight": "Automated Intelligence",
    "desc": "Move beyond manual mapping. We integrate Machine Learning and Computer Vision to automate feature extraction, saving thousands of manual labor hours.",
    "tags": [
      "Deep Learning",
      "Automated Workflows",
      "Feature Extraction"
    ]
  },
  {
    "title": "Scalable Infrastructure",
    "highlight": "Cloud-Native Excellence",
    "desc": "Whether it's on-premise or cloud-native (AWS/Azure), our solutions are built to scale effortlessly as your data grows from gigabytes to petabytes.",
    "tags": [
      "Auto-Scaling",
      "Cloud Migration",
      "High Availability"
    ]
  },
  {
    "title": "Real-Time Analytics",
    "highlight": "Predictive Insights",
    "desc": "Transform static maps into living dashboards. We provide real-time spatial analytics that allow you to predict trends and respond to emergencies instantly.",
    "tags": [
      "Live Dashboards",
      "Predictive Modeling",
      "IoT Integration"
    ]
  },
  {
    "title": "Rapid Deployment",
    "highlight": "Agile Implementation",
    "desc": "Time is money. Our modular development approach ensures that you get your core GIS functionality up and running in weeks, not months.",
    "tags": [
      "Agile Sprints",
      "Modular Design",
      "Fast ROI"
    ]
  },
  {
    "title": "Capacity Building",
    "highlight": "Knowledge Transfer",
    "desc": "We don't just deliver a product; we empower your people. Our comprehensive training programs ensure your team can manage the system independently.",
    "tags": [
      "Staff Training",
      "Technical Support",
      "Workshops"
    ]
  },
  {
    "title": "Tailored Partnership",
    "highlight": "Client-Centric Success",
    "desc": "Every project is unique. We offer flexible engagement models and dedicated support engineers who understand your specific industry requirements.",
    "tags": [
      "Custom Solutions",
      "24/7 Support",
      "Strategic Partner"
    ]
  }
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    "id": 1,
    "name": "Dr. Mohamed Badawy",
    "role": "Chief Executive Officer",
    "expertise": "BIM-GIS Integration & Digital Twins",
    "bio": "A visionary leader in integrating BIM with GIS. Dr. Badawy has pioneered digital transformation strategies for smart cities and overseen the development of complex digital twins for major national infrastructure projects across the MENA region.",
    "education": "Ph.D. in Engineering & Geospatial Systems",
    "location": "Cairo, Egypt",
    "image": staticAssetUrl("/assets/images/1691794846858.jpg"),
    "email": "m.badawy@geoinformatics.com",
    "linkedin": "https://www.linkedin.com/company/geoinformatics-gis",
    "achievements": [
      "BIM Manager Certified",
      "Digital Twin Strategist",
      "20+ Years Experience"
    ]
  },
  {
    "id": 2,
    "name": "Eng. Badr Barfan",
    "role": "Head of AI & Remote Sensing",
    "expertise": "Deep Learning & Satellite Imagery",
    "bio": "A specialist in applying Artificial Intelligence to Earth Observation. He develops proprietary Deep Learning architectures for automated feature extraction from high-resolution satellite imagery (VHR).",
    "education": "M.Sc. in AI & Remote Sensing",
    "location": "Cairo, Egypt",
    "image": staticAssetUrl("/assets/images/1609580749773.jpg"),
    "email": "b.barfan@geoinformatics.com",
    "linkedin": "https://www.linkedin.com/company/geoinformatics-gis",
    "achievements": [
      "TensorFlow Expert",
      "GeoAI Innovator",
      "Satellite Data Specialist"
    ]
  },
  {
    "id": 3,
    "name": "Saad Barghouth",
    "role": "Senior Spatial Data Architect",
    "expertise": "Enterprise Geodatabases & Big Data",
    "bio": "Expert in designing massive spatial data schemas and high-availability Enterprise Geodatabases. He specializes in SQL performance tuning for petabyte-scale datasets.",
    "education": "B.Sc. in Computer Science & Geomatics",
    "location": "Cairo, Egypt",
    "image": staticAssetUrl("/assets/images/IMG-20251112-WA0021.jpg"),
    "email": "s.barghouth@geoinformatics.com",
    "linkedin": "https://www.linkedin.com/company/geoinformatics-gis",
    "achievements": [
      "PostgreSQL Master",
      "Data Security Lead",
      "Cloud Infrastructure"
    ]
  },
  {
    "id": 4,
    "name": "Eng. Amr Elsager",
    "role": "Lead GIS Developer",
    "expertise": "Full-Stack Web GIS & Automation",
    "bio": "A full-stack engineer focused on building high-performance Web GIS platforms and building custom ArcGIS Pro add-ins using Python.",
    "education": "B.Sc. in Software Engineering & GIS",
    "location": "Giza, Egypt",
    "image": staticAssetUrl("/assets/images/1649235665601.jpg"),
    "email": "a.elsager@geoinformatics.com",
    "linkedin": "https://www.linkedin.com/company/geoinformatics-gis",
    "achievements": [
      "ArcGIS API Master",
      "Python Automation Lead",
      "Geospatial UI/UX"
    ]
  },
  {
    "id": 5,
    "name": "Eng. Nassar",
    "role": "Principal Solution Architect",
    "expertise": "GIS Infrastructure & Security",
    "bio": "Specialized in engineering robust GIS site infrastructures. He designs highly secure, multi-tier system architectures that ensure 99.9% uptime for mission-critical portals.",
    "education": "B.Sc. in Information Technology",
    "location": "Cairo, Egypt",
    "image": staticAssetUrl("/assets/images/1764073606954.png"),
    "email": "nassar@geoinformatics.com",
    "linkedin": "https://www.linkedin.com/company/geoinformatics-gis",
    "achievements": [
      "System Architecture",
      "Security Expert",
      "Enterprise Integration"
    ]
  },
  {
    "id": 6,
    "name": "Eng. Kirolos",
    "role": "Senior DevOps Engineer",
    "expertise": "Spatial Cloud Ops & Virtualization",
    "bio": "Kirolos bridges the gap between development and operations. He specializes in containerizing geospatial workloads using Docker and Kubernetes.",
    "education": "B.Sc. in Computer Engineering",
    "location": "Cairo, Egypt",
    "image": staticAssetUrl("/assets/images/1734470791454.jpg"),
    "email": "kirolos@geoinformatics.com",
    "linkedin": "https://www.linkedin.com/company/geoinformatics-gis",
    "achievements": [
      "Kubernetes Specialist",
      "CI/CD Pipeline Lead",
      "Cloud-Native Expert"
    ]
  },
  {
    "id": 7,
    "name": "Eng. Sherif",
    "role": "Quality Assurance & QA/QC Lead",
    "expertise": "Spatial Data Accuracy & Compliance",
    "bio": "Dedicated to geospatial data excellence. Sherif designs automated QA/QC workflows to ensure products meet OGC standards and ISO 19115 requirements.",
    "education": "B.Sc. in Geomatics",
    "location": "Cairo, Egypt",
    "image": staticAssetUrl("/assets/images/1763940244673.jpg"),
    "email": "sherif@geoinformatics.com",
    "linkedin": "https://www.linkedin.com/company/geoinformatics-gis",
    "achievements": [
      "ISO Standards Expert",
      "Topology Specialist",
      "QC Automation"
    ]
  },
  {
    "id": 8,
    "name": "Eng. Salah",
    "role": "Drone Mapping & Surveying Lead",
    "expertise": "UAV Photogrammetry & Geodesy",
    "bio": "Leader of UAV aerial survey operations. Salah specializes in producing high-accuracy cadastral maps and 3D terrain models using LiDAR sensors.",
    "education": "B.Sc. in Surveying Engineering",
    "location": "Giza, Egypt",
    "image": staticAssetUrl("/assets/images/1754711654272.jpg"),
    "email": "salah@geoinformatics.com",
    "linkedin": "https://www.linkedin.com/company/geoinformatics-gis",
    "achievements": [
      "Licensed Drone Pilot",
      "LiDAR Expert",
      "Precision Surveying"
    ]
  }
];

export const TESTIMONIALS = [
  {
    "name": "Dr. Ahmed Hassan",
    "position": "GIS Director",
    "company": "Ministry of Transport",
    "text": "GeoInformatics transformed our land use planning workflows. Their enterprise GIS solutions reduced our processing time by 60% and enabled real-time decision-making across multiple transport corridors.",
    "project": "El-Dabaa & Kalabsha Axis Projects"
  },
  {
    "name": "Sarah Al-Mansouri",
    "position": "Environmental Compliance Manager",
    "company": "Environmental Compliance Center (KSA)",
    "text": "The remote sensing and satellite monitoring capabilities they provided have revolutionized our environmental tracking. We can now monitor vast areas with precision and generate compliance reports automatically.",
    "project": "West Upper Egypt Environmental Study"
  },
  {
    "name": "Eng. Mohamed Farid",
    "position": "Infrastructure Planning Lead",
    "company": "NUCA",
    "text": "Their utility network GIS implementation across our new cities is exceptional. The automated QA/QC systems ensure data integrity, and the real-time dashboards give us complete visibility over our infrastructure assets.",
    "project": "New Obour & Suez Cities Utility Networks"
  },
  {
    "name": "Khalid Al-Zahrani",
    "position": "Project Manager",
    "company": "Marafi Company",
    "text": "The smart reserve monitoring platform with IoT integration exceeded our expectations. The AI-driven conservation analytics help us make data-driven decisions for wildlife protection and habitat management.",
    "project": "Tuwaik Reserve Smart Monitoring"
  },
  {
    "name": "Dr. Layla Ibrahim",
    "position": "Spatial Data Analyst",
    "company": "Golden Beach Village",
    "text": "Their 3D GIS modeling and terrain analysis were instrumental in our master planning. The visual development simulations helped stakeholders understand the impact of different scenarios before implementation.",
    "project": "Golden Beach 3D Masterplan"
  }
];

export const PARTNERS = [
  {
    "id": "1",
    "name": "Ministry of Housing & Utilities",
    "desc": "A strategic partner in national infrastructure planning and developing road and rail networks using advanced GIS technologies.",
    "location": "Cairo, Egypt",
    "sector": "Government",
    "projectsCount": 18,
    "since": 2013
  },
  {
    "id": "2",
    "name": "New Urban Communities Authority",
    "desc": "Developing enterprise GIS for smart cities and managing complex utility networks to ensure service sustainability.",
    "location": "NAC, Egypt",
    "sector": "Government",
    "projectsCount": 14,
    "since": 2017
  },
  {
    "id": "3",
    "name": "Environmental Compliance Center",
    "desc": "Developing environmental monitoring and compliance systems using remote sensing and AI to track environmental changes.",
    "location": "Riyadh, KSA",
    "sector": "Government",
    "projectsCount": 9,
    "since": 2018
  },
  {
    "id": "4",
    "name": "Saudi Aramco",
    "desc": "Providing integrated solutions for monitoring critical facilities and oil assets using high-precision digital maps and analytics.",
    "location": "Dhahran, KSA",
    "sector": "Private",
    "projectsCount": 7,
    "since": 2020
  },
  {
    "id": "5",
    "name": "Talaat Moustafa Group (TMG)",
    "desc": "Smart facility management and GIS data integration for the management and operation of major private urban developments.",
    "location": "Egypt",
    "sector": "Private",
    "projectsCount": 11,
    "since": 2021
  },
  {
    "id": "6",
    "name": "Cairo University - Engineering",
    "desc": "Research partnership and specialized training programs to qualify professionals in digital surveying and geomatics technologies.",
    "location": "Giza, Egypt",
    "sector": "Education",
    "projectsCount": 10,
    "since": 2015
  }
];

export const TECHNOLOGIES: TechItem[] = [
  {
    "name": "ArcGIS Pro",
    "code": "AGP",
    "color": "#007AC2",
    "category": "Geospatial",
    "key": "arcgis",
    "level": "Core Platform",
    "description": "Corporate-level GIS infrastructure and spatial data management. Specialized in Portal, Server, and Data Store orchestration."
  },
  {
    "name": "Mapbox GL JS",
    "code": "MBX",
    "color": "#3b82f6",
    "category": "Geospatial",
    "key": "mapbox",
    "level": "Vector Engine",
    "description": "High-performance vector tile rendering with custom GL shaders and real-time data visualization."
  },
  {
    "name": "PostGIS",
    "code": "PGI",
    "color": "#336791",
    "category": "Geospatial",
    "key": "postgis",
    "level": "Spatial DB",
    "description": "Advanced spatial database indexing and geometry processing. Optimized for massive spatial datasets."
  },
  {
    "name": "GeoServer",
    "code": "GSR",
    "color": "#0284c7",
    "category": "Geospatial",
    "key": "geoserver",
    "level": "OGC Server",
    "description": "Open-source Java server for sharing geospatial data using OGC standards (WMS, WFS, WCS)."
  },
  {
    "name": "OpenLayers",
    "code": "OL",
    "color": "#1d4ed8",
    "category": "Geospatial",
    "key": "openlayers",
    "level": "Web Mapping",
    "description": "Heavy-duty mapping library for complex GIS web apps. Expert in custom projections and massive vector layers."
  },
  {
    "name": "Leaflet",
    "code": "LFT",
    "color": "#16a34a",
    "category": "Geospatial",
    "key": "leaflet",
    "level": "Web Mapping",
    "description": "Lightweight mapping engine for mobile-first spatial applications and quick interactive maps."
  },
  {
    "name": "QGIS Desktop",
    "code": "QGS",
    "color": "#589632",
    "category": "Geospatial",
    "key": "qgis",
    "level": "Open Desktop",
    "description": "Professional cartography and spatial analysis. Specialized in PyQGIS automation and plugin development."
  },
  {
    "name": "Next.js",
    "code": "NXT",
    "color": "#e2e8f0",
    "category": "Frontend",
    "key": "nextjs",
    "level": "Web Framework",
    "description": "Full-stack React framework for production-grade apps. Expert in SSR, ISR, and App Router architecture."
  },
  {
    "name": "TypeScript",
    "code": "TS",
    "color": "#3178C6",
    "category": "Frontend",
    "key": "typescript",
    "level": "Type System",
    "description": "Type-safe development for large-scale enterprise codebases to ensure stability and maintainability."
  },
  {
    "name": "Tailwind CSS",
    "code": "TWD",
    "color": "#06B6D4",
    "category": "Frontend",
    "key": "tailwind",
    "level": "Design System",
    "description": "Utility-first CSS framework for rapid UI development and custom design systems."
  },
  {
    "name": "GraphQL",
    "code": "GQL",
    "color": "#E10098",
    "category": "Frontend",
    "key": "graphql",
    "level": "API Layer",
    "description": "Modern API query language for efficient data fetching and complex state management."
  },
  {
    "name": "Figma",
    "code": "FIG",
    "color": "#F24E1E",
    "category": "Frontend",
    "key": "figma",
    "level": "UI Architecture",
    "description": "Collaborative interface design and rapid prototyping of GIS dashboards and user workflows."
  },
  {
    "name": "Node.js",
    "code": "NOD",
    "color": "#339933",
    "category": "Backend",
    "key": "nodejs",
    "level": "Runtime",
    "description": "Scalable backend services using event-driven, non-blocking I/O for real-time GIS updates."
  },
  {
    "name": "Python & ArcPy",
    "code": "PY",
    "color": "#3776AB",
    "category": "Backend",
    "key": "python",
    "level": "Automation & AI",
    "description": "Automated geoprocessing, ML spatial models, and advanced data science pipelines."
  },
  {
    "name": "Apache Spark",
    "code": "SPK",
    "color": "#E25A1C",
    "category": "Backend",
    "key": "spark",
    "level": "Distributed",
    "description": "Unified analytics engine for big data processing and large-scale spatial analytics."
  },
  {
    "name": "Elasticsearch",
    "code": "ELS",
    "color": "#005571",
    "category": "Backend",
    "key": "elastic",
    "level": "Spatial Index",
    "description": "Distributed search and analytics engine for high-volume logs and spatial metadata."
  },
  {
    "name": "Redis",
    "code": "RDS",
    "color": "#DC382D",
    "category": "Backend",
    "key": "redis",
    "level": "Tile Cache",
    "description": "In-memory data structure store for ultra-fast caching and real-time messaging."
  },
  {
    "name": "MongoDB",
    "code": "MNG",
    "color": "#47A248",
    "category": "Backend",
    "key": "mongodb",
    "level": "GeoJSON Store",
    "description": "NoSQL document database for flexible data modeling and rapid prototyping."
  },
  {
    "name": "AWS Cloud",
    "code": "AWS",
    "color": "#FF9900",
    "category": "Cloud & DevOps",
    "key": "aws",
    "level": "Infrastructure",
    "description": "Expertise in EC2, S3, Lambda, and VPC for high-availability spatial cloud architectures."
  },
  {
    "name": "Google Cloud",
    "code": "GCP",
    "color": "#4285F4",
    "category": "Cloud & DevOps",
    "key": "gcp",
    "level": "BigQuery GIS",
    "description": "Utilizing BigQuery and App Engine for scalable data analysis and global hosting."
  },
  {
    "name": "Kubernetes",
    "code": "K8S",
    "color": "#326CE5",
    "category": "Cloud & DevOps",
    "key": "k8s",
    "level": "Orchestration",
    "description": "Container orchestration for automated deployment, scaling, and management of microservices."
  },
  {
    "name": "Docker",
    "code": "DCK",
    "color": "#2496ED",
    "category": "Cloud & DevOps",
    "key": "docker",
    "level": "Containers",
    "description": "Packaging applications into containers for consistent development and production environments."
  },
  {
    "name": "Terraform",
    "code": "TRF",
    "color": "#7B42BC",
    "category": "Cloud & DevOps",
    "key": "terraform",
    "level": "IaC",
    "description": "Defining and providing data center infrastructure using a high-level configuration language."
  },
  {
    "name": "GitHub Actions",
    "code": "GHA",
    "color": "#2088FF",
    "category": "Cloud & DevOps",
    "key": "github_actions",
    "level": "CI/CD",
    "description": "Automating CI/CD workflows for building, testing, and deploying from GitHub directly."
  },
  {
    "name": "Flutter GIS",
    "code": "FLT",
    "color": "#02569B",
    "category": "Mobile",
    "key": "flutter",
    "level": "Field Capture",
    "description": "Developing natively compiled, multi-platform GIS mobile applications from a single codebase."
  }
];

export const REGIONAL_OFFICES = [
  {
    id: 1,
    name: "Giza Headquarters",
    city: "Cairo & Giza, Egypt",
    address: "48 Giza St, Dokki, Giza Governorate",
    phone: "+20 10 11789122",
    email: "Hr@geoinformatics-for-information-systems.com",
    coordsLabel: "30.0384° N, 31.2115° E",
    mapPos: { x: 29, y: 39 },
    projects: 150,
    teamSize: 35,
    focus: "Enterprise SDI, National Corridors & GeoAI Lab"
  },
  {
    id: 2,
    name: "New Administrative Capital Hub",
    city: "NAC, Egypt",
    address: "Government & Smart Infrastructure District",
    phone: "+20 10 11789122",
    email: "projects@geoinformatics-for-information-systems.com",
    coordsLabel: "30.0131° N, 31.7375° E",
    mapPos: { x: 35, y: 42 },
    projects: 45,
    teamSize: 12,
    focus: "NUCA Smart City Utility Networks & Digital Twins"
  },
  {
    id: 3,
    name: "Riyadh Regional Office",
    city: "Riyadh, Saudi Arabia",
    address: "King Abdullah Financial District Corridor",
    phone: "+966 11 234 5678",
    email: "ksa@geoinformatics-for-information-systems.com",
    coordsLabel: "24.7136° N, 46.6753° E",
    mapPos: { x: 64, y: 57 },
    projects: 80,
    teamSize: 15,
    focus: "Environmental Compliance & Waste Site MCDA"
  },
  {
    id: 4,
    name: "Muscat Coastal Operations",
    city: "Muscat, Oman",
    address: "Al Khuwair Maritime & Surveying Hub",
    phone: "+968 24 123 456",
    email: "oman@geoinformatics-for-information-systems.com",
    coordsLabel: "23.5880° N, 58.3829° E",
    mapPos: { x: 85, y: 65 },
    projects: 18,
    teamSize: 8,
    focus: "Hydrographic Bathymetry & Marina Masterplans"
  }
];

export const TIMELINE_MILESTONES = [
  {
    year: "1995",
    title: "Geomatics & Field Surveying Foundations",
    description: "Core founding leadership pioneered high-precision geodetic networks, cadastral mapping, and early digital cartography across Egypt.",
    achievements: ["30+ years cumulative field heritage", "National datum & geodetic control"]
  },
  {
    year: "2010",
    title: "GeoInformatics Corporate Expansion",
    description: "Consolidated spatial software engineering, enterprise geodatabases, and multidisciplinary GIS infrastructure delivery in Giza.",
    achievements: ["First enterprise geodatabase deployed", "Dedicated GIS systems engineering hub"]
  },
  {
    year: "2013",
    title: "National Transport Corridors",
    description: "Partnered with the Ministry of Transport and GARBLT on precision surveying for major Nile and highway axes.",
    achievements: ["El-Dabaa & Kalabsha Axis mapping", "50+ delivered corridor surveys"]
  },
  {
    year: "2016",
    title: "Regional Gulf Expansion",
    description: "Extended operations to Saudi Arabia and Oman with environmental compliance and coastal bathymetric programs.",
    achievements: ["KSA environmental monitoring", "Oman coastal & marina surveying"]
  },
  {
    year: "2019",
    title: "GeoAI & Remote Sensing Division",
    description: "Launched automated deep-learning feature extraction pipelines using multi-spectral Sentinel-2 and LiDAR clouds.",
    achievements: ["Mask R-CNN extraction models", "200+ cumulative project milestones"]
  },
  {
    year: "2022",
    title: "3D Digital Twins & BIM-GIS",
    description: "Unified Revit BIM assets with urban utility GIS networks for NUCA new cities and smart developments.",
    achievements: ["New Obour & New Suez SDI", "CityEngine & IoT live twins"]
  },
  {
    year: "2025",
    title: "Engineering Academy & Cloud SDI",
    description: "Scaled cloud-native PostGIS/Kubernetes spatial platforms alongside certified ArcGIS Pro & automation training.",
    achievements: ["6 specialized engineering tracks", "ISO 19115 automated QA/QC suite"]
  }
];

export const CLIENT_SECTORS = [
  "Ministry of Transport",
  "NUCA",
  "Environmental Compliance Center",
  "Saudi Aramco",
  "Talaat Moustafa Group",
  "GARBLT",
  "Cairo University",
  "Marafi",
  "Ministry of Housing",
  "MEDAR International"
];
