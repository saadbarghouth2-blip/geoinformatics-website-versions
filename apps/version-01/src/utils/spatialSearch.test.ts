import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProjects,
  filterTechnologies,
  searchFaqKnowledge,
  validateContactForm,
  validateEmail,
} from './spatialSearch';

test('filterProjects filters by category and search query', () => {
  const sample = [
    {
      id: '1',
      category: 'Transport',
      shortTitle: 'El Dabaa Corridor',
      title: 'El Dabaa Axis Strategic Mapping',
      entity: 'Ministry of Transport',
      description: 'Geodetic survey corridor.',
      highlights: ['DTM', 'SDI'],
    },
    {
      id: '2',
      category: 'NUCA',
      shortTitle: 'New Obour City',
      title: 'New Obour Strategic GIS',
      entity: 'NUCA',
      description: 'Utility network database.',
      highlights: ['Parcels'],
    },
  ];

  assert.equal(filterProjects(sample, 'All').length, 2);
  assert.equal(filterProjects(sample, 'NUCA').length, 1);
  assert.equal(filterProjects(sample, 'All', 'Dabaa')[0].id, '1');
  assert.equal(filterProjects(sample, 'Transport', 'Obour').length, 0);
});

test('filterTechnologies filters by category and keyword', () => {
  const sample = [
    { name: 'PostGIS', category: 'Geospatial', level: 'Spatial DB', description: 'PostgreSQL spatial extension' },
    { name: 'TypeScript', category: 'Frontend', level: 'Type System', description: 'Typed JavaScript' },
  ];

  assert.equal(filterTechnologies(sample, 'Geospatial').length, 1);
  assert.equal(filterTechnologies(sample, 'All', 'spatial')[0].name, 'PostGIS');
  assert.equal(filterTechnologies(sample, 'Backend', 'PostGIS').length, 0);
});

test('searchFaqKnowledge ranks question matches above answer-only matches', () => {
  const sample = [
    { id: 1, category: 'Data', question: 'How do you handle PostGIS indexing?', answer: 'GiST indexes.' },
    { id: 2, category: 'Services', question: 'Do you build dashboards?', answer: 'Yes, using PostGIS and React.' },
  ];

  const ranked = searchFaqKnowledge(sample, 'PostGIS', 'All');
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].id, 1);
  assert.equal(searchFaqKnowledge(sample, 'PostGIS', 'Services').length, 1);
});

test('validateContactForm rejects invalid inputs and accepts valid submissions', () => {
  const invalid = validateContactForm({
    fullName: 'A',
    email: 'not-an-email',
    organization: '',
    service: 'Enterprise GIS',
    message: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.organization);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    fullName: 'Dr. Ahmed Hassan',
    email: 'ahmed@transport.gov.eg',
    organization: 'Ministry of Transport',
    service: 'Enterprise GIS',
    message: 'We need an enterprise utility network and corridor GIS deployment.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
  assert.equal(validateEmail('hr@geoinformatics-for-information-systems.com'), true);
});
