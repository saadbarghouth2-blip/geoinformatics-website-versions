import atgFieldGnss from "../assets/images/real-utility-networks-detail.jpg";
import atgSatelliteOps from "../assets/images/real-digital-maps-detail.jpg";
import geoRemoteSensing from "../assets/images/real-digital-maps.jpg";
import geoPrecisionAg from "../assets/images/real-crop-monitoring.jpg";
import geoCorridorLidar from "../assets/images/real-dem-models.jpg";
import geoDroneLidar from "../assets/images/real-drone-mapping.jpg";
import geoSarMaritime from "../assets/images/real-oil-spill-detection.jpg";
import geoUrbanDistrict from "../assets/images/real-building-heights.jpg";
import geoOpsStudio from "../assets/images/real-enterprise-gis-detail.jpg";
import rsLulcMosaic from "../assets/images/real-digital-maps-detail.jpg";
import rsThermalUhi from "../assets/images/real-digital-twins-detail.jpg";
import rsNatureReserve from "../assets/images/real-crop-monitoring-detail.jpg";
import type { MetricImageKey } from "../utils/metricsCounter";

export const AT_A_GLANCE_IMAGES: Record<MetricImageKey, string> = {
  "satellite-delta": geoRemoteSensing,
  "territory-reclamation": geoPrecisionAg,
  "ops-command-cairo": atgSatelliteOps,
  "gnss-corridor-field": atgFieldGnss,
  "sar-maritime": geoSarMaritime,
  "lulc-mosaic": rsLulcMosaic,
  "thermal-uhi": rsThermalUhi,
  "nature-reserve": rsNatureReserve,
  "drone-lidar": geoDroneLidar,
  "urban-district": geoUrbanDistrict,
  "ops-studio": geoOpsStudio,
  "corridor-lidar": geoCorridorLidar,
};
