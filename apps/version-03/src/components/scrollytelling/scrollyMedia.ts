import companyPhotos from "../../data/companyPhotos.json";
// Verified high-resolution local photographic & earth-observation assets for scrollytelling stages.
// Kept strictly outside src/utils/*.ts so unit tests running in Node can never import binaries.

import fieldGnssCorridor from "../../assets/images/real-utility-networks-detail.jpg";
import satelliteOpsBriefing from "../../assets/images/real-digital-maps-detail.jpg";
import corridorLidarContour from "../../assets/images/real-dem-models.jpg";
import droneLidarBridge from "../../assets/images/real-drone-mapping.jpg";
import enterpriseCommandWall from "../../assets/images/real-enterprise-gis.jpg";
import studioTeamReview from "../../assets/images/real-enterprise-gis-detail.jpg";
import precisionAgPivots from "../../assets/images/real-crop-monitoring.jpg";
import remoteSensingDelta from "../../assets/images/real-digital-maps.jpg";
import sarMaritimeCoast from "../../assets/images/real-oil-spill-detection.jpg";
import trainingGeomaticsLab from "../../assets/images/real-geo-ai.jpg";
import urbanBuildingsAerial from "../../assets/images/real-building-heights.jpg";
import utilitySubsurfaceCutaway from "../../assets/images/real-utility-networks.jpg";
import rsLulcMosaic from "../../assets/images/real-digital-maps-detail.jpg";
import rsThermalUhi from "../../assets/images/real-digital-twins-detail.jpg";
import rsDisasterImpact from "../../assets/images/real-gis-app-dev-detail.jpg";
import rsNatureReserve from "../../assets/images/real-crop-monitoring-detail.jpg";
import rsCarbonAtmosphere from "../../assets/images/real-geo-ai-detail.jpg";
import academyMentorship from "../../assets/images/real-geo-ai-detail.jpg";
import courseCartography from "../../assets/images/real-digital-maps.jpg";
import coursePythonCode from "../../assets/images/real-data-engineering.jpg";
import courseWebGis from "../../assets/images/real-gis-app-dev.jpg";
import timelineCairoHist from "../../assets/images/real-enterprise-gis-detail.jpg";
import timelineCairoMod from "../../assets/images/real-enterprise-gis.jpg";
import timelineCoastHist from "../../assets/images/real-oil-spill-detection-detail.jpg";
import timelineCoastMod from "../../assets/images/real-oil-spill-detection.jpg";
import timelineDesertHist from "../../assets/images/real-crop-monitoring-detail.jpg";
import timelineDesertMod from "../../assets/images/real-crop-monitoring.jpg";

export const SCROLLY_MEDIA = {
  fieldGnssCorridor,
  satelliteOpsBriefing,
  corridorLidarContour,
  droneLidarBridge,
  enterpriseCommandWall,
  studioTeamReview,
  precisionAgPivots,
  remoteSensingDelta,
  sarMaritimeCoast,
  trainingGeomaticsLab,
  urbanBuildingsAerial,
  utilitySubsurfaceCutaway,
  rsLulcMosaic,
  rsThermalUhi,
  rsDisasterImpact,
  rsNatureReserve,
  rsCarbonAtmosphere,
  academyMentorship,
  courseCartography,
  coursePythonCode,
  courseWebGis,
  timelineCairoHist,
  timelineCairoMod,
  timelineCoastHist,
  timelineCoastMod,
  timelineDesertHist,
  timelineDesertMod,
  hqReception: companyPhotos.reception,
  hqOperations: companyPhotos.operations,
} as const;
