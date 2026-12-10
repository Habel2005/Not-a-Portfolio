import * as T from "three";

export type Exhibit = {
  group: T.Group;
  update: (time: number, pointer: T.Vector2, brightness: number, approach: number) => void;
};

export function metal(color: number, roughness = 0.29, metalness = 0.8) {
  return new T.MeshStandardMaterial({ color, roughness, metalness });
}

export function mesh(
  parent: T.Group,
  geometry: T.BufferGeometry,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const item = new T.Mesh(geometry, material);
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

function outline(w: number, h: number, r: number) {
  const s = new T.Shape();
  const x = w / 2 - r,
    y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2);
  s.absarc(-x, y, r, Math.PI / 2, Math.PI);
  s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI);
  s.absarc(x, -y, r, 1.5 * Math.PI, Math.PI * 2);
  return s;
}

// Independent corner and edge radii keep thin enclosures smoothly rounded.
export function shell(
  w: number,
  h: number,
  depth: number,
  radius: number,
  bevel: number,
) {
  const shape = outline(w - bevel * 2, h - bevel * 2, radius - bevel);
  const body = new T.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 8,
  });
  return body.translate(0, 0, bevel - depth / 2);
}

export function face(w: number, h: number, r: number) {
  const g = new T.ShapeGeometry(outline(w, h, r), 10);
  const { position, uv } = g.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  return g;
}

export function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }`;

export function studio(scene: T.Scene) {
  const env = paint(512, 256, (c) => {
    c.fillStyle = "#22232b";
    c.fillRect(0, 0, 512, 256);
    for (const [x, w, h] of [
      [10, 85, 99],
      [143, 20, 178],
      [230, 127, 64],
      [402, 55, 154],
    ]) {
      c.fillStyle = "#fff";
      c.fillRect(x, 25, w, h);
    }
  });
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 1.55;
  for (const [x, y, z, color, power] of [
    [-4, 6, 4, 0xfff4e5, 2.6],
    [4, 3, -3, 0xd2e3ff, 4],
    [3, -3, 2, 0xdddfff, 1],
  ]) {
    const light = new T.DirectionalLight(color, power);
    light.position.set(x, y, z);
    scene.add(light);
  }
  return env;
}
