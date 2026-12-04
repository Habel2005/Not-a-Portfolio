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

export function zentry(): Exhibit {
  const group = new T.Group();
  const nickel = metal(0xa5acaa, 0.31);
  const graphite = metal(0x383c40, 0.38);
  const gold = metal(0xd5ae69, 0.31);
  mesh(group, shell(2.86, 2.86, 0.22, 0.2, 0.055), graphite, 0, 0, -0.17);
  mesh(group, shell(2.82, 2.82, 0.065, 0.17, 0.022), nickel, 0, 0, -0.058);
  mesh(group, shell(2.76, 2.76, 0.088, 0.145, 0.017), graphite);
  const pcb = paint(1024, 1024, (c) => {
    c.fillStyle = "#17201e";
    c.fillRect(0, 0, 1024, 1024);
    c.translate(512, 512);
    for (let side = 0; side < 4; side++) {
      for (let i = -14; i <= 14; i++) {
        const x = i * 15,
          end = x * 1.85;
        c.strokeStyle = i % 4 ? "#6d7463" : "#cef875";
        c.lineWidth = i % 4 ? 2 : 4;
        c.beginPath();
        c.moveTo(x, 180);
        c.lineTo(x, 242);
        c.lineTo(end, 242 + Math.abs(end - x));
        c.lineTo(end, 468);
        c.stroke();
        c.fillStyle = "#b7a679";
        c.fillRect(end - 4, 463, 8, 8);
      }
      c.rotate(Math.PI / 2);
    }
    c.shadowBlur = 50;
    c.shadowOffsetY = 16;
    c.shadowColor = "black";
    c.fillStyle = "#080909";
    c.fillRect(-264, -264, 528, 528);
  });
  mesh(
    group,
    face(2.72, 2.72, 0.13),
    new T.MeshStandardMaterial({ map: pcb, roughness: 0.45, metalness: 0.38 }),
    0,
    0,
    0.046,
  );
  const bolt = new T.CylinderGeometry(0.066, 0.066, 0.07, 24);
  const slot = new T.BoxGeometry(0.086, 0.014, 0.006);
  for (const x of [-1.19, 1.19])
    for (const y of [-1.19, 1.19]) {
      mesh(group, bolt, nickel, x, y, 0.079).rotation.x = Math.PI / 2;
      mesh(group, slot, graphite, x, y, 0.115).rotation.z = 0.65;
    }
  const pins = new T.InstancedMesh(
    new T.BoxGeometry(0.029, 0.15, 0.05),
    gold,
    80,
  );
  const matrix = new T.Matrix4();
  for (let i = 0; i < 80; i++) {
    matrix.makeRotationZ((Math.floor(i / 20) * Math.PI) / 2);
    pins.setMatrixAt(
      i,
      matrix.multiply(
        new T.Matrix4().makeTranslation(((i % 20) - 9.5) * 0.059, 0.715, 0.096),
      ),
    );
  }
  group.add(pins);
  mesh(group, shell(1.45, 1.45, 0.18, 0.105, 0.037), graphite, 0, 0, 0.166);
  mesh(group, shell(1.32, 1.32, 0.11, 0.085, 0.034), nickel, 0, 0, 0.283);
  const chip = shell(0.81, 0.32, 0.117, 0.042, 0.013);
  const modules = [
    ["TWILIO", 0, 1.09],
    ["WHISPER", -1.09, 0],
    ["PIPER", 1.09, 0],
    ["CHROMA DB", 0, -1.09],
  ] as const;
  for (const [name, x, y] of modules) {
    const label = paint(384, 144, (c) => {
      c.fillStyle = "#25282a";
      c.fillRect(0, 0, 384, 144);
      c.fillStyle = "#e1e2da";
      c.font = "bold 52px monospace";
      c.textAlign = "center";
      c.fillText(name, 192, 91);
    });
    const angle = x ? Math.PI / 2 : 0;
    mesh(group, chip, graphite, x, y, 0.115).rotation.z = angle;
    mesh(
      group,
      face(0.77, 0.28, 0.024),
      new T.MeshBasicMaterial({ map: label }),
      x,
      y,
      0.175,
    ).rotation.z = angle;
  }
  const logo = paint(512, 512, (c) => {
    c.fillStyle = "white";
    c.textAlign = "center";
    c.font = "bold 105px Arial";
    c.fillText("PHI–4", 256, 222);
    c.font = "36px monospace";
    c.fillText("ZENTRY  /  MINI", 256, 112);
  });
  const uniforms = {
    logo: { value: logo },
    time: { value: 0 },
    gain: { value: 1 },
  };
  const signal = new T.ShaderMaterial({
    vertexShader,
    uniforms,
    fragmentShader: `
    varying vec2 vUv;
    uniform sampler2D logo;
    uniform float time,gain;
    void main(){
      float x=floor(vUv.x*39.)/39.;
      float wave=sin(25.*x-time*3.)*.6+sin(48.*x+time*3.)*.4;
      float amp=.012+.16*abs(wave)*sin(x*3.14159);
      float bar=step(abs(vUv.y-.31),amp)*step(.32,fract(vUv.x*39.));
      vec3 color=mix(vec3(.075,.089,.083),vec3(.94),texture2D(logo,vUv).a);
      gl_FragColor=vec4(gain*mix(color,vec3(.8,1.,.24),bar),1.);
    }`,
  });
  mesh(group, face(1.21, 1.21, 0.058), signal, 0, 0, 0.34);
  const pulse = new T.InstancedMesh(
    new T.SphereGeometry(0.028, 8, 6),
    new T.MeshBasicMaterial({ color: 0xd6ff63 }),
    12,
  );
  group.add(pulse);
  return {
    group,
    update(time, _, brightness) {
      uniforms.time.value = time;
      uniforms.gain.value = brightness;
      for (let i = 0; i < 12; i++) {
        const side = Math.floor(i / 3);
        const progress = (time * 0.72 + i / 3) % 1;
        matrix.makeRotationZ((side * Math.PI) / 2);
        pulse.setMatrixAt(
          i,
          matrix.multiply(
            new T.Matrix4().makeTranslation(
              ((i % 3) - 1) * 0.195,
              0.71 + 0.63 * progress,
              0.078,
            ),
          ),
        );
      }
      pulse.instanceMatrix.needsUpdate = true;
    },
  };
}
