export interface AcademyPhoto { provenance?: "user-provided"; src: string; alt: string; source: string; credit: string; licenseUrl: string; fit?: "cover" | "contain"; position?: string; width?: number; height?: number; }

export const ACADEMY_HERO_VARIANTS = {
  desktop: { light: "/assets/academy-instructors/Instructors_Desktop_2560x894.jpg", dark: "/assets/academy-instructors/Instructors_Desktop_2560x894_Dark.jpg" },
  tablet: { light: "/assets/academy-instructors/Instructors_Tablet_1536x1024.jpg", dark: "/assets/academy-instructors/Instructors_Tablet_1536x1024_Dark.jpg" },
  mobile: { light: "/assets/academy-instructors/Instructors_Mobile_1080x1350.jpg", dark: "/assets/academy-instructors/Instructors_Mobile_1080x1350_Dark.jpg" },
};
export const ACADEMY_HERO_PRESENTERS: AcademyPhoto[] = [
  { src: "/assets/academy-instructors/presenter-coordinate-systems.png", width:756, height:1344, alt:"Supplied presenter explaining coordinate systems", position:"50% 30%" },
  { src: "/assets/academy-instructors/presenter-geospatial-workshop.png", width:1152, height:864, alt:"Owner-supplied geospatial workshop presenter beside a map screen", position:"60% 40%" },
  { src: "/assets/academy-instructors/presenter-terrain-methods.png", width:1120, height:896, alt:"Supplied presenter explaining terrain methods", position:"70% 24%" },
  { src: "/assets/academy-instructors/presenter-spatial-analysis.png", width:896, height:1135, alt:"Supplied presenter discussing spatial analysis", position:"36% 36%" },
].map(photo => ({...photo, source:"/assets/academy-instructors/provenance.html",credit:"Original photograph supplied by the website owner",licenseUrl:"/assets/academy-instructors/provenance.html",provenance:"user-provided" as const}));
export const ACADEMY_HERO_PHOTO: AcademyPhoto = {
  src: ACADEMY_HERO_PRESENTERS[0].src,
  alt: "Four original photographs supplied by the website owner, arranged as a responsive teaching collage",
  source: "/assets/academy-instructors/provenance.html",
  credit: "Images supplied by the website owner",
  licenseUrl: "/assets/academy-instructors/provenance.html",
  provenance: "user-provided",
};

