import { imageUrl, staticAssetUrl } from "../utils/imageUrl";
export interface BlogPost {
  id: string;
  category: string;
  readTime: string;
  author: string;
  role: string;
  avatar: string;
  image: string;
  title: string;
  excerpt: string;
  content: string;
}

export const BLOG_CATEGORIES = ["All", "Data", "Surveying", "BIM", "AI", "Automation"] as const;

export const BLOG_POSTS: BlogPost[] = [
  {
    "id": "p1",
    "category": "Data",
    "readTime": "6 min",
    "author": "Spatial Data Architecture Desk",
    "role": "Enterprise PostGIS & Cloud SDI Division",
    "avatar": "",
    "image": imageUrl("geo_enterprise_dashboard_1796547607612.jpg"),
    "title": "PostGIS Performance: Scaling to 100M+ Spatial Records",
    "excerpt": "An engineering guide on handling massive spatial Big Data in a PostgreSQL environment without sacrificing speed.",
    "content": "When building national cadastral systems, we face technical challenges related to data volumes exceeding 100 million features. Here is our strategy for achieving sub-second query performance:\n\n### 1. Spatial Partitioning\nWe utilized 'Declarative Partitioning' to split massive tables into smaller ones based on administrative codes. This allows PostgreSQL to perform 'Partition Pruning', scanning only relevant sections and reducing Disk I/O by 80%.\n\n### 2. Advanced Indexing Optimization\nWhile traditional GiST indexes rely on R-Tree structures, we implemented 'Clustered Indexes' for billions of points. We physically reordered the data on the disk to match the spatial order, significantly reducing read-head movement.\n\n### 3. Server Kernel Tuning\nWe increased `maintenance_work_mem` to accelerate index builds and adjusted `random_page_cost` to 1.1. This ensures the query planner prioritizes spatial indexes over sequential scans, allowing the system to handle complex queries from thousands of concurrent users efficiently."
  },
  {
    "id": "p2",
    "category": "Data",
    "readTime": "5 min",
    "author": "Spatial Data Architecture Desk",
    "role": "Enterprise PostGIS & Cloud SDI Division",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/4.png"),
    "title": "Enterprise SDE Versioning Strategies for Corporations",
    "excerpt": "A guide to managing multi-user editing to ensure geospatial data integrity in large-scale projects.",
    "content": "In large organizations like utility companies, hundreds of engineers work on a single database. The challenge is preventing data conflicts.\n\n### 1. Transitioning to Branch Versioning\nIn modern ArcGIS Enterprise architectures, we adopt Branch Versioning. Unlike traditional versioning, all edits are stored in a single flat table with 'Moment-based tracking', simplifying undo operations and historical change tracking.\n\n### 2. Editor Workflow Lifecycle\nWe designed a workflow starting with a private 'Version' for each engineer, followed by an automated Reconciliation process. If a spatial conflict occurs—such as two engineers editing the same cable—the system suspends the post and alerts the administrator for manual resolution.\n\n### 3. Editing Performance\nBy using Service-based Editing, we reduced the direct load on the database, allowing field workers to edit via tablets with real-time synchronization without impacting overall system performance."
  },
  {
    "id": "p3",
    "category": "Data",
    "readTime": "7 min",
    "author": "Spatial Data Architecture Desk",
    "role": "Enterprise PostGIS & Cloud SDI Division",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/5.png"),
    "title": "Spatial Data Warehousing with Google BigQuery",
    "excerpt": "Analyzing billions of spatial points in seconds using Cloud-Native GIS architecture.",
    "content": "Big Data analytics, such as vehicle or mobile tracking, requires processing power beyond traditional servers. This is where BigQuery GIS excels.\n\n### 1. S2 Cell Clustering Engineering\nInstead of traditional coordinates, BigQuery converts locations into S2 Cells based on Hilbert curves. This transforms complex spatial searches into simple, lightning-fast text lookups at the petabyte scale.\n\n### 2. Massive Spatial Joins\nWe tested joining 500 million points with 100,000 neighborhood polygons. Thanks to massive parallel processing, the query took only 12 seconds—a process that could take hours in traditional systems.\n\n### 3. Dashboard Integration\nWith BigQuery's support for GeoJSON and Tile APIs, it is now possible to stream results directly to web maps (like Deck.gl) without the need to simplify or generalize the data."
  },
  {
    "id": "p4",
    "category": "Data",
    "readTime": "5 min",
    "author": "Spatial Data Architecture Desk",
    "role": "Enterprise PostGIS & Cloud SDI Division",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/6.png"),
    "title": "Geo-Blockchain: Securing Land Registry from Tampering",
    "excerpt": "Integrating decentralized technology with GIS to secure property ownership and boundaries.",
    "content": "Boundary manipulation is a major challenge in land management. We provided a solution merging surveying engineering with Blockchain.\n\n### 1. Spatial Hashing\nEvery polygon representing a property is converted into a unique digital 'Hash' based on its precise coordinates. A change of even 1mm in the boundary will completely alter the hash, instantly exposing tampering attempts.\n\n### 2. Smart Contracts\nWe designed programmatic contracts that execute ownership transfers automatically once legal conditions are met. No transfer can occur unless the geometric area in the new record matches the old record 100%.\n\n### 3. Distributed Storage\nHeavy legal documents are stored in IPFS, while only the 'Spatial Hash' is recorded on the Blockchain (Ethereum/Hyperledger). This ensures data remains permanent and unalterable by any central authority."
  },
  {
    "id": "p5",
    "category": "Surveying",
    "readTime": "6 min",
    "author": "Geomatics & Hydrography Desk",
    "role": "Aerial LiDAR & Field Surveying Division",
    "avatar": "",
    "image": imageUrl("geo_drone_lidar_1796547607724.jpg"),
    "title": "RTK vs. PPK: Drone Surveying Standards in Urban Areas",
    "excerpt": "A practical guide to choosing the right correction technology for 1-3cm accuracy in geospatial aerial mapping.",
    "content": "Many professional surveyors debate between RTK and PPK for drone missions. Here are the details from our field experience:\n\n### 1. The RTK Challenge (Real-Time)\nRTK relies on a continuous radio link between the drone and the base station. In urban areas, high-rise buildings cause signal multipath and datalink gaps, leading to a loss of precision in parts of the map.\n\n### 2. The Power of PPK (Post-Processing)\nIn PPK, the drone records raw GNSS data which is processed after the flight. We compared results in a dense residential zone and found that PPK maintained a 'Fix Solution' for 99% of the flight, compared to only 60% for RTK.\n\n### 3. Local Grid Transformation\nThe most critical step is using local transformation parameters (like ETM-Egypt). We integrate CORS data with drone logs to reach a horizontal RMSE of 2cm, making the outputs fully compliant with high-precision cadastral standards."
  },
  {
    "id": "p6",
    "category": "Surveying",
    "readTime": "8 min",
    "author": "Geomatics & Hydrography Desk",
    "role": "Aerial LiDAR & Field Surveying Division",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/7.png"),
    "title": "LiDAR Point Cloud Classification and Densification",
    "excerpt": "Extracting millimetric Digital Elevation Models (DEM) from millions of laser points.",
    "content": "LiDAR is the most accurate method for representing the Earth's surface, but the challenge lies in 'cleaning' the data.\n\n### 1. Ground Classification Algorithms\nWe use Cloth Simulation Filters (CSF) to separate ground points from vegetation and structures. This process involves virtually inverting the point cloud and draping a flexible 'cloth' over it; points touching the cloth are classified as ground.\n\n### 2. Multi-Return Analysis\nLaser pulses can penetrate canopy gaps. We analyze the 'Last Return' to obtain the true ground elevation under dense vegetation, something impossible with traditional Photogrammetry.\n\n### 3. Vertical Accuracy Validation\nThe point cloud is tied to Ground Control Points (GCPs) surveyed with Total Stations. The result is a noise-free DEM, ready for use in hydraulic modeling and national highway design."
  },
  {
    "id": "p7",
    "category": "Surveying",
    "readTime": "6 min",
    "author": "Geomatics & Hydrography Desk",
    "role": "Aerial LiDAR & Field Surveying Division",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/2.jpg"),
    "title": "Hydrographic Surveying: Mapping the Seabed",
    "excerpt": "Integrating Echo Sounders with GNSS to secure navigation channels and manage dredging.",
    "content": "Underwater surveying requires extreme synchronization between sonar sensors and vessel movement.\n\n### 1. Single vs. Multi-beam Sonar\nFor port clearing projects, we use Multi-beam Echo Sounders that sweep a wide fan across the floor. This provides 100% coverage and detects small sunken obstacles that could endanger navigation.\n\n### 2. Motion Compensation\nWaves cause vessel roll and pitch, leading to depth errors. We integrated Motion Reference Units (MRU/IMU) to correct these values in real-time, ensuring every depth point is referenced to Mean Sea Level (MSL).\n\n### 3. Dredging Volume Calculations\nBy comparing pre-and-post dredging surveys, we generate Isopach Maps showing the thickness of removed sediment. This ensures contractors are paid based on accurate engineering data."
  },
  {
    "id": "p8",
    "category": "Surveying",
    "readTime": "7 min",
    "author": "Geomatics & Hydrography Desk",
    "role": "Reality Capture & DevOps Engineering",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/1.png"),
    "title": "Digital Documentation of Heritage (Digital Twins)",
    "excerpt": "Using Terrestrial Laser Scanning (TLS) to preserve architectural heritage with high-fidelity 3D models.",
    "content": "Preserving history requires accuracy beyond traditional methods. Here is our methodology for digital documentation:\n\n### 1. Terrestrial Laser Scanning (TLS)\nWe use 360-degree laser scanners to capture the finest architectural details. Phosphorescent targets are placed on-site to register dozens of scan stations into a single, consistent point cloud.\n\n### 2. Photorealistic Mesh Generation\nAfter obtaining the structural geometry, we merge high-resolution HDR photos from professional cameras with the point cloud. A textured 3D mesh is produced, reflecting original colors and stone cracks, providing an ideal reference for restoration experts.\n\n### 3. Structural Analysis\nThe digital twin allows us to measure 'lean' in minarets or walls with 1mm precision and monitor structural settlement over time by automatically comparing periodic scans."
  },
  {
    "id": "p9",
    "category": "BIM",
    "readTime": "7 min",
    "author": "BIM-GIS Digital Twin Desk",
    "role": "Smart City & Infrastructure Systems",
    "avatar": "",
    "image": imageUrl("geo_digital_twin_1796547607832.jpg"),
    "title": "Integrating BIM with GIS: A Facility Management Revolution",
    "excerpt": "Transforming Revit engineering models into smart spatial assets for city and facility management.",
    "content": "The gap between design (BIM) and operation (GIS) has historically been an obstacle, but we have merged them into a single workflow.\n\n### 1. COBie Data Preservation\nThe challenge isn't just moving geometry; it's moving metadata. We use FME engines to translate Revit parameters into ArcGIS geodatabase attributes, ensuring every pump's serial number and maintenance history remains spatially linked.\n\n### 2. Georeferencing BIM Models\nBIM models are often designed in local (0,0) coordinates. We project these onto real-world UTM coordinates to ensure they align perfectly with surrounding street-level utilities like water and gas lines.\n\n### 3. Operational Benefits\nWhen a leak occurs on the 5th floor, the system identifies the nearest shut-off valve—not just on that floor, but in the city's main utility network—reducing emergency response time by 70%."
  },
  {
    "id": "p10",
    "category": "BIM",
    "readTime": "5 min",
    "author": "BIM-GIS Digital Twin Desk",
    "role": "Smart City & Infrastructure Systems",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/3.png"),
    "title": "ArcGIS Indoors: Implementation Roadmap",
    "excerpt": "Designing positioning and navigation systems for complex buildings, airports, and hospitals.",
    "content": "Navigation doesn't stop at the front door. Here is how to build an integrated indoor navigation system:\n\n### 1. IMDF and IPS Standards\nWe adopt Apple's Indoor Mapping Data Format (IMDF) to ensure compatibility with smartphones. We utilize BLE Beacons or WiFi Fingerprinting to provide the 'Blue Dot' for users inside airport terminals or hospitals.\n\n### 2. Indoor Routing Networks\nA geometric network is built including elevators, escalators, and wheelchair ramps. The system guides the user via the shortest safe path, respecting the security constraints of each floor.\n\n### 3. Asset Management Integration\nInstead of searching for a fire extinguisher or medical device in a massive building, the dashboard allows staff to see asset locations in real-time on the map, significantly improving operational efficiency."
  },
  {
    "id": "p11",
    "category": "BIM",
    "readTime": "6 min",
    "author": "BIM-GIS Digital Twin Desk",
    "role": "Smart City & Infrastructure Systems",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/11.png"),
    "title": "Smart Cities 3D Web Scenes: High-Performance Standards",
    "excerpt": "Streaming and analyzing massive 3D city data via web browsers using I3S standards.",
    "content": "Displaying a whole city in 3D requires smart resource management.\n\n### 1. I3S and 3D Tiles Standards\nWe use Indexed 3D Scene Layers (I3S) to partition massive models into variable Levels of Detail (LOD). This ensures the browser only loads what the eye sees, guaranteeing smooth performance even on average devices.\n\n### 2. Interactive Spatial Analytics\nOur dashboards allow planners to conduct Shadow Impact and Viewshed analysis directly in the browser, evaluating the impact of new towers on surrounding areas.\n\n### 3. Hybrid Data Integration\nWe merge satellite-derived meshes with architectural CAD models and LiDAR points in a single scene, providing a comprehensive view for urban planners."
  },
  {
    "id": "p12",
    "category": "BIM",
    "readTime": "6 min",
    "author": "BIM-GIS Digital Twin Desk",
    "role": "Smart City & Infrastructure Systems",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/12.png"),
    "title": "Connecting IoT to Spatial Digital Twins",
    "excerpt": "Transforming static maps into live systems that respond to real-time sensor data.",
    "content": "A Digital Twin is incomplete without live data.\n\n### 1. MQTT and WebSockets Protocols\nWe created a connection engine that receives sensor data (temperature, humidity, vibration) and updates feature attributes on the map instantly without a page refresh.\n\n### 2. Geofencing Alerts\nWhen a sensor exceeds a threshold, the system automatically changes the feature's color on the map to red and sends an alert to the nearest maintenance team based on their GPS-detected location.\n\n### 3. Predictive Maintenance\nBy analyzing IoT time-series data within the GIS, we can predict the failure probability of electrical transformers or water pumps weeks before they actually fail."
  },
  {
    "id": "p13",
    "category": "AI",
    "readTime": "8 min",
    "author": "GeoAI & Earth Observation Desk",
    "role": "Deep Learning & Remote Sensing Lab",
    "avatar": "",
    "image": imageUrl("geo_remote_sensing_1796547607619.jpg"),
    "title": "GeoAI: Automated Feature Extraction via Mask R-CNN",
    "excerpt": "Using Deep Learning to automate urban monitoring and map production from aerial imagery.",
    "content": "Artificial Intelligence is the only way to keep pace with rapid urban expansion.\n\n### 1. Neural Network Training\nWe used Mask R-CNN architecture to train our models on 30cm high-resolution satellite imagery. The model doesn't just locate buildings; it performs 'Instance Segmentation' to draw their boundaries precisely.\n\n### 2. Regularization Post-Processing\nSince AI outputs can be jagged, we developed algorithms for 'Orthogonalization', straightening corners to meet official engineering and cadastral standards.\n\n### 3. National Monitoring Applications\nThis system is used to monitor agricultural encroachments and inventory national real estate assets, reducing manual digitizing time by 95%."
  },
  {
    "id": "p14",
    "category": "AI",
    "readTime": "7 min",
    "author": "GeoAI & Earth Observation Desk",
    "role": "Deep Learning & Remote Sensing Lab",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/14.png"),
    "title": "LULC Classification with TensorFlow and Sentinel-2",
    "excerpt": "Monitoring environmental and urban changes using multi-spectral satellite imagery.",
    "content": "Understanding Land Use Land Cover (LULC) changes is the key to sustainable development.\n\n### 1. Spectral Signature Analysis\nWe use Sentinel-2 imagery which provides non-visible bands like Near-Infrared. This allows us to distinguish crop types and vegetation health with high accuracy.\n\n### 2. Recurrent Neural Networks (RNN/LSTM)\nSince land cover changes with seasons, we use LSTM models to analyze image time-series, helping distinguish between fallow land and buildings under construction.\n\n### 3. Urban Heat Maps\nWe also extract Land Surface Temperature (LST) to link urban sprawl with heat islands, helping planners design cooler cities by strategically distributing green spaces."
  },
  {
    "id": "p15",
    "category": "AI",
    "readTime": "6 min",
    "author": "GeoAI & Earth Observation Desk",
    "role": "Deep Learning & Remote Sensing Lab",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/16.jpg"),
    "title": "Automated 3D Object Detection in LiDAR Point Clouds",
    "excerpt": "Utilizing PointNet++ architecture to classify infrastructure assets in massive datasets.",
    "content": "Classifying point clouds manually is a monumental task, so we replaced it with AI.\n\n### 1. Point-based Deep Learning\nUnlike traditional images, PointNet++ works directly on (X, Y, Z) coordinates. This allows the model to understand the complex geometric shapes of assets like power poles and traffic signs.\n\n### 2. Automated Asset Inventory\nOnce classified, the system extracts the center coordinates of each feature and exports it as a GIS point layer, automatically calculating height and volume.\n\n### 3. Power Grid Management\nWe use this to identify clearance distances between high-voltage cables and surrounding trees, alerting maintenance teams to potential hazards or fire risks."
  },
  {
    "id": "p16",
    "category": "AI",
    "readTime": "7 min",
    "author": "GeoAI & Earth Observation Desk",
    "role": "Deep Learning & Remote Sensing Lab",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/8.png"),
    "title": "Predictive Traffic Analytics with ST-GCN",
    "excerpt": "Predicting traffic congestion before it happens using spatial-temporal deep learning.",
    "content": "Traffic isn't random; it follows predictable patterns.\n\n### 1. Graph Modeling\nWe represent streets as Nodes and Edges. Using Spatial-Temporal Graph Convolutional Networks (ST-GCN), we capture relationships between adjacent streets and how congestion in one impacts the others.\n\n### 2. Travel Time Forecasting\nThe system predicts traffic states for the next 60 minutes with 92% accuracy, allowing control rooms to reroute public transit or adjust smart signal timing proactively.\n\n### 3. Accident Analysis\nBy merging historical accident data with real-time traffic, the system identifies 'Black Spots' where the probability of an accident increases under specific conditions (like rain or peak hours)."
  },
  {
    "id": "p17",
    "category": "Automation",
    "readTime": "5 min",
    "author": "GIS Automation & QA/QC Desk",
    "role": "DevOps, ETL & ArcPy Engineering",
    "avatar": "",
    "image": imageUrl("geo_training_lab_1796547608722.jpg"),
    "title": "QA/QC Automation with ArcPy",
    "excerpt": "Turning tedious manual map checks into high-speed programmatic validation scripts.",
    "content": "Data quality is what separates a useful map from a misleading one.\n\n### 1. Topology Validation Engine\nWe built a Python library using ArcPy that checks over 50 geometric rules (e.g., no gaps, no overlaps, network connectivity). The script processes millions of features in minutes and generates detailed error reports.\n\n### 2. Automated Data Cleaning\nFor simple errors like duplicate vertices or sliver polygons, the script fixes them automatically based on predefined rules, saving thousands of manual labor hours.\n\n### 3. Workflow Integration\nThe system acts as a Gateway; no data is accepted into the central SDE database unless it passes the 100% programmatic quality check."
  },
  {
    "id": "p18",
    "category": "Automation",
    "readTime": "6 min",
    "author": "GIS Automation & QA/QC Desk",
    "role": "DevOps, ETL & ArcPy Engineering",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/9.png"),
    "title": "FME Pipelines for Complex Spatial Transformation",
    "excerpt": "Solving data interoperability challenges between different engineering systems (CAD to GIS).",
    "content": "The biggest challenge in GIS projects is inconsistent data formats.\n\n### 1. Spatial ETL Engine\nWe use Safe Software FME to build intelligent transformation pipelines. The system reads complex CAD files, resolves overlaps, and rebuilds topology to fit GIS database rules.\n\n### 2. Schema Mapping\nMetadata mapping is automated, where CAD layers are converted to GIS attributes, ensuring no engineering information is lost during the transition.\n\n### 3. Unified Spatial References\nThe system corrects spatial shifts and unifies projections (datums) to ensure that all data from various sources aligns perfectly with sub-millimeter precision."
  },
  {
    "id": "p19",
    "category": "Automation",
    "readTime": "6 min",
    "author": "GIS Automation & QA/QC Desk",
    "role": "Principal Solution Architecture",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/10.png"),
    "title": "Automating ArcGIS Enterprise Management via Python",
    "excerpt": "Managing servers, users, and services using DevOps scripts for system stability.",
    "content": "Managing a massive GIS system serving thousands of users requires powerful automation tools.\n\n### 1. Automated Archiving and Publishing\nWe used the ArcGIS API for Python to automate service publishing and deployment between Development, Staging, and Production (CI/CD) environments at the click of a button.\n\n### 2. Server Performance Monitoring\nCustom scripts monitor RAM and CPU usage for every server in the site, automatically restarting failed services and emailing technical reports to the team.\n\n### 3. Enterprise Identity Management\nAutomating user onboarding and group distribution based on HR records, ensuring every employee has secure access only to the data they need."
  },
  {
    "id": "p20",
    "category": "Automation",
    "readTime": "5 min",
    "author": "GIS Automation & QA/QC Desk",
    "role": "Quality Assurance & Cartographic Systems",
    "avatar": "",
    "image": staticAssetUrl("/assets/images/13.png"),
    "title": "Automated Atlas and Cartographic Production",
    "excerpt": "Generating thousands of customized detail maps using ArcPy.mp techniques.",
    "content": "When a client requests a map for every village in the country, manual work becomes impossible.\n\n### 1. Dynamic Map Templates\nWe designed smart templates where elements (legends, north arrows, coordinates) update automatically based on the exported geographic extent.\n\n### 2. Smart Labeling Processing\nStreet and landmark labels are distributed automatically using the Maplex engine, with additional scripts to prevent text overlap in dense areas, ensuring printed clarity.\n\n### 3. Batch Exporting\nThe system generates over 10,000 high-quality PDFs in a single night with full indexing and interactive links, supporting national census and planning projects with unparalleled efficiency."
  }
];
