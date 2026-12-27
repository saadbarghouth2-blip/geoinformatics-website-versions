import { imageUrl, staticAssetUrl } from "../utils/imageUrl";
export type TrainingCourseCategory =
  | "GIS"
  | "Remote Sensing"
  | "Web & Automation"
  | "Specialist Courses";

export interface TrainingSyllabusModule {
  code: string;
  title: string;
  details: string;
  subtopics?: string[];
}

export interface TrainingCourse {
  id: string;
  number: string;
  pdfPage: string;
  trackLabel: string;
  category: TrainingCourseCategory;
  title: string;
  subtitle: string;
  durationDays?: number;
  trainingHours?: number;
  durationLabel: string;
  status: "Available" | "Coming Soon";
  prerequisites: string[];
  about: string;
  audienceNote?: string;
  tools: string[];
  learningOutcomes: string[];
  modules: TrainingSyllabusModule[];
  practicalProject?: string;
  image: string;
}

export interface CareerPathProfile {
  id: "gis-specialist" | "gis-analyst" | "remote-sensing-analyst" | "specialized-courses";
  title: string;
  roleTag: string;
  description: string;
  recommendedCourseIds: string[];
}

export const TRAINING_CONTACT_INFO = {
  registrationFormUrl:
    "https://docs.google.com/forms/d/e/1FAIpQLSciJ-aOyNd2Pc048vkPRbBoOZD7C-7aVlBmIGTjf0hWawkqLQ/viewform",
  cataloguePdfUrl: staticAssetUrl("/assets/aistudio/GeoInformats_Courses_2026_99bd15c1.pdf"),
  heroEarthImage: staticAssetUrl("/assets/training/academy_hero_banner.jpg"),
  studioMentorshipImage: imageUrl("academy_studio_mentorship_1796724203462.jpg"),
  phone: "+20 10 33143345",
  phoneFormattedPdf: "+20 103 314 3345",
  whatsappUrl: "https://wa.me/201033143345",
  officeHours: "9:00 AM – 5:00 PM",
  emailPrimary: "info@geoinformatics-for-information-systems.com",
  emailHr: "hr@geoinformatics-for-information-systems.com",
  website: "www.geoinformatics-for-information-systems.com",
  address:
    "Dokki, Charles de Gaulle Street, Orman Building, opposite the State Council, Fifth Floor, Apartment 57",
  philosophyHeadline: "Knowledge grounded in practical experience.",
  philosophyPillars: [
    {
      label: "Learn",
      detail: "Understand the method and foundational spatial architecture.",
    },
    {
      label: "Apply",
      detail: "Build a practical workflow using real geospatial datasets.",
    },
    {
      label: "Communicate",
      detail: "Review outputs critically and present clear decision-ready results.",
    },
  ],
};

export const TRAINING_ABOUT_PDF = {
  intro:
    "GeoInformatics for Information Systems brings together geography, computer science, and information technology to support spatial data analysis, management, and decision-making.",
  ourTrainingApproach:
    "Training connects core concepts with practical exercises and case studies drawn from the company's geospatial work. Participants develop workflows, review their outputs, and communicate results in ways that support professional practice.",
  ourServices: [
    { name: "Remote sensing", detail: "satellite image processing and analysis." },
    { name: "GIS solutions", detail: "mapping, spatial analysis, and Web GIS." },
    { name: "Survey technology", detail: "field data collection." },
    { name: "Software development", detail: "custom systems and digital transformation." },
    { name: "VR & AR", detail: "interactive spatial visualization." },
    { name: "Consultancy", detail: "engineering, business intelligence, and applied studies." },
  ],
  ourDirection:
    "Advance technology-led solutions, contribute to community and national development, grow across local and international markets, invest in continuous learning, and support collaboration and sustainable growth.",
  learnApplyCommunicate: "Understand the method. Build a practical workflow. Present clear results.",
};

export const TRAINING_CATEGORY_TABS: ("All" | TrainingCourseCategory)[] = [
  "All",
  "GIS",
  "Remote Sensing",
  "Web & Automation",
  "Specialist Courses",
];

