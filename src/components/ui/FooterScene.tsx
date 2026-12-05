"use client";

import Spline from "@splinetool/react-spline";
import type { Application } from "@splinetool/runtime";
import { useEffect, useRef } from "react";

export default function FooterScene() {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Application | null>(null);
  const visible = useRef(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (visible.current && !document.hidden && !motion.matches) scene.current?.play();
      else scene.current?.stop();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      sync();
    });
    observer.observe(host.current!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return <div ref={host} className="absolute inset-0">
    <Spline scene="https://prod.spline.design/5Eug6y2wrJm0kPBo/scene.splinecode"
      className="absolute inset-0 w-full h-full"
      onLoad={app => {
        scene.current = app;
        if (!visible.current || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) app.stop();
      }}
    />
  </div>;
}
