"use client";

import { ProductIntro } from "./ProductIntro";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReturn } from "@/components/navigation";
import { useRouter } from "next/navigation";
import { X, Layers, Code2, Sparkles, Cpu, Sun, Moon, ArrowRight } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ZeroStudioPage() {
  const mainRef = useRef<HTMLElement>(null);
  const goBack = useReturn();
  const router = useRouter();

  // State for theme toggle (Defaults to true/dark for the WebGL aesthetic)
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Force GSAP to listen to the Modal Overlay for scroll logic
    const scrollerElement = mainRef.current;
    if (!scrollerElement) return;

    const ctx = gsap.context(() => {
      // Hero Reveal

      // Marquee animation
      gsap.to(".marquee-inner", {
        xPercent: -50,
        ease: "none",
        scrollTrigger: {
          trigger: ".marquee-container",
          scroller: scrollerElement,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });

      // Feature Cards Staggered Reveal
      gsap.fromTo('.feature-card',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".feature-grid",
            scroller: scrollerElement,
            start: "top 75%",
          }
        }
      );
      

    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className={isDark ? "dark" : ""}>
      
      {/* THE FIX: Navigation is now OUTSIDE the <main> tag.
        This prevents GSAP's transformations on <main> from breaking position: fixed.
        Added pointer-events handling so it hovers without blocking clicks.
      */}
      <nav className="fixed top-0 left-0 w-full px-6 py-4 md:px-12 md:py-6 flex justify-between items-center z-[100] mix-blend-difference text-white pointer-events-none">
        <button 
          onClick={() => goBack()}
          className="pointer-events-auto flex items-center gap-4 text-[10px] font-code uppercase tracking-[0.3em] hover:text-primary transition-colors group"
        >
          <X className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" /> 
          <span>Back</span>
        </button>
        
        <div className="pointer-events-auto flex items-center gap-12">

          <button 
            onClick={() => setIsDark(!isDark)}
            className="flex items-center justify-center w-8 h-8 rounded-full border border-white/20 hover:border-primary hover:text-primary transition-colors"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </nav>

      {/* The isolated scrolling container */}
      <main ref={mainRef} className="bg-[#f4f4f0] dark:bg-[#050505] text-[#050505] dark:text-[#ffffff] h-screen w-full overflow-y-auto overflow-x-hidden font-body selection:bg-primary selection:text-black transition-colors duration-700">
        
        <ProductIntro id="zero" />
        <p className="mx-auto max-w-screen-2xl border-t border-current/10 px-6 py-8 md:px-16 font-code text-xs leading-6 tracking-wide opacity-60">
          {['Three.js', 'WebGL', 'GLSL Shaders', 'GSAP', 'Vanilla HTML/JS', 'Math'].join("  ·  ")}
        </p>

        {/* 02. The Engine Room */}
        <section className="py-24 px-8 md:px-16 lg:px-24 max-w-screen-2xl mx-auto w-full border-t border-black/10 dark:border-white/10">
          <div className="flex items-center gap-6 mb-16">
            <div className="w-12 h-px bg-primary/40"></div>
            <h3 className="text-[10px] font-code opacity-40 uppercase tracking-[0.4em]">[02] THE_RENDER_PIPELINE</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-black/10 dark:bg-white/10 border border-black/10 dark:border-white/10 feature-grid">
            
            {/* GLSL Shader Engine */}
            <div className="feature-card bg-[#f4f4f0] dark:bg-[#050505] p-12 md:p-16 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
              <Code2 className="text-primary mb-12" size={32} />
              <h4 className="text-2xl font-headline font-bold uppercase tracking-tight mb-6 text-black dark:text-white">GLSL Fragment Shaders</h4>
              <div className="space-y-4">
                <p className="text-sm font-light text-black/60 dark:text-white/60 leading-relaxed">
                  A full-screen custom fragment shader utilizes domain-warped 4-octave simplex noise to create a living, dark fluid atmosphere that reacts instantly to mouse coordinates.
                </p>
                <div className="text-[10px] font-code text-primary/80 uppercase tracking-widest pt-4 border-t border-black/5 dark:border-white/5">
                  Performance: 60FPS Locked
                </div>
              </div>
            </div>

            {/* Three.js Geometry */}
            <div className="feature-card bg-[#f4f4f0] dark:bg-[#050505] p-12 md:p-16 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
              <Layers className="text-primary mb-12" size={32} />
              <h4 className="text-2xl font-headline font-bold uppercase tracking-tight mb-6 text-black dark:text-white">Dual-Scene WebGL</h4>
              <div className="space-y-4">
                <p className="text-sm font-light text-black/60 dark:text-white/60 leading-relaxed">
                  Engineered a complex dual-scene renderer combining an orthographic background with a perspective 3D overlay. Features a triple-layered wireframe TorusKnot utilizing varying p/q ratios.
                </p>
                <div className="text-[10px] font-code text-primary/80 uppercase tracking-widest pt-4 border-t border-black/5 dark:border-white/5">
                  Topology: Non-intersecting Curves
                </div>
              </div>
            </div>

            {/* GSAP Choreography */}
            <div className="feature-card bg-[#f4f4f0] dark:bg-[#050505] p-12 md:p-16 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
              <Sparkles className="text-primary mb-12" size={32} />
              <h4 className="text-2xl font-headline font-bold uppercase tracking-tight mb-6 text-black dark:text-white">Spatial Choreography</h4>
              <div className="space-y-4">
                <p className="text-sm font-light text-black/60 dark:text-white/60 leading-relaxed">
                  DOM elements are deeply bound to GSAP ScrollTriggers. Includes split-line text reveals (115% translateY masks), scroll-driven 3D card tilts, and a custom kinetic cursor.
                </p>
                <div className="text-[10px] font-code text-primary/80 uppercase tracking-widest pt-4 border-t border-black/5 dark:border-white/5">
                  Engine: GSAP Core + ScrollTrigger
                </div>
              </div>
            </div>

            {/* GPU Particle System */}
            <div className="feature-card bg-[#f4f4f0] dark:bg-[#050505] p-12 md:p-16 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors group">
              <Cpu className="text-primary mb-12" size={32} />
              <h4 className="text-2xl font-headline font-bold uppercase tracking-tight mb-6 text-black dark:text-white">GPU Particle Field</h4>
              <div className="space-y-4">
                <p className="text-sm font-light text-black/60 dark:text-white/60 leading-relaxed">
                  A 1,500-point particle field drifting through spatial coordinates. Mathematical calculations are offloaded to GPU buffers, ensuring strict cross-device performance without a heavy framework overhead.
                </p>
                <div className="text-[10px] font-code text-primary/80 uppercase tracking-widest pt-4 border-t border-black/5 dark:border-white/5">
                  Buffer: Float32Array Geometry
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 03. Infinite Marquee */}
        <section className="marquee-container py-32 overflow-hidden bg-primary text-black">
          <div className="marquee-inner flex whitespace-nowrap text-[8vw] font-headline font-bold uppercase tracking-tighter w-max">
            <span className="px-8 italic">Raw Computation •</span>
            <span className="px-8 italic">Raw Computation •</span>
            <span className="px-8 italic">Raw Computation •</span>
            <span className="px-8 italic">Raw Computation •</span>
            <span className="px-8 italic">Raw Computation •</span>
          </div>
        </section>

        04. Editorial Footer
        <footer className="py-32 px-8 md:px-16 lg:px-24 flex flex-col md:flex-row justify-between items-start md:items-center gap-12 bg-[#f4f4f0] dark:bg-[#050505] transition-colors duration-700">
          <div className="text-[10px] font-code opacity-40 uppercase tracking-[0.2em] font-bold">
            ENGINEERED BY HABEL • ZERO STUDIO
          </div>
          
          <button 
            onPointerEnter={() => router.prefetch("/projects/zentry")}
            onFocus={() => router.prefetch("/projects/zentry")}
            onClick={() => router.push("/projects/zentry", { scroll: false })}
            className="text-3xl md:text-[4vw] font-headline font-bold uppercase tracking-tighter hover:opacity-50 transition-opacity flex items-center gap-6 group relative"
          >
            <span className="text-[10px] font-code opacity-20 uppercase tracking-[0.4em] absolute -top-8 left-0">NEXT_PROJECT</span>
            <span>ZENTRY</span>
            <ArrowRight className="w-8 h-8 md:w-12 md:h-12 group-hover:translate-x-2 transition-transform" />
          </button>
        </footer>
      </main>
    </div>
  );
}