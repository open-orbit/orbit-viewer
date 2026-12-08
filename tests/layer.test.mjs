import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {siteLayers} from '../src/layer.js';

const demo = JSON.parse(readFileSync(new URL('../public/demo.geojson',import.meta.url),'utf8'));

test('creates true Cesium point and polygon entities', () => {
  const {layers,records} = siteLayers(demo);
  assert.equal(records.size,2);
  assert.equal(layers.position.entities.values.length,1);
  assert.equal(layers.workspace.entities.values.length,1);
  assert.equal(layers.workspace.entities.values[0].polygon.hierarchy.getValue().positions.length,4);
  assert.equal(layers.position.entities.values[0].id,'urn:example:record:position');
});

test('rejects implicit CRS, invalid coordinates and duplicate IDs', () => {
  assert.throws(() => siteLayers({...demo,crs:{}}),/RFC 7946/);
  assert.throws(() => siteLayers({...demo,features:[...demo.features,demo.features[0]]}),/unique ID/);
  const broken = structuredClone(demo);
  broken.features.find(row => row.geometry.type === 'Point').geometry.coordinates = [0,95];
  assert.throws(() => siteLayers(broken),/longitude/);
});
