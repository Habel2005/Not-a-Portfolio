import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Render the softboxes once. The moving glass samples the same radiance cube
// for both external reflection and light leaving the opposite surface.
export function studio(renderer: T.WebGLRenderer) {
  const room = new T.Scene();
  room.background = new T.Color(0x111115);
  const panel = new T.PlaneGeometry();
  const materials: T.MeshBasicMaterial[] = [];
  function light(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    intensity: number,
    roll = 0,
  ) {
    const material = new T.MeshBasicMaterial({
      color: new T.Color(intensity, intensity * 0.99, intensity * 0.98),
      side: T.DoubleSide,
    });
    materials.push(material);
    const mesh = new T.Mesh(panel, material);
    mesh.scale.set(w, h, 1);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    mesh.rotateZ(roll);
    room.add(mesh);
  }
  light(-4, 3, 2, 0.54, 7, 2, 0.38);
  light(4, 1, 2, 0.27, 8, 8, -0.3);
  light(-2, 5, -1, 6, 0.68, 1.2);
  light(0, -4, -3, 9, 0.72, 16);
  light(-4, 0, -4, 0.42, 7, 9);
  light(4, -2, -4, 0.48, 6, 4, 0.12);
  light(1, 3, -5, 8, 0.22, 5, 0.14);
  light(0, 0, 5, 2, 6, 0.25, 0.4);
  light(-1, -5, 1, 6, 2, 1.3);
  light(-4, -3.8, 1.4, 6, 0.38, 10, 0.05);
  light(3.6, -3, 1.4, 3, 0.18, 4, 0.5);
  light(-4, 1, -1, 1, 6, 0.68, 0.22);
  const target = new T.WebGLCubeRenderTarget(256, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    type: renderer.extensions.has("EXT_color_buffer_float")
      ? T.HalfFloatType
      : T.UnsignedByteType,
  });
  new T.CubeCamera(0.1, 20, target).update(renderer, room);
  panel.dispose();
  materials.forEach((m) => m.dispose());
  return target;
}

export function glass(env: T.CubeTexture) {
  const geometry = new RoundedBoxGeometry(2, 2, 2, 10, 0.145);
  const material = new T.ShaderMaterial({
    uniforms: { studio: { value: env } },
    vertexShader: `
 varying vec3 local, n, eye;
 void main(){
 local=position;n=normal;
 eye=(vec4(cameraPosition-modelMatrix[3].xyz,0.)*modelMatrix).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 uniform mat4 modelMatrix; uniform samplerCube studio;
 varying vec3 local,n,eye;
 vec3 world(vec3 d){return mat3(modelMatrix)*d;}
 vec3 radiance(vec3 d,float blur){return textureLod(studio,world(d),blur).rgb;}
 // Snell refraction through the finite slab, with a rounded exit normal.
 vec3 through(vec3 incident,vec3 normal,float ior){
 vec3 ray=refract(incident,normal,1./ior);
 vec3 distances=(sign(ray)-local)/(ray+vec3(.000001));
 float travel=min(distances.x,min(distances.y,distances.z));
 vec3 hit=local+ray*travel;
 vec3 rear=normalize(hit-clamp(hit,vec3(-.82),vec3(.82))+.012*hit);
 vec3 outgoing=refract(ray,-rear,ior);
 vec3 bounce=reflect(ray,rear);
 vec3 internal=radiance(bounce,3.55);
 if(dot(outgoing,outgoing)<.01)return internal*.095;
 return (radiance(outgoing,2.)*.105+internal*.19)*exp(-travel*.65);
 }
 void main(){
 vec3 N=normalize(n+local*.098);
 vec3 I=normalize(local-eye);
 float fresnel=.055+.945*pow(1.-max(0.,dot(-I,N)),5.);
 vec3 reflected=radiance(reflect(I,N),3.5);
 vec3 transmission=vec3(through(I,N,1.48).r,through(I,N,1.49).g,through(I,N,1.503).b);
 vec3 col=mix(transmission*vec3(.91,.97,1.),reflected,fresnel);
 // Smoke tint under the enamel lettering, clear along the polished rim.
 float front=smoothstep(.87,.995,n.z);
 float tint=front*smoothstep(.1,.45,local.y);
 col*=1.-.87*tint;
 col+=vec3(.007,.007,.009);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  });
  return new T.Mesh(geometry, material);
}

export function contours() {
  const vertices: number[] = [];
  for (let j = 0; j < 22; j++) {
    const r = 1.57 + j * 0.031;
    for (let i = 0; i < 360; i++) {
      for (const k of [i, i + 1]) {
        const a = (k * Math.PI) / 180;
        const radius =
          r *
          (1 + 0.115 * Math.sin(9 * a + j * 0.045) + 0.064 * Math.cos(5 * a));
        vertices.push(radius * Math.cos(a), radius * Math.sin(a), -1.9);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  return new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      color: 0xe6e5e3,
      transparent: true,
      opacity: 0.25,
      toneMapped: false,
    }),
  );
}
