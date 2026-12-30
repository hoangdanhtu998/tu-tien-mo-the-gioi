import * as THREE from 'three';
import './tone.js';
import { resolution } from './scale.js';
import { TIERS } from '../quality.js';
import { U, setSunBearing } from '../world/air.js';
import { lookAt } from '../world/look.js';
import { makeNoise, makeLeaves } from '../world/textures.js';
import { makeMaps, shadeHouses } from '../world/maps.js';
import { makeSky } from '../world/sky.js';
import { makeGround, patchReach } from '../world/ground.js';
import { makeWater } from '../world/water.js';
import { plantForest, makeForest } from '../world/forest.js';
import { makeLandmarks } from '../world/landmarks.js';
import { makeVillage } from '../world/village.js';
import { makeSquareLights } from '../world/square-lights.js';
import { makeRain, rainAt } from '../world/rain.js';
import { makeTerraces, makePatches } from '../world/terraces.js';
import { PLACES } from '../world/place-list.js';
import { getSites, heightAt, siteMask, riverX, riverDist, setTerrainTier } from '../world/terrain-height.js';
import { makeWalk } from '../world/walk.js';
import { makeRocks, placeRocks, makeGrass, makeMist } from '../world/details.js';
import { makeXianxiaVista } from '../world/xianxia-sky-vista.js';
import { makeEpicLandmarks } from '../world/epic-landmarks.js';
import { makeXianxiaScenery } from '../world/xianxia-scenery.js';
import { spanCull } from './cull.js';
import { poseCamera, onTrack } from './camera-path.js';

/** Height of the ground as drawn: the coarse mesh, or the fine patch where one lies on top. */
const drawnGround = (ground, q) => (x, z) => { const y = ground.userData.heightOn(x, z); return siteMask(x, z, patchReach(q.grid)) > 0.04 ? Math.max(y, heightAt(x, z)) : y; };

