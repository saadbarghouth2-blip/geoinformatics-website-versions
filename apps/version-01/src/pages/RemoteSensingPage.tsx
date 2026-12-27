import { imageUrl } from "../utils/imageUrl";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import RemoteSensingCatalog from "../components/RemoteSensingCatalog";
import RemoteSensingTimelineMap from "../components/RemoteSensingTimelineMap";
import SpatialSatelliteInspector from "../components/SpatialSatelliteInspector";
import { SectionHeader } from "../components/ScrollPrimitives";

const MOSAIC_PLATES = [
  {
    src: imageUrl("rs_thermal_uhi_1796647563404.jpg"),
    title: "LST & Urban Heat Island",
    meta: "Landsat TIRS · 30 m Thermal",
  },
  {
    src: imageUrl("rs_lulc_mosaic_1796647564457.jpg"),
    title: "LULC Delta Mosaic",
    meta: "WorldView-3 · Multi-Class",
  },
  {
    src: imageUrl("rs_disaster_impact_1796647563782.jpg"),
    title: "Disaster & Flood Impact",
    meta: "Sentinel-1 SAR · < 6 Hr COP",
  },
  {
    src: imageUrl("rs_carbon_atmosphere_1796647564298.jpg"),
    title: "Carbon & Water Vapor",
    meta: "TROPOMI · Atmospheric Limb",
  },
  {
    src: imageUrl("rs_las_dtm_dsm_1796647565869.jpg"),
    title: "LAS → DTM & DSM Rasters",
    meta: "ASPRS Class I · ±3 cm RMSE",
  },
  {
    src: imageUrl("rs_nature_reserve_1796647565136.jpg"),
    title: "Nature Reserve EO",
    meta: "Biome & Mangrove Patrol",
  },
];

export default function RemoteSensingPage() {
  return (
    <section className="pt-28 md:pt-32 pb-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Visual Hero Header + 6-Plate Satellite Imagery Mosaic */}
        <div className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <SectionHeader
              index="02"
              category="Earth Observation & Orbital Analytics"
              title="Remote Sensing"
              highlight="& GeoAI Visual Atlas"
              description="Multi-spectral indices, thermal LST & Urban Heat Island modeling, greenhouse plume tracking, LAS terrain surfaces, and satellite reserve surveillance—engineered for visual clarity."
            />
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/services?category=Remote+Sensing+%26+EO"
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap shrink-0"
              >
                All Service Disciplines
              </Link>
              <Link
                to="/contact?service=GeoAI+%26+Deep+Learning+Extraction"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap shrink-0"
              >
                <span>Request EO Tasking</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 6-Frame Photographic Overview Mosaic */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {MOSAIC_PLATES.map((plate) => (
              <div
                key={plate.title}
                className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <img
                  src={plate.src}
                  alt={plate.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <div className="font-display font-semibold text-xs text-white leading-tight truncate">
                    {plate.title}
                  </div>
                  <div className="font-mono text-[10px] text-cyan-300 truncate mt-0.5">
                    {plate.meta}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Multi-Epoch Satellite Timeline Comparison Map */}
      <div className="mt-14">
        <RemoteSensingTimelineMap compact sectionIndex="02A" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        {/* Full 7-Index Spectral Engine & 13 Visual Analysis Modules */}
        <RemoteSensingCatalog sectionIndex="02B" />
      </div>

      {/* Interactive Split-Slider Workbench */}
      <div className="mt-20">
        <SpatialSatelliteInspector compact sectionIndex="02C" />
      </div>
    </section>
  );
}
