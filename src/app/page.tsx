"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { bindHomeScroll } from "@/components/scroll-motion";
import { Hero } from "@/components/portfolio/hero";
import { ProjectMatrix } from "@/components/portfolio/project-matrix";
import { StudioNarrative } from "@/components/portfolio/studio-narrative";
import { ServicesHover } from "@/components/portfolio/services-hover";
import { CustomCursor } from "@/components/portfolio/custom-cursor";
import { SectionHUD } from "@/components/portfolio/section-hud";
import Footer from "@/components/ui/Footer";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Home() {
  const mainRef = useRef<HTMLDivElement>(null);
  const [isBooting, setIsBooting] = useState(true);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      // Initial State reset
      gsap.set("body", { backgroundColor: "#f9f8f5", color: "#050505" });

      // Transition Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: mainRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
        },
      });

      tl.to(
        "body",
        { backgroundColor: "#050505", color: "#ffffff", duration: 0.1 },
        0.1,
      )
        .to(
          "body",
          { backgroundColor: "#f9f8f5", color: "#050505", duration: 0.1 },
          0.4,
        )
        .to(
          "body",
          { backgroundColor: "#050505", color: "#ffffff", duration: 0.1 },
          1.85,
        );

      // 1. Pin the Hero so Archive scrolls OVER it
      ScrollTrigger.create({
        trigger: "#hero",
        start: "top top",
        end: () => "+=" + document.getElementById("hero")!.offsetHeight,
        pin: true,
        pinSpacing: false, // Magic property: lets next section overlap
      });

      // 2. Scale and fade the hero behind the archive
      gsap.to("#hero-inner-content", {
        scale: reduced ? 1 : 0.85,
        opacity: 0,
        scrollTrigger: {
          trigger: "#archive",
          start: "top bottom", // When archive starts sliding up
          end: "top top", // When archive hits the top
          scrub: true,
        },
      });

      // 3. Clip-Path Expansion on the Archive
      gsap.fromTo(
        "#archive-window",
        {
          clipPath: "inset(15% 10% 15% 10% round 24px)", // Starts as a window
        },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)", // Expands to full screen
          ease: "none",
          scrollTrigger: {
            trigger: "#archive",
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        },
      );

      // The hero can paint independently of the deferred exhibition.
      gsap.to(".loader-wrapper", {
        opacity: 0,
        pointerEvents: "none",
        duration: reduced ? 0 : 0.6,
        ease: "power2.out",
        onComplete: () => setIsBooting(false),
      });
    });
    const release = bindHomeScroll();
    return () => { release(); ctx.revert(); };
  }, []);

  return (
    <main id="portfolio-home" ref={mainRef} className="relative">
      {/* PURE CSS LOADER - INSTANT BOOT */}

      {isBooting && (
        <div className="loader-wrapper">
          <div className="relative flex flex-col items-center">
            <svg
              viewBox="0 0 600 160"
              className="w-[80vw] max-w-xl overflow-visible"
            >
              <text
                x="50%"
                y="50%"
                dy=".32em"
                textAnchor="middle"
                className="loader-text-body font-headline font-bold text-[120px] uppercase tracking-[-0.05em]"
              >
                Habel
              </text>
              <text
                x="50%"
                y="50%"
                dy=".32em"
                dx="1.55em"
                textAnchor="middle"
                className="loader-text-dot font-headline font-bold text-[120px]"
              >
                .
              </text>
            </svg>
          </div>
        </div>
      )}

      <CustomCursor />
      <SectionHUD />

      <div className="bg-[#f9f8f5]">
        <section id="hero" className="min-h-screen">
          <Hero />
        </section>

        <section id="archive" className="relative h-screen">
          <div id="archive-window" className="absolute inset-0 isolate overflow-hidden bg-[#050505]">
            <div className="absolute top-12 left-12 z-20 pointer-events-none">
              <div className="text-metadata opacity-40">01 / The Archive</div>
              <h2 className="text-4xl font-headline font-bold text-white uppercase tracking-tighter">
                Spatial Shards
              </h2>
            </div>
            <ProjectMatrix />
          </div>
        </section>
      </div>

      <section id="narrative" className="min-h-screen">
        <StudioNarrative />
      </section>

      <section id="services" className="min-h-screen">
        <ServicesHover />
      </section>

      <Footer />
    </main>
  );
}