export const TRAINING_COURSES_2026: TrainingCourse[] = [
  {
    id: "gis-core-techniques",
    number: "01",
    pdfPage: "p. 05",
    trackLabel: "01 / GIS Foundations",
    category: "GIS",
    title: "GIS Core Techniques",
    subtitle: "Spatial Data Architecture, Coordinate Systems, Editing & Cartography",
    durationDays: 5,
    trainingHours: 20,
    durationLabel: "5 days · 20 training hours",
    status: "Available",
    prerequisites: ["No prerequisites."],
    about:
      "Build a practical foundation in geographic information systems (GIS). Learn to organize spatial data, work with coordinate systems, create and edit features, and communicate results through clear, professional maps in ArcGIS Pro.",
    tools: ["ArcGIS Pro", "File Geodatabase", "GCS & PCS", "Attribute & Spatial Queries"],
    learningOutcomes: [
      "Distinguish vector and raster data and select an appropriate data model.",
      "Use geographic and projected coordinate systems appropriately.",
      "Create a geodatabase, edit features, and connect spatial and tabular data.",
      "Apply attribute and spatial queries and export a well-designed map layout.",
    ],
    modules: [
      {
        code: "01",
        title: "Introduction to GIS",
        details: "What is GIS? GIS components and capabilities.",
      },
      {
        code: "02",
        title: "GIS data",
        details: "Spatial data; raster and vector data models.",
      },
      {
        code: "03",
        title: "Coordinate systems",
        details:
          "Introduction to coordinate systems; geographic coordinate systems (GCS) and projected coordinate systems (PCS).",
      },
      {
        code: "04",
        title: "GIS software",
        details: "Working with ArcGIS Pro.",
      },
      {
        code: "05",
        title: "Data management and storage",
        details:
          "Databases VS geodatabases; geodatabase architecture; database design; editor tracking; metadata.",
      },
      {
        code: "06",
        title: "Joining and relating data",
        details: "Database Cardinality; joins; relates; relationship classes.",
      },
      {
        code: "07",
        title: "Selection in GIS",
        details: "Attribute-based and spatial selection; definition queries.",
      },
      {
        code: "08",
        title: "Data creation and editing",
        details:
          "Creating points, lines, and polygons; digitizing; editing existing features; snapping and creating accurate data.",
      },
      {
        code: "09",
        title: "Cartography and map design",
        details:
          "Symbology; labeling and annotation; map design principles; legends, scales, north arrows, and other map elements; thematic maps; layouts and printing.",
      },
    ],
    practicalProject:
      "Create a local-area GIS database, digitize selected features, link descriptive records, and produce a thematic map with a legend, scale, north arrow, and source information.",
    image: imageUrl("course_gis_core_cartography_1796724203060.jpg"),
  },
  {
    id: "spatial-analysis-qa-qc",
    number: "02",
    pdfPage: "p. 07",
    trackLabel: "02 / Spatial Analysis",
    category: "GIS",
    title: "Spatial Analysis & Data Quality (QA/QC)",
    subtitle: "Overlay, Extraction, Proximity & Repeatable Topology Validation",
    durationDays: 4,
    trainingHours: 20,
    durationLabel: "4 days · 20 training hours",
    status: "Available",
    prerequisites: [
      "GIS Core Techniques Course — Basic knowledge of GIS concepts and familiarity with ArcGIS Pro.",
    ],
    about:
      "Use ArcGIS Pro to answer spatial questions and assess the reliability of GIS data. Combine overlay, extraction, proximity, and summary analysis with quality assurance (QA) and practical quality control (QC) workflows.",
    tools: ["ArcGIS Pro", "Geoprocessing Tools", "Geodatabase Topology", "Validation Tools"],
    learningOutcomes: [
      "Select suitable overlay, extraction, and proximity tools for a spatial question.",
      "Summarize features and attributes to support interpretation.",
      "Identify geometry, topology, and attribute issues using repeatable checks.",
      "Document corrections and validate the resulting dataset.",
    ],
    modules: [
      {
        code: "01",
        title: "Introduction to spatial analysis",
        details:
          "What is spatial analysis? Spatial versus non-spatial analysis; vector and raster data models; types of spatial analysis in ArcGIS Pro.",
      },
      {
        code: "02",
        title: "Overlay analysis",
        details: "Intersect; Union; Erase; Symmetrical Difference; Spatial Join.",
      },
      {
        code: "03",
        title: "Extract toolset",
        details: "Clip; Select; Split; Split By Attributes.",
      },
      {
        code: "04",
        title: "Proximity analysis",
        details: "Buffer; Multiple Ring Buffer; Near; Generate Near Table.",
      },
      {
        code: "05",
        title: "Statistics toolset",
        details: "Frequency; Summary Statistics; Summarize Within.",
      },
      {
        code: "06",
        title: "Data quality in GIS",
        details:
          "Introduction to GIS data quality; manual QC techniques; semi-automated QC techniques using topology; introduction to automated QC techniques.",
      },
    ],
    practicalProject:
      "Assess service coverage using buffers and overlay analysis, review the input data for geometry and attribute errors, and record the corrections and final validation results.",
    image: staticAssetUrl("/assets/training/course_02_spatial_qaqc.jpg"),
  },
  {
    id: "applied-qgis-spatial-management",
    number: "03",
    pdfPage: "p. 09",
    trackLabel: "03 / Open-Source GIS",
    category: "GIS",
    title: "Applied Geospatial Analysis & Spatial Data Management Using QGIS",
    subtitle: "Vector Geoprocessing, DEM Hydrology, AHP Suitability & PostGIS",
    durationDays: 5,
    trainingHours: 15,
    durationLabel: "5 days · 15 training hours",
    status: "Available",
    prerequisites: ["GIS Core Techniques Course — Basic knowledge of GIS concepts."],
    about:
      "Explore advanced QGIS features for analytical workflows, spatial statistics, vector geoprocessing, digital elevation model (DEM) analysis, PostGIS integration, and automated workflow building.",
    tools: [
      "QGIS",
      "Processing Toolbox & Model Designer",
      "PostgreSQL / PostGIS",
      "GRASS · SAGA · PCRaster",
    ],
    learningOutcomes: [
      "Apply vector geoprocessing and distance-based analysis in QGIS.",
      "Derive terrain information and compare interpolation approaches.",
      "Combine weighted criteria in a transparent suitability workflow.",
      "Organize spatial data and build a reusable processing model.",
    ],
    modules: [
      {
        code: "01",
        title: "QGIS environment and plugin architecture",
        details:
          "Interface customization; QuickMapServices, SAGAModeler, Value Tool, Profile Tool, PCRaster, and GRASS; managing projection defaults.",
      },
      {
        code: "02",
        title: "Advanced vector geoprocessing",
        details:
          "Buffers; Intersect, Union, and Difference; spatial joins; distance matrices; Voronoi polygons; Delaunay triangulation; point-pattern density (kernel density).",
      },
      {
        code: "03",
        title: "DEM and surface analysis",
        details:
          "SRTM/ALOS DEMs; slope, aspect, hillshade, curvature, and contours; watershed delineation and stream-network extraction.",
      },
      {
        code: "04",
        title: "Spatial statistics and interpolation",
        details:
          "Spatial autocorrelation (Moran's I); inverse distance weighting (IDW), ordinary kriging, and thin plate splines for continuous surfaces.",
      },
      {
        code: "05",
        title: "Multi-criteria decision analysis",
        details:
          "Analytic hierarchy process (AHP); criteria reclassification; weighted overlay for site suitability and environmental vulnerability mapping.",
      },
      {
        code: "06",
        title: "QGIS Graphical Modeler",
        details:
          "Reproducible geoprocessing models; input parameters; nested sub-models; batch processing of multiple datasets.",
      },
    ],
    practicalProject:
      "Build a guided site-suitability assessment using vector constraints and elevation-derived criteria. Record criteria and weights, automate selected steps, and present the resulting suitability map.",
    image: staticAssetUrl("/assets/training/course_03_qgis_dem.jpg"),
  },
  {
    id: "remote-sensing-geospatial-integration",
    number: "04",
    pdfPage: "p. 11",
    trackLabel: "04 / Earth Observation",
    category: "Remote Sensing",
    title: "Remote Sensing Technologies & Geospatial Integration",
    subtitle: "Optical & Active Sensors, Resolution, Image Classification & GIS Sync",
    durationDays: 4,
    trainingHours: 20,
    durationLabel: "4 days · 20 training hours",
    status: "Available",
    prerequisites: [
      "Basic knowledge of GIS concepts. No previous remote sensing experience is required.",
    ],
    about:
      "This course provides a practical introduction to remote sensing technologies and their integration with GIS for collecting, processing, analyzing, and interpreting geospatial information. Participants explore remote sensing platforms and data sources, image processing techniques, and the integration of remote sensing outputs into GIS workflows for analysis and mapping projects.",
    tools: ["ArcGIS Pro", "Multispectral Imagery", "Raster Datasets", "Mosaic Datasets"],
    learningOutcomes: [
      "Explain active and passive sensing and the four types of image resolution.",
      "Prepare imagery and check its spatial alignment for GIS use.",
      "Compare supervised and unsupervised classification approaches.",
      "Integrate classified raster and vector outputs into a GIS map.",
    ],
    modules: [
      {
        code: "01",
        title: "Remote sensing fundamentals",
        details:
          "What is remote sensing? Remote sensing platforms; electromagnetic radiation; active and passive remote sensing.",
      },
      {
        code: "02",
        title: "Types of resolution",
        details: "Radiometric, spatial, spectral, and temporal resolution.",
      },
      {
        code: "03",
        title: "Image preparation",
        details: "Layer stacking; preprocessing; geometric correction and georeferencing.",
      },
      {
        code: "04",
        title: "Training samples",
        details: "Training samples for image classification.",
      },
      {
        code: "05",
        title: "Classification techniques",
        details: "Supervised and unsupervised classification.",
      },
      {
        code: "06",
        title: "Raster-to-vector conversion",
        details: "Converting raster data to vector data.",
      },
      {
        code: "07",
        title: "Remote sensing in ArcGIS Pro",
        details: "Raster datasets and mosaic datasets.",
      },
    ],
    practicalProject:
      "Prepare a multispectral scene, create a land-cover classification, review representative class samples, and integrate the result with vector boundaries for presentation.",
    image: staticAssetUrl("/assets/training/course_04_rs_integration.jpg"),
  },
  {
    id: "advanced-digital-image-processing",
    number: "05",
    pdfPage: "p. 13",
    trackLabel: "05 / Advanced Image Processing",
    category: "Remote Sensing",
    title: "Advanced Course on Digital Image Processing",
    subtitle: "Radiometric Balancing, Data Fusion, Change Detection & Laser Scanning",
    durationDays: 5,
    trainingHours: 20,
    durationLabel: "5 days · 20 training hours",
    status: "Available",
    prerequisites: ["Remote Sensing Technologies & Geospatial Integration Course."],
    about:
      "This course covers advanced digital image processing, including geometric correction, radiometric balancing, mosaicking, classification, data fusion, change detection, laser scanning, and the integration of remote sensing with GIS.",
    audienceNote:
      "Who Should Attend: Remote sensing and GIS practitioners interested in advanced digital image processing.",
    tools: ["Radiometric Balancing", "Data Fusion Engines", "Laser Scanning", "Hybrid Classification"],
    learningOutcomes: [
      "Explain geometric correction, radiometric balancing, and mosaicking.",
      "Compare supervised, unsupervised, and hybrid classification techniques.",
      "Describe data fusion and change detection techniques.",
      "Explain laser scanning and the integration of remote sensing with GIS.",
    ],
    modules: [
      {
        code: "01",
        title: "Introduction to Advanced Digital Image Processing",
        details: "Foundational concepts and multi-stage radiometric pipeline design.",
      },
      {
        code: "02",
        title: "Geometric Correction, Radiometric Balancing and Mosaicking",
        details: "Ortho-rectification, seamline blending, and cross-scene tone balancing.",
      },
      {
        code: "03",
        title: "Classification Techniques",
        details: "Supervised, unsupervised, and hybrid classification workflows.",
      },
      {
        code: "04",
        title: "Data Fusion Techniques",
        details: "Merging spatially and spectrally different satellite and aerial data.",
      },
      {
        code: "05",
        title: "Change Detection",
        details: "Multi-temporal comparison and quantitative landscape transition matrices.",
      },
      {
        code: "06",
        title: "Laser Scanning",
        details: "Airborne and terrestrial LiDAR fundamentals and intensity surface products.",
      },
      {
        code: "07",
        title: "Remote Sensing and GIS Integration",
        details: "Production coupling between derived EO rasters and enterprise GIS layers.",
      },
    ],
    image: staticAssetUrl("/assets/training/course_05_image_proc.jpg"),
  },
  {
    id: "sar-oil-spill-detection",
    number: "06",
    pdfPage: "p. 15",
    trackLabel: "06 / Specialist Earth Observation",
    category: "Remote Sensing",
    title: "Synthetic Aperture Radar (SAR) for Satellite-Based Oil Spill Detection",
    subtitle: "Active Microwave Physics, ESA SNAP, Dark-Spot Extraction & Drift Modeling",
    durationDays: 5,
    trainingHours: 15,
    durationLabel: "5 days · 15 training hours",
    status: "Available",
    prerequisites: [
      "Remote Sensing Technologies & Geospatial Integration Course",
      "Advanced Course on Digital Image Processing Course",
    ],
    about:
      "An intensive specialist course on active microwave remote sensing applications in marine pollution. Topics include SAR physics, radar backscatter, Sentinel-1 IW/EW processing, automated dark-spot detection, look-alike discrimination, and operational slick tracking.",
    tools: ["ESA SNAP", "QGIS", "Sentinel-1 Toolbox", "Openwind / Oceanographic Tools"],
    learningOutcomes: [
      "Explain how radar geometry, polarization, and sea conditions affect imagery.",
      "Prepare Sentinel-1 data for a guided marine slick analysis.",
      "Identify candidate dark spots and assess possible look-alikes.",
      "Present mapped evidence, environmental context, and interpretation limits.",
    ],
    modules: [
      {
        code: "01",
        title: "Principles of synthetic aperture radar",
        details:
          "Active microwave imaging; C-, L-, and X-band; VV, VH, HH, and HV polarization; side-looking radar geometry; layover, shadow, and foreshortening.",
      },
      {
        code: "02",
        title: "Physics of oil slick detection",
        details:
          "Bragg scattering; sea-surface roughness; wind-speed thresholds for slick visibility (2-12 m/s); radar backscatter damping by oil films.",
      },
      {
        code: "03",
        title: "Sentinel-1 preprocessing in ESA SNAP",
        details:
          "Orbit file application; thermal noise removal; radiometric calibration (Sigma0); Lee and Refined Lee speckle filters; Range-Doppler terrain correction.",
      },
      {
        code: "04",
        title: "Dark-spot detection and feature extraction",
        details:
          "Adaptive intensity thresholding; slick geometry; GLCM texture measures; backscatter contrast between slicks and clean sea.",
      },
      {
        code: "05",
        title: "Oil slicks versus look-alikes",
        details:
          "Biogenic films, low-wind areas, internal waves, rain cells, and upwelling; discrimination using multi-polarization ratios and oceanographic context.",
      },
      {
        code: "06",
        title: "Ships and offshore infrastructure",
        details:
          "Bright-target analysis; constant false alarm rate (CFAR) detection; AIS data integration; offshore platform identification; operational discharge tracking.",
      },
      {
        code: "07",
        title: "Drift modeling and spill response",
        details:
          "ERA5/NCEP wind vectors and wave/current vectors for oil-spill trajectories; hazard mapping; environmental sensitivity indexing (ESI).",
      },
    ],
    practicalProject:
      "End-to-End Operational SAR Spill Detection Pipeline: process Sentinel-1 imagery following a documented marine spill event, perform preprocessing, dark-spot segmentation and look-alike filtering, and generate an ESI impact map.",
    image: staticAssetUrl("/assets/training/course_06_sar_oil.jpg"),
  },
  {
    id: "cloud-gis-google-earth-engine",
    number: "07",
    pdfPage: "p. 17",
    trackLabel: "07 / Cloud Geospatial Analysis",
    category: "Remote Sensing",
    title: "Cloud-Based Geospatial Analysis with Google Earth Engine (GEE)",
    subtitle: "Planetary-Scale Archives, JavaScript & Python APIs, Time Series & Apps",
    durationDays: 5,
    trainingHours: 15,
    durationLabel: "5 days · 15 training hours",
    status: "Available",
    prerequisites: [
      "Remote Sensing Technologies & Geospatial Integration Course",
      "Advanced Course on Digital Image Processing Course",
      "Understanding of remote sensing concepts. Basic JavaScript or Python familiarity is helpful; programming basics are covered.",
    ],
    about:
      "Explore planetary-scale geospatial analysis with Google Earth Engine. Process multi-petabyte satellite archives, including Sentinel, Landsat, and MODIS, in the cloud using JavaScript and Python APIs without downloading raw data.",
    tools: ["GEE Code Editor", "JavaScript API", "Python API", "geemap", "LandTrendr & SVM/RF"],
    learningOutcomes: [
      "Filter and process image and feature collections in Earth Engine.",
      "Apply masking, band calculations, compositing, and regional reductions.",
      "Build a supervised classification and assess it with validation data.",
      "Present environmental time series through charts and a guided application.",
    ],
    modules: [
      {
        code: "01",
        title: "Architecture and data catalog",
        details:
          "Code Editor; Landsat, Sentinel, MODIS, and climate datasets; Image, ImageCollection, Feature, and FeatureCollection.",
      },
      {
        code: "02",
        title: "JavaScript API foundations",
        details:
          "Syntax; client-side and server-side objects; ee.Number, ee.String, and ee.List; map and reduce operations; date, geometry, and metadata filters.",
      },
      {
        code: "03",
        title: "Image preparation at scale",
        details:
          "Cloud and shadow masking using suitable quality bands; band arithmetic; median, mean, and maximum composites; regional reductions.",
      },
      {
        code: "04",
        title: "Time-series analysis and change detection",
        details:
          "Multi-year spectral curves; linear trends; harmonic modeling; LandTrendr concepts; tracking deforestation and urban growth over 30+ years.",
      },
      {
        code: "05",
        title: "Supervised classification",
        details:
          "Random Forest, support vector machines (SVM), and classification and regression trees (CART); training samples and independent validation; confusion matrices and interpretation of kappa.",
      },
      {
        code: "06",
        title: "Environmental indicators",
        details:
          "CHIRPS precipitation, land surface temperature, SMAP soil moisture, evapotranspiration, and regional zonal statistics.",
      },
      {
        code: "07",
        title: "User interfaces and applications",
        details:
          "ui.Panel, ui.Select, and ui.Chart; interactive controls; application publishing and stakeholder presentation.",
      },
    ],
    practicalProject:
      "Interactive Web App for Multi-Decadal Environmental Change Monitoring: develop and deploy a GEE application that computes time-series vegetation indices, classifies land-cover change, and presents interactive charts.",
    image: staticAssetUrl("/assets/training/course_07_gee_cloud.jpg"),
  },
  {
    id: "web-gis-arcgis-online",
    number: "08",
    pdfPage: "p. 19",
    trackLabel: "08 / Web & Field GIS",
    category: "Web & Automation",
    title: "Web GIS with ArcGIS Online",
    subtitle: "Hosted Layers, Dashboards, Experience Builder, Survey123 & Field Maps",
    durationDays: 4,
    trainingHours: 20,
    durationLabel: "4 days · 20 training hours",
    status: "Available",
    prerequisites: [
      "GIS Core Techniques Course — Basic knowledge of GIS concepts and familiarity with spatial data.",
    ],
    about:
      "Publish, manage, and communicate spatial information through ArcGIS Online. Create web maps, maintain hosted layers, explore online analysis, and connect maps to applications for field collection, reporting, and public communication.",
    tools: [
      "ArcGIS Online",
      "ArcGIS Dashboards",
      "Experience Builder",
      "StoryMaps & Instant Apps",
      "Survey123 & Field Maps",
    ],
    learningOutcomes: [
      "Publish a hosted layer and configure its display and editing settings.",
      "Build a web map with useful symbology and map content.",
      "Choose an application appropriate to a reporting or fieldwork task.",
      "Share a web GIS solution with an appropriate audience.",
    ],
    modules: [
      {
        code: "01",
        title: "Introduction to Web GIS",
        details:
          "Web GIS concepts; ArcGIS Online architecture; ArcGIS Online versus ArcGIS Enterprise.",
      },
      {
        code: "02",
        title: "Accounts and access",
        details:
          "User types and roles; organizational versus public accounts; ArcGIS Online interface.",
      },
      {
        code: "03",
        title: "Publishing GIS data",
        details: "Publishing GIS data and creating web maps.",
      },
      {
        code: "04",
        title: "Map customization",
        details: "Customizing symbols and map elements.",
      },
      {
        code: "05",
        title: "Hosted layers and analysis",
        details: "Editing hosted layers; analysis tools in ArcGIS Online.",
      },
      {
        code: "06",
        title: "Mobile applications",
        details: "Survey123 and Field Maps.",
      },
      {
        code: "07",
        title: "Web applications",
        details: "ArcGIS Dashboards; Instant Apps; StoryMaps; Experience Builder.",
      },
    ],
    practicalProject:
      "Build a field-observation workflow: publish a hosted layer, configure a web map and collection form, and present the collected information in a dashboard or web application.",
    image: imageUrl("course_webgis_online_portal_1796724203767.jpg"),
  },
  {
    id: "gis-workflow-automation-modelbuilder",
    number: "09",
    pdfPage: "p. 21",
    trackLabel: "09 / Automation",
    category: "Web & Automation",
    title: "GIS Workflow Automation with ModelBuilder",
    subtitle: "Reusable Geoprocessing Models, Batch Iterators & Conditional Branching",
    durationDays: 7,
    trainingHours: 25,
    durationLabel: "7 days · 25 training hours",
    status: "Available",
    prerequisites: [
      "GIS Core Techniques Course",
      "Spatial Analysis & Data Quality (QA/QC) Course — Solid knowledge of GIS concepts, familiarity with ArcGIS Pro interface, and basic understanding of geoprocessing tools.",
    ],
    about:
      "Transform repeated GIS tasks into reusable geoprocessing models in ArcGIS Pro. Build and validate models, expose parameters, process multiple datasets, and use conditional logic to create structured automated workflows.",
    tools: ["ArcGIS Pro ModelBuilder", "Iterators", "In-Memory Workspaces", "Logical & Utility Tools"],
    learningOutcomes: [
      "Build a validated model with clear inputs, outputs, and parameters.",
      "Use iterators and variable substitution to process multiple datasets.",
      "Apply preconditions and branching to control execution.",
      "Test, troubleshoot, document, and schedule a reusable workflow.",
    ],
    modules: [
      {
        code: "01",
        title: "Geoprocessing and ModelBuilder",
        details:
          "Getting started with geoprocessing; what ModelBuilder is and why it is used; model components, construction, properties, running, and sharing.",
      },
      {
        code: "02",
        title: "Building geoprocessing models",
        details:
          "Adding tools and variables; connecting processes; inputs and outputs; model parameters; model validation.",
      },
      {
        code: "03",
        title: "Batch processing and iterators",
        details:
          "What iterators are; iterator types; inline variable substitution; in-memory workspaces; batch processing.",
      },
      {
        code: "04",
        title: "ModelBuilder utility tools",
        details: "Utility tools, their types, and their use in models.",
      },
      {
        code: "05",
        title: "Advanced ModelBuilder techniques",
        details: "Model groups; embedded models; feedback; terminating processes; preconditions.",
      },
      {
        code: "06",
        title: "Conditional workflows",
        details: "If-then-else logic; conditional tools; branching workflows; decision-based models.",
      },
      {
        code: "07",
        title: "Automation and scheduling",
        details: "Model optimization; troubleshooting; scheduling; automated GIS workflows.",
      },
      {
        code: "08",
        title: "Practical project",
        details: "Workflow design; model development; testing and validation.",
      },
    ],
    practicalProject:
      "Design an automated data preparation and analysis model with user parameters, an iterator, and a conditional check. Test it on multiple inputs and document the expected outputs.",
    image: staticAssetUrl("/assets/training/course_09_modelbuilder.jpg"),
  },
  {
    id: "python-gis-data-science-automation",
    number: "10",
    pdfPage: "p. 23",
    trackLabel: "10 / Geospatial Programming",
    category: "Web & Automation",
    title: "Python for GIS & Geospatial Data Science Automation",
    subtitle: "GeoPandas, Rasterio, GDAL, scikit-learn, Folium & PyQGIS Scripting",
    durationDays: 5,
    trainingHours: 15,
    durationLabel: "5 days · 15 training hours",
    status: "Available",
    prerequisites: [
      "GIS Core Techniques Course",
      "Spatial Analysis & Data Quality (QA/QC) Course",
    ],
    about:
      "Develop skills in Python's open-source geospatial ecosystem. Move from manual desktop operations to scalable, reproducible scripts for vector geoprocessing, raster manipulation, spatial machine learning, and automated map generation.",
    tools: [
      "Python 3 · Conda · Jupyter · VS Code",
      "GeoPandas · Shapely · Fiona",
      "Rasterio · GDAL · scikit-learn",
      "Matplotlib · Folium · PyQGIS",
    ],
    learningOutcomes: [
      "Read, transform, analyze, and export vector data with Python.",
      "Prepare and calculate raster outputs using reproducible code.",
      "Generate static and interactive maps programmatically.",
      "Assemble and document a guided processing and classification pipeline.",
    ],
    modules: [
      {
        code: "01",
        title: "Python essentials and environment",
        details:
          "Data structures, functions, and object-oriented basics; Conda environments, Jupyter notebooks, VS Code, and geospatial package management.",
      },
      {
        code: "02",
        title: "Vector processing",
        details:
          "Shapely, Fiona, and GeoPandas; GeoDataFrames, spatial joins, overlays, coordinate transformations, buffers, centroids, and convex hulls; GeoJSON, GeoPackage, and Shapefile exports.",
      },
      {
        code: "03",
        title: "Raster processing",
        details:
          "Rasterio and GDAL; reading and writing rasters, clipping, reprojection, resampling, windowed reads, band arithmetic, and masking.",
      },
      {
        code: "04",
        title: "Static and interactive mapping",
        details:
          "Matplotlib and Contextily; legends and color bars; Folium maps; introduction to GeoViews and leafmap.",
      },
      {
        code: "05",
        title: "QGIS automation with Python",
        details:
          "QGIS Python Console, processing algorithms, automated layout export, and introduction to standalone PyQGIS scripts.",
      },
    ],
    practicalProject:
      "End-to-End Automated Geospatial Pipeline Script: develop a standalone Python package or script that ingests multi-temporal satellite rasters, extracts vector boundaries, performs machine-learning land-cover classification, and exports an interactive Folium web map report.",
    image: imageUrl("course_python_geodata_code_1796724203851.jpg"),
  },
  {
    id: "gis-electricity-fundamentals",
    number: "11",
    pdfPage: "p. 25",
    trackLabel: "11 / Electricity GIS",
    category: "Specialist Courses",
    title: "GIS Electricity Fundamentals",
    subtitle: "Electrical Distribution Modeling, CAD-to-GIS, Network QA/QC & Utility Network Concepts",
    durationDays: 5,
    trainingHours: 20,
    durationLabel: "5 training days · 20 training hours",
    status: "Available",
    prerequisites: [
      "GIS Core Techniques Course",
      "Spatial Analysis & Data Quality (QA/QC) Course",
    ],
    about:
      "This course develops the practical knowledge required to understand electrical distribution assets, convert engineering and CAD information into structured GIS data, maintain spatial and attribute quality, check network connectivity, and communicate results through professional maps and applications. Note: The course does not include hands-on implementation or configuration of Esri Utility Network; Utility Network is introduced only as a final conceptual lecture.",
    audienceNote:
      "Scope Note: Hands-on labs focus on Electricity Network schemas, CAD-to-GIS conversion logs, Data Reviewer QA/QC, and Web/Mobile sharing; Esri Utility Network is delivered as a conceptual executive overview in Module 06.",
    tools: [
      "ArcGIS Pro",
      "CAD To Geodatabase",
      "Coded-Value Domains & Subtypes",
      "Network Topology & Data Reviewer",
      "Dashboards & Field Inspection Forms",
    ],
    learningOutcomes: [
      "Identify electric power-system structure, distribution components, cables, switchgear, and single-line diagrams.",
      "Design electricity geodatabase schemas with coded-value domains, subtypes, and relationship classes.",
      "Execute clean CAD-to-GIS conversion workflows including snapping, geometry repair, and acceptance logs.",
      "Run electrical network QA/QC checks, map series, operational dashboards, and conceptualize Esri Utility Network architecture.",
    ],
    modules: [
      {
        code: "01",
        title: "Electricity Network Fundamentals",
        details:
          "Core electrical distribution engineering structures and asset identification for GIS specialists.",
        subtopics: [
          "Electric power-system structure.",
          "Electricity distribution-network components.",
          "Cable types, joints, and terminations.",
          "Protection and switching devices.",
          "Single-line diagrams and asset identification.",
        ],
      },
      {
        code: "02",
        title: "Electricity Data Modeling and Visualization",
        details:
          "Authoring electrical schema patterns, naming standards, domains, subtypes, and cartographic editing.",
        subtopics: [
          "Electricity GIS schema patterns and selected project examples.",
          "Geodatabase structure and naming standards.",
          "Fields, coded-value domains, subtypes, and relationship classes.",
          "Electrical asset visualization and labeling.",
          "Feature-editing and update workflows.",
        ],
      },
      {
        code: "03",
        title: "CAD to GIS Conversion and Data Preparation",
        details:
          "Structured CAD cleanup, spatial alignment, attribute mapping, geometry repair, and conversion audit logging.",
        subtopics: [
          "CAD structure, layers, blocks, annotation, and external references.",
          "CAD cleanup standards and the pre-conversion checklist.",
          "Coordinate systems, world files, drawing units, and spatial alignment.",
          "CAD To Geodatabase and Export Features workflows.",
          "Layer filtering and separation of point, line, polygon, and annotation content.",
          "Field mapping and transfer of layer names, blocks, text, and asset codes.",
          "Creation of polygons from appropriate closed-line content.",
          "Snapping, Integrate, geometry repair, topology, and acceptance checks.",
          "Preparation of a CAD-to-GIS conversion log.",
        ],
      },
      {
        code: "04",
        title: "GIS Quality Assurance and Quality Control for Electrical Networks",
        details:
          "Electrical network QA planning, completeness validation, automated Data Reviewer concepts, and reporting.",
        subtopics: [
          "Quality Assurance planning and Quality Control inspection.",
          "Attribute validation and completeness checks.",
          "Topology rules for network lines, devices, and boundaries.",
          "Automated checks and Data Reviewer concepts.",
          "Error classification and correction.",
          "Revalidation, exception handling, and reporting.",
        ],
      },
      {
        code: "05",
        title: "Electricity Map Production and Information Sharing",
        details:
          "Cartographic map series, operational electrical dashboards, and mobile inspection forms.",
        subtopics: [
          "Map layout design and map series.",
          "Advanced symbology and labeling techniques.",
          "Web-map preparation and sharing readiness.",
          "Dashboard design, indicators, and filters.",
          "Mobile forms, inspections, and field updates.",
        ],
      },
      {
        code: "06",
        title: "Esri Utility Network Conceptual Overview",
        details:
          "High-level architecture, domain networks, tracing rules, and enterprise transition planning.",
        subtopics: [
          "Purpose and business value of Esri Utility Network.",
          "Structure networks and domain networks.",
          "Network topology and validation.",
          "Connectivity, containment, and structural attachment associations.",
          "Subnetworks, subnetwork controllers, and tracing.",
          "Enterprise and single-user deployment concepts.",
          "High-level transition considerations for existing data.",
        ],
      },
    ],
    image: staticAssetUrl("/assets/training/course_11_electricity.jpg"),
  },
  {
    id: "ui-ux-gis-web-mapping",
    number: "12",
    pdfPage: "p. 28",
    trackLabel: "12 / UI/UX Design",
    category: "Specialist Courses",
    title: "UI/UX Design for GIS & Web Mapping Applications",
    subtitle: "Course Announcement — Human-Centered Cartographic Interfaces & Web GIS UX",
    durationLabel: "Coming soon",
    status: "Coming Soon",
    prerequisites: ["Upcoming cohort — register interest to receive syllabus release & dates."],
    about:
      "This course is part of our 2026 Specialist Track roadmap focused on designing intuitive interfaces, layer controls, analytical panels, and high-clarity web mapping experiences for GIS and operational portals. Coming soon — register your interest via our Academy form to be notified when enrollment opens.",
    tools: ["Web Mapping UX", "Cartographic Hierarchies", "Interactive Dashboard Layouts"],
    learningOutcomes: [
      "Course syllabus and practical workshop schedule will be announced soon.",
      "Pre-register via the GeoInformatics Academy form to receive early syllabus access.",
    ],
    modules: [
      {
        code: "01",
        title: "Course Announcement · Coming Soon",
        details:
          "This specialist UI/UX track for GIS and Web Mapping applications will be announced soon. Use the Academy Registration Form or WhatsApp Desk to reserve priority notification.",
      },
    ],
    image: staticAssetUrl("/assets/training/course_12_uiux_mapping.jpg"),
  },
];

