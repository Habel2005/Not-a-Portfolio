import * as T from "three";
import gsap from "gsap";
import { monitor, phone } from "./devices";
import { zentry } from "./zentry";
import { studio } from "./parts";
import { projects } from "./projects";

function release(root: T.Object3D) {
  const resources = new Set<{ dispose(): void }>();
  root.traverse((o) => {
    o.userData.maps?.forEach((t: T.Texture) => resources.add(t));
    if (!(o instanceof T.Mesh)) return;
    if (o instanceof T.InstancedMesh) resources.add(o);
    resources.add(o.geometry);
    resources.add(o.material);
    if (o.material.map) resources.add(o.material.map);
    if (o.material.uniforms) {
      for (const u of Object.values<T.IUniform>(o.material.uniforms)) {
        if (u.value instanceof T.Texture) resources.add(u.value);
      }
    }
  });
  resources.forEach((r) => r.dispose());
}

export function exhibition(
  host: HTMLDivElement,
  ready: () => void,
  fallback: () => void,
  highlight: (i: number) => void,
  change: (i: number) => void,
  select: (i: number) => void,
  navigate: (i: number) => void,
) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  host.appendChild(canvas);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 100);
  const env = studio(scene);
  const manager = new T.LoadingManager();
  const loader = new T.TextureLoader(manager);
  let disposed = false,
    visible = false,
    home = true,
    selected = -1,
    hover = -1,
    current = 0;
  let frame = 0,
    last = 0,
    elapsed = 0,
    slide = 0,
    mobile = false,
    span = 0,
    height = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const still = new T.Vector2();
  const pointer = new T.Vector2(),
    aim = new T.Vector2(),
    ray = new T.Raycaster();
  const flight = { amount: 0 };
  let returning = -1;
  let approaching = false;
  let target: { x: number; y: number; scale: number } | null = null;

  // At the final depth, one world unit spans 1 / 0.63 times its size at z=0.
  function align(event: Event) {
    if (selected < 0 || motion.matches) return;
    const rect = (event as CustomEvent<DOMRect>).detail;
    const stage = canvas.getBoundingClientRect();
    const units = height * 0.63 / stage.height;
    const phoneHeight = selected === 1 ? 3.36 : 3.26;
    const scale = selected === 0 ? rect.width / 4.36
      : selected === 2 ? Math.min(rect.width / 3.25, rect.height / 3)
      : rect.height / phoneHeight;
    target = {
      x: (rect.left + rect.width / 2 - stage.left - stage.width / 2) * units,
      y: (stage.top + stage.height / 2 - rect.top - rect.height / 2) * units
        - (selected === 0 ? 0.29 * scale * units : 0),
      scale: scale * units,
    };
    // Reproject a held exhibit when a cold route arrives after its approach.
    if (!approaching) {
      approaching = true;
      draw(performance.now());
      approaching = false;
      if (!home) pause();
    } else {
      wake();
    }
  }
  window.addEventListener("exhibit-align", align);
  const items = [
    monitor(),
    phone(loader, false),
    zentry(),
    phone(loader, true),
  ].map((item) => {
    scene.add(item.group);
    const colors = new Map<T.Color, T.Color>();
    item.group.traverse((o) => {
      if (o instanceof T.Mesh && o.material.color)
        colors.set(o.material.color, o.material.color.clone());
    });
    return { ...item, colors, focus: 0, gain: 1 };
  });
  const roots = items.map((item) => item.group);
  const mix = T.MathUtils.lerp;

  function draw(now: number) {
    frame = 0;
    if (disposed || (!home && !approaching) || !visible || document.hidden || !span) return;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    if (!motion.matches) elapsed += dt;
    const blend = motion.matches ? 1 : 1 - Math.exp(-dt * 9);
    slide = mix(slide, current, blend);
    aim.lerp(pointer, blend);
    items.forEach((item, i) => {
      const { group } = item;
      const p = projects[i];
      const active = selected >= 0 ? selected : hover;
      const focus = active === i;
      const fly = (selected >= 0 ? selected : returning) === i ? flight.amount : 0;
      item.focus = mix(item.focus, focus ? 1 : 0, blend);
      item.gain = mix(item.gain, active < 0 ? 1 : focus ? 1.12 : 0.24, blend);
      const receding = (selected >= 0 || returning >= 0) && !fly && !focus;
      const gain = item.gain * (receding ? 1 - flight.amount : 1);
      group.visible = (!mobile || Math.abs(i - slide) < 0.98) && gain > 0.001;
      if (!group.visible) return;
      const f = motion.matches ? 0 : item.focus;
      const z = mobile ? 0 : -Math.pow((p.center - 0.5) * 3, 2);
      const distance = camera.position.z;
      const restScale = mobile
        ? Math.min((span * 0.72) / p.width, (height * 0.46) / 3.4)
        : Math.min(span / 15.1, height / 7.3);
      const offset = mobile ? (i - slide) * span : (p.center - 0.5) * span;
      const depth = mix(z, distance * (mobile ? 0.045 : 0.155), f);
      const y =
        (motion.matches ? 0 : Math.sin(elapsed * 0.72 + i * 1.9) * 0.048) *
        restScale;
      group.position.set(
        mix(offset * (1 - depth / distance), target?.x ?? 0, fly),
        mix(y, target?.y ?? 0, fly),
        mix(depth, distance * 0.37, fly),
      );
      group.scale.setScalar(
        mix(
          restScale,
          target?.scale ?? Math.min((span * 0.53) / p.width, (height * 0.48) / 3.4),
          fly,
        ),
      );
      const tilt = f * (1 - fly);
      const facing = mix(f, 1, fly);
      group.rotation.set(
        mix(i === 2 ? -0.46 : -0.09, 0, facing) - aim.y * 0.14 * tilt,
        mix(p.yaw * (mobile ? 0.47 : 1), 0, facing) + aim.x * 0.16 * tilt,
        p.roll * (1 - facing),
      );
      for (const [color, base] of item.colors)
        color.copy(base).multiplyScalar(gain * gain);
      item.update(
        motion.matches ? 0 : elapsed,
        motion.matches ? still : aim,
        gain,
        fly,
      );
    });
    renderer.render(scene, camera);
    if (!motion.matches) wake();
  }
  function wake() {
    if (!frame && !disposed && visible && (home || approaching) && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = last = 0;
  }
  function focus(i: number) {
    if (selected >= 0) return;
    hover = i;
    highlight(i);
    if (i < 0) pointer.set(0, 0);
    wake();
  }
  function choose(i: number) {
    if (selected >= 0) return;
    current = Math.max(0, Math.min(items.length - 1, i));
    change(current);
    focus(-1);
  }
  function open(i: number) {
    if (selected >= 0 || !home || i < 0) return;
    gsap.killTweensOf(flight);
    returning = -1;
    target = null;
    selected = i;
    highlight(i);
    pointer.set(0, 0);
    approaching = !motion.matches;
    navigate(i);
    if (!approaching) return;
    gsap.to(flight, {
      amount: 1,
      duration: 0.42,
      ease: "power3.inOut",
      onComplete: () => {
        pause();
        draw(performance.now());
        approaching = false;
        if (!home) pause();
      },
    });
    wake();
  }
  function route(isHome: boolean) {
    home = isHome;
    if (!home && approaching) return;
    approaching = false;
    pause();
    gsap.killTweensOf(flight);
    if (!home) return;
    returning = selected;
    selected = -1;
    if (returning >= 0 && !motion.matches) {
      gsap.to(flight, {
        amount: 0,
        duration: 0.4,
        ease: "power2.inOut",
        onComplete: () => { returning = -1; },
      });
    } else {
      flight.amount = 0;
    }
    items.forEach((item) => {
      item.focus = 0;
      item.gain = 1;
    });
    aim.set(0, 0);
    focus(-1);
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    mobile = w < 768 || w / h < 1.12;
    host.parentElement!.toggleAttribute("data-carousel", mobile);
    slide = current;
    height = 8;
    span = (height * w) / h;
    camera.aspect = w / h;
    camera.position.z = height / (2 * Math.tan(Math.PI / 12));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, mobile ? 2 : 1.65, 2200 / w),
    );
    renderer.setSize(w, h);
    focus(-1);
    wake();
  }
  function hit(e: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
    const first = ray.intersectObjects(
      roots.filter((g) => g.visible),
      true,
    )[0];
    if (!first) return -1;
    let node = first.object;
    while (node.parent && node.parent !== scene) node = node.parent;
    const index = roots.findIndex((g) => g === node);
    if (index >= 0) {
      const center = node.position.clone().project(camera);
      pointer
        .sub(center)
        .multiplyScalar(mobile ? 1.5 : 4)
        .clampScalar(-1, 1);
    }
    return index;
  }
  let start: number | null = null;
  const events = new AbortController();
  const options = { signal: events.signal };
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "touch" && selected < 0) focus(hit(e));
    },
    options,
  );
  canvas.addEventListener("pointerleave", () => focus(-1), options);
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      start = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    },
    options,
  );
  canvas.addEventListener(
    "pointercancel",
    () => {
      start = null;
    },
    options,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (start === null || !e.isPrimary) return;
      const dx = e.clientX - start;
      start = null;
      if (mobile && Math.abs(dx) > 36) choose(current - Math.sign(dx));
      else if (Math.abs(dx) < 12) {
        const index = hit(e);
        if (index >= 0) select(index);
      }
    },
    options,
  );
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else {
      focus(-1);
      pause();
    }
  });
  observer.observe(host);
  const size = new ResizeObserver(resize);
  size.observe(host);
  motion.addEventListener("change", wake, options);
  document.addEventListener(
    "visibilitychange",
    () => (document.hidden ? pause() : wake()),
    options,
  );
  canvas.addEventListener("webglcontextlost", fallback, options);
  manager.onLoad = () => {
    if (!disposed) {
      ready();
      wake();
    }
  };
  manager.onError = () => {
    if (!disposed) fallback();
  };
  resize();
  return {
    open,
    focus,
    choose,
    route,
    dispose() {
      disposed = true;
      window.removeEventListener("exhibit-align", align);
      pause();
      events.abort();
      gsap.killTweensOf(flight);
      observer.disconnect();
      size.disconnect();
      release(scene);
      env.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
