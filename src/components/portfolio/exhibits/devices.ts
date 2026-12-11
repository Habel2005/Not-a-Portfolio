import * as T from "three";
import {
  Exhibit,
  face,
  mesh,
  metal,
  paint,
  shell,
  vertexShader,
} from "./parts";
import { arcadeDisplay } from "./arcade-display";

export function phone(loader: T.TextureLoader, learn: boolean): Exhibit {
  const group = new T.Group();
  // The exported PNGs include emulator hardware. Sample only the active LCD.
  const [iw, ih, left, top, width, height] = learn
    ? [584, 1210, 41, 36, 502, 1125]
    : [798, 1706, 44, 41, 728, 1615];
  const h = learn ? 3.14 : 3.24,
    w = (h * width) / height;
  const r = learn ? 0.17 : 0.095;
  const frame = metal(learn ? 0xd6c7ef : 0xc6b6ac, learn ? 0.21 : 0.34);
  const trim = metal(0xeae5df, 0.14);
  const black = metal(0x101016, 0.21, 0.48);
  mesh(
    group,
    shell(w + 0.144, h + 0.144, 0.175, r + 0.072, learn ? 0.036 : 0.016),
    frame,
  );
  mesh(
    group,
    shell(w + 0.112, h + 0.112, 0.025, r + 0.056, 0.009),
    trim,
    0,
    0,
    0.085,
  );
  mesh(
    group,
    shell(w + 0.098, h + 0.098, 0.028, r + 0.049, 0.012),
    black,
    0,
    0,
    0.098,
  );
  const button = shell(0.035, 0.32, 0.071, 0.016, 0.007);
  for (const [side, y, length] of [
    [1, 0.32, 1],
    [learn ? -1 : 1, 0.91, 1.48],
  ]) {
    mesh(group, button, trim, side * (w / 2 + 0.08), y, 0).scale.y = length;
  }
  const band = new T.BoxGeometry(w + 0.146, 0.018, 0.135);
  for (const y of [-1.26, 1.26]) mesh(group, band, black, 0, y);
  const screens = (learn ? ["a1", "a8", "a11"] : ["3", "1", "4"]).map((id) => {
    const t = loader.load(
      "/projects/" + (learn ? "learnquest" : "kolo") + "/" + id + ".png",
    );
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    t.offset.set(left / iw, 1 - (top + height) / ih);
    t.repeat.set(width / iw, height / ih);
    return t;
  });
  const screen = face(w, h, r);
  const layers = [0, 1].map((i) => {
    const material = new T.MeshBasicMaterial({
      map: screens[i],
      transparent: !!i,
      depthWrite: !i,
    });
    mesh(group, screen, material, 0, 0, 0.113 + i * 0.001).renderOrder = i;
    return material;
  });
  const glass = new T.MeshStandardMaterial({
    color: 0x111119,
    transparent: true,
    opacity: 0.065,
    roughness: 0.12,
    metalness: 0.62,
    depthWrite: false,
  });
  mesh(group, screen, glass, 0, 0, 0.116).renderOrder = 2;
  const cameraY = h / 2 - 0.095;
  mesh(group, new T.CircleGeometry(0.054, 32), black, 0, cameraY, 0.118);
  mesh(
    group,
    new T.CircleGeometry(0.027, 24),
    metal(0x283253, 0.1),
    0,
    cameraY,
    0.119,
  );
  mesh(group, face(0.3, 0.016, 0.007), black, 0, h / 2 + 0.026, 0.114);
  // Keep all maps reachable for disposal even when they aren't on a layer.
  group.userData.maps = screens;
  return {
    group,
    update(time, _pointer, _gain, approach) {
      const phase = (time + (learn ? 1.7 : 0)) / 5;
      const index = Math.floor(phase);
      const fade = T.MathUtils.smoothstep(phase - index, 0.85, 1);
      const next = screens[(index + 1) % 3];
      // Resolve the carousel onto the first gallery screen before the DOM takes over.
      layers[0].map = approach && fade > .5 ? next : screens[index % 3];
      layers[1].map = approach ? screens[learn ? 1 : 0] : next;
      layers[1].opacity = approach ? T.MathUtils.smoothstep(approach, 0, .72) : fade;
      layers[1].visible = layers[1].opacity > 0;
    },
  };
}

export function monitor(): Exhibit {
  const group = new T.Group();
  const aluminum = metal(0xd2d1d0, 0.32);
  const bezel = metal(0x101014, 0.2, 0.4);
  mesh(group, shell(4.36, 2.57, 0.16, 0.115, 0.035), aluminum, 0, 0.29);
  mesh(group, shell(4.32, 2.53, 0.032, 0.099, 0.014), bezel, 0, 0.29, 0.078);
  const neck = mesh(
    group,
    shell(0.75, 1.36, 0.106, 0.05, 0.022),
    aluminum,
    0,
    -0.93,
    -0.235,
  );
  // The chin shields the top of the brushed aluminum upright from the softbox.
  const shading = [];
  const vertices = neck.geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const light =
      1 - 0.88 * T.MathUtils.smoothstep(vertices.getY(i), -0.64, -0.23);
    shading.push(light, light, light);
  }
  neck.geometry.setAttribute("color", new T.Float32BufferAttribute(shading, 3));
  const upright = aluminum.clone();
  upright.vertexColors = true;
  neck.material = upright;
  neck.rotation.x = -0.19;
  mesh(
    group,
    shell(1.58, 0.97, 0.067, 0.085, 0.018),
    aluminum,
    0,
    -1.59,
    -0.02,
  ).rotation.x = -Math.PI / 2;
  mesh(
    group,
    new T.CircleGeometry(0.022, 20),
    metal(0x313342),
    0,
    1.512,
    0.098,
  );
  const lettering = paint(1024, 576, (c) => {
    c.fillStyle = "white";
    c.font = "bold 119px Arial";
    c.textAlign = "left";
    c.fillText("QUANTUM", 70, 265);
    c.strokeStyle = "white";
    c.lineWidth = 3;
    c.strokeText("ARCADE", 70, 385);
    c.fillStyle = "#ff4738";
    c.fillRect(585, 360, 24, 24);
  });
  const uniforms = {
    lettering: { value: lettering },
    uT: { value: 0 },
    uM: { value: new T.Vector2() },
    gain: { value: 1 },
  };
  const display = new T.ShaderMaterial({
    vertexShader,
    uniforms,
    fragmentShader: arcadeDisplay,
  });
  mesh(group, face(4.16, 2.34, 0.042), display, 0, 0.29, 0.096);
  return {
    group,
    update(time, pointer, brightness) {
      uniforms.uT.value = time;
      uniforms.uM.value.copy(pointer).multiplyScalar(0.5).addScalar(0.5);
      uniforms.gain.value = brightness;
    },
  };
}
