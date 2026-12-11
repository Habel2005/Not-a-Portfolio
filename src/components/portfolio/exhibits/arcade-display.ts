export const arcadeDisplay = `
  varying vec2 vUv;
  uniform sampler2D lettering;
  uniform float gain;
  uniform float uT;
  uniform vec2 uM;
  void main() {
    vec2 uv = vUv + (uM - .5) * .012;
    vec2 cell = floor(uv * vec2(58., 34.));
    float seed = fract(sin(dot(cell, vec2(19.1, 73.7))) * 4375.54);
    float pulse = .5 + .5 * sin(seed * 42. + uT * .8);
    float star = step(.975, seed) * pulse * (1. - smoothstep(.04,.17,length(fract(uv*vec2(58.,34.))-.5)));
    vec3 base = mix(vec3(.04,.035,.07), vec3(.16,.055,.09), uv.x) + .32 * star;
    vec4 title = texture2D(lettering,vUv);
    gl_FragColor = vec4(mix(base,title.rgb,title.a) * gain,1.);
  }
`;
