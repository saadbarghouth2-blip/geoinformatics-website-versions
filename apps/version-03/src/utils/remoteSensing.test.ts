import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REMOTE_SENSING_MODULES,
  SPECTRAL_INDICES,
  filterRemoteSensingModules,
  getSpectralIndexById,
} from '../data/remoteSensingData';

test('REMOTE_SENSING_MODULES includes all 13 requested Remote Sensing capabilities with unique ids and local visuals', () => {
  assert.equal(REMOTE_SENSING_MODULES.length, 13);

  const ids = new Set(REMOTE_SENSING_MODULES.map((m) => m.id));
  assert.equal(ids.size, 13);

  const requiredIds = [
    'spectral-indices',
    'disaster-impact',
    'land-surface-temp',
    'urban-heat-island',
    'carbon-emissions',
    'water-vapor',
    'lulc-classification',
    'change-detection',
    'uav-drone-analysis',
    'las-dtm-dsm',
    'ai-model-training',
    'insight-reporting',
    'nature-reserves',
  ];

  for (const id of requiredIds) {
    assert.ok(ids.has(id), `Expected Remote Sensing module ${id}`);
  }

  for (const mod of REMOTE_SENSING_MODULES) {
    assert.ok(mod.image.startsWith('https://') || mod.image.startsWith('/assets/images/'));
    assert.ok(mod.secondaryImage.startsWith('https://') || mod.secondaryImage.startsWith('/assets/images/'));
    assert.equal(mod.pipeline.length, 3);
    assert.equal(mod.deliverables.length, 3);
  }
});

test('SPECTRAL_INDICES includes all 7 spectral indices (NDVI, NDWI, NDBI, SAVI, MSAVI, NDSI, EVI)', () => {
  assert.equal(SPECTRAL_INDICES.length, 7);
  const codes = SPECTRAL_INDICES.map((s) => s.code);
  assert.deepEqual(codes, ['NDVI', 'NDWI', 'NDBI', 'SAVI', 'MSAVI', 'NDSI', 'EVI']);

  for (const spec of SPECTRAL_INDICES) {
    assert.ok(spec.formula.length > 5);
    assert.ok(spec.bandsUsed.length >= 2);
    assert.ok(spec.image.startsWith('https://') || spec.image.startsWith('/assets/images/'));
  }

  assert.equal(getSpectralIndexById('evi').code, 'EVI');
  assert.equal(getSpectralIndexById('unknown-fallback').code, 'NDVI');
});

test('filterRemoteSensingModules filters cleanly by category and search keyword', () => {
  assert.equal(filterRemoteSensingModules(REMOTE_SENSING_MODULES, 'All').length, 13);
  assert.equal(filterRemoteSensingModules(REMOTE_SENSING_MODULES, 'Spectral & Climate').length, 5);
  assert.equal(filterRemoteSensingModules(REMOTE_SENSING_MODULES, 'Land & Hazards').length, 3);
  assert.equal(filterRemoteSensingModules(REMOTE_SENSING_MODULES, 'UAV & 3D Elevation').length, 2);
  assert.equal(filterRemoteSensingModules(REMOTE_SENSING_MODULES, 'GeoAI & Conservation').length, 3);

  const lstMatches = filterRemoteSensingModules(REMOTE_SENSING_MODULES, 'All', 'Thermal');
  assert.ok(lstMatches.some((m) => m.id === 'land-surface-temp'));

  const reserveMatches = filterRemoteSensingModules(REMOTE_SENSING_MODULES, 'All', 'mangrove');
  assert.equal(reserveMatches[0].id, 'nature-reserves');
});
