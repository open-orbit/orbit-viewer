import {Cartesian3, Color, CustomDataSource, HeightReference, PolygonHierarchy} from 'cesium';

function coord(pair) {
  if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(Number.isFinite)
      || Math.abs(pair[0]) > 180 || Math.abs(pair[1]) > 90) {
    throw new Error('Use two RFC 7946 coordinates in longitude, latitude order.');
  }
  return pair;
}

export function siteLayers(document) {
  if (document?.type !== 'FeatureCollection' || !Array.isArray(document.features) || Object.hasOwn(document,'crs')) {
    throw new Error('Select an RFC 7946 GeoJSON FeatureCollection.');
  }
  const layers = {position:new CustomDataSource('Asset locations'),workspace:new CustomDataSource('Workspaces')};
  const records = new Map();
  for (const feature of document.features) {
    const id = feature?.id;
    const props = feature?.properties;
    if (feature?.type !== 'Feature' || typeof id !== 'string' || !id || !Object.hasOwn(layers,props?.kind) || records.has(id)) {
      throw new Error('Every feature needs a unique ID and its ORBIT position or workspace kind.');
    }
    const {kind} = props;
    const name = typeof props.name === 'string' && props.name.trim() ? props.name : id;
    let entity, coordinates;
    if (kind === 'position' && feature.geometry?.type === 'Point') {
      coordinates = coord(feature.geometry.coordinates);
      entity = layers.position.entities.add({id,name,
        position:Cartesian3.fromDegrees(...coordinates),
        point:{pixelSize:13,color:Color.fromCssColorString('#53f0cc'),outlineColor:Color.fromCssColorString('#003e32'),outlineWidth:3,
          heightReference:HeightReference.CLAMP_TO_GROUND,disableDepthTestDistance:Number.POSITIVE_INFINITY}});
    } else if (kind === 'workspace' && feature.geometry?.type === 'Polygon') {
      const rings = feature.geometry.coordinates;
      if (!Array.isArray(rings) || rings.length !== 1 || !Array.isArray(rings[0]) || rings[0].length < 4) {
        throw new Error('A workspace needs one closed polygon ring.');
      }
      const points = rings[0].map(coord);
      if (points[0][0] !== points.at(-1)[0] || points[0][1] !== points.at(-1)[1]) throw new Error('Workspace ring is open.');
      coordinates = points[0];
      entity = layers.workspace.entities.add({id,name,polygon:{hierarchy:new PolygonHierarchy(points.slice(0,-1).map(pair => Cartesian3.fromDegrees(...pair))),
        material:Color.fromCssColorString('#19ad9d').withAlpha(0.55),outline:true,outlineColor:Color.fromCssColorString('#72f7dc')}});
    } else throw new Error('ORBIT positions need Point geometry and workspaces need Polygon geometry.');
    records.set(id,{entity,name,kind,coordinates,sourceCrs:typeof props.sourceCrs === 'string' ? props.sourceCrs : 'Unspecified',
      revision:typeof props.revision === 'string' ? props.revision : 'Unspecified'});
  }
  return {layers,records};
}
