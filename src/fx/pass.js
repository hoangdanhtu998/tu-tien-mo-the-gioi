// The normal world pass also supplies depth. Never sample an attached depth buffer.
// Keep the world out of the bloom mask, including sky, water and the player's costume.
import * as T from 'three';

const screen = `
varying vec2 v;
void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const filter = `
varying vec2 v;
uniform sampler2D source;
uniform vec2 stepUV;
uniform bool extract;
vec3 sampleCore(vec2 p) {
  vec3 c = texture2D(source,p).rgb;
  if (!extract) return c;
  float peak=max(max(c.r,c.g),c.b);
  return c*smoothstep(1.08,1.95,peak);
}
void main(){
  vec3 c=.227*sampleCore(v);
  c+=.316*(sampleCore(v-1.385*stepUV)+sampleCore(v+1.385*stepUV));
  c+=.0705*(sampleCore(v-3.231*stepUV)+sampleCore(v+3.231*stepUV));
  gl_FragColor=vec4(c,1.);
}`;
const composite = `
varying vec2 v;
uniform sampler2D world, magic, halo;
uniform float aspect, intensity, shock, mass, radius;
uniform vec2 center;
uniform float charge,heat,drift;
uniform vec3 ink;
uniform vec4 uCover[3];
uniform sampler2D tDepth;
uniform vec2 uNF;
void main(){
  vec2 p=v-center, d=p*vec2(aspect,1.);
  float r=length(d)/max(radius,.001);
  float e=(r-1.25*shock)*7.;
  float bend=.055*exp(-e*e)*(1.-shock)*smoothstep(0.,.12,shock);
  bend+=.19*mass*exp(-r*r*2.5);
  vec4 fx=texture2D(magic,v);
  vec2 refractUV=v-bend*p;
  if(heat>.001){
    float air=exp(-dot(d*vec2(2.,4.),d*vec2(2.,4.))*2.)*heat;
    vec2 flow=p*vec2(83.,74.)+vec2(0.,-drift*29.);
    refractUV.x+=.0025*air*(sin(1.32*flow.y+cos(flow.x))+sin(2.27*flow.x+flow.y));
    refractUV.y+=.0014*air*sin(flow.x*.79+flow.y);
  }
  vec3 bg=texture2D(world,clamp(refractUV,vec2(0.),vec2(1.))).rgb;
  vec3 glow=vec3(0.);
  if(intensity>0.)glow=texture2D(halo,v).rgb*intensity;
  if(charge>.001){
    // Let the eyes adapt around the strike. Preserve the receiver and the
    // hero even under several translucent sheets and additive splashes.
    float fog=texture2D(tDepth,v).r;
    float depth=uNF.x*uNF.y/max(.0001,mix(uNF.y,uNF.x,fog)),guard=0.;
    for(int i=0;i<3;i++){
      vec4 m=uCover[i];
      vec2 dv=(v-m.xy)*vec2(aspect*1.11,.9)/max(m.z,.001);
      float plane=1.-smoothstep(.75,1.39,abs(depth-m.w));
      guard=max(guard,step(.0001,m.z)*plane*(1.-smoothstep(.49,1.37,dot(dv,dv))));
    }
    float shaft=exp(-dot(d*vec2(.93,.61),d*vec2(.93,.61))*15.);
    float amount=min(1.,charge);
    vec3 cold=vec3(.084,.123,.226)+.029*ink;
    float away=smoothstep(3.,26.,depth);
    vec3 key=mix(cold,vec3(.29,.36,.51)+ink*.17,shaft*(1.-away));
    bg*=mix(vec3(1.),key,amount*.54*(1.-.83*guard));
    bg+=charge*ink*(.014*shaft+.038*guard);
    fx*=1.-guard*.79;
    glow*=1.-guard*.83;
    vec3 scatter=glow;
    glow+=ink*intensity*min(scatter*.21,vec3(.24));
  }
  vec3 c=bg*(1.-clamp(fx.a,0.,1.))+fx.rgb+glow;
  gl_FragColor=vec4(max(c,vec3(0.)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function makeSpellPass(renderer, { mobile, reduced, bloom, low=false }) {
  const scene = new T.Scene(), size = new T.Vector2(), point = new T.Vector3();
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType;
  const samples = mobile || low || !hdr ? 0 : Math.min(4, renderer.capabilities.maxSamples);
  const depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
  const base = new T.WebGLRenderTarget(1, 1, { type, samples, depthTexture });
  const fx = new T.WebGLRenderTarget(1, 1, { type, samples });
  const h = new T.WebGLRenderTarget(1, 1, { type, depthBuffer: false }), v = h.clone();
  const cover = Array.from({length:3},()=>new T.Vector4(0,0,0,0));
  scene.userData.small=mobile||low;
  const shared = scene.userData.depth = {
    tDepth: { value: depthTexture }, uInv: { value: new T.Vector2() },
    uNF: { value: new T.Vector2() }, uDepth: { value: 1 },
    uCover: { value: cover }, uViewAspect: { value: 1 },
  };
  // Conservative projected torsos plus the opaque depth buffer, no additional
  // mask draw. Discard background fragments well beyond the target's depth.
  function protectTargets(camera) {
    const mobs=scene.userData.enemies;
    shared.uViewAspect.value=camera.aspect;
    for(let i=0;i<cover.length;i++){
      const m=mobs?.[i],mask=cover[i];
      mask.z=0;
      if(!m||m.hp<=0)continue;
      point.set(m.x,m.y+.54*m.height,m.z).applyMatrix4(camera.matrixWorldInverse);
      const eye=-point.z;
      if(eye<=camera.near)continue;
      const radius=.25*camera.projectionMatrix.elements[5]*m.height/eye;
      point.applyMatrix4(camera.projectionMatrix);
      mask.set(.5+.5*point.x,.5+.5*point.y,radius,eye);
    }
  }
  const camera2D = new T.OrthographicCamera(-1,1,1,-1,0,1);
  const make = (fragmentShader, uniforms) => new T.ShaderMaterial({
    uniforms, vertexShader: screen, fragmentShader, depthTest: false, depthWrite: false,
  });
  const blur = make(filter, { source: { value: null }, stepUV: { value: new T.Vector2() }, extract: { value: true } });
  const u = {
    world: { value: base.texture }, magic: { value: fx.texture }, halo: { value: v.texture },
    center: { value: new T.Vector2() }, radius: { value: 0 }, aspect: { value: 1 },
    charge:{value:0},heat:{value:0},drift:{value:0},ink:{value:new T.Color()},uCover:shared.uCover,tDepth:shared.tDepth,uNF:shared.uNF,
    mass: { value: 0 }, shock: { value: 0 }, intensity: { value: 0 },
  };
  const mix = make(composite, u), quad = new T.Mesh(new T.PlaneGeometry(2,2), mix);
  quad.frustumCulled = false;
  const previous = new T.Color();
  const templates = [];
  const status = { mobile, hdr, calls: 0, bloom: false, reduced, depth: false };
  const pass = {
    scene, status, bloom, maxCasts: mobile ? 3 : 8,
    // Compile once for the actual offscreen colour space. Retain only two
    // exemplars outside the render tree so disposing a cast won't drop the
    // last WebGL program reference. No draw or advancement of game time.
    prepare(world, camera, makeExamples) {
      if (templates.length) return;
      const staging = new T.Scene(), target = renderer.getRenderTarget();
      staging.userData.depth = shared;
      templates.push(...makeExamples(staging));
      try {
        renderer.setRenderTarget(fx);
        renderer.compile(staging, camera);
        renderer.compile(world, camera);
        if (hdr && bloom) {
          quad.material = blur;
          renderer.compile(quad, camera2D, staging);
        }
      } finally {
        renderer.setRenderTarget(target);
        quad.material = mix;
      }
      renderer.compile(quad, camera2D, staging);
    },
    setReducedMotion(on) { status.reduced = !!on; },
    render(world, camera) {
      status.calls = 0;
      status.bloom = status.depth = false;
      if (!scene.children.length) { renderer.render(world, camera); return; }
      renderer.getDrawingBufferSize(size);
      const w = size.x, ht = size.y, down = mobile||low ? 3 : 2;
      base.setSize(w,ht); fx.setSize(w,ht);
      shared.uInv.value.set(1/w,1/ht);
      shared.uNF.value.set(camera.near,camera.far);
      protectTargets(camera);
      const alpha = renderer.getClearAlpha();
      renderer.getClearColor(previous);
      renderer.setRenderTarget(base);
      renderer.render(world,camera);
      const before = renderer.info.render.calls;
      renderer.setClearColor(0,0);
      renderer.setRenderTarget(fx);
      renderer.render(scene,camera);
      renderer.setClearColor(previous,alpha);
      status.depth = true;

      let active = scene.children[scene.children.length - 1];
      for (let i = scene.children.length - 1; i >= 0; i--) {
        if (scene.children[i].userData?.center) { active = scene.children[i]; break; }
      }
      const cue = active.userData || {};
      if (cue.center) point.copy(cue.center).applyMatrix4(active.matrixWorld).project(camera);
      else point.set(0, 0, 2);
      const distort = !status.reduced && active.visible && !!cue.center && point.z > -1 && point.z < 1;
      u.center.value.set(.5+.5*point.x,.5+.5*point.y);
      u.aspect.value = camera.aspect;
      u.radius.value = camera.projectionMatrix.elements[5]/Math.max(1, camera.position.distanceTo(active.position));
      u.shock.value = distort ? cue.shock : 0;
      u.mass.value = distort ? cue.mass : 0;
      u.charge.value=0;u.heat.value=0;
      if(cue.radiance&&active.visible){
        let total=0;
        u.ink.value.setRGB(0,0,0);
        for(const child of scene.children){
          const f=child.userData.radiance;
          if(!child.visible||!f)continue;
          const k=f.strength*(.59+.097*f.power);
          u.charge.value=Math.max(u.charge.value,k);
          const c=u.ink.value;c.r+=k*f.tint.r;c.g+=k*f.tint.g;c.b+=k*f.tint.b;
          total+=k;
        }
        u.ink.value.multiplyScalar(1/Math.max(.001,total));
        if(status.reduced)u.charge.value*=.42;
        if(distort&&cue.radiance.heat){
          u.heat.value=cue.radiance.heat;u.drift.value=cue.radiance.drift;
        }
      }
      status.bloom = hdr && pass.bloom;
      u.intensity.value = status.bloom ? (status.reduced ? .25 : cue.radiance ? .44 : .40) : 0;
      if (status.bloom) {
        const x = Math.max(1, Math.ceil(w/down)), y = Math.max(1, Math.ceil(ht/down));
        h.setSize(x,y); v.setSize(x,y);
        quad.material = blur;
        const b = blur.uniforms;
        const radius = cue.radiance?.34:.28, spread = 1 + radius*(cue.radiance?2.38:.75);
        b.source.value = fx.texture; b.extract.value = true; b.stepUV.value.set(spread/x,0);
        renderer.setRenderTarget(h); renderer.render(quad,camera2D);
        b.source.value = h.texture; b.extract.value = false; b.stepUV.value.set(0,spread/y);
        renderer.setRenderTarget(v); renderer.render(quad,camera2D);
      }
      quad.material = mix;
      renderer.setRenderTarget(null);
      renderer.render(quad,camera2D);
      status.calls = renderer.info.render.calls-before;
    },
    dispose() {
      for (const template of templates) template.dispose();
      templates.length = 0;
      base.dispose(); fx.dispose(); h.dispose(); v.dispose();
      quad.geometry.dispose(); blur.dispose(); mix.dispose();
    },
  };
  return pass;
}