export function createScene(canvas, tier = 'medium', placeId = null, walking = false, weather = 'auto') {
  const q = TIERS[tier] ?? TIERS.medium;
  const isLite = tier === 'low' || tier === 'potato';
  setTerrainTier(tier);
  U.uLite.value = isLite ? 1 : 0;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: q.antialias !== false,
    powerPreference: q.noGpu ? 'low-power' : 'high-performance',
  });
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = q.shadow > 0;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.5, q.far || 14000);

  // Procedural HDR Sky-Mountain IBL Environment Map (PMREM) — gives ALL Blender PBR .glb models
  // (Dragons, Bronze Ding, Bell Shrine, Damascus Swords, Armillary, Lions) true Unreal-Engine sky/sun reflections!
  if (!q.noGpu) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      const skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(20, 24, 16),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
          fragmentShader: `varying vec3 vP; void main(){
            float h = vP.y;
            vec3 sky = mix(vec3(0.72,0.78,0.82), vec3(0.24,0.42,0.68), smoothstep(0.0,0.65,max(h,0.0)));
            vec3 gnd = mix(vec3(0.16,0.18,0.14), vec3(0.30,0.28,0.22), smoothstep(-0.6,0.0,h));
            vec3 col = h >= 0.0 ? sky : gnd;
            float sun = pow(max(0.0, dot(vP, normalize(vec3(0.55, 0.48, -0.68)))), 28.0);
            col += vec3(3.4, 2.7, 1.8) * sun;
            gl_FragColor = vec4(col, 1.0);
          }`,
        })
      );
      envScene.add(skyDome);
      scene.environment = pmrem.fromScene(envScene, 0.04).texture;
      scene.environmentIntensity = 0.78;
      skyDome.geometry.dispose(); skyDome.material.dispose(); pmrem.dispose();
    } catch { /* fallback cleanly if PMREM unsupported */ }
  }

  const tex = makeNoise(q.noiseSize || 512); U.tNoise.value = tex.tNoise; U.tBump.value = tex.tBump; U.tLeaf.value = makeLeaves(q.leafSize || 512);
  const maps = makeMaps(q.maps); shadeHouses(maps);
  Object.assign(U.tNormal, { value: maps.normal }); U.tHeight.value = maps.height; U.tHor0.value = maps.hor0; U.tHor1.value = maps.hor1; U.tLocal.value = maps.local;

  const sun = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight();
  scene.add(sun, sun.target, hemi);
  const BOX = walking ? 60 : 130;      // a tighter box gives the character a readable shadow
  if (q.shadow) {
    sun.castShadow = true; sun.shadow.mapSize.set(q.shadow, q.shadow); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12;
    Object.assign(sun.shadow.camera, { left: -BOX, right: BOX, top: BOX, bottom: -BOX, near: 1, far: 700 }); sun.shadow.camera.updateProjectionMatrix();
  }
  const ground = makeGround(q.grid), water = makeWater(q.reflect), planted = plantForest(q, maps, onTrack, drawnGround(ground, q)), forest = makeForest(renderer, q, planted);
  const terraces = makeTerraces(q.terrace), patches = makePatches(ground.userData.material, patchReach(q.grid));
  const village = makeVillage(), grass = makeGrass(q.grass, village.herbs), mist = makeMist(q.mist), rocks = makeRocks(q.rocks, village.boulders, q.pebbles);
  const walk = makeWalk({ ...village, trees: planted.trees, rocks: placeRocks(q.rocks, village.boulders), drawn: drawnGround(ground, q) });
  const landmarks=makeLandmarks(isLite);
  scene.add(...landmarks);
  const lanterns=makeSquareLights(isLite);
  const vista = makeXianxiaVista(isLite);
  const epicLandmarks = makeEpicLandmarks(isLite);
  const scenery = makeXianxiaScenery(isLite);
  if (q.noGpu) { vista.root.visible = false; scenery.root.visible = false; }
  scene.add(makeSky(), ground, water.mesh, forest.group, village.mesh, lanterns, terraces, patches, rocks.group, grass.mesh, mist, vista.root, epicLandmarks.root, scenery.root);
  const rain=makeRain(isLite ? 'low' : tier);
  scene.add(rain);
  // Static scenery never moves: bake its matrices once so the CPU stops recomputing them every frame.
  for (const root of [ground, village.mesh, terraces, patches]) { root.updateMatrixWorld(true); root.traverse((o) => { o.matrixAutoUpdate = false; }); }
  spanCull(village.mesh); spanCull(terraces); scene.onBeforeRender = (r, s, cam) => ground.userData.cull(cam);

  const scaling=resolution(renderer,q.dpr,walking && !/[?&](?:hold|who|t|probe)(?:[=&]|$)/.test(location.search));
  function resize() {
    scaling.size();
    camera.aspect = innerWidth / innerHeight;
  }
  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), c = new THREE.Vector3();
  const place = PLACES.find((p) => p.id === placeId);
  /** Fixed view of one place, for stills. */
  function standAt(p) {
    const s = getSites().pads.find((e) => e.id === p.id), [a, b, d] = p.view.from, [e, f, g] = p.view.look;
    camera.position.set(s.x + a, s.y + b, s.z + d); camera.up.set(0, 1, 0); camera.lookAt(s.x + e, s.y + f, s.z + g); camera.fov = 46; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  /** view(camera) places the camera and returns the character's position; without it the camera follows its path. */
  function draw(t, view = null, effects = null) {
    const who = view?.(camera); if (!view) poseCamera(camera, t); if (place) standAt(place);
    const L = lookAt(t);
    U.uRain.value=rainAt(t,weather);
    L.sunI*=1-.72*U.uRain.value;
    L.hemiSky.lerp(L.zenith,.25*U.uRain.value);
    L.mist+=.27*U.uRain.value;
    rain.visible=lanterns.userData.reflection.visible=false;
    U.uTime.value = t; U.uEye.value.copy(camera.position);
    U.uSun.value.copy(L.dir); U.uDisc.value.copy(L.sunDir); U.uMoon.value.copy(L.moonDir); U.uSunCol.value.copy(L.sun).multiplyScalar(L.sunI / Math.PI);
    U.uZenith.value.copy(L.zenith); U.uHorizon.value.copy(L.horizon); U.uGlow.value.copy(L.glow);
    U.uHaze.value = L.haze; U.uMist.value = L.mist; U.uNight.value = L.night; setSunBearing(L.dir);
    renderer.toneMappingExposure = L.exposure;
    sun.color.copy(L.sun); sun.intensity = L.sunI;
    hemi.color.copy(L.hemiSky); hemi.groundColor.copy(L.hemiGround); hemi.intensity = L.hemiI;
    // Shadow box follows the view, snapped to its own texels.
    camera.getWorldDirection(fwd); c.copy(camera.position).addScaledVector(fwd.setY(0).normalize(), BOX * 0.72); c.y = Math.max(6, camera.position.y - 60 * 0.5 > 6 && place ? camera.position.y : 6); if (who) c.y = who.y + 2;
    right.set(0, 1, 0).cross(L.dir).normalize(); up.copy(L.dir).cross(right); const px = 2 * BOX / (q.shadow || 1024);
    const a = Math.round(c.dot(right) / px) * px, b = Math.round(c.dot(up) / px) * px, d = c.dot(L.dir);
    sun.target.position.set(0, 0, 0).addScaledVector(right, a).addScaledVector(up, b).addScaledVector(L.dir, d);
    sun.position.copy(sun.target.position).addScaledVector(L.dir, 350); sun.target.updateMatrixWorld();
    forest.update(camera.position); grass.update(camera.position); rocks.update(camera.position);
    if (!q.noGpu) {
      vista.update(t, camera.position.x, camera.position.z);
      scenery.update(t, camera.position.x, camera.position.y, camera.position.z);
    }
    epicLandmarks.update(t);

    const detailRange=tier==='potato'?44:(tier==='low'?62:104);
    for(const place of landmarks)place.visible=camera.position.distanceToSquared(place.position)<detailRange*detailRange;
    const lampRange=camera.position.distanceToSquared(lanterns.position);
    lanterns.userData.shrine.visible=lampRange<90*90;
    lanterns.userData.shafts.visible=L.night>.1&&lampRange<42*42;
    lanterns.userData.reflection.visible=U.uRain.value>.001&&lampRange<28*28;
    scaling.frame(t);
    renderer.info.reset();
    // The shadow map is drawn once, by the first pass of the frame.
    renderer.shadowMap.autoUpdate = q.shadow > 0;
    // Water mirror pass is a second full world render: skip it while the river is far away (and below flight height).
    const nearRiver = camera.position.y > 60 || Math.abs(riverDist(camera.position.x, camera.position.z)) < 320;
    if (q.reflect && nearRiver) { ground.userData.setCoarse(true); who?.light?.(true); water.reflect(renderer, scene, camera, [grass.mesh, mist, rocks.group, terraces, patches, ...forest.near]); ground.userData.setCoarse(false); who?.light?.(false); renderer.shadowMap.autoUpdate = false; }
    rain.visible=U.uRain.value>.001;
    if (effects) effects.render(scene, camera);
    else renderer.render(scene, camera);
    window.__info = { triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, hour: +L.hour.toFixed(2) };
  }
  resize();
  return { draw, resize, walk, quality: q, village: village.mesh, renderer, scene, camera, U, baked: forest.group.userData.baked,
    setWeather(next) { weather = next; } };
}
