import {cpSync, mkdirSync} from 'node:fs';
const source = new URL('../node_modules/cesium/Build/Cesium/',import.meta.url);
const publicAssets = new URL('../public/cesium/',import.meta.url);
mkdirSync(publicAssets,{recursive:true});
for (const name of ['Assets','ThirdParty','Widgets','Workers']) {
  cpSync(new URL(`${name}/`,source),new URL(`${name}/`,publicAssets),{recursive:true});
}
