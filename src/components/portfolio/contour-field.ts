// One full-screen triangle, no buffers, render targets or post-processing.
const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(p.x, 1. - p.y);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform vec2 size, head, tail;
uniform vec3 accent;
uniform float time, radius, strength, density, amount;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p){
  vec2 a=floor(p), f=fract(p);
  f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
             mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
void main(){
  vec2 pixel=uv*size;
  float scale=max(min(size.x,size.y),.55*max(size.x,size.y));
  vec2 p=(pixel-.5*size)/scale;
  float t=time*.045;
  float ink=0.;
  if(amount>.001){
    vec2 axis=tail-head;
    float along=clamp(dot(pixel-head,axis)/max(dot(axis,axis),1.),0.,1.);
    vec2 d=(pixel-head-axis*along)/radius;
    float r=length(d);
    float influence=(1.-smoothstep(.1,2.15,r))*amount;
    p+=influence*strength*(.105*d+.065*vec2(-d.y,d.x)-.34*axis/scale);
    float edge=.89-.38*along+.41*(noise(d*1.65+vec2(t*5.,4.))-.5);
    ink=amount*(1.-smoothstep(edge-.018,edge+.006,r));
  }
  vec2 drift=vec2(sin(t),cos(t*.79));
  vec2 warp=vec2(noise(p*1.75+drift*.39+3.7),noise(p*1.9-drift*.33-5.2));
  vec2 q=mat2(.86,.51,-.51,.86)*p+ .49*(warp-.5);
  float elevation=noise(q*1.68+vec2(4.31,2.64)+drift*.18)
                  +.28*noise(q*3.02+vec2(-1.2,6.7)-drift*.21);
  float h=elevation*density;
  float distanceToLine=abs(fract(h+.5)-.5);
  float aa=max(length(vec2(dFdx(h),dFdy(h))),.0001);
  float line=(1.-smoothstep(.05,1.05,distanceToLine/aa));
  vec3 paper=vec3(249.,248.,245.)/255.;
  vec3 base=mix(paper,accent,ink*(.19+.15*smoothstep(.25,.72,fract(h))));
  color=vec4(mix(base,vec3(.19,.21,.15),line*(.104+.13*ink)),1.);
}`;

export type FieldSettings = {
  accent: string;
  strength: number;
  density: number;
};

export function createField(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    depth: false,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Contour field unavailable", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const location = (key: string) => gl.getUniformLocation(program, key);
  const u = {
    head: location("head"),
    tail: location("tail"),
    time: location("time"),
    amount: location("amount"),
    radius: location("radius"),
    size: location("size"),
    accent: location("accent"),
    strength: location("strength"),
    density: location("density"),
  };
  return {
    resize(w: number, h: number, dpr: number) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.size, w, h);
    },
    configure({ accent, strength, density }: FieldSettings) {
      const hex = parseInt(accent.slice(1), 16);
      gl.uniform3f(
        u.accent,
        (hex >> 16) / 255,
        ((hex >> 8) & 255) / 255,
        (hex & 255) / 255,
      );
      gl.uniform1f(u.strength, strength);
      gl.uniform1f(u.density, density);
    },
    draw(
      time: number,
      x: number,
      y: number,
      tx: number,
      ty: number,
      radius: number,
      amount: number,
    ) {
      gl.uniform1f(u.time, time);
      gl.uniform2f(u.head, x, y);
      gl.uniform2f(u.tail, tx, ty);
      gl.uniform1f(u.radius, radius);
      gl.uniform1f(u.amount, amount);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}
