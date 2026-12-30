import * as THREE from 'three';
import { U, AIR } from './air.js';
import { WATER_DRIFT } from '../timing.js';
import { getSites } from './terrain-height.js';
import { PLACES } from './place-list.js';

export function makeWater(scale) {
  const target = scale ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }) : null;
  const texMat = new THREE.Matrix4(), cam = new THREE.PerspectiveCamera();
  // The moored hulls use the same landing-local coordinates as landmarks.js.
  const landing = getSites().pads.find(p => p.id === 'landing');
  const turn = PLACES.find(p => p.id === 'landing').turn, ct = Math.cos(turn), st = Math.sin(turn);
  const hulls = [[-13.2, 2.55, .06], [-7.5, -2.5, 3.2]].map(([x,z,a]) =>
    new THREE.Vector4(landing.x+x*ct+z*st, landing.z-x*st+z*ct, Math.cos(a+turn), Math.sin(a+turn)));
  const uniforms = { ...U, tMirror: { value: target?.texture ?? null }, uTexMat: { value: texMat }, uHulls: { value: hulls } };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, defines: target ? { MIRROR: 1 } : {},
    vertexShader: `varying vec3 vW; varying vec4 vM; uniform mat4 uTexMat; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vM = uTexMat*w; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vW; varying vec4 vM; uniform sampler2D tMirror; uniform vec4 uHulls[2]; ${AIR}
    // Distance from the waterline of a stationary hull, in metres.
    vec3 hullLine(vec2 p, vec4 hull, float scale){
      vec2 d=p-hull.xy;
      vec2 q=vec2(dot(d,vec2(hull.z,-hull.w)),dot(d,vec2(hull.w,hull.z)));
      float end=3.1*scale, x=clamp(q.x/end,-1.,1.);
      float width=.78*pow(max(0.,1.-pow(abs(x),2.6)),.6)+.06;
      vec2 off=vec2(q.x-clamp(q.x,-end,end),sign(q.y)*max(0.,abs(q.y)-width));
      float dist=length(off);
      vec2 dir=off/max(.001,dist);
      return vec3(dir.x*vec2(hull.z,-hull.w)+dir.y*vec2(hull.w,hull.z),dist);
    }
    #ifndef MIRROR
    // Low tier keeps the sky reflection and traces the nearby moored boats analytically.
    vec4 reflectedHull(vec2 p, vec3 ray, vec4 hull, float scale){
      vec2 d=p-hull.xy, along=vec2(hull.z,-hull.w), side=vec2(hull.w,hull.z);
      vec3 o=vec3(dot(d,along),0.,dot(d,side));
      vec3 r=vec3(dot(ray.xz,along),ray.y,dot(ray.xz,side));
      vec4 result=vec4(0.);
      for(int i=0;i<2;i++){
        vec3 centre=i==0?vec3(0.,.24,0.):vec3(-.54,.82,0.);
        vec3 radius=i==0?vec3(3.1*scale,.42,.78):vec3(1.10*scale,.62,.74);
        vec3 v=(o-centre)/radius, w=r/radius;
        float a=dot(w,w), b=dot(v,w), c=dot(v,v)-1., disc=b*b-a*c;
        if(disc>0.){
          float hit=(-b-sqrt(disc))/a;
          if(hit>0.){
            vec3 n=normalize((v+w*hit)/radius);
            vec3 nw=vec3(n.x*along.x+n.z*side.x,n.y,n.x*along.y+n.z*side.y);
            float lit=.42+.58*max(0.,dot(nw,uSun));
            vec3 wood=i==0?vec3(.115,.065,.031):vec3(.172,.080,.033);
            result=vec4(wood*lit*(uSunCol+uHorizon*.55),smoothstep(0.,.12,disc));
          }
        }
      }
      return result;
    }
    #endif
    void main(){
      vec2 p = vW.xz; float gh = texture2D(tHeight, mapUv(p)).r; float depth = -gh;
      vec2 e = vec2(2.5,0.0);
      vec3 v = vW-uEye; float dist = length(v); vec3 vd = v/dist;
      // ripples travel south with the current, faster in the middle
      float run = uTime*${WATER_DRIFT.toFixed(2)};
      vec2 a = texture2D(tBump, p*vec2(0.050,0.030) + vec2(0.0,-run*0.030)).rg-0.5;
      vec2 b = texture2D(tBump, p*vec2(0.170,0.110) + vec2(0.13,-run*0.135)).rg-0.5;
      vec2 c = texture2D(tBump, p*0.47 + vec2(run*0.05,-run*0.38)).rg-0.5;
      float nearK = 1.0 - smoothstep(20.0,240.0,dist);
      float gust = 0.35 + 1.1*smoothstep(0.40,0.70,texture2D(tNoise,p*0.0075+vec2(run*0.002,0.0)).r);
      vec3 h0=hullLine(p,uHulls[0],1.), h1=hullLine(p,uHulls[1],.92);
      vec3 hull=h0.z<h1.z?h0:h1;
      float hullD=hull.z;
      float contact=exp(-hullD*8.);
      float bowWave=sin(hullD*19.-run*5.)*exp(-hullD*2.8)*smoothstep(.015,.12,hullD);
      vec2 r = (a*0.10 + b*0.16*mix(0.4,1.0,nearK) + c*0.16*nearK) * gust;
      r+=hull.xy*bowWave*.043;
      vec3 n = normalize(vec3(r.x,1.0,r.y));
      float cosv = max(dot(-vd,n),0.0);
      float fr = 0.022 + 0.978*pow(1.0-cosv,5.0);
      vec3 rd = reflect(vd,n); rd.y = abs(rd.y);
      vec3 refl = skyBase(rd);
      #ifdef MIRROR
        vec2 uv = vM.xy/vM.w; uv += r*vec2(0.55,0.95)*clamp(14.0/dist+0.12,0.0,0.6);
        vec2 texel=max(fwidth(uv),vec2(.0003))*mix(0.45,1.25,nearK);
        vec3 mirror=texture2D(tMirror,clamp(uv,.002,.998)).rgb;
        mirror=mirror*.5+.25*texture2D(tMirror,clamp(uv+texel,.002,.998)).rgb
          +.25*texture2D(tMirror,clamp(uv-texel,.002,.998)).rgb;
        refl=mirror*vec3(.97,.98,.96);
      #else
        vec4 h0r=reflectedHull(p,rd,uHulls[0],1.), h1r=reflectedHull(p,rd,uHulls[1],.92);
        refl=mix(refl,h1r.rgb,h1r.a);
        refl=mix(refl,h0r.rgb,h0r.a);
      #endif
      // body colour: silt green, brown over the shallows
      float hs = hillSun(p);
      vec3 light = uSunCol*max(uSun.y,0.0)*hs*0.9 + uZenith*0.35 + uHorizon*0.22; light = mix(light, vec3(dot(light, vec3(0.3,0.5,0.2))), 0.55);
      vec3 deep = vec3(.019,.051,.045);
      // A shallow bed is viewed along a refracted ray. Longer paths absorb red first.
      vec3 under=refract(vd,n,1./1.333);
      float path=min(12.,max(0.,depth)/max(.18,-under.y));
      vec2 bedP=p+under.xz*path;
      vec4 silt=texture2D(tNoise,bedP*.28), grit=texture2D(tNoise,bedP*1.1);
      float gravel=smoothstep(.12,.36,grit.b);
      vec3 bed=mix(vec3(.070,.065,.043),vec3(.159,.139,.088),silt.r)
        *mix(.71,1.18,gravel)*(.80+.36*grit.g);
      // Shallow sunlight is focused by small crossing waves and fades with depth.
      float ca=sin(dot(bedP,vec2(8.1,4.7))+silt.g*5.+run*2.1);
      float cb=sin(dot(bedP,vec2(-5.3,11.7))+grit.r*3.-run*1.6);
      float caustic=pow(max(0.,.5+.25*(ca+cb)),8.);
      bed*=1.+caustic*.52*nearK*max(0.,uSun.y)*exp(-max(0.,depth)*.75);
      vec3 trans=exp(-vec3(.58,.26,.19)*path);
      vec3 body=(bed*trans+deep*(1.-trans))*light;
      vec3 col = mix(body, refl, fr)*(1.-.24*contact);
      // sun glitter + soft jade-gold silk shimmer across ripples
      vec3 hv = normalize(uSun-vd); float sp = pow(max(dot(n,hv),0.0), 320.0);
      float silkGlint = pow(max(dot(n,hv),0.0), 36.0) * 0.22;
      col += uSunCol*(sp*12.5 + silkGlint)*hs*smoothstep(0.0,0.05,uSun.y);
      // natural animated shoreline foam & lapping water-edge ripple where water meets bank
      float shoreRip = sin(depth * 24.0 - run * 3.2 + texture2D(tNoise, p * 0.18).r * 5.0) * 0.5 + 0.5;
      float f1 = smoothstep(0.48,0.78,texture2D(tNoise,p*0.24+vec2(0.0,-run*0.18)).g)*(1.0-smoothstep(0.02,0.75,depth));
      float f2 = smoothstep(0.68,0.92,shoreRip)*(1.0-smoothstep(0.0,0.38,depth));
      float foamK = clamp(f1*0.48 + f2*0.36, 0.0, 0.65);
      col = mix(col, mix(light*0.88, vec3(0.92,0.95,0.93), 0.38), foamK);
      col = throughAir(col,vW);
      float alpha = clamp(smoothstep(0.0,0.14,depth)*(0.58+0.42*smoothstep(0.12,1.0,depth))+fr*0.6*step(0.0,depth)+foamK*0.25,0.0,1.0);
      gl_FragColor = vec4(col,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const geo = new THREE.PlaneGeometry(1400, 2560, 1, 1); geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 2;

  /** Mirror the camera in the water plane y = 0 and draw the world above it. */
  function reflect(renderer, scene, camera, hide) {
    if (!target) return;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const w = Math.max(4, Math.round(size.x * scale)), h = Math.max(4, Math.round(size.y * scale));
    if (target.width !== w || target.height !== h) target.setSize(w, h);
    const d = camera.getWorldDirection(new THREE.Vector3()), p = camera.position;
    cam.position.set(p.x, -p.y, p.z); cam.up.set(0, 1, 0);
    cam.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z); cam.updateMatrixWorld();
    cam.near = camera.near; cam.far = camera.far;
    cam.projectionMatrix.copy(camera.projectionMatrix);
    // Looking from below without a mirrored up axis keeps the handedness, so flip v when reading.
    texMat.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // oblique near plane at the water surface
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02).applyMatrix4(cam.matrixWorldInverse);
    const cp = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), E = cam.projectionMatrix.elements, q = new THREE.Vector4();
    q.x = (Math.sign(cp.x) + E[8]) / E[0]; q.y = (Math.sign(cp.y) + E[9]) / E[5]; q.z = -1; q.w = (1 + E[10]) / E[14];
    cp.multiplyScalar(2 / cp.dot(q));
    E[2] = cp.x; E[6] = cp.y; E[10] = cp.z + 1; E[14] = cp.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const seen = hide.map((o) => o.visible); hide.forEach((o) => { o.visible = false; }); mesh.visible = false;
    const eye = U.uEye.value.clone(); U.uEye.value.copy(cam.position); U.uMirror.value = 1;
    
    renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
    U.uEye.value.copy(eye); U.uMirror.value = 0;
    hide.forEach((o, i) => { o.visible = seen[i]; }); mesh.visible = true;
  }
  return { mesh, reflect };
}
