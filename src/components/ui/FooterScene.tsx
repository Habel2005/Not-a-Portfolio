"use client";
import { useEffect, useRef } from "react";
import * as T from "three";
import gsap from "gsap";
import { studio, glass, contours } from "./cube-studio";

export default function FooterScene() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      stage = canvas.parentElement!;
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    if (!context) return;
    const renderer = new T.WebGLRenderer({
      canvas,
      context,
      alpha: true,
      antialias: true,
    });
    renderer.toneMapping = T.ACESFilmicToneMapping;
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(28, 1, 0.1, 60);
    const env = studio(renderer),
      cube = glass(env.texture),
      lines = contours();
    scene.add(cube, lines);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const target = new T.Vector2(),
      pos = new T.Vector2(),
      velocity = new T.Vector2();
    let lost = false;
    let visible = false,
      frame = 0,
      last = 0,
      time = 0,
      progress = 0,
      width = 0,
      height = 0,
      mobile = false;
    let ratio = 1,
      slow = 0,
      samples = 0;
    const ease = gsap.parseEase("power2.out");
    function wake() {
      if (visible && !lost && !document.hidden && !frame && width && height)
        frame = requestAnimationFrame(draw);
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      target.set(0, 0);
    }
    function resize() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      if (!width || !height) return;
      mobile = width < 768;
      ratio = Math.min(
        devicePixelRatio,
        2,
        Math.sqrt(1850000 / (width * height)),
      );
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = Math.max(
        9.25,
        (mobile ? 12.4 : 10.5) / camera.aspect,
      );
      camera.updateProjectionMatrix();
      wake();
    }
    function draw(now: number) {
      frame = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (motion.matches) {
        progress = 1;
        pos.set(0, 0);
        velocity.set(0, 0);
        time = 0;
      } else {
        time += dt;
        progress = Math.min(1, progress + dt / 1.18);
        // Integrate a damped spring in bounded substeps on slower displays.
        for (let remaining = dt; remaining > 0; remaining -= 1 / 120) {
          const step = Math.min(remaining, 1 / 120);
          velocity.x += (target.x - pos.x) * 65 * step;
          velocity.y += (target.y - pos.y) * 65 * step;
          velocity.multiplyScalar(Math.exp(-13 * step));
          pos.addScaledVector(velocity, step);
        }
        if (dt > 0.024) slow++;
        if (++samples === 80) {
          if (slow > 22 && ratio > 0.9) {
            ratio = Math.max(0.9, ratio * 0.8);
            renderer.setPixelRatio(ratio);
          }
          slow = samples = 0;
        }
      }
      const entry = 1 - ease(progress);
      const x = (mobile ? -0.45 : 0) + pos.x * (mobile ? 0.11 : 0.57),
        y = pos.y * (mobile ? 0.12 : 0.24) + 0.046 * Math.sin(time * 0.71);
      cube.position.set(x, y - entry * 0.5, -entry * 1.7);
      cube.rotation.set(
        0.36 + 0.068 * Math.sin(time * 0.48) - pos.y * 0.24,
        -0.56 + 0.087 * Math.sin(time * 0.41) + pos.x * 0.37 + entry * 0.6,
        0.04 + velocity.x * 0.022 + 0.035 * Math.sin(time * 0.56),
      );
      lines.position.set(x * 0.85, y * 0.4, 0);
      lines.rotation.z = 0.075 * Math.sin(time * 0.32);
      renderer.render(scene, camera);
      canvas.style.opacity = String(1 - entry);
      if (!motion.matches) wake();
    }
    let touchTimer = 0;
    function move(e: PointerEvent) {
      clearTimeout(touchTimer);
      const rect = stage.getBoundingClientRect();
      target
        .set(
          (2 * (e.clientX - rect.left)) / width - 1,
          1 - (2 * (e.clientY - rect.top)) / height,
        )
        .clampScalar(-1, 1);
    }
    function settle() {
      target.set(0, 0);
    }
    const ctrl = new AbortController(),
      opts = { signal: ctrl.signal };
    stage.addEventListener("pointermove", move, opts);
    stage.addEventListener("pointerdown", move, opts);
    stage.addEventListener("pointerleave", e => { if(e.pointerType === "mouse") settle(); }, opts);
    stage.addEventListener("pointercancel", settle, opts);
    stage.addEventListener(
      "pointerup",
      (e) => {
        if (e.pointerType !== "mouse") touchTimer = window.setTimeout(settle, 380);
      },
      opts,
    );
    motion.addEventListener("change", wake, opts);
    document.addEventListener(
      "visibilitychange",
      () => (document.hidden ? pause() : wake()),
      opts,
    );
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        lost = true;
        pause();
        canvas.style.opacity = "0";
      },
      opts,
    );
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else pause();
    });
    observer.observe(stage);
    const size = new ResizeObserver(resize);
    size.observe(stage);
    resize();
    return () => {
      pause();
      clearTimeout(touchTimer);
      ctrl.abort();
      observer.disconnect();
      size.disconnect();
      for (const item of [cube, lines]) {
        item.geometry.dispose();
        item.material.dispose();
      }
      env.dispose();
      renderer.dispose();
    };
  }, []);
  return (
    <>
      <span className="absolute flex flex-col md:flex-row justify-center h-[85%] md:h-auto w-[87%] text-white/35 font-headline font-bold text-[10vw] md:text-[6.4vw] leading-none tracking-tighter">
        <span>THANK&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span><span className="self-end">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;YOU</span>
      </span>
      <canvas
        ref={ref}
        style={{ opacity: 0 }}
        className="absolute inset-0 h-full w-full"
      />
    </>
  );
}
