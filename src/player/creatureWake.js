import * as THREE from 'three';
import { SPIRIT } from '../timing.js';

// Two-sided view-facing strips, anchored in the animated part's bind space.
export function creatureWake(root,time,storm) {
  const parent=root.getObjectByName('Dragon_Head');
  for (const side of [-1,1]) {
    const joint=storm?parent:root.getObjectByName(side<0?'WingL':'WingR');
    if (!joint) continue;
    const attr=joint.getObjectByName(joint.name+'_Primaries')?.geometry.attributes.position;
    const origin=new THREE.Vector3();
    if (!storm) {
      if(!attr) continue;
      for(let i=0;i<attr.count;i++) if(Math.abs(attr.getX(i))>Math.abs(origin.x)) origin.fromBufferAttribute(attr,i);
    }
    const mat=new THREE.ShaderMaterial({
      uniforms:{clock:time,signX:{value:side},startPoint:{value:origin},headZ:{value:joint.position.z}},
      transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
      vertexShader:`
        uniform float clock,signX,headZ;
        uniform vec3 startPoint;
        varying vec2 st;
        varying float alpha;
        void main(){
          st=uv;
          float f=uv.x;
          ${storm?`
            vec3 a=vec3(signX*.62,1.30,.1);
            vec3 b=vec3(signX*1.04,1.56,1.04);
            vec3 c=vec3(signX*.60,1.42,1.86);
            vec3 p=mix(mix(a,b,min(1.,f*2.)),c,max(0.,2.*f-1.));
            float spine=clamp(p.z+headZ,-2.85,4.1);
            float flex=smoothstep(.36,2.4,abs(spine));
            p.x+=sin(spine*.95-clock*${SPIRIT.wave})*.26*flex;
            p.y+=cos(spine*.85-clock*${SPIRIT.tail})*.14*flex;
            float k=floor(clock*11.)+signX;
            p.xy+=abs(sin(6.283185*f))*vec2(.091*sin(139.*f+k),.16+.081*sin(94.*f+3.*k)+.042*sin(268.*f+k));
            float width=.061;
            alpha=.21+.78*pow(max(0.,cos(clock*4.7+.42*signX)),5.);
          `:`
            vec3 p=startPoint+vec3(sign(startPoint.x)*f*.34,f*(.19+.17*sin(f*9.-clock*3.)),f*2.22);
            float width=.074+.085*f;
            alpha=(1.-f)*(.55+.28*sin(f*11.-clock*3.+signX));
          `}
          vec4 v=modelViewMatrix*vec4(p,1.);
          v.y+=(2.*uv.y-1.)*width*length(modelViewMatrix[1].xyz);
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`
        varying vec2 st;
        varying float alpha;
        void main(){
          float r=abs(st.y*2.-1.);
          float core=exp(-r*r*105.);
          float glow=exp(-r*r*4.);
          gl_FragColor=vec4(mix(vec3(.16,.58,1.),vec3(.82,1.,1.),core),alpha*(.44*glow+core));
        }`
    });
    mat.forceSinglePass=true;
    const arc=new THREE.Mesh(new THREE.PlaneGeometry(1,1,64,1),mat);
    arc.frustumCulled=false;
    joint.add(arc);
  }
}