export const ACADEMY_COURSE_PHOTOS: Record<string, AcademyPhoto> = {
  "gis-core-techniques": {
    "src": "/assets/academy-photography/qgis-analysis.webp",
    "fit": "contain",
    "alt": "Geographic layers and transport data displayed in QGIS",
    "source": "https://commons.wikimedia.org/wiki/File:QGIS_screenshot.webp",
    "credit": "Wikideas1 · CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  "spatial-analysis-qa-qc": {
    "src": "/assets/service-photos/data-engineering.jpg",
    "fit": "contain",
    "alt": "NASA mapped damage assessment showing spatial data layers",
    "source": "https://images.nasa.gov/details/PIA22819",
    "credit": "NASA/JPL-Caltech · Earth observation data",
    "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/"
  },
  "applied-qgis-spatial-management": {
      "src": "/assets/academy-photography/qgis-terrain-tiles.png",
      "width": 973,
      "height": 772,
      "fit": "contain",
      "alt": "QGIS displaying SRTM elevation raster tiles for terrain analysis",
      "source": "https://commons.wikimedia.org/wiki/File:QGIS_tutorial_AG_1_SRTM_tiles.png",
      "credit": "Flappiefh · CC0",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  "remote-sensing-geospatial-integration": {
    "src": "/assets/service-photos/digital-maps.jpg",
    "alt": "Astronaut photograph of the Nile River Delta",
    "source": "https://images.nasa.gov/details/sts41g-120-175",
    "credit": "NASA · Nile Delta Earth observation",
    "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/"
  },
  "advanced-digital-image-processing": {
    "src": "/assets/service-photos/oil-spill-detection-detail.jpg",
    "fit": "contain",
    "alt": "ASTER infrared image of the Gulf of Mexico oil spill",
    "source": "https://images.nasa.gov/details/PIA13091",
    "credit": "NASA/JPL-Caltech · ASTER infrared data",
    "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/"
  },
  "sar-oil-spill-detection": {
    "src": "/assets/service-photos/oil-spill-detection.jpg",
    "alt": "Satellite observation of the Gulf of Mexico oil spill",
    "source": "https://images.nasa.gov/details/GSFC_20171208_Archive_e001877",
    "credit": "NASA · Gulf of Mexico oil spill observation",
    "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/"
  },
  "cloud-gis-google-earth-engine": {
    "src": "/assets/service-photos/crop-monitoring.jpg",
    "alt": "Satellite imagery of irrigated fields in Wadi As-Sirhan",
    "source": "https://images.nasa.gov/details/PIA15849",
    "credit": "NASA/JPL-Caltech · Earth observation imagery",
    "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/"
  },
  "web-gis-arcgis-online": {
    "src": "/assets/academy-photography/web-map.png",
    "fit": "contain",
    "alt": "OpenStreetMap web mapping interface, an illustrative example of a web map",
    "source": "https://commons.wikimedia.org/wiki/File:OpenStreetMap_homepage_2020_en.png",
    "credit": "OpenStreetMap contributors · ODbL data / CC BY-SA 2.0 tiles",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/"
  },
  "gis-workflow-automation-modelbuilder": {
    "src": "/assets/academy-photography/workflow-example.png",
    "fit": "contain",
    "alt": "QGIS graphical processing model, an illustrative example of a visual GIS workflow",
    "source": "https://docs.qgis.org/3.44/en/docs/user_manual/processing/modeler.html",
    "credit": "QGIS Documentation contributors · GFDL 1.3+ · illustrative QGIS workflow",
    "licenseUrl": "/assets/academy-photography/gfdl-1.3.txt"
  },
  "python-gis-data-science-automation": {
    "src": "/assets/academy-photography/python-editor.png",
    "fit": "contain",
    "alt": "Python source code displayed in a PyCharm editor; illustrative programming reference",
    "source": "https://commons.wikimedia.org/wiki/File:Screenshot_from_2025-01-28_21-22-10.png",
    "credit": "Renauddha · CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  "gis-electricity-fundamentals": {
    "src": "/assets/academy-photography/electrical-substation-hd.jpg",
    "fit": "contain",
    "alt": "Aerial view of an electrical substation with transformers, busbars and distribution lines",
    "source": "https://commons.wikimedia.org/wiki/File:Small_electrical_substation.jpg",
    "credit": "Wikideas1 · CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  "ui-ux-gis-web-mapping": {
      "src": "/assets/academy-photography/uiux-prototyping.webp",
      "width": 1670,
      "height": 932,
      "fit": "contain",
      "alt": "Penpot interface showing mobile app screens and reusable components; illustrative UI prototyping reference",
      "source": "https://commons.wikimedia.org/wiki/File:Penpot_interface.webp",
      "credit": "Andrey Antukh · CC BY-SA 4.0 · illustrative Penpot workspace",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
  }
};

export const ACADEMY_ROLE_PHOTOS: Record<string, AcademyPhoto> = {
  "gis-specialist": {
    "src": "/assets/academy-photography/qgis-analysis.webp",
    "width": 5120,
    "height": 2880,
    "fit": "contain",
    "alt": "Geographic layers and transport data displayed in QGIS",
    "source": "https://commons.wikimedia.org/wiki/File:QGIS_screenshot.webp",
    "credit": "Wikideas1 · CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  },
  "gis-analyst": {
    "src": "/assets/service-photos/data-engineering.jpg",
    "width": 1280,
    "height": 699,
    "fit": "contain",
    "alt": "NASA mapped damage assessment showing spatial data layers",
    "source": "https://images.nasa.gov/details/PIA22819",
    "credit": "NASA/JPL-Caltech · Earth observation data",
    "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/"
  },
  "remote-sensing-analyst": {
    "src": "/assets/service-photos/digital-maps.jpg",
    "width": 1280,
    "height": 1023,
    "alt": "Astronaut photograph of the Nile River Delta",
    "source": "https://images.nasa.gov/details/sts41g-120-175",
    "credit": "NASA · Nile Delta Earth observation",
    "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/"
  },
  "specialized-courses": {
    "src": "/assets/academy-photography/electrical-substation-hd.jpg",
    "width": 1920,
    "height": 1440,
    "fit": "contain",
    "alt": "Aerial view of an electrical substation with transformers, busbars and distribution lines",
    "source": "https://commons.wikimedia.org/wiki/File:Small_electrical_substation.jpg",
    "credit": "Wikideas1 · CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
  }
};
