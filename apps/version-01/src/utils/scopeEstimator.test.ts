import test from 'node:test';
import assert from 'node:assert/strict';
import { buildScopeSpecification } from './scopeEstimator';

test('buildScopeSpecification computes accurate transport corridor LiDAR twin specs', () => {
  const spec = buildScopeSpecification('corridor', 'municipal', 'twin');
  assert.equal(spec.sectorLabel, 'National Transport Corridor');
  assert.equal(spec.recommendedServiceTitle, '3D Digital Twins & Smart Cities');
  assert.ok(spec.crsDatum.includes('EPSG:32636'));
  assert.ok(spec.deliveryFormats.includes('LAS/LAZ Point Cloud'));
  assert.equal(spec.estimatedDuration, '16–22 weeks');
});

test('buildScopeSpecification maps environment sector consistently to GeoAI & Deep Learning Extraction', () => {
  const spec = buildScopeSpecification('environment', 'national', 'sdi');
  assert.equal(spec.recommendedServiceTitle, 'GeoAI & Deep Learning Extraction');
  assert.ok(spec.spatialResolution.includes('Sentinel-2'));
  assert.ok(spec.deliveryFormats.includes('GeoParquet Analytics'));
});

test('buildScopeSpecification generates IHO standards for coastal hydrographic surveys', () => {
  const spec = buildScopeSpecification('coastal', 'site', 'mapping');
  assert.ok(spec.qaStandard.includes('IHO S-44'));
  assert.ok(spec.briefSummary.includes('Hydrographic & Coastal Survey'));
  assert.equal(spec.estimatedDuration, '3–5 weeks');
});
