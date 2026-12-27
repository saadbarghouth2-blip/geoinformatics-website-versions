import companyPhotos from "./companyPhotos.json";
export type RemoteSensingCategory =
  | "Spectral & Climate"
  | "Land & Hazards"
  | "UAV & 3D Elevation"
  | "GeoAI & Conservation";

export interface SpectralIndexSpec {
  id: "ndvi" | "ndwi" | "ndbi" | "savi" | "msavi" | "ndsi" | "evi";
  code: string;
  name: string;
  formula: string;
  bandsUsed: ("Blue" | "Green" | "Red" | "NIR" | "SWIR1" | "TIR")[];
  rangeLabel: string;
  sensors: string;
  idealUse: string;
  fieldInsight: string;
  image: string;
  spectralFilterCss: string;
  accentHex: string;
}

export interface RemoteSensingModule {
  id: string;
  index: string;
  category: RemoteSensingCategory;
  shortTitle: string;
  title: string;
  subtitle: string;
  summary: string;
  sensorSuite: string;
  resolution: string;
  cadence: string;
  coreOutput: string;
  image: string;
  secondaryImage: string;
  pipeline: { step: string; detail: string }[];
  deliverables: string[];
  impactMetric: string;
}

export const SPECTRAL_INDICES: SpectralIndexSpec[] = [
  {
    id: "ndvi",
    code: "NDVI",
    name: "Normalized Difference Vegetation Index",
    formula: "(NIR − Red) / (NIR + Red)",
    bandsUsed: ["Red", "NIR"],
    rangeLabel: "-1.00 to +1.00",
    sensors: "Sentinel-2 B8/B4 · Landsat 9 · UAV Multispectral",
    idealUse: "Dense Canopy Health, Agricultural Vigor & Chlorophyll Biomass",
    fieldInsight:
      "Quantifies photosynthetic activity by contrasting near-infrared leaf cell reflection against strong red chlorophyll absorption.",
    image: "/assets/images/real-crop-monitoring.jpg",
    spectralFilterCss: "contrast(1.16) saturate(1.28) brightness(0.96)",
    accentHex: "#10b981",
  },
  {
    id: "ndwi",
    code: "NDWI",
    name: "Normalized Difference Water Index",
    formula: "(Green − NIR) / (Green + NIR)  |  (NIR − SWIR) / (NIR + SWIR)",
    bandsUsed: ["Green", "NIR", "SWIR1"],
    rangeLabel: "-1.00 to +1.00",
    sensors: "Sentinel-2 B3/B8/B11 · Landsat OLI",
    idealUse: "Surface Water Extraction, Flood Plumes & Crop Leaf Turgor",
    fieldInsight:
      "Isolates open reservoirs, Nile canal networks, flash-flood inundation zones, and canopy water stress independent of dry soils.",
    image: "/assets/images/real-gis-app-dev-detail.jpg",
    spectralFilterCss: "contrast(1.18) saturate(1.2) brightness(0.95)",
    accentHex: "#0ea5e9",
  },
  {
    id: "ndbi",
    code: "NDBI",
    name: "Normalized Difference Built-Up Index",
    formula: "(SWIR1 − NIR) / (SWIR1 + NIR)",
    bandsUsed: ["NIR", "SWIR1"],
    rangeLabel: "-1.00 to +1.00",
    sensors: "Sentinel-2 B11/B8 · Landsat 8/9 SWIR",
    idealUse: "Impervious Urban Footprints, Informal Sprawl & Concrete Density",
    fieldInsight:
      "Separates asphalt roadbeds, roofs, and rapid urban expansion belts from natural bare desert rock and cropland.",
    image: "/assets/images/real-building-heights.jpg",
    spectralFilterCss: "contrast(1.18) saturate(1.12) brightness(0.96)",
    accentHex: "#f59e0b",
  },
  {
    id: "savi",
    code: "SAVI",
    name: "Soil Adjusted Vegetation Index",
    formula: "((NIR − Red) / (NIR + Red + L)) × (1 + L)   [L = 0.5]",
    bandsUsed: ["Red", "NIR"],
    rangeLabel: "-1.50 to +1.50",
    sensors: "Sentinel-2 L2A · PlanetScope · MicaSense UAV",
    idealUse: "Arid Desert Reclamation & Early-Stage Row Crops (< 40% Cover)",
    fieldInsight:
      "Introduces soil brightness factor (L = 0.5) to eliminate sandy background reflectance bias across new desert reclamation pivots.",
    image: "/assets/images/real-crop-monitoring.jpg",
    spectralFilterCss: "contrast(1.15) saturate(1.22) brightness(0.96)",
    accentHex: "#84cc16",
  },
  {
    id: "msavi",
    code: "MSAVI",
    name: "Modified Soil Adjusted Vegetation Index (MSAVI2)",
    formula: "(2×NIR + 1 − √((2×NIR + 1)² − 8×(NIR − Red))) / 2",
    bandsUsed: ["Red", "NIR"],
    rangeLabel: "-1.00 to +1.00",
    sensors: "Sentinel-2 L2A · Multispectral Drone Grids",
    idealUse: "Zero-Parameter Sparse Germination & Arid Wady Flora",
    fieldInsight:
      "Dynamically self-calibrates soil adjustment without needing a fixed L constant—ideal for germination and desert range reserves.",
    image: "/assets/images/real-digital-maps-detail.jpg",
    spectralFilterCss: "contrast(1.16) saturate(1.24) brightness(0.95)",
    accentHex: "#22c55e",
  },
  {
    id: "ndsi",
    code: "NDSI",
    name: "Normalized Difference Salinity / Snow Index",
    formula: "(Red − NIR) / (Red + NIR)  |  (Green − SWIR1) / (Green + SWIR1)",
    bandsUsed: ["Green", "Red", "SWIR1"],
    rangeLabel: "-1.00 to +1.00",
    sensors: "Sentinel-2 · Landsat OLI · WorldView-3 SWIR",
    idealUse: "Soil Salinization Crusts, Sabkha Monitoring & Highland Snow",
    fieldInsight:
      "Detects surface salt crusts degrading agricultural soil fertility as well as seasonal snowpack accumulation for watershed runoff.",
    image: "/assets/images/real-oil-spill-detection.jpg",
    spectralFilterCss: "contrast(1.2) saturate(1.14) brightness(0.96)",
    accentHex: "#38bdf8",
  },
  {
    id: "evi",
    code: "EVI",
    name: "Enhanced Vegetation Index",
    formula: "2.5 × ((NIR − Red) / (NIR + 6×Red − 7.5×Blue + 1))",
    bandsUsed: ["Blue", "Red", "NIR"],
    rangeLabel: "-1.00 to +1.00",
    sensors: "Sentinel-2 B2/B4/B8 · MODIS · Landsat 9",
    idealUse: "Dense Irrigated Orchards, Coastal Mangroves & Aerosol Correction",
    fieldInsight:
      "Uses the blue band to cancel atmospheric haze and decouples dense canopy signal where standard NDVI saturates.",
    image: "/assets/images/real-crop-monitoring-detail.jpg",
    spectralFilterCss: "contrast(1.16) saturate(1.26) brightness(0.96)",
    accentHex: "#059669",
  },
];

