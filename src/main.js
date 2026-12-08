import {BoundingSphere, Color, HeadingPitchRange, Viewer} from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import './style.css';
import {siteLayers} from './layer.js';
import demo from '../public/demo.geojson?raw';

globalThis.CESIUM_BASE_URL = `${import.meta.env.BASE_URL}cesium/`;
const byId = (id) => document.getElementById(id);
const status = byId('status');

function createViewer() {
  return new Viewer('globe', {baseLayer:false,baseLayerPicker:false,homeButton:false,geocoder:false,animation:false,
    timeline:false,infoBox:false,selectionIndicator:false,navigationHelpButton:false,fullscreenButton:false,sceneModePicker:false,
    requestRenderMode:true,skyBox:false,skyAtmosphere:false});
}

async function run() {
  const viewer = createViewer();
  viewer.scene.globe.baseColor = Color.fromCssColorString('#224445');
  viewer.scene.backgroundColor = Color.fromCssColorString('#070d11');
  let current;
  function fit() {
    if (!current || current.records.size === 0) return;
    const points = [...current.records.values()].flatMap(({entity}) => entity.position
      ? [entity.position.getValue(viewer.clock.currentTime)]
      : entity.polygon.hierarchy.getValue(viewer.clock.currentTime).positions);
    const sphere = BoundingSphere.fromPoints(points);
    viewer.camera.viewBoundingSphere(sphere,new HeadingPitchRange(0.2,-Math.PI / 2.5,Math.max(80,sphere.radius * 4)));
    viewer.scene.requestRender();
  }
  function select(id) {
    const row = current.records.get(id);
    if (!row) return;
    byId('detail').hidden = false;
    byId('record-name').textContent = row.name;
    byId('record-id').textContent = id;
    byId('record-crs').textContent = row.sourceCrs;
    byId('coordinate-label').textContent = row.kind === 'position' ? 'Longitude and latitude' : 'First corner · longitude and latitude';
    byId('record-position').textContent = row.coordinates.map(value => value.toFixed(6)).join(', ');
    viewer.selectedEntity = row.entity;
    for (const entry of byId('records').querySelectorAll('button')) entry.setAttribute('aria-pressed',String(entry.dataset.id === id));
  }
  function toggle() {
    current.layers.position.show = byId('positions').checked;
    current.layers.workspace.show = byId('workspaces').checked;
    viewer.scene.requestRender();
  }
  async function display(document) {
    const next = siteLayers(document);
    if (current) for (const layer of Object.values(current.layers)) viewer.dataSources.remove(layer,true);
    for (const layer of Object.values(next.layers)) await viewer.dataSources.add(layer);
    current = next;
    byId('detail').hidden = true;
    byId('records').replaceChildren();
    for (const [id,row] of next.records) {
      const li = window.document.createElement('li');
      const button = window.document.createElement('button');
      button.type = 'button'; button.dataset.id = id; button.textContent = row.name;
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click',() => select(id));
      li.append(button); byId('records').append(li);
    }
    const revisions = new Set([...next.records.values()].map(row => row.revision));
    byId('revision').textContent = revisions.size === 1 ? `Revision ${[...revisions][0]}` : `${revisions.size} revisions`;
    status.textContent = `${next.records.size} records · local layer`;
    toggle(); fit();
    if (next.records.size) select(next.records.keys().next().value);
  }
  byId('fit').addEventListener('click',fit);
  byId('positions').addEventListener('change',toggle);
  byId('workspaces').addEventListener('change',toggle);
  byId('load').addEventListener('change',async ({target}) => {
    const file = target.files?.[0];
    if (!file) return;
    try { await display(JSON.parse(await file.text())); }
    catch (error) { status.textContent = error.message; }
    target.value = '';
  });
  await display(JSON.parse(demo));
}

run().catch((error) => { status.textContent = `Viewer unavailable · ${error.message}`; });
