import * as THREE from 'three';

// AgX with a firmer print: more contrast and colour than the neutral curve.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  'vec3 CustomToneMapping( vec3 color ) { return color; }',
  `vec3 CustomToneMapping( vec3 color ) {
    vec3 c = max(AgXToneMapping(color), 0.0); float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = max(mix(vec3(l), c, 1.21), 0.0); return clamp(pow(c, vec3(1.10)) * 1.12, 0.0, 1.0);
  }`);
