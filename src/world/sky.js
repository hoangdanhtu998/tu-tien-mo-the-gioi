import * as THREE from 'three';
import { U, AIR } from './air.js';
import { CLOUD_DRIFT } from '../timing.js';

export function makeSky() {
  const m = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0); gl_Position = p.xyww; gl_Position.z = p.w * 0.99999; }`,
    fragmentShader: `varying vec3 vD; uniform vec3 uMoon; ${AIR}
    float hash(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
    float cloud(vec2 p){
      vec2 w = (texture2D(tNoise, p*0.21).rg - 0.5) * 0.35;
      float a = texture2D(tNoise, p*0.13 + w*0.5).r*0.62 + texture2D(tNoise, p*0.41 + w).r*0.26 + texture2D(tNoise, p*1.3 + w).g*0.12;
      return a;
    }
    void main(){
      vec3 d = normalize(vD);
      vec3 c = skyBase(d);
      float mu = max(dot(d,uDisc),0.0);
      float day = 1.0 - uNight;
      if (d.y > 0.0) {
        // stars
        vec3 q = d*430.0; vec3 id = floor(q); float s = hash(id);
        float st = step(0.9955, s) * (1.0 - smoothstep(0.05, 0.45, length(fract(q)-0.5))) * (0.35+0.65*hash(id+7.0));
        c += st * 0.55 * smoothstep(0.5,1.0,uNight) * smoothstep(0.02,0.25,d.y);
        // moon
        float mm = dot(d,uMoon); float disc = smoothstep(0.99984,0.99989,mm);
        c += uNight*(disc*vec3(1.5,1.6,1.7)*(0.75+0.5*texture2D(tNoise,d.xy*9.0).r) + vec3(0.10,0.13,0.20)*pow(max(mm,0.0),90.0));
        // high thin cloud
        vec2 p = d.xz/(d.y+0.10)*0.62 + vec2(uTime*${(CLOUD_DRIFT / 2600).toFixed(6)}, 0.0);
        float n = cloud(p), k = smoothstep(0.50, 0.70, n+.20*uRain);
        float toward = cloud(p + normalize(uDisc.xz+1e-4)*0.05);
        float lit = clamp(0.62 + (n - toward)*5.0, 0.25, 1.15);
        vec3 warm = mix(uHorizon, uGlow, 0.35 + 0.5*pow(mu,3.0));
        vec3 cc = mix(uZenith*0.8 + uHorizon*0.28, warm*1.12 + 0.10*day, lit);
        cc = mix(cc, uHorizon*0.9, uNight*0.6);
        cc=mix(cc,vec3(.052,.089,.13)*(.24+.76*day)*(.56+lit),uRain*.89);
        c = mix(c, cc, k * 0.88 * smoothstep(0.02, 0.22, d.y));
      }
      // sun
      c += uSunCol * day * (smoothstep(0.99990,0.99996,mu)*9.0 + 0.10*pow(mu,900.0)*4.0);
      gl_FragColor = vec4(c,1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m);
  mesh.frustumCulled = false; mesh.renderOrder = -10;
  return mesh;
}