export const REMOTE_SENSING_MODULES: RemoteSensingModule[] = [
  {
    id: "spectral-indices",
    index: "01",
    category: "Spectral & Climate",
    shortTitle: "Spectral Index Suite",
    title: "Multi-Spectral Index Analysis",
    subtitle: "NDVI · NDWI · NDBI · SAVI · MSAVI · NDSI · EVI",
    summary:
      "Automated radiometric computation across 7 calibrated spectral indices turning raw L2A orbital reflectance into crop vigor, soil salinity, moisture, and impervious built-up maps.",
    sensorSuite: "Sentinel-2 L2A · Landsat 9 · PlanetScope 3 m",
    resolution: "3 m – 10 m Multispectral",
    cadence: "5-Day Orbital Revisit",
    coreOutput: "Calibrated GeoTIFF Time-Series & Stress Zones",
    image: "/assets/images/real-digital-maps-detail.jpg",
    secondaryImage: "/assets/images/real-crop-monitoring.jpg",
    pipeline: [
      { step: "L2A Bottom-of-Atmosphere", detail: "Sen2Cor atmospheric & cirrus masking across bands B2–B12." },
      { step: "7-Index Matrix Computation", detail: "Automated NDVI, NDWI, NDBI, SAVI, MSAVI, NDSI & EVI stacking." },
      { step: "Parcel Zonal Statistics", detail: "Mean, min, and seasonal delta anomaly flags per GIS polygon." },
    ],
    deliverables: [
      "Crop Chlorophyll & Water Stress Maps (NDVI / EVI / NDWI)",
      "Soil Salinity & Desert Reclamation Indexes (SAVI / MSAVI / NDSI)",
      "Impervious Surface Growth Masks (NDBI)",
    ],
    impactMetric: "Detects physiological stress 10–14 days before visible wilting",
  },
  {
    id: "disaster-impact",
    index: "02",
    category: "Land & Hazards",
    shortTitle: "Disaster Assessment",
    title: "Disaster Impact Assessment",
    subtitle: "Pre/Post-Event Flood, Seismic, Wildland & Infrastructure Damage",
    summary:
      "Rapid emergency fusion of cloud-penetrating SAR radar and sub-meter optical imagery to map flood extents, road washouts, structural collapse proxies, and affected population counts.",
    sensorSuite: "Sentinel-1 SAR · WorldView-3 · Pleiades Neo",
    resolution: "30 cm Optical / 10 m SAR",
    cadence: "< 6 Hr Emergency Turnaround",
    coreOutput: "Damage Grading Vector Layers & COP Feed",
    image: "https://images-assets.nasa.gov/image/PIA17376/PIA17376~medium.jpg",
    secondaryImage: "https://images-assets.nasa.gov/image/PIA26112/PIA26112~medium.jpg",
    pipeline: [
      { step: "Pre-Event Baseline Lock", detail: "Retrieve last verified cloud-free corridor archive before trigger." },
      { step: "Coherence & Backscatter Diff", detail: "Measure SAR interferometric drop and NDWI flood ponding contours." },
      { step: "Asset Vulnerability Join", detail: "Intersect hazard polygons with hospitals, substations & highways." },
    ],
    deliverables: [
      "Flash-Flood Inundation Depth & Culvert Breach Maps",
      "Building & Bridge Structural Damage Proxy Grades",
      "Emergency Evacuation & Relief Staging Routes",
    ],
    impactMetric: "Delivers verified Common Operational Picture (COP) layers within hours",
  },
  {
    id: "land-surface-temp",
    index: "03",
    category: "Spectral & Climate",
    shortTitle: "LST Thermal Mapping",
    title: "Land Surface Temperature (LST)",
    subtitle: "Split-Window Thermal Infrared Radiometry & Emissivity Calibration",
    summary:
      "High-precision thermal infrared retrieval converting Landsat TIRS, ECOSTRESS, and thermal UAV feeds into radiometrically corrected Kelvin/Celsius surface temperature grids.",
    sensorSuite: "Landsat 8/9 TIRS · ECOSTRESS · Thermal UAV",
    resolution: "30 m Downscaled / 0.1 m UAV",
    cadence: "Diurnal & Seasonal Passes",
    coreOutput: "Emissivity-Corrected LST Rasters (°C / °K)",
    image: "https://images-assets.nasa.gov/image/PIA23786/PIA23786~medium.jpg",
    secondaryImage: "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001787/GSFC_20171208_Archive_e001787~medium.jpg",
    pipeline: [
      { step: "Thermal Band Calibration", detail: "Convert TIRS Band 10/11 digital numbers to Top-of-Atmosphere radiance." },
      { step: "NDVI Emissivity Correction", detail: "Weight fractional vegetation cover for accurate surface emissivity (ε)." },
      { step: "Sharp Thermal Pan-Sharpening", detail: "Regress LST against 10–30 m optical indices for parcel resolution." },
    ],
    deliverables: [
      "Calibrated Daytime & Nighttime Surface Temperature (°C) Rasters",
      "Evapotranspiration & Industrial Cooling Effluent Plumes",
      "Solar PV & Pipeline Thermal Anomaly Inspections",
    ],
    impactMetric: "±0.8 °C thermal retrieval fidelity calibrated against ground stations",
  },
  {
    id: "urban-heat-island",
    index: "04",
    category: "Spectral & Climate",
    shortTitle: "Urban Heat Islands",
    title: "Urban Heat Island (UHI) Analysis",
    subtitle: "Microclimate Hotspot Modeling, Canopy Equity & Cool-Corridor Design",
    summary:
      "Correlates multi-year Land Surface Temperature with NDBI impervious density and 3D building canyons to pinpoint neighborhood heat stress and quantify green-cooling interventions.",
    sensorSuite: "Landsat TIRS · Sentinel-2 · 3D nDSM Geometry",
    resolution: "10 m District Microclimate Grid",
    cadence: "Summer Peak & Multi-Year Trend",
    coreOutput: "District Heat Vulnerability & Mitigation Atlas",
    image: "/assets/images/real-digital-twins-detail.jpg",
    secondaryImage: "/assets/images/real-building-heights.jpg",
    pipeline: [
      { step: "SUHI Intensity Delta", detail: "Compute pixel-by-pixel urban temperature anomaly above rural baseline." },
      { step: "3D Urban Morphology Join", detail: "Fuse NDBI built density, sky-view factor & albedo against LST." },
      { step: "Cool-Corridor Simulation", detail: "Rank districts by thermal burden for urban forestry & cool roofs." },
    ],
    deliverables: [
      "Neighborhood Surface Urban Heat Island (SUHI) Hotspots",
      "Tree-Canopy Cooling Offset & High-Albedo Rooftop Audit",
      "Municipal Climate Adaptation Priority Scorecard",
    ],
    impactMetric: "Guides greening investments up to −3.8 °C localized surface cooling",
  },
  {
    id: "carbon-emissions",
    index: "05",
    category: "Spectral & Climate",
    shortTitle: "Carbon Emissions",
    title: "Carbon Emissions & Plume Tracking",
    subtitle: "GHG Point-Source Plume Analytics & Above-Ground Carbon Accounting",
    summary:
      "Combines hyperspectral trace-gas retrievals with biomass allometry to track CO₂/CH₄ emission plumes across industrial complexes, ports, and urban corridors alongside carbon sink stocks.",
    sensorSuite: "Sentinel-5P TROPOMI · GHGSat · OCO-3 · Biomass Radar",
    resolution: "25 m Plume / 5.5 km Regional",
    cadence: "Daily Orbital Sweep",
    coreOutput: "Scope-1 Facility Plume Ledger & Carbon Sink Maps",
    image: "https://images-assets.nasa.gov/image/PIA23781/PIA23781~orig.jpg",
    secondaryImage: "https://images-assets.nasa.gov/image/PIA18934/PIA18934~medium.jpg",
    pipeline: [
      { step: "Spectrometer Trace Gas Ingest", detail: "Ingest CH₄, NO₂, CO & column CO₂ concentration retrievals." },
      { step: "Wind-Vector Plume Inversion", detail: "Separate industrial & flaring plumes from upwind ambient background." },
      { step: "Biomass Sink Ledger", detail: "Contrast emissions against coastal mangrove & greenbelt sequestration." },
    ],
    deliverables: [
      "Geolocated Methane & Industrial Flaring Plume Hotspots",
      "Blue-Carbon Mangrove & Orchard Biomass Sequestration Audits",
      "ESG & Sovereign Nationally Determined Contribution (NDC) Ledgers",
    ],
    impactMetric: "Pinpoints high-intensity point-source emissions across 100k+ km² zones",
  },
  {
    id: "water-vapor",
    index: "06",
    category: "Spectral & Climate",
    shortTitle: "Water Vapor & Moisture",
    title: "Water Vapor & Atmospheric Analysis",
    subtitle: "Total Precipitable Water (TPW) & Coastal Humidity Profiles",
    summary:
      "Extracts Total Column Water Vapor (TCWV) using near-infrared and thermal split-window physics to sharpen surface imagery calibration and forecast convective storm/fog risk.",
    sensorSuite: "MODIS / Sentinel-3 SLSTR · Sentinel-2 B9 Water Vapor",
    resolution: "60 m – 300 m Atmospheric",
    cadence: "Daily / Sub-Daily Synoptic",
    coreOutput: "Columnar Water Vapor (g/cm²) & Haze Grids",
    image: "https://images-assets.nasa.gov/image/PIA01052/PIA01052~medium.jpg",
    secondaryImage: "https://images-assets.nasa.gov/image/PIA26186/PIA26186~medium.jpg",
    pipeline: [
      { step: "Absorption Channel Ratioing", detail: "Compare water-vapor sensitive 940 nm band against reference windows." },
      { step: "Synoptic Moisture Gridding", detail: "Produce spatially continuous precipitable water vapor (mm) fields." },
      { step: "Radiometric Down-Correction", detail: "Eliminate vapor distortion across desert and coastal optical archives." },
    ],
    deliverables: [
      "Total Precipitable Water Vapor (TPW) Atmospheric Maps",
      "Coastal Fog & High-Humidity Aviation / Marine Risk Advisories",
      "Atmospheric Correction Profiles for Optical Satellites",
    ],
    impactMetric: "Boosts radiometric surface consistency across Red Sea & Delta humidity belts",
  },
  {
    id: "lulc-classification",
    index: "07",
    category: "Land & Hazards",
    shortTitle: "LULC Classification",
    title: "Land Use / Land Cover (LULC)",
    subtitle: "Multi-Class Supervised, OBIA & Foundation Model Mapping",
    summary:
      "Classifies regional territories into crisp, topologically clean thematic tiers—urban residential, industrial, irrigated crops, bare desert, water bodies, and wetland habitats.",
    sensorSuite: "Sentinel-2 · WorldView-3 · Pleiades + Radar Fusion",
    resolution: "0.5 m – 10 m Thematic Maps",
    cadence: "Seasonal / Annual Benchmarks",
    coreOutput: "Topology-Clean LULC Polygons & Area Ledgers",
    image: "/assets/images/real-digital-maps-detail.jpg",
    secondaryImage: "/assets/images/real-enterprise-gis.jpg",
    pipeline: [
      { step: "Object-Based Segmentation (OBIA)", detail: "Group homogeneous spectral pixels into geodetic terrain parcels." },
      { step: "Multi-Epoch Phenology Fusion", detail: "Feed summer + winter spectral curves plus SAR texture into classifiers." },
      { step: "Confusion Matrix QA Audit", detail: "Verify overall Kappa >= 0.90 against GPS ground-truth field points." },
    ],
    deliverables: [
      "14-Class Standardized National LULC Geodatabase",
      "Cross-Tabulated Acreage Transition Matrices (Feddans / Hectares)",
      "Agricultural Encroachment & Urban Zoning Audits",
    ],
    impactMetric: "Achieves > 94.5% validated thematic classification accuracy",
  },
  {
    id: "change-detection",
    index: "08",
    category: "Land & Hazards",
    shortTitle: "Automated Change AI",
    title: "Automated Change Detection",
    subtitle: "Siamese Neural Multi-Epoch Monitoring & Encroachment Alerts",
    summary:
      "Continuously compares T1 vs. T2 orbital acquisitions using co-registered Siamese deep-learning models to auto-flag newly constructed buildings, earthworks, quarries, and coastline shifts.",
    sensorSuite: "PlanetScope · Airbus SPOT · WorldView · Sentinel-1",
    resolution: "30 cm – 3 m Bi-Temporal",
    cadence: "Weekly / Monthly Watch",
    coreOutput: "Verified New-Construction & ROW Alert Polygons",
    image: "https://images-assets.nasa.gov/image/iss073e0134628/iss073e0134628~medium.jpg",
    secondaryImage: "https://images-assets.nasa.gov/image/PIA02988/PIA02988~medium.jpg",
    pipeline: [
      { step: "Sub-Pixel Co-Registration", detail: "Align T1 & T2 passes (< 0.4 px RMSE) to eliminate parallax false alarms." },
      { step: "Siamese Semantic Diff", detail: "Ignore seasonal foliage or shadows while isolating structural footprints." },
      { step: "Inspector Mobile Dispatch", detail: "Push GeoJSON alert pins straight to field compliance tablets." },
    ],
    deliverables: [
      "Automated Illegal Urban Construction Alert Queue",
      "Right-of-Way (ROW) Corridor & Quarry Expansion Polygons",
      "Chronological Time-Series Change Animation Reels",
    ],
    impactMetric: "Compresses provincial change-audit turnaround from months to < 48 hours",
  },
  {
    id: "uav-drone-analysis",
    index: "09",
    category: "UAV & 3D Elevation",
    shortTitle: "UAV Drone Analytics",
    title: "UAV Drone Imagery Analysis",
    subtitle: "RTK/PPK True Orthomosaics, Oblique 3D Meshes & Corridor Inspections",
    summary:
      "Turns high-overlap RTK/PPK multispectral and RGB drone flights into 1.5 cm ground-sample-distance orthomosaics, structural crack audits, and plant-level crop stand counts.",
    sensorSuite: "RTK Photogrammetry · Oblique Cameras · MicaSense",
    resolution: "1.5 cm – 3 cm GSD",
    cadence: "On-Demand Flight Campaigns",
    coreOutput: "True Orthophotos, 3D Reality Meshes & Cut/Fill",
    image: "/assets/images/real-drone-mapping.jpg",
    secondaryImage: "/assets/images/real-utility-networks-detail.jpg",
    pipeline: [
      { step: "CORS PPK Trajectory Solving", detail: "Tightly couple onboard GNSS/IMU kinematics with base control." },
      { step: "Structure-from-Motion (SfM)", detail: "Generate dense tie-point clouds, true ortho and seamless textured mesh." },
      { step: "Engineering Volumetrics", detail: "Measure earthwork stockpiles, road deflection, and tower thermal faults." },
    ],
    deliverables: [
      "Survey-Grade True Orthomosaic TIFF/ECW Mosaics",
      "Annotated Structural Inspection & Solar Thermal Anomaly Maps",
      "Cut/Fill Excavation Progress & As-Built Verification Sheets",
    ],
    impactMetric: "Delivers engineering field deliverables 15x faster than manual survey crews",
  },
  {
    id: "las-dtm-dsm",
    index: "10",
    category: "UAV & 3D Elevation",
    shortTitle: "LAS → DTM & DSM",
    title: "LAS Dataset to DTM & DSM Rasters",
    subtitle: "ASPRS Point Cloud Classification, Hydro-Breaklines & 3D Surfaces",
    summary:
      "Classifies raw multi-return LiDAR LAS/LAZ clouds (Ground, Low/High Vegetation, Buildings, Powerlines) to derive centimeter-accurate Bare-Earth DTM, First-Surface DSM, and nDSM rasters.",
    sensorSuite: "Airborne UAV LiDAR · Mobile Mapping MMS · TLS",
    resolution: "250 – 800 pts/m² (ASPRS Class I)",
    cadence: "Single Pass Multi-Return",
    coreOutput: "Bare-Earth DTM · First-Surface DSM · nDSM · 0.25m Contours",
    image: "https://images-assets.nasa.gov/image/PIA06661/PIA06661~medium.jpg",
    secondaryImage: "https://images-assets.nasa.gov/image/PIA04967/PIA04967~medium.jpg",
    pipeline: [
      { step: "Noise Filtering & Ground Separation", detail: "Progressive TIN densification isolates true bare ground under foliage." },
      { step: "Hydro-Flattened DTM & DSM", detail: "Burn bridge/culvert breaklines cleanly into hydro-conditioned terrain rasters." },
      { step: "Vertical RMSE Certification", detail: "Validate against independent RTK checkpoints within ±3 cm tolerance." },
    ],
    deliverables: [
      "ASPRS-Classified LAS/LAZ Archives (Ground / Building / Canopy)",
      "Hydrologically Enforced DTM & First-Surface DSM Cloud GeoTIFFs",
      "Normalized Surface nDSM Building Heights & Fine Contours",
    ],
    impactMetric: "Achieves ASPRS Class I vertical elevation fidelity down to ±3.0 cm",
  },
  {
    id: "ai-model-training",
    index: "11",
    category: "GeoAI & Conservation",
    shortTitle: "GeoAI Model Training",
    title: "AI Model Training & MLOps",
    subtitle: "Custom PyTorch Vision Transformers, U-Net & Mask R-CNN Pipelines",
    summary:
      "Builds, trains, and deploys custom deep-learning models specifically tailored to MENA arid terrain, architectural rooftops, road furniture, desert solar arrays, and marine radar signatures.",
    sensorSuite: "PyTorch · ArcGIS Deep Learning · TensorRT GPU",
    resolution: "Multi-Resolution Architecture",
    cadence: "Continuous Active Learning",
    coreOutput: "Exported DLRPK / ONNX Models & Inference APIs",
    image: "https://images-assets.nasa.gov/image/ARC-2008-ACD08-0272-002/ARC-2008-ACD08-0272-002~medium.jpg",
    secondaryImage: "https://images-assets.nasa.gov/image/PIA26616/PIA26616~medium.jpg",
    pipeline: [
      { step: "Domain Chip Curation", detail: "Annotate clean regional polygons into rotation-augmented training chips." },
      { step: "Distributed GPU Training", detail: "Fine-tune Mask R-CNN, SegFormer & Swin models with focal loss." },
      { step: "Precision MLOps Serving", detail: "Deploy containerized GPU workers outputting topology-clean vectors." },
    ],
    deliverables: [
      "Custom Trained Esri .dlpk / PyTorch ONNX Weights",
      "F1-Score & IoU Validation Benchmark Report (> 92% Recall)",
      "Automated Human-in-the-Loop Active Re-Training Loop",
    ],
    impactMetric: "Cuts manual GIS digitization effort by 80% across regional basemap cycles",
  },
  {
    id: "insight-reporting",
    index: "12",
    category: "GeoAI & Conservation",
    shortTitle: "Insight Reporting",
    title: "Spatial Insight Reporting",
    subtitle: "Executive Environmental Briefs, Trend Charts & Automated Dossiers",
    summary:
      "Converts complex multi-band satellite analytics into board-ready PDF compliance dossiers, automated KPI dashboards, corridor violation scorecards, and ministry-grade spatial briefings.",
    sensorSuite: "GeoCore BI · ArcPy Automated Cartography · STAC Feeds",
    resolution: "Portfolio-to-Parcel Aggregation",
    cadence: "Automated Weekly / Monthly Dispatch",
    coreOutput: "Executive Dashboards & Audit-Ready Geo-Dossiers",
    image: "https://images-assets.nasa.gov/image/NHQ202306210025/NHQ202306210025~medium.jpg",
    secondaryImage: companyPhotos.reception,
    pipeline: [
      { step: "Automated KPI Aggregation", detail: "Summarize raster statistics across governorate, parcel & corridor boundaries." },
      { step: "Cartographic Layout Synthesis", detail: "Auto-render before/after map insets, indices charts & coordinate tables." },
      { step: "Role-Routed Delivery", detail: "Publish interactive executive views alongside signed PDF compliance logs." },
    ],
    deliverables: [
      "Automated Weekly Satellite Monitoring Executive Bulletins",
      "Site-by-Site Compliance Violation Forensic Cards",
      "Board-Level Interactive Location BI Dashboards",
    ],
    impactMetric: "Eliminates 90% of manual screenshot-and-slide executive reporting cycles",
  },
  {
    id: "nature-reserves",
    index: "13",
    category: "GeoAI & Conservation",
    shortTitle: "Nature Reserves EO",
    title: "Nature Reserve Satellite Management",
    subtitle: "Biosphere Habitat Health, Encroachment Buffer & Off-Road Track AI",
    summary:
      "Monitors protected desert sanctuaries, coral-mangrove lagoons, and wildlife corridors from orbit—tracking acacia/palm regeneration, buffer encroachment, illegal grazing, and seasonal wadi waterholes.",
    sensorSuite: "Sentinel-2 · PlanetScope 3 m · Sentinel-1 SAR",
    resolution: "3 m Daily Reserve Patrol",
    cadence: "Continuous Buffer Surveillance",
    coreOutput: "Reserve Conservation Portal & Ranger Alerts",
    image: "/assets/images/real-crop-monitoring-detail.jpg",
    secondaryImage: "/assets/images/real-oil-spill-detection.jpg",
    pipeline: [
      { step: "Habitat Baseline Zoning", detail: "Map core conservation zones, wadi flora belts & buffer boundaries." },
      { step: "Track & Fence Breach AI", detail: "Detect unauthorized off-road tire tracks, camp structures & quarry pits." },
      { step: "Ranger Mobile Sync", detail: "Dispatch prioritized coordinates & ecological stress alerts to field patrols." },
    ],
    deliverables: [
      "Annual Habitat Biomass & Mangrove Canopy Recovery Atlas",
      "Automated Reserve Fence & Buffer Trespass Alerting",
      "Seasonal Wadi Moisture & Wildlife Grazing Corridor Maps",
    ],
    impactMetric: "Protects multi-thousand-km² nature reserves with zero physical blind spots",
  },
];

export const REMOTE_SENSING_CATEGORIES: ("All" | RemoteSensingCategory)[] = [
  "All",
  "Spectral & Climate",
  "Land & Hazards",
  "UAV & 3D Elevation",
  "GeoAI & Conservation",
];

export function filterRemoteSensingModules(
  modules: RemoteSensingModule[],
  category: string,
  query = ""
): RemoteSensingModule[] {
  const byCat = category === "All" || !category
    ? modules
    : modules.filter((m) => m.category === category);
  const q = query.trim().toLowerCase();
  if (!q) return byCat;
  return byCat.filter(
    (m) =>
      m.title.toLowerCase().includes(q) ||
      m.subtitle.toLowerCase().includes(q) ||
      m.summary.toLowerCase().includes(q) ||
      m.sensorSuite.toLowerCase().includes(q)
  );
}

export function getSpectralIndexById(id: string): SpectralIndexSpec {
  return SPECTRAL_INDICES.find((idx) => idx.id === id) ?? SPECTRAL_INDICES[0];
}