export const CAREER_PATH_PROFILES: CareerPathProfile[] = [
  {
    id: "gis-specialist",
    title: "GIS Specialist",
    roleTag: "Core Spatial Foundations",
    description:
      "Build core GIS skills to work with spatial data, create maps, manage geodatabases, and support GIS projects across industries.",
    recommendedCourseIds: [
      "gis-core-techniques",
      "spatial-analysis-qa-qc",
      "web-gis-arcgis-online",
    ],
  },
  {
    id: "gis-analyst",
    title: "GIS Analyst",
    roleTag: "Multi-Platform & Automation",
    description:
      "Develop advanced GIS analysis and data management skills, automate workflows, and work with multiple platforms to solve real-world spatial problems.",
    recommendedCourseIds: [
      "gis-core-techniques",
      "spatial-analysis-qa-qc",
      "web-gis-arcgis-online",
      "applied-qgis-spatial-management",
      "gis-workflow-automation-modelbuilder",
      "python-gis-data-science-automation",
    ],
  },
  {
    id: "remote-sensing-analyst",
    title: "Remote Sensing Analyst",
    roleTag: "Earth Observation & Cloud Imagery",
    description:
      "Gain specialized skills in remote sensing and satellite image analysis to extract insights, monitor the environment, and solve real-world challenges.",
    recommendedCourseIds: [
      "remote-sensing-geospatial-integration",
      "advanced-digital-image-processing",
      "sar-oil-spill-detection",
      "cloud-gis-google-earth-engine",
    ],
  },
  {
    id: "specialized-courses",
    title: "Specialized Courses",
    roleTag: "Domain & Utility Focus",
    description:
      "Enhance your expertise with targeted, industry-focused courses for specific geospatial applications.",
    recommendedCourseIds: [
      "gis-electricity-fundamentals",
      "ui-ux-gis-web-mapping",
    ],
  },
];

export function filterTrainingCourses(
  courses: TrainingCourse[],
  category: string,
  query: string
): TrainingCourse[] {
  const q = query.trim().toLowerCase();
  return courses.filter((course) => {
    const matchesCategory = !category || category === "All" || course.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    const haystack = [
      course.number,
      course.title,
      course.subtitle,
      course.category,
      course.about,
      course.tools.join(" "),
      course.modules.map((m) => `${m.title} ${m.details}`).join(" "),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function getCoursesForCareerPath(
  courses: TrainingCourse[],
  pathId: CareerPathProfile["id"]
): TrainingCourse[] {
  const profile = CAREER_PATH_PROFILES.find((p) => p.id === pathId);
  if (!profile) return [];
  return profile.recommendedCourseIds
    .map((id) => courses.find((c) => c.id === id))
    .filter((c): c is TrainingCourse => Boolean(c));
}

// Legacy COURSE_SYLLABI retained for backwards compatibility if referenced by external tests
export const COURSE_SYLLABI = {};
