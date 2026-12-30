import * as T from 'three';

// Four animated casters only. Reuse the same bone/stance uniforms and geometry,
// with a single orthographic map for the entire arena. No fur or scenery copies.
export function makeShadows(foes,body,high){
  const size=high?1536:1024;
  const atlas=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)});
  const camera=new T.OrthographicCamera(-12,12,12,-12,.1,44);
  camera.position.set(-10,15,12);camera.lookAt(0,0,0);camera.updateMatrixWorld();
  const matrix=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const scene=new T.Scene(),sources=[body.mesh,...foes.map(f=>f.mesh)];
  const proxy=sources.map((mesh,i)=>{
    const mat=i?new T.ShaderMaterial({
      uniforms:mesh.material.uniforms,vertexShader:mesh.material.vertexShader,
      fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide,colorWrite:false
    }):mesh.customDepthMaterial;
    const caster=new T.Mesh(mesh.geometry,mat);
    caster.frustumCulled=false;caster.matrixAutoUpdate=false;scene.add(caster);return caster;
  });
  return {atlas,matrix,draw(renderer){
    for(let i=0;i<proxy.length;i++){
      const src=sources[i],dst=proxy[i];
      src.updateMatrix();
      dst.matrix.copy(src.matrix);dst.matrixWorldNeedsUpdate=true;
      dst.visible=src.visible;dst.geometry=src.geometry;
    }
    const old=renderer.getRenderTarget();
    renderer.setRenderTarget(atlas);renderer.render(scene,camera);renderer.setRenderTarget(old);
  },dispose(){
    atlas.dispose();for(let i=1;i<proxy.length;i++)proxy[i].material.dispose();
  }};
}

export const castShadow=`
  vec3 lightCoord=(sunMatrix*vec4(p.x,0.,p.y,1.)).xyz*.5+.5;
  float occluded=0.;
  if(all(lessThan(abs(lightCoord.xy-.5),vec2(.493)))){
    float shadeDepth=texture2D(sunDepth,lightCoord.xy).r;
    float blur=(.83+min(2.1,max(0.,lightCoord.z-shadeDepth)*36.))*texel;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      float depth=texture2D(sunDepth,lightCoord.xy+blur*vec2(float(i),float(j))).r;
      occluded+=smoothstep(.0011,.0042,lightCoord.z-depth)/9.;
    }
  }
  c*=mix(vec3(1.),vec3(.28,.37,.52),occluded*(1.-.67*uRain));
`;
