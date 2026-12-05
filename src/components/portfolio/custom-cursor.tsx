"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const follower = followerRef.current;
    if (!cursor || !follower) return;

    const media = gsap.matchMedia();
    media.add(
      "(any-pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const follow = (node: HTMLElement, duration: number) => {
          const x = gsap.quickTo(node, "x", { duration, ease: "power3.out" });
          const y = gsap.quickTo(node, "y", { duration, ease: "power3.out" });
          return (e: PointerEvent) => {
            x(e.clientX);
            y(e.clientY);
          };
        };
        const dot = follow(cursor, 0.1);
        const ring = follow(follower, 0.8);
        const press = gsap.to(follower, {
          paused: true,
          scale: 1.5,
          borderColor: "#D2FF00",
          duration: 0.3,
        });
        const events = new AbortController();
        const options = { signal: events.signal };
        window.addEventListener(
          "pointermove",
          (e) => {
            if (e.pointerType !== "mouse") return;
            cursor.style.visibility = follower.style.visibility = "visible";
            dot(e);
            ring(e);
          },
          options,
        );
        window.addEventListener("pointerdown", () => press.play(), options);
        window.addEventListener("pointerup", () => press.reverse(), options);
        return () => {
          events.abort();
          cursor.style.visibility = follower.style.visibility = "hidden";
        };
      },
    );
    return () => media.revert();
  }, []);

  return (
    <>
      <div
        ref={cursorRef}
        className="invisible fixed top-0 left-0 w-1 h-1 bg-primary rounded-full pointer-events-none z-[9999] mix-blend-difference"
      />
      <div
        ref={followerRef}
        className="invisible fixed top-0 left-0 w-12 h-12 border border-white/20 rounded-full pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center mix-blend-difference"
      >
        <div className="w-0.5 h-0.5 bg-primary/40 rounded-full" />
      </div>
    </>
  );
}
