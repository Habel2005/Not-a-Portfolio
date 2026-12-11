import gsap from "gsap";

const W = 360, H = 150, N = 900, BARS = 45, PER = N / BARS;
type T = { x: number; y: number; a: number };

const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = gsap.utils.clamp(0, 1);

// audio-ish forms: vertical bars made of particles
const bars = (amp: (t: number) => number): T[] =>
  Array.from({ length: N }, (_, i) => {
    const b = i % BARS, k = Math.floor(i / BARS), h = amp(b / BARS);
    return { x: (b / (BARS - 1) - 0.5) * 300, y: (k / (PER - 1) - 0.5) * h, a: h < 4 ? 0.25 : 0.9 };
  });

const wave = () => bars(t => 6 + Math.abs(Math.sin(t * 22) * Math.cos(t * 6)) * 80 * Math.sqrt(Math.sin(t * Math.PI)));
const segments = () => bars(t => ((t * 4) % 1 > 0.72 ? 2 : 10 + Math.abs(Math.sin(t * 30)) * 76));

// embedding space: clusters, one of them "retrieved" (hot)
function vectors(): T[] {
  const c = [[-90, -18], [10, 30], [85, -26], [-20, -45]];
  return Array.from({ length: N }, (_, i) => {
    const k = c[i % 4], r = rnd(i) * 34, th = rnd(i + 9) * 6.283;
    return { x: k[0] + Math.cos(th) * r * 1.4, y: k[1] + Math.sin(th) * r * 0.8, a: i % 4 === 1 && r < 16 ? 1 : 0.35 };
  });
}

// any string -> particle targets sampled from rendered glyphs
function text(str: string): T[] {
  const ml = /[\u0D00-\u0D7F]/.test(str);
  const family = ml ? '"Noto Sans Malayalam","Manjari",sans-serif' : '"Inter",system-ui,sans-serif';
  const c = document.createElement("canvas"); c.width = 340; c.height = 110;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  let size = 56;
  do { g.font = `600 ${size}px ${family}`; size -= 2; } while (g.measureText(str).width > 320 && size > 16);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(str, 170, 56);
  const d = g.getImageData(0, 0, c.width, c.height).data, pts: T[] = [];
  for (let y = 0; y < c.height; y += 2)
    for (let x = 0; x < c.width; x += 2)
      if (d[(y * c.width + x) * 4 + 3] > 140) pts.push({ x: x - c.width / 2, y: y - c.height / 2, a: 1 });
  if (!pts.length) return wave();
  pts.sort((p, q) => rnd(p.x * 7 + p.y * 131) - rnd(q.x * 7 + q.y * 131));
  return Array.from({ length: N }, (_, i) => {
    const q = pts[i % pts.length];
    return { x: q.x + (rnd(i) - 0.5) * 1.2, y: q.y + (rnd(i + 5) - 0.5) * 1.2, a: 1 };
  });
}

export function createSignalField(canvas: HTMLCanvasElement, forms: string[]) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext("2d")!;
  let targets: T[][] = [], p = 0, color = "#d1ef88";
  const seed = Float32Array.from({ length: N }, (_, i) => rnd(i + 1));
  const xs = new Float32Array(N), ys = new Float32Array(N), as = new Float32Array(N);

  let disposed = false;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  // glyph sampling needs the font loaded, or you get fallback letterforms
  Promise.all([
    document.fonts.load('600 40px "Noto Sans Malayalam"', "ബി"),
    document.fonts.load('600 40px "Inter"'),
  ]).catch(() => {}).then(() => {
    if (disposed) return;
    targets = forms.map(f => f === "wave" ? wave() : f === "segments" ? segments() : f === "vectors" ? vectors() : text(f));
    frame(0);
  });

  function frame(t: number) {
    if (!targets.length) return;
    const k = Math.min(forms.length - 1, Math.max(0, Math.floor(p + 0.12))); // same crossing logic as your old crossfade
    const m = k === 0 ? 1 : clamp((p - k + 0.12) / 0.18);
    const A = targets[Math.max(0, k - 1)], B = targets[k], storm = 4 * m * (1 - m);

    for (let i = 0; i < N; i++) {
      const e = ease(clamp(m * 1.7 - seed[i] * 0.7)), fl = 4 * e * (1 - e); // staggered per particle
      xs[i] = A[i].x + (B[i].x - A[i].x) * e + Math.sin(t * 3 + i) * fl * (motion.matches ? 0 : 26) + Math.sin(t * 1.4 + i * 0.37) * (motion.matches ? 0 : 0.6);
      ys[i] = A[i].y + (B[i].y - A[i].y) * e + Math.cos(t * 2.6 + i * 1.7) * fl * (motion.matches ? 0 : 26) + Math.cos(t * 1.1 + i * 0.53) * (motion.matches ? 0 : 0.6);
      as[i] = A[i].a + (B[i].a - A[i].a) * e;
    }

    ctx.setTransform(dpr, 0, 0, dpr, (W / 2) * dpr, (H / 2) * dpr);
    ctx.clearRect(-W / 2, -H / 2, W, H);
    // chromatic split, only while the signal is mid-transformation
    const passes: [number, string][] = !motion.matches && storm > 0.03
      ? [[-storm * 6, "#ff5c7a"], [storm * 6, "#4cc9ff"], [0, color]] : [[0, color]];
    for (const [dx, c] of passes) {
      ctx.fillStyle = c;
      const ghost = c === color ? 1 : 0.35;
      for (let i = 0; i < N; i++) {
        ctx.globalAlpha = as[i] * ghost;
        const s = 1 + as[i] * 0.9;
        ctx.fillRect(xs[i] + dx - s / 2, ys[i] - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  let visible = false;
  function updateTicker() {
    gsap.ticker.remove(frame);
    if (visible && !document.hidden && !motion.matches) gsap.ticker.add(frame);
    if (visible && motion.matches) frame(0);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateTicker();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", updateTicker);
  motion.addEventListener("change", updateTicker);
  return {
    set(value: number) {
      p = value;
      if (visible && motion.matches) frame(0);
    },
    setColor(value: string) {
      color = value;
      if (visible && motion.matches) frame(0);
    },
    destroy() {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener("change", updateTicker);
      document.removeEventListener("visibilitychange", updateTicker);
      gsap.ticker.remove(frame);
    },
  };
}
