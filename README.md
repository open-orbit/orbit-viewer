<p align="center"><img src="https://raw.githubusercontent.com/open-orbit/orbit/main/docs/brand/orbit-logo.png" width="360" alt="Open ORBIT logo"></p>

# ORBIT Site Viewer

A local CesiumJS viewer for RFC 7946 layers exported by the
[ORBIT GIS adapter](https://github.com/open-orbit/orbit-adapters). It draws
asset positions and workspace footprints and displays source CRS, revision
and stable record IDs. Select the bundled site or open compatible local GeoJSON.

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run dev
```

The bundled demonstration has no Cesium ion dependency, API key or online base
layer. Build dependencies and browser WebGL are required. Use the display
layer for inspection of its stated source and revision. Coordinate quality
requires its own control evidence. See [viewer.json](viewer.json).
