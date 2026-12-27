export interface ServiceDeepDive {
  title: string;
  intro: string;
  scenarios: { title: string; detail: string }[];
  considerations: string[];
}

export const SERVICE_DEEP_DIVES: Record<string, ServiceDeepDive> = {
  'enterprise-gis': {
    title: 'One geographic foundation, many operational teams',
    intro: 'A well-governed spatial platform makes authoritative information easier to discover, publish and maintain across an organization.',
    scenarios: [
      { title: 'Shared geographic services', detail: 'Publish controlled map and feature services so planning, operations and management teams can work from consistent sources.' },
      { title: 'Federated information', detail: 'Connect existing departmental databases and external systems while defining which team owns and maintains each dataset.' },
      { title: 'Secure access', detail: 'Organize users, roles and permissions around actual responsibilities, from public viewing to controlled editing and administration.' },
    ],
    considerations: ['Existing systems, hosting environment and availability requirements', 'Dataset ownership, update frequency and publication standards', 'User groups, authentication and access restrictions'],
  },
  'utility-networks': {
    title: 'Understand how infrastructure connects',
    intro: 'A network model connects the location of assets with their operational relationships, supporting more informed maintenance and planning.',
    scenarios: [
      { title: 'Asset inventory', detail: 'Bring pipes, cables, structures and equipment into a structured register with meaningful identifiers and attributes.' },
      { title: 'Connectivity and tracing', detail: 'Define network rules and investigate upstream or downstream relationships to support isolation and service planning.' },
      { title: 'Field coordination', detail: 'Give field teams access to current records and a clear process for reporting changes, missing assets and discrepancies.' },
    ],
    considerations: ['Available drawings, asset registers and survey records', 'Network connectivity rules and known gaps in coverage', 'Operational systems and field update procedures'],
  },
  'digital-twins': {
    title: 'Give physical assets a shared context',
    intro: 'A digital twin begins with a defined decision or operational need, then connects the geometry and information required to address it.',
    scenarios: [
      { title: 'Planning and design review', detail: 'Place proposed developments in their geographic setting to explore massing, visibility and relationships with surrounding infrastructure.' },
      { title: 'Asset context', detail: 'Associate buildings and infrastructure with selected records so teams can navigate from a visual model to the information behind an asset.' },
      { title: 'Operational awareness', detail: 'Where suitable data exists, connect selected measurements or status information to the locations and assets they describe.' },
    ],
    considerations: ['Priority use cases and the decisions the model should support', 'Availability and reference systems of BIM, GIS and survey data', 'Required model detail, update ownership and data integrations'],
  },
  'drone-mapping': {
    title: 'Field capture designed around the final measurement',
    intro: 'A survey plan links the acquisition method, ground control and quality checks to the site conditions and intended deliverables.',
    scenarios: [
      { title: 'Site documentation', detail: 'Capture a consistent visual record of existing conditions for construction, land development and project coordination.' },
      { title: 'Terrain and earthworks', detail: 'Process suitable observations into surface products for measurement and comparison, subject to the agreed survey specification.' },
      { title: 'Corridor mapping', detail: 'Plan coverage along linear assets and review overlap, control and acquisition constraints across the full route.' },
    ],
    considerations: ['Site extent, access, permissions and flight restrictions', 'Required resolution, control points and independent checks', 'Terrain, vegetation and surface conditions that affect capture'],
  },
  'data-engineering': {
    title: 'A clearer path from source data to trusted information',
    intro: 'Repeatable transformations and explicit quality rules help teams understand what has changed and how datasets can be maintained.',
    scenarios: [
      { title: 'Legacy migration', detail: 'Map source fields and geometry into an agreed target schema, recording exceptions that need review instead of silently discarding them.' },
      { title: 'Quality controls', detail: 'Check completeness, geometry, duplicates and attribute rules against criteria tailored to the dataset and its intended use.' },
      { title: 'Repeatable integration', detail: 'Design documented processing steps for incoming data so updates can be handled consistently over time.' },
    ],
    considerations: ['Source formats, coordinate systems and existing metadata', 'Quality rules, acceptance thresholds and known data gaps', 'Data owners, update cycles and the intended destination'],
  },
  'gis-app-dev': {
    title: 'Turn spatial data into useful everyday tools',
    intro: 'The right application makes a complex workflow easier to understand and gives users the information they need at the point of decision.',
    scenarios: [
      { title: 'Operational dashboards', detail: 'Bring maps, filters and relevant indicators together around the questions a team needs to answer regularly.' },
      { title: 'Field data collection', detail: 'Design clear forms and map interactions for recording observations, with connectivity and device constraints considered from the start.' },
      { title: 'Location intelligence', detail: 'Combine geographic queries with existing business data to help users explore patterns and investigate places.' },
    ],
    considerations: ['User roles, priority tasks and accessibility needs', 'Existing APIs, data permissions and authentication methods', 'Target devices, connectivity and deployment environment'],
  },
  'geo-ai': {
    title: 'Make automated interpretation reviewable',
    intro: 'A practical extraction workflow combines representative examples, model evaluation and expert review rather than treating every prediction as a final answer.',
    scenarios: [
      { title: 'Feature extraction', detail: 'Train models to identify selected objects or land-cover patterns in suitable imagery, according to a defined classification scheme.' },
      { title: 'Prioritized review', detail: 'Use confidence and error patterns to direct human attention toward uncertain or operationally important predictions.' },
      { title: 'Repeatable analysis', detail: 'Document imagery preparation, model versions and validation results to support consistent application across future datasets.' },
    ],
    considerations: ['Imagery resolution, coverage and acquisition conditions', 'Representative labeled samples and class definitions', 'Acceptable error, independent validation and review capacity'],
  },
  'digital-maps': {
    title: 'Build a dependable geographic reference',
    intro: 'A useful digital map brings accurate positioning, consistent visual treatment and a clear understanding of source dates together.',
    scenarios: [
      { title: 'Orthorectified imagery', detail: 'Prepare source imagery for mapping with geometric corrections appropriate to the available control and project specification.' },
      { title: 'Seamless coverage', detail: 'Review adjoining scenes, align their appearance and document coverage to create a coherent mosaic for the area of interest.' },
      { title: 'Thematic layers', detail: 'Organize and symbolize relevant map information so the final product supports its intended planning or operational use.' },
    ],
    considerations: ['Area of interest, map scale and acquisition date requirements', 'Ground control, elevation data and accuracy expectations', 'Coverage, licensing and intended delivery formats'],
  },
  'dem-models': {
    title: 'Choose the right surface for the question',
    intro: 'Bare-earth terrain and first-surface elevation describe different aspects of a landscape; the correct choice depends on the analysis.',
    scenarios: [
      { title: 'Terrain assessment', detail: 'Derive slope, aspect and contours from a suitable terrain surface to support early site and corridor evaluation.' },
      { title: 'Drainage analysis', detail: 'Prepare terrain for watershed and flow-path investigation, with conditioning choices documented for the project.' },
      { title: 'Surface comparison', detail: 'Compare elevation surfaces or acquisition periods where source quality and reference consistency support meaningful interpretation.' },
    ],
    considerations: ['Desired ground or surface representation and spatial resolution', 'Vertical datum, terrain cover and source data limitations', 'Independent elevation checks and intended analysis scale'],
  },
  'building-heights': {
    title: 'Add a vertical perspective to urban data',
    intro: 'Height and massing information enriches building footprints and supports studies that depend on the shape of the built environment.',
    scenarios: [
      { title: 'Building height inventory', detail: 'Estimate relative heights using suitable terrain and surface observations, with exceptions identified for further review.' },
      { title: 'Urban massing', detail: 'Create structured representations at an agreed level of detail to help teams explore the spatial character of a city.' },
      { title: 'Visibility analysis', detail: 'Provide a vertical context for preliminary line-of-sight and communications studies, subject to the quality of the source model.' },
    ],
    considerations: ['Footprint completeness and alignment with elevation data', 'Target level of detail and treatment of complex roofs', 'Reference observations for height validation'],
  },
  'crop-monitoring': {
    title: 'Follow variation across fields and seasons',
    intro: 'Time-series imagery can reveal patterns that deserve attention, especially when interpreted alongside local crop and field knowledge.',
    scenarios: [
      { title: 'Seasonal condition', detail: 'Compare observations over time to highlight changes in vegetation across fields and identify areas for closer inspection.' },
      { title: 'Parcel comparison', detail: 'Summarize relevant indicators by field boundary to help agronomy teams compare conditions across a managed area.' },
      { title: 'Field investigation', detail: 'Use mapped patterns to prioritize visits and combine remote observations with ground evidence before drawing conclusions.' },
    ],
    considerations: ['Field boundaries, crop types and seasonal calendar', 'Cloud cover, image frequency and available sensor bands', 'Ground observations and the decisions the indicators will support'],
  },
  'oil-spill-detection': {
    title: 'Investigate marine anomalies with context',
    intro: 'Satellite radar can support offshore observation in varied lighting conditions, while expert interpretation is essential to distinguish possible spills from look-alikes.',
    scenarios: [
      { title: 'Area monitoring', detail: 'Review available radar acquisitions over a defined maritime area and map surface anomalies for investigation.' },
      { title: 'Contextual assessment', detail: 'Examine wind, sea state and available vessel information alongside imagery when evaluating candidate detections.' },
      { title: 'Response support', detail: 'Package locations, acquisition times and interpretation notes so monitoring teams can assess follow-up actions.' },
    ],
    considerations: ['Area of interest, acquisition frequency and response needs', 'Weather and sea-state conditions that affect interpretation', 'Available vessel data and procedures for independent verification'],
  },
};
