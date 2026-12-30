// Distant Monumental Xianxia Horizon Wonders + Natural Cliff Waterfalls + Gate Calligraphy
// Uses the world's shared `litMaterial()` (throughAir haze, uHaze, uMist, hillSun, tNoise/tBump)
// so every distant monument dissolves into the mountain mist like a real AAA Xianxia painting!
import * as THREE from 'three';
import { getSites, heightAt } from './terrain-height.js';
import { U, litMaterial } from './air.js';

export function makeEpicLandmarks(low = false) {
  const root = new THREE.Group();
  root.name = 'horizon-monuments';
  const pads = Object.fromEntries(getSites().pads.map((p) => [p.id, p]));

  // --- Shared Atmospheric `litMaterial` Shaders (blend 100% seamlessly into mountain haze!) ---
  const makeArchMat = (key, hex, glowHex = null, glowStr = 0) => litMaterial({
    key,
    varyings: 'varying vec3 vN;',
    vert: 'vN = normalize(mat3(modelMatrix) * normal);',
    surf: `
      vec2 uv = vW.xz * 0.14 + vec2(0.45, 1.3) * vW.y * 0.14;
      vec4 n1 = texture2D(tNoise, uv);
      vec2 b1 = (texture2D(tBump, uv * 2.4).rg - 0.5) * 0.55;
      wn = normalize(vN + vec3(b1.x, b1.y * 0.3, b1.y));
      vec3 base = vec3(${new THREE.Color(hex).toArray().map((x) => x.toFixed(3)).join(',')});
      diffuseColor.rgb = base * (0.76 + 0.42 * n1.g);
      ao = 0.78 + 0.22 * n1.r;
      ${glowHex ? `glow += vec3(${new THREE.Color(glowHex).toArray().map((x) => x.toFixed(3)).join(',')}) * (${glowStr.toFixed(2)} + 0.55 * uNight);` : ''}
    `,
  });

  const stoneMat  = makeArchMat('mon-stone', '#50565c');
  const wallMat   = makeArchMat('mon-wall',  '#822a24');
  const roofMat   = makeArchMat('mon-roof',  '#263844');
  const bronzeMat = makeArchMat('mon-gold',  '#b89248', '#d4a042', 0.16);
  const windowMat = makeArchMat('mon-win',   '#f4ca72', '#ffb84c', 0.95);
  const swordMat  = makeArchMat('mon-sword', '#2d3846');
  const runeMat   = makeArchMat('mon-rune',  '#f0cc72', '#ffcf64', 0.85);
  const ivoryMat  = makeArchMat('mon-ivory', '#f2e8cf', '#fff0c8', 0.22);

  // --- AAA Procedural Dragon-Scale + Golden Belly Scute `litMaterial` ---
  const makeDragonBodyMat = (key, scaleDarkHex, scaleLightHex, bellyHex, rimHex) => {
    const cD = new THREE.Color(scaleDarkHex).toArray().map((x) => x.toFixed(3)).join(',');
    const cL = new THREE.Color(scaleLightHex).toArray().map((x) => x.toFixed(3)).join(',');
    const cB = new THREE.Color(bellyHex).toArray().map((x) => x.toFixed(3)).join(',');
    const cR = new THREE.Color(rimHex).toArray().map((x) => x.toFixed(3)).join(',');
    return litMaterial({
      key,
      varyings: 'varying vec3 vN; varying vec2 vUv;',
      vert: 'vN = normalize(mat3(modelMatrix) * normal); vUv = uv;',
      surf: `
        // Overlapping diamond dragon scales on back/flanks + ribbed golden belly scutes
        vec2 sc = vec2(vUv.x * 92.0, vUv.y * 12.0);
        sc.y += mod(floor(sc.x), 2.0) * 0.5;
        vec2 fsc = fract(sc) - 0.5;
        float scaleEdge = smoothstep(0.49, 0.14, length(fsc * vec2(1.12, 0.90)));
        float scaleRidge = smoothstep(0.08, 0.46, fsc.x + 0.5);
        float bellyMask = smoothstep(0.32, 0.42, abs(vUv.y - 0.5));
        float bellyRib = 0.70 + 0.30 * sin(vUv.x * 380.0);
        vec3 backCol = mix(vec3(${cD}), vec3(${cL}), scaleEdge * (0.35 + 0.65 * scaleRidge));
        vec3 bellyCol = vec3(${cB}) * bellyRib;
        diffuseColor.rgb = mix(backCol, bellyCol, bellyMask);
        wn = normalize(vN + vec3(fsc.x, fsc.y, 0.0) * 0.42 * (1.0 - bellyMask));
        // Strong sculptural shadow contrast so scales & muscular cylindrical volume read clearly at 300m!
        ao = 0.52 + 0.48 * scaleEdge;
        vec3 vd = normalize(uEye - vW);
        float ndv = max(dot(wn, vd), 0.0);
        float rim = pow(1.0 - ndv, 3.4);
        float spec = pow(max(dot(reflect(-uSun, wn), vd), 0.0), 22.0) * scaleEdge;
        glow += vec3(${cR}) * (0.04 + 0.34 * rim + 0.58 * spec + 0.28 * uNight);
      `,
    });
  };

  // --- Continuous Serrated Flowing Dorsal Flame-Fin & Mane Shader ---
  const makeDragonFinMat = (key, baseHex, tipHex, glowHex) => {
    const c0 = new THREE.Color(baseHex).toArray().map((x) => x.toFixed(3)).join(',');
    const c1 = new THREE.Color(tipHex).toArray().map((x) => x.toFixed(3)).join(',');
    const cG = new THREE.Color(glowHex).toArray().map((x) => x.toFixed(3)).join(',');
    return litMaterial({
      key,
      side: THREE.DoubleSide,
      varyings: 'varying vec3 vN; varying vec2 vUv;',
      vert: 'vN = normalize(mat3(modelMatrix) * normal); vUv = uv;',
      surf: `
        float wave = sin(vUv.x * 46.0 - uTime * 3.4) * 0.12 + sin(vUv.x * 110.0 - uTime * 5.8) * 0.06;
        float serrate = 0.72 + 0.26 * sin(vUv.x * 145.0 - vUv.y * 4.5);
        float tailPlume = smoothstep(0.84, 0.96, vUv.x) * (1.0 - smoothstep(0.96, 1.0, vUv.x));
        float cutoff = clamp(serrate + wave + tailPlume * 0.26, 0.22, 1.0);
        if (vUv.y > cutoff) gone = true;
        diffuseColor.rgb = mix(vec3(${c0}), vec3(${c1}), pow(vUv.y, 0.85));
        wn = normalize(gl_FrontFacing ? vN : -vN);
        thin = 0.45;
        glow += vec3(${cG}) * (0.12 + 0.48 * pow(vUv.y, 1.8) + 0.32 * uNight);
      `,
    });
  };

  // --- Ethereal Billowing Spirit Cloud Ribbon Wake (Thần Long Đằng Vân Giá Vũ!) ---
  const makeDragonCloudMat = (tintHex) => new THREE.ShaderMaterial({
    uniforms: {
      uTime: U.uTime, uHorizon: U.uHorizon, uNight: U.uNight, uHaze: U.uHaze,
      uTint: { value: new THREE.Color(tintHex) },
    },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime, uNight, uHaze;
      uniform vec3 uHorizon, uTint;
      varying vec2 vUv;
      varying float vDist;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      void main() {
        float across = sin(vUv.y * 3.14159);
        float headFade = smoothstep(0.0, 0.14, vUv.x);
        float tailFade = smoothstep(1.0, 0.58, vUv.x);
        float n1 = vn(vec2(vUv.x * 16.0 - uTime * 0.85, vUv.y * 3.2));
        float n2 = vn(vec2(vUv.x * 34.0 - uTime * 1.45, vUv.y * 6.5 + 2.1));
        float cloud = smoothstep(0.24, 0.82, n1 * 0.65 + n2 * 0.45);
        float alpha = across * across * headFade * tailFade * cloud * 0.52;
        if (alpha < 0.015) discard;
        vec3 col = mix(vec3(0.95, 0.96, 0.98), uTint, 0.42 + 0.25 * n2);
        col *= mix(1.0, 0.55, clamp(uNight, 0.0, 1.0));
        float fogK = 1.0 - exp(-vDist * max(uHaze, 0.00014) * 0.85);
        col = mix(col, uHorizon, clamp(fogK * 0.55, 0.0, 0.65));
        gl_FragColor = vec4(col, alpha);
      }`,
  });

  const goldDragBody = makeDragonBodyMat('mon-gdrag-b', '#6e4510', '#d69a2e', '#f2cf84', '#ffbe48');
  const goldDragFin  = makeDragonFinMat('mon-gdrag-f',  '#6e100c', '#e85a1c', '#ff7c24');
  const goldDragHead = makeArchMat('mon-gdrag-h', '#9c681c', '#d49a38', 0.14);
  const goldCloudMat = makeDragonCloudMat('#ffd88a');

  const jadeDragBody = makeDragonBodyMat('mon-jdrag-b', '#0a293a', '#1b6478', '#d4b468', '#52c8e8');
  const jadeDragFin  = makeDragonFinMat('mon-jdrag-f',  '#123f52', '#70dce8', '#44c8e4');
  const jadeDragHead = makeArchMat('mon-jdrag-h', '#124256', '#3ca8be', 0.16);
  const jadeCloudMat = makeDragonCloudMat('#a8ecff');

  // =========================================================================
  // 4. COLOSSAL AAA COILING CELESTIAL EASTERN DRAGON (Thần Long Đằng Vân Giá Vũ!)
  //    Continuous sculpted 68-ring scaled body + serrated dorsal flame-fin ribbon
  //    + roaring antlered head with glowing breath pearl & animated whiskers
  //    + 4 splayed 4-talon clawed limbs + billowing spirit cloud ribbons!
  // =========================================================================
  const anims = [];
  function buildCoilingDragon(cx, baseY, cz, orbitR, climbH, speed, isJade = false) {
    const bodyM  = isJade ? jadeDragBody : goldDragBody;
    const finM   = isJade ? jadeDragFin  : goldDragFin;
    const headM  = isJade ? jadeDragHead : goldDragHead;
    const cloudM = isJade ? jadeCloudMat : goldCloudMat;
    const orbM   = isJade ? makeArchMat('mon-jorb', '#a8f8ff', '#68f0ff', 1.35) : windowMat;
    const grp = new THREE.Group();
    root.add(grp);

    // --- 1. Continuous Muscular Serpentine Body Tube (SEG_N rings × RAD_N radial verts) ---
    const SEG_N = low ? 48 : 68;
    const RAD_N = low ? 10 : 12;
    const ringVerts = RAD_N + 1;
    const bodyPos = new Float32Array(SEG_N * ringVerts * 3);
    const bodyNrm = new Float32Array(SEG_N * ringVerts * 3);
    const bodyUvs = new Float32Array(SEG_N * ringVerts * 2);
    const bodyIdx = [];
    for (let i = 0; i < SEG_N; i++) {
      const f = i / (SEG_N - 1);
      for (let j = 0; j <= RAD_N; j++) {
        const k = i * ringVerts + j;
        bodyUvs[k * 2] = f;
        bodyUvs[k * 2 + 1] = j / RAD_N;
      }
      if (i < SEG_N - 1) {
        for (let j = 0; j < RAD_N; j++) {
          const a = i * ringVerts + j, b = a + 1;
          const c = (i + 1) * ringVerts + j, d = c + 1;
          // Outward-facing CCW winding so front-facing scaled cylinder renders solid 3D!
          bodyIdx.push(a, b, c, b, d, c);
        }
      }
    }
    const bodyGeo = new THREE.BufferGeometry();
    bodyGeo.setAttribute('position', new THREE.BufferAttribute(bodyPos, 3));
    bodyGeo.setAttribute('normal', new THREE.BufferAttribute(bodyNrm, 3));
    bodyGeo.setAttribute('uv', new THREE.BufferAttribute(bodyUvs, 2));
    bodyGeo.setIndex(bodyIdx);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyM);
    bodyMesh.frustumCulled = false;
    grp.add(bodyMesh);

    // --- 2. Continuous Flowing Dorsal Flame-Fin & Tail Plume Ribbon ---
    const finPos = new Float32Array(SEG_N * 2 * 3);
    const finNrm = new Float32Array(SEG_N * 2 * 3);
    const finUvs = new Float32Array(SEG_N * 2 * 2);
    const finIdx = [];
    for (let i = 0; i < SEG_N; i++) {
      const f = i / (SEG_N - 1);
      finUvs[i * 4] = f; finUvs[i * 4 + 1] = 0;
      finUvs[i * 4 + 2] = f; finUvs[i * 4 + 3] = 1;
      if (i < SEG_N - 1) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        finIdx.push(a, c, b, b, c, d);
      }
    }
    const finGeo = new THREE.BufferGeometry();
    finGeo.setAttribute('position', new THREE.BufferAttribute(finPos, 3));
    finGeo.setAttribute('normal', new THREE.BufferAttribute(finNrm, 3));
    finGeo.setAttribute('uv', new THREE.BufferAttribute(finUvs, 2));
    finGeo.setIndex(finIdx);
    const finMesh = new THREE.Mesh(finGeo, finM);
    finMesh.frustumCulled = false;
    grp.add(finMesh);

    // --- 3. Twin Billowing Spirit Cloud Ribbons Flanking the Dragon's Coils ---
    const cloudRibbons = [];
    for (const sideSign of [-1, 1]) {
      const cPos = new Float32Array(SEG_N * 2 * 3);
      const cUvs = new Float32Array(SEG_N * 2 * 2);
      const cIdx = [];
      for (let i = 0; i < SEG_N; i++) {
        const f = i / (SEG_N - 1);
        cUvs[i * 4] = f; cUvs[i * 4 + 1] = 0;
        cUvs[i * 4 + 2] = f; cUvs[i * 4 + 3] = 1;
        if (i < SEG_N - 1) {
          const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
          cIdx.push(a, c, b, b, c, d);
        }
      }
      const cGeo = new THREE.BufferGeometry();
      cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
      cGeo.setAttribute('uv', new THREE.BufferAttribute(cUvs, 2));
      cGeo.setIndex(cIdx);
      const cMesh = new THREE.Mesh(cGeo, cloudM);
      cMesh.frustumCulled = false;
      grp.add(cMesh);
      cloudRibbons.push({ sideSign, pos: cPos, geo: cGeo });
    }

    // --- 4. Heroic Sculpted Roaring Eastern Dragon Head (~13m long, unmistakable silhouette!) ---
    const headGrp = new THREE.Group();
    // Sculpted Cranium & Upper Snout
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(3.4, 10, 8), headM);
    cranium.scale.set(1.05, 0.85, 1.45);
    const upperSnout = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 2.6, 6.2, 8), headM);
    upperSnout.rotation.x = Math.PI * 0.5;
    upperSnout.scale.set(1.12, 1.0, 0.68);
    upperSnout.position.set(0, 0.35, 5.2);
    const noseBridge = new THREE.Mesh(new THREE.ConeGeometry(1.85, 3.6, 6), headM);
    noseBridge.rotation.x = Math.PI * 0.32;
    noseBridge.position.set(0, 1.4, 7.6);
    // Open Roaring Lower Jaw + Glowing Dragon Pearl inside mouth!
    const lowerJaw = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.1, 5.6, 7), headM);
    lowerJaw.rotation.x = Math.PI * 0.62;
    lowerJaw.scale.set(1.05, 1.0, 0.58);
    lowerJaw.position.set(0, -2.0, 4.4);
    const breathOrb = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 8), orbM);
    breathOrb.position.set(0, -0.55, 5.0);
    headGrp.add(cranium, upperSnout, noseBridge, lowerJaw, breathOrb);

    // Sweeping Lion-Dragon Flame Mane Fronds radiating around the neck/skull
    for (let m = 0; m < 10; m++) {
      const ang = (m / 10) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(1.35, 8.2 + (m % 2) * 2.4, 5), finM);
      frond.position.set(Math.sin(ang) * 3.1, Math.cos(ang) * 2.6 + 0.5, -2.6);
      frond.rotation.set(-Math.PI * 0.42 + Math.cos(ang) * 0.28, 0, -Math.sin(ang) * 0.48);
      headGrp.add(frond);
    }

    // Branched Sweeping Stag Antlers + Fierce Brow Ridges + Blazing Eyes + Fangs + Long Whiskers
    const whiskers = [];
    for (const s of [-1, 1]) {
      // Main curved stag antler (2 joined swept segments + 2 tines)
      const ant1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.78, 7.5, 6), bronzeMat);
      ant1.position.set(s * 2.2, 4.2, -3.2);
      ant1.rotation.set(-0.92, 0, -s * 0.38);
      const ant2 = new THREE.Mesh(new THREE.ConeGeometry(0.45, 7.2, 6), bronzeMat);
      ant2.position.set(s * 4.4, 7.6, -8.2);
      ant2.rotation.set(-1.18, 0, -s * 0.22);
      const tine = new THREE.Mesh(new THREE.ConeGeometry(0.28, 4.0, 5), bronzeMat);
      tine.position.set(s * 3.5, 6.8, -4.6);
      tine.rotation.set(-0.45, 0, -s * 0.55);
      // Fierce sculpted brow & blazing golden eye
      const brow = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 3.2), bronzeMat);
      brow.position.set(s * 2.3, 1.85, 2.2);
      brow.rotation.set(0.18, s * 0.25, -s * 0.22);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.82, 8, 6), windowMat);
      eye.position.set(s * 2.45, 1.05, 2.4);
      // Upper & lower ivory fangs
      const fangU = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.75, 5), ivoryMat);
      fangU.position.set(s * 1.4, -0.65, 6.8);
      fangU.rotation.x = Math.PI;
      const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.35, 5), ivoryMat);
      fangL.position.set(s * 1.1, -1.55, 6.2);
      headGrp.add(ant1, ant2, tine, brow, eye, fangU, fangL);

      // Animated multi-segment flowing dragon whisker (16m long!)
      const wSegs = [];
      for (let w = 0; w < 6; w++) {
        const ws = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * (1 - w * 0.14), 0.16 * (1 - w * 0.14), 3.1, 5), bronzeMat);
        ws.rotation.x = Math.PI * 0.5;
        headGrp.add(ws);
        wSegs.push(ws);
      }
      whiskers.push({ s, segs: wSegs });
    }
    headGrp.scale.setScalar(1.42);
    grp.add(headGrp);

    // --- 5. Four Sculpted Muscular Dragon Limbs with 4 Splayed Golden Talons ---
    const limbs = [];
    for (const segIdx of [Math.round(SEG_N * 0.16), Math.round(SEG_N * 0.50)]) {
      for (const s of [-1, 1]) {
        const lg = new THREE.Group();
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 5.8, 7), headM);
        upper.position.set(s * 2.2, -2.2, 0.4);
        upper.rotation.set(0.35, 0, s * 0.72);
        const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 1.15, 5.4, 7), headM);
        fore.position.set(s * 4.4, -4.6, 2.2);
        fore.rotation.set(0.85, 0, s * 0.28);
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.95, 5.2, 5), finM);
        tuft.position.set(s * 3.8, -3.5, -1.2);
        tuft.rotation.set(-0.95, 0, s * 0.45);
        lg.add(upper, fore, tuft);
        // 4 splayed curved golden talons
        for (let cl = 0; cl < 4; cl++) {
          const ca = (cl - 1.5) * 0.48;
          const talon = new THREE.Mesh(new THREE.ConeGeometry(0.26, 2.4, 5), bronzeMat);
          talon.position.set(s * 4.9 + Math.sin(ca) * 1.1, -6.5, 4.0 + Math.cos(ca) * 1.1);
          talon.rotation.set(1.45, ca, s * 0.2);
          lg.add(talon);
        }
        lg.scale.setScalar(1.30);
        grp.add(lg);
        limbs.push({ segIdx, g: lg });
      }
    }

    // --- 6. Anatomical Radius Profile & Majestic Open Helical S-Wave Path ---
    const radii = new Float32Array(SEG_N);
    const finHeights = new Float32Array(SEG_N);
    for (let i = 0; i < SEG_N; i++) {
      const f = i / (SEG_N - 1);
      // Muscular neck -> broad powerful chest -> long sinuous body -> whip tail
      const chest = Math.exp(-Math.pow((f - 0.14) / 0.16, 2)) * 1.85;
      const taper = Math.pow(1 - f, 0.72);
      radii[i] = 0.34 + (3.65 + chest) * taper;
      // High blazing crest behind head, graceful ridge down back, flared tail plume at tip
      const neckCrest = Math.exp(-Math.pow((f - 0.06) / 0.10, 2)) * 4.8;
      const tailFan = Math.exp(-Math.pow((f - 0.92) / 0.07, 2)) * 7.2;
      finHeights[i] = 2.0 + 3.0 * taper + neckCrest + tailFan;
    }

    const pts = Array.from({ length: SEG_N }, () => new THREE.Vector3());
    const tangs = Array.from({ length: SEG_N }, () => new THREE.Vector3());
    const ups = Array.from({ length: SEG_N }, () => new THREE.Vector3());
    const sides = Array.from({ length: SEG_N }, () => new THREE.Vector3());
    const pTmp = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);
    // Open ~270-degree majestic ascending S-coil (never closes into a hula-hoop!)
    const arcSpan = 4.75;

    const pathAt = (ang, fFrac, t, out) => {
      // Dramatic serpentine breathing S-wave radially & vertically around the monument
      const sWaveR = Math.sin(fFrac * 10.5 - t * 1.8) * (orbitR * 0.22);
      const r = orbitR * (0.78 + 0.32 * Math.sin(fFrac * Math.PI)) + sWaveR;
      const climb = (1.0 - fFrac) * climbH * 0.78;
      const sWaveY = Math.sin(fFrac * 11.5 - t * 2.1) * 14.0 + Math.cos(ang * 1.5) * 8.5;
      out.set(cx + Math.cos(ang) * r, baseY + climb + sWaveY, cz + Math.sin(ang) * r);
    };

    anims.push((t) => {
      const headAng = t * speed;
      const stepA = arcSpan / (SEG_N - 1);

      // Compute spine points & smooth orthonormal frames
      for (let i = 0; i < SEG_N; i++) {
        const f = i / (SEG_N - 1);
        const a = headAng - i * stepA;
        pathAt(a, f, t, pts[i]);
        pathAt(a + 0.04, Math.max(0, f - 0.01), t, pTmp);
        tangs[i].subVectors(pTmp, pts[i]).normalize();
        sides[i].crossVectors(tangs[i], worldUp);
        if (sides[i].lengthSq() < 1e-4) sides[i].set(1, 0, 0);
        sides[i].normalize();
        ups[i].crossVectors(sides[i], tangs[i]).normalize();
      }

      // Update continuous muscular dragon tube mesh (zero sphere gaps!)
      for (let i = 0; i < SEG_N; i++) {
        const p = pts[i], S = sides[i], Uv = ups[i], r = radii[i];
        for (let j = 0; j <= RAD_N; j++) {
          const th = (j / RAD_N) * Math.PI * 2;
          // th = PI -> dorsal top (vUv.y = 0.5), th = 0/2PI -> flat-ish belly
          const sx = Math.sin(th) * r * 1.06;
          const sy = -Math.cos(th) * r * (th > Math.PI * 0.5 && th < Math.PI * 1.5 ? 1.12 : 0.86);
          const nx = Math.sin(th), ny = -Math.cos(th);
          const idx3 = (i * ringVerts + j) * 3;
          bodyPos[idx3]     = p.x + S.x * sx + Uv.x * sy;
          bodyPos[idx3 + 1] = p.y + S.y * sx + Uv.y * sy;
          bodyPos[idx3 + 2] = p.z + S.z * sx + Uv.z * sy;
          bodyNrm[idx3]     = S.x * nx + Uv.x * ny;
          bodyNrm[idx3 + 1] = S.y * nx + Uv.y * ny;
          bodyNrm[idx3 + 2] = S.z * nx + Uv.z * ny;
        }

        // Update continuous flowing dorsal flame-fin ribbon
        const fh = finHeights[i];
        const sway = Math.sin(t * 3.6 - i * 0.34) * (fh * 0.28);
        const fBase = i * 6;
        finPos[fBase]     = p.x + Uv.x * (r * 0.88);
        finPos[fBase + 1] = p.y + Uv.y * (r * 0.88);
        finPos[fBase + 2] = p.z + Uv.z * (r * 0.88);
        finPos[fBase + 3] = p.x + Uv.x * (r * 0.88 + fh) + S.x * sway;
        finPos[fBase + 4] = p.y + Uv.y * (r * 0.88 + fh) + S.y * sway;
        finPos[fBase + 5] = p.z + Uv.z * (r * 0.88 + fh) + S.z * sway;
        finNrm[fBase] = finNrm[fBase + 3] = S.x;
        finNrm[fBase + 1] = finNrm[fBase + 4] = S.y;
        finNrm[fBase + 2] = finNrm[fBase + 5] = S.z;
      }
      bodyGeo.attributes.position.needsUpdate = true;
      bodyGeo.attributes.normal.needsUpdate = true;
      finGeo.attributes.position.needsUpdate = true;
      finGeo.attributes.normal.needsUpdate = true;

      // Update billowing Spirit Cloud Ribbons flanking the dragon
      for (const cr of cloudRibbons) {
        const cp = cr.pos;
        for (let i = 0; i < SEG_N; i++) {
          const f = i / (SEG_N - 1);
          const p = pts[i], S = sides[i], Uv = ups[i];
          const spread = (4.5 + 14.0 * f) * cr.sideSign;
          const driftY = Math.sin(f * 10.0 - t * 1.4 + cr.sideSign) * 3.8 - 2.5 * f;
          const bandW = 5.5 + 9.5 * Math.sin(f * Math.PI);
          const k = i * 6;
          cp[k]     = p.x + S.x * spread + Uv.x * (driftY - bandW * 0.5);
          cp[k + 1] = p.y + S.y * spread + Uv.y * (driftY - bandW * 0.5);
          cp[k + 2] = p.z + S.z * spread + Uv.z * (driftY - bandW * 0.5);
          cp[k + 3] = p.x + S.x * (spread + cr.sideSign * bandW * 0.55) + Uv.x * (driftY + bandW * 0.5);
          cp[k + 4] = p.y + S.y * (spread + cr.sideSign * bandW * 0.55) + Uv.y * (driftY + bandW * 0.5);
          cp[k + 5] = p.z + S.z * (spread + cr.sideSign * bandW * 0.55) + Uv.z * (driftY + bandW * 0.5);
        }
        cr.geo.attributes.position.needsUpdate = true;
      }

      // Position & orient heroic head + undulating whiskers
      headGrp.position.copy(pts[0]);
      pTmp.copy(pts[0]).add(tangs[0]);
      headGrp.lookAt(pTmp);
      for (const wh of whiskers) {
        for (let w = 0; w < wh.segs.length; w++) {
          const wf = (w + 1) / wh.segs.length;
          const seg = wh.segs[w];
          seg.position.set(
            wh.s * (2.2 + wf * 5.8 + Math.sin(t * 4.2 - w * 0.85) * 1.15 * wf),
            -0.4 + Math.cos(t * 3.4 - w * 0.75) * 1.25 * wf,
            6.2 - w * 2.75
          );
          seg.rotation.z = wh.s * (0.25 + 0.18 * Math.sin(t * 4.2 - w * 0.85));
        }
      }

      // Position 4 clawed dragon limbs onto shoulder & hip spine segments
      for (const lb of limbs) {
        const idx = lb.segIdx;
        lb.g.position.copy(pts[idx]);
        pTmp.copy(pts[idx]).add(tangs[idx]);
        lb.g.lookAt(pTmp);
      }
    });
  }

  // --- Helper: Sweeping Curved Pagoda Roof (upturned eaves corners) ---
  function curvedRoof(w, d, h) {
    const segs = 6, pos = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, y = h * (1 - t), curve = Math.pow(t, 0.70);
      const rx = w * 0.5 * (0.10 + 0.90 * curve), rz = d * 0.5 * (0.10 + 0.90 * curve);
      const lift = t > 0.72 ? (t - 0.72) * h * 0.65 : 0;
      pos.push(-rx, y + lift, -rz, rx, y + lift, -rz, rx, y + lift, rz, -rx, y + lift, rz);
    }
    for (let i = 0; i < segs; i++) for (let s = 0; s < 4; s++) {
      const a = i * 4 + s, b = i * 4 + ((s + 1) % 4), c = (i + 1) * 4 + s, d2 = (i + 1) * 4 + ((s + 1) % 4);
      idx.push(a, c, b, b, c, d2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, roofMat);
  }

  // =========================================================================
  // 1. CỬU TRÙNG BẠCH NGỌC TIÊN THÁP — Colossal 9-Story Mountain Pagoda (68m tall)
  // =========================================================================
  function buildMountainPagoda(x, z, stories = 9, scale = 1.0) {
    const y0 = heightAt(x, z) - 3.5;
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.scale.setScalar(scale);
    // Broad stone fortress foundation embedded into the mountain peak
    const base = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 15.5, 10, 8), stoneMat);
    base.position.y = 4.0;
    g.add(base);
    let y = 9.0;
    for (let i = 0; i < stories; i++) {
      const f = 1 - i * 0.078;
      const h = 5.4 * (0.86 + 0.14 * f);
      const r = 7.4 * f;
      const tier = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r, h, 8), i % 2 === 0 ? wallMat : stoneMat);
      tier.position.y = y + h * 0.5;
      const win = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.98, r * 0.98, h * 0.30, 8), windowMat);
      win.position.y = y + h * 0.52;
      const eaves = new THREE.Mesh(new THREE.ConeGeometry(r * 1.68, 2.8 * f, 8), roofMat);
      eaves.position.y = y + h + 1.05 * f;
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.62, 0.16, 6, 8), bronzeMat);
      goldTrim.rotation.x = Math.PI / 2;
      goldTrim.position.y = y + h - 0.18 * f;
      g.add(tier, win, eaves, goldTrim);
      y += h + 0.72 * f;
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 9.5, 8), bronzeMat);
    spire.position.y = y + 4.5;
    g.add(spire);
    root.add(g);
  }

  // =========================================================================
  // 2. THÁI CỔ CỰ KIẾM TRẤN SƠN — Colossal 95m Ancient God-Sword Planted Into Mountain Peak!
  // =========================================================================
  function buildGiantMountainSword(x, z, scale = 1.0, tiltZ = 0.24, rotY = 0.55) {
    const y0 = heightAt(x, z) - 10.0;
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.set(0.06, rotY, tiltZ);
    g.scale.setScalar(scale);

    // True 3D Faceted Diamond-Bevel Colossal Broadsword Blade (70m exposed above peak!)
    const w0 = 5.6, w1 = 4.2, t0 = 2.1, t1 = 1.4, yBot = 0, yTop = 66;
    const verts = [
      -w0, yBot, 0,   0, yBot, t0,   0, yTop, t1,    -w0, yBot, 0,   0, yTop, t1,  -w1, yTop, 0,
       0, yBot, t0,   w0, yBot, 0,   w1, yTop, 0,     0, yBot, t0,   w1, yTop, 0,   0, yTop, t1,
       0, yBot, -t0, -w0, yBot, 0,  -w1, yTop, 0,     0, yBot, -t0, -w1, yTop, 0,   0, yTop, -t1,
       w0, yBot, 0,   0, yBot, -t0,  0, yTop, -t1,    w0, yBot, 0,   0, yTop, -t1,  w1, yTop, 0,
    ];
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    bGeo.computeVertexNormals();
    g.add(new THREE.Mesh(bGeo, swordMat));

    // Glowing Golden Ancient Rune Spine running up the giant blade
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.95, 62, 3.6), runeMat);
    spine.position.y = 33;
    g.add(spine);

    // Colossal Sculpted Bronze Dragon-Wing Crossguard (24m wide!)
    const guardCenter = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.6, 5.2), bronzeMat);
    guardCenter.position.y = 66;
    g.add(guardCenter);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(4.2, 13.5, 4), bronzeMat);
      wing.rotation.z = -s * 1.25;
      wing.position.set(s * 10.2, 68.5, 0);
      g.add(wing);
    }
    // Giant Wrapped Hilt & Ring Pommel reaching into the clouds (y = 68..92m)
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.2, 19.5, 10), wallMat);
    hilt.position.y = 77.5;
    const pommel = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.95, 8, 20), bronzeMat);
    pommel.position.y = 90.0;
    g.add(hilt, pommel);
    root.add(g);
  }

  // =========================================================================
  // 3. VÂN ĐỈNH TIÊN CUNG — Far Mountain-Ridge Imperial Sect Citadel (48m wide)
  // =========================================================================
  function buildCloudPeakCitadel(x, z, rotY = 0, scale = 1.0) {
    const y0 = heightAt(x, z) - 4.0;
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);

    // Stepped stone cliff fortress wall
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(46, 12, 24), stoneMat);
    base1.position.y = 6;
    const base2 = new THREE.Mesh(new THREE.BoxGeometry(34, 6, 18), stoneMat);
    base2.position.y = 14;
    g.add(base1, base2);

    // Central Double-Eave Grand Sect Hall
    const hall1 = new THREE.Mesh(new THREE.BoxGeometry(24, 9, 13), wallMat);
    hall1.position.y = 21.5;
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(20, 3.2, 13.4), windowMat);
    win1.position.y = 21.5;
    const roof1 = curvedRoof(32, 18.5, 5.5);
    roof1.position.y = 25.5;
    const hall2 = new THREE.Mesh(new THREE.BoxGeometry(15, 7, 9), wallMat);
    hall2.position.y = 32;
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(12, 2.4, 9.4), windowMat);
    win2.position.y = 32;
    const roof2 = curvedRoof(23, 14, 6.2);
    roof2.position.y = 35;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(8, 1.2, 1.2), bronzeMat);
    ridge.position.y = 41.2;
    g.add(hall1, win1, roof1, hall2, win2, roof2, ridge);

    // Twin Flanking Wing Pavilions
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(9, 7, 9), wallMat);
      wing.position.set(s * 18.5, 16.5, 2.5);
      const wWin = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.2, 9.4), windowMat);
      wWin.position.set(s * 18.5, 16.5, 2.5);
      const wRoof = curvedRoof(13.5, 13.5, 4.2);
      wRoof.position.set(s * 18.5, 19.8, 2.5);
      g.add(wing, wWin, wRoof);
    }
    root.add(g);
  }

  // =========================================================================
  // NATURAL ANIMATED MOUNTAIN WATERFALLS + GATE CALLIGRAPHY
  // =========================================================================
  const waterfallMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uSunCol: U.uSunCol, uHorizon: U.uHorizon, uNight: U.uNight, uHaze: U.uHaze },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z += sin(uv.y * 3.14159) * 1.8 + .32*sin(uv.x*18.);
          p.x *= 1.0 + .26*pow(1.-uv.y,3.);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime, uNight, uHaze;
      uniform vec3 uSunCol, uHorizon;
      varying vec2 vUv;
      varying float vDist;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      void main() {
        float edge = smoothstep(0.0, 0.22, vUv.x) * (1.0-smoothstep(.78,1.,vUv.x));
        float topFade = 1.-smoothstep(.82,1.,vUv.y);
        float botFade = smoothstep(0.0, 0.14, vUv.y);
        float s1 = vn(vec2(vUv.x * 14.0, vUv.y * 6.5 + uTime * 2.1));
        float s2 = vn(vec2(vUv.x * 30.0 + 3.1, vUv.y * 12.0 + uTime * 3.4));
        float fall = 1.-vUv.y;
        float stream = vUv.x + .016*(s1-.5) + .013*fall*sin(31.*vUv.x);
        float ribbon = vn(vec2(stream*57.,sqrt(fall+.08)*9.-uTime*2.8));
        float lace = smoothstep(.37,.86,ribbon*.65+s2*.35);
        float spray = smoothstep(.68,.94,fall);
        float foam = smoothstep(.28,.84,s1*.34+s2*.26+lace*.51+spray*.34);
        vec3 col = mix(vec3(0.58, 0.78, 0.84), vec3(0.96, 0.98, 1.0), foam);
        col *= mix(vec3(1.0, 0.97, 0.92), vec3(0.42, 0.54, 0.72), clamp(uNight, 0.0, 1.0));
        float fogK = 1.0 - exp(-vDist * max(uHaze, 0.00014) * 1.15);
        col = mix(col, uHorizon, clamp(fogK * 0.72, 0.0, 0.82));
        col += uSunCol*.07*lace*(1.-uNight)*(1.-fogK);
        float alpha = edge*topFade*botFade*clamp(.15+foam*.58+spray*.22,0.,.87);
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(col, alpha);
      }`,
  });

  const mistPlumeMat = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uHorizon: U.uHorizon, uNight: U.uNight },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime, uNight;
      uniform vec3 uHorizon;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float pulse = 0.76 + 0.24 * sin(uTime * 1.2 + p.x * 2.5);
        float a = pow(1.0 - r, 2.4) * 0.36 * pulse;
        vec3 col = mix(uHorizon * 1.08, vec3(0.42, 0.54, 0.70), clamp(uNight, 0.0, 1.0));
        gl_FragColor = vec4(col, a);
      }`,
  });

  function addCliffWaterfall(x, z, width, height, rotY) {
    const baseY = Math.max(0.2, heightAt(x, z) - 4.0);
    const g = new THREE.Group();
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(width, height, 8, 16), waterfallMat);
    fall.position.y = height * 0.5;
    g.add(fall);
    for (let i = 0; i < (low ? 2 : 4); i++) {
      const plume = new THREE.Mesh(new THREE.PlaneGeometry(width * 2.8, width * 1.45), mistPlumeMat);
      plume.position.set((i - (low ? .5 : 1.5)) * width * 0.35, width * 0.30, 1.6 + i * 0.45);
      g.add(plume);
    }
    root.add(g);
  }

  // Place our 3 Far-Horizon Monuments + Waterfalls + Pier Lanterns + Gate Plaque
  const pLanding = pads.landing;
  const pGate = pads.gate;
  if (pLanding) {
    // Warm glowing Jiangnan Red-Gold Paper Lanterns perched atop Bến đò pier posts!
    const lanternPaper = makeArchMat('mon-lpaper', '#d84e24', '#ff9b3d', 1.15);
    // Refined radial-gradient glow sprite (soft candle-in-silk bloom, zero hard edge!)
    const gCan = document.createElement('canvas'); gCan.width = gCan.height = 128;
    const gCtx = gCan.getContext('2d');
    const grad = gCtx.createRadialGradient(64, 64, 2, 64, 64, 60);
    grad.addColorStop(0.0, 'rgba(255, 224, 150, 0.44)');
    grad.addColorStop(0.32, 'rgba(255, 165, 72, 0.16)');
    grad.addColorStop(0.68, 'rgba(255, 125, 36, 0.04)');
    grad.addColorStop(1.0, 'rgba(255, 120, 30, 0.0)');
    gCtx.fillStyle = grad; gCtx.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(gCan);
    const lanternHaloMat = new THREE.SpriteMaterial({
      map: haloTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const pierLanterns = [];
    for (const [lx, lz] of [[-16.1, -1.1], [-16.1, 1.1], [-6.5, -1.1], [-6.5, 1.1]]) {
      const lg = new THREE.Group();
      lg.position.set(pLanding.x + lx, 1.72, pLanding.z + lz);
      // Carved antique-gold bronze collar seated atop the pier post
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.24), bronzeMat);
      collar.position.y = -0.02;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.52, 6), bronzeMat);
      pole.position.y = 0.24;
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lanternPaper);
      body.scale.set(1.0, 1.32, 1.0);
      body.position.y = 0.56;
      const capTop = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.12, 8), bronzeMat);
      capTop.position.y = 0.79;
      const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.05, 8), bronzeMat);
      capBot.position.y = 0.34;
      const halo = new THREE.Sprite(lanternHaloMat);
      halo.scale.set(0.96, 0.96, 1.0);
      halo.position.y = 0.56;
      lg.add(collar, pole, body, capTop, capBot, halo);
      root.add(lg);
      pierLanterns.push({ g: lg, phase: lx * 0.4 + lz });
    }
    anims.push((t) => {
      for (const pl of pierLanterns) {
        pl.g.rotation.z = Math.sin(t * 1.6 + pl.phase) * 0.045;
      }
    });

    addCliffWaterfall(pLanding.x - 138, pLanding.z - 26, 12, 54, Math.PI * 0.46);
    addCliffWaterfall(pLanding.x - 144, pLanding.z - 46, 8.5, 44, Math.PI * 0.42);
    // 1. Colossal 95m Ancient God-Sword planted in the unobstructed western skyline saddle + rotating Golden Sword-Aura Halos!
    const swX = pLanding.x - 295, swZ = pLanding.z - 52;
    buildGiantMountainSword(swX, swZ, 1.30, 0.20, 0.60);
    const swordAuraMat = new THREE.MeshBasicMaterial({
      color: '#ffda78', transparent: true, opacity: 0.36,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const swHalo1 = new THREE.Mesh(new THREE.RingGeometry(15.5, 17.6, 48), swordAuraMat);
    const swHalo2 = new THREE.Mesh(new THREE.RingGeometry(22.5, 23.6, 48), swordAuraMat);
    const swY0 = heightAt(swX, swZ) - 10.0;
    swHalo1.position.set(swX - 16, swY0 + 78, swZ);
    swHalo2.position.set(swX - 16, swY0 + 78, swZ);
    swHalo1.rotation.set(Math.PI * 0.44, 0.20, 0);
    swHalo2.rotation.set(Math.PI * 0.56, -0.22, 0);
    root.add(swHalo1, swHalo2);
    anims.push((t) => {
      swHalo1.rotation.z = t * 0.22;
      swHalo2.rotation.z = -t * 0.16;
    });

    // 2. Colossal 9-Story Mountain Pagoda crowning the northern waterfall ridge + swirling Cloud-Sea Mist Collar!
    const pgX = pLanding.x - 245, pgZ = pLanding.z + 115;
    buildMountainPagoda(pgX, pgZ, 9, 1.15);
    const pgBaseY = heightAt(pgX, pgZ) + 4.0;
    for (let m = 0; m < (low ? 3 : 5); m++) {
      const a = (m / 5) * Math.PI * 2;
      const cloud = new THREE.Mesh(new THREE.PlaneGeometry(42, 18), mistPlumeMat);
      cloud.position.set(pgX + Math.cos(a) * 16, pgBaseY + (m % 2) * 4.5, pgZ + Math.sin(a) * 16);
      cloud.rotation.y = a + Math.PI * 0.5;
      root.add(cloud);
    }
  }
  if (pGate) {
    addCliffWaterfall(pGate.x - 46, pGate.z - 72, 11, 52, 0.26);
    // 3. Grand Cloud-Peak Imperial Sect Citadel crowning the distant mountain range behind Cổng Sơn Môn!
    buildCloudPeakCitadel(pGate.x + 85, pGate.z - 255, -0.25, 1.45);

    // Carved Antique-Gold Calligraphy Inscription ("仙 門") centered on Cổng Sơn Môn's plaque
    const c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 192);
    ctx.font = 'bold 112px "STKaiti", "KaiTi", "DFKai-SB", "Noto Serif SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 200, 90, 0.65)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#f2cf78';
    ctx.fillText('仙  門', 256, 98);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const plaqueMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.05), plaqueMat);
    plaque.position.set(pGate.x, pGate.y + 5.58, pGate.z + 0.42);
    root.add(plaque);
  }

  return {
    root,
    update(t) { for (const fn of anims) fn(t); },
  };
}
