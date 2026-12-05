"use client";

import { useEffect, useRef, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { createField, type FieldSettings } from "./contour-field";

// A closed spline follows the same head and wake used by the contour shader.
function aperture(
  x: number,
  y: number,
  dx: number,
  dy: number,
  r: number,
  t: number,
) {
  const points = Array.from({ length: 14 }, (_, i) => {
    const a = (i * Math.PI) / 7,
      c = Math.cos(a),
      s = Math.sin(a);
    const pull = Math.max(
      0,
      (dx * c + dy * s) / Math.max(1, Math.hypot(dx, dy)),
    );
    const reach =
      r * (1 + 0.14 * Math.sin(3 * a + t) + 0.09 * Math.cos(5 * a - 0.8 * t));
    return [x + c * reach + dx * pull * 0.5, y + s * reach + dy * pull * 0.5];
  });
  const midpoint = (i: number) => {
    const a = points[i],
      b = points[(i + 1) % points.length];
    return (
      ((a[0] + b[0]) / 2).toFixed(1) + " " + ((a[1] + b[1]) / 2).toFixed(1)
    );
  };
  let path = "M" + midpoint(points.length - 1);
  points.forEach(([a, b], i) => {
    path += "Q" + a.toFixed(1) + " " + b.toFixed(1) + " " + midpoint(i);
  });
  return 'path("' + path + 'Z")';
}

export function TopoCanvas({
  settings,
  videoRef,
}: {
  settings: FieldSettings;
  videoRef: RefObject<HTMLVideoElement | null>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const update = useRef<(settings: FieldSettings) => void>(null);
  const pathname = usePathname();
  useEffect(() => {
    const canvas = ref.current!,
      hero = canvas.parentElement!,
      video = videoRef.current!;
    const mask = video.parentElement!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let field = pathname === "/" ? createField(canvas) : null;
    let w = 0,
      h = 0,
      dpr = 1,
      limit = 1,
      frame = 0,
      last = 0,
      time = 0,
      amount = 0;
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      goalX = 0,
      goalY = 0;
    let intersecting = false,
      visible = false,
      inside = false,
      playing = false,
      dirty = true;
    let samples = 0,
      slow = 0,
      touchTimer = 0;
    const events = new AbortController(),
      options = { signal: events.signal };
    const hide = () => {
      if (playing) {
        video.pause();
        playing = false;
      }
      if (!mask.hidden) mask.hidden = true;
    };
    function wake() {
      if (!frame && visible && !document.hidden && pathname === "/" && w && h)
        frame = requestAnimationFrame(draw);
    }
    function stop() {
      clearTimeout(touchTimer);
      cancelAnimationFrame(frame);
      frame = last = amount = 0;
      inside = false;
      hide();
    }
    // The pinned section still intersects the viewport when the archive covers it.
    function syncVisibility() {
      const next = intersecting && window.scrollY < h - 1 && !document.hidden;
      if (visible === next) return;
      visible = next;
      if (visible) {
        dirty = true;
        wake();
      } else stop();
    }
    function resize() {
      w = hero.clientWidth;
      h = hero.clientHeight;
      if (!w || !h) return;
      limit = Math.min(devicePixelRatio, 1.6, Math.sqrt(2100000 / (w * h)));
      syncVisibility();
      dpr = limit;
      field?.resize(w, h, dpr);
      dirty = true;
      wake();
    }
    function draw(now: number) {
      frame = 0;
      const idle = !inside && amount < 0.002;
      if (!dirty && idle && last && now - last < 31) {
        wake();
        return;
      }
      const delta = last ? (now - last) / 1000 : 0;
      last = now;
      const dt = Math.min(delta, 0.065);
      if (!reduced.matches) time += dt;
      const damp = (k: number) => (reduced.matches ? 1 : 1 - Math.exp(-dt * k));
      x += (goalX - x) * damp(19);
      y += (goalY - y) * damp(19);
      tx += (x - tx) * damp(6);
      ty += (y - ty) * damp(6);
      amount += ((inside ? 1 : 0) - amount) * damp(inside ? 10 : 4.8);
      const radius = Math.max(74, Math.min(w * 0.102, h * 0.17, 185));
      if (!idle && !reduced.matches && delta > 0 && delta < 0.15) {
        if (delta > 0.022) slow++;
        if (++samples === 60) {
          const next =
            slow > 14
              ? Math.max(Math.min(0.68, limit), dpr * 0.8)
              : slow < 3
                ? Math.min(limit, dpr + 0.08)
                : dpr;
          if (next !== dpr) {
            dpr = next;
            field?.resize(w, h, dpr);
          }
          samples = slow = 0;
        }
      }
      field?.draw(time, x, y, tx, ty, radius, amount);
      if (dirty) canvas.style.visibility = field ? "visible" : "hidden";
      dirty = false;
      if (amount > 0.008 && !reduced.matches) {
        const box = mask.parentElement!.getBoundingClientRect();
        const r = radius * amount;
        const origin = hero.getBoundingClientRect();
        const scale = box.width / Math.max(1, mask.parentElement!.offsetWidth);
        const cx = (x + origin.left - box.left) / scale,
          cy = (y + origin.top - box.top) / scale;
        if (
          scale > 0 &&
          cx > -r &&
          cy > -r &&
          cx < box.width / scale + r &&
          cy < box.height / scale + r
        ) {
          if (mask.hidden) mask.hidden = false;
          mask.style.clipPath = aperture(
            cx,
            cy,
            (tx - x) * amount,
            (ty - y) * amount,
            r * 0.76,
            time * 1.2,
          );
          if (!playing) {
            playing = true;
            void video.play().catch(() => {});
          }
        } else hide();
      } else hide();
      if (
        !reduced.matches &&
        (field || (!idle && (!inside || amount < 0.999 || playing)))
      )
        wake();
    }
    function move(e: PointerEvent) {
      if (
        !visible ||
        !e.isPrimary ||
        (e.target as Element).closest("button,form,input,textarea")
      ) {
        leave();
        return;
      }
      clearTimeout(touchTimer);
      const rect = hero.getBoundingClientRect();
      goalX = e.clientX - rect.left;
      goalY = e.clientY - rect.top;
      if (amount < 0.002) {
        x = tx = goalX;
        y = ty = goalY;
      }
      inside = true;
      dirty = true;
      wake();
      if (e.pointerType === "mouse")
        touchTimer = window.setTimeout(() => {
          if (!playing) leave();
        }, 1600);
    }
    function leave() {
      clearTimeout(touchTimer);
      inside = false;
      dirty = true;
      wake();
    }
    hero.addEventListener("pointermove", move, options);
    hero.addEventListener("pointerdown", move, options);
    hero.addEventListener(
      "pointerleave",
      (e) => {
        if (e.pointerType === "mouse") leave();
      },
      options,
    );
    hero.addEventListener("pointercancel", leave, options);
    hero.addEventListener(
      "pointerup",
      (e) => {
        if (e.pointerType !== "mouse")
          touchTimer = window.setTimeout(leave, 650);
      },
      options,
    );
    window.addEventListener("blur", leave, options);
    reduced.addEventListener(
      "change",
      () => {
        stop();
        dirty = true;
        wake();
      },
      options,
    );
    document.addEventListener("visibilitychange", syncVisibility, options);
    window.addEventListener("scroll", syncVisibility, {
      ...options,
      passive: true,
    });
    canvas.addEventListener(
      "webglcontextlost",
      () => {
        field = null;
        canvas.style.visibility = "hidden";
      },
      options,
    );
    const size = new ResizeObserver(resize);
    size.observe(hero);
    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting && entry.intersectionRatio > 0.01;
        syncVisibility();
      },
      { threshold: [0, 0.01] },
    );
    observer.observe(hero);
    update.current = (s) => {
      field?.configure(s);
      dirty = true;
      wake();
    };
    return () => {
      stop();
      events.abort();
      size.disconnect();
      observer.disconnect();
      field?.dispose();
      update.current = null;
    };
  }, [pathname, videoRef]);
  useEffect(() => {
    update.current?.(settings);
  }, [settings, pathname]);

  return (
    <>
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1400 850"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="#212418"
        strokeOpacity=".09"
      >
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i}>
            <path
              transform={`translate(110 270) scale(${0.36 + i * 0.115})`}
              vectorEffect="non-scaling-stroke"
              d="M-360 0C-365 -275 -50 -245 95 -176S155 36 277 102S292 362 92 288S-360 174 -360 0Z"
            />
            <path
              transform={`translate(1180 515) scale(${0.32 + i * 0.13})`}
              vectorEffect="non-scaling-stroke"
              d="M-338 0C-305 -128 -189 -310 9 -215S319 -306 358 -111S210 313 112 277S-405 259 -338 0Z"
            />
          </g>
        ))}
      </svg>
      <canvas
        ref={ref}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none invisible"
      />
    </>
  );
}
