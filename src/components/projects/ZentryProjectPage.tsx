"use client";

import styles from "./zentry.module.css";
import { AdminShowcase, EngineeringDecisions } from "./ZentryJourney";
import { CallExhibit, traceCall } from "./CallExhibit";
import { ProductIntro } from "./ProductIntro";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { chapterLandings } from "@/components/scroll-motion";
import { useReturn } from "@/components/navigation";
import { useRouter } from "next/navigation";
import { X, Sun, Moon, ArrowRight, ShieldCheck } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ZentryProjectPage() {
  const mainRef = useRef<HTMLElement>(null);
  const archRef = useRef<HTMLElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const goBack = useReturn();
  const router = useRouter();

  const [isDark, setIsDark] = useState(true);

  useLayoutEffect(() => {
    const story = archRef.current!;
    const scroller = mainRef.current!;
    const panels = panelsRef.current!;
    const media = gsap.matchMedia();
    media.add("(min-width:1000px) and (min-height:700px) and (prefers-reduced-motion:no-preference)", () => {
      story.dataset.enhanced = "";
      const crossings: [number, number][] = [];
      const timeline: gsap.core.Timeline = gsap.timeline({ scrollTrigger: {
        trigger: story, scroller, start: "top top", end: "bottom bottom",
        scrub: .24, invalidateOnRefresh: true,
      }});
      const pan = "sine.inOut";
      timeline.to(panels, { xPercent: -100, duration: 1, ease: pan });
      crossings.push([0,timeline.duration()]);
      traceCall(timeline, story.querySelector("[data-exhibit]")!);
      timeline.to(panels, { xPercent: -200, duration: 1, ease: pan }, "+=.5");
      crossings.push([timeline.duration()-1,timeline.duration()]);
      timeline.from(story.querySelectorAll("[data-decision]"), {
        y: 22, opacity: .2, duration: .55, stagger: .16,
      }, "-=.55");
      timeline.fromTo(story.querySelectorAll("[data-choice]"), {
        strokeDasharray: 1, strokeDashoffset: 1,
      }, { strokeDashoffset: 0, stagger: .15, duration: .55 }, "-=.85");
      // Land only on the two panel crossings. The call itself is continuously scrubbed.
      chapterLandings.set(scroller, (position, direction) => {
        const { start, end } = timeline.scrollTrigger!;
        const pixelsPerSecond = (end - start) / timeline.duration();
        const time = (position - start) / pixelsPerSecond;
        for (const [from, to] of crossings) {
          if (time <= from || time >= to) continue;
          const midpoint = (from + to) / 2;
          if (direction > 0 && time >= midpoint) return start + to * pixelsPerSecond;
          if (direction < 0 && time <= midpoint) return start + from * pixelsPerSecond;
        }
      });
      return () => {
        chapterLandings.delete(scroller);
        delete story.dataset.enhanced;
      };
    });
    return () => media.revert();
  }, []);

  return (
    <div className={isDark ? "dark" : ""}>

      <nav className="fixed top-0 left-0 w-full px-6 py-4 md:px-12 md:py-6 flex justify-between items-center z-[100] mix-blend-difference text-white pointer-events-none">
        <button onClick={() => goBack()} className="pointer-events-auto flex items-center gap-4 text-[10px] font-code uppercase tracking-[0.3em] hover:text-primary transition-colors group">
          <X className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
          <span>Back</span>
        </button>

        <div className="pointer-events-auto flex items-center gap-12">

          <button aria-label="Toggle theme" onClick={() => setIsDark(!isDark)} className="flex items-center justify-center w-8 h-8 rounded-full border border-white/20 hover:border-primary hover:text-primary transition-colors">
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </nav>

      <main tabIndex={0} aria-label="Zentry case study" ref={mainRef} className="bg-[#f4f4f0] dark:bg-[#050505] text-[#050505] dark:text-[#ffffff] h-[100dvh] overscroll-y-contain w-full overflow-y-auto overflow-x-hidden font-body selection:bg-primary selection:text-black transition-colors duration-700">

        <ProductIntro id="zentry" />
        <p className="mx-auto max-w-screen-2xl border-t border-current/10 px-6 py-8 md:px-16 font-code text-xs leading-6 tracking-wide opacity-60">
          {['RTX 3080 Ti', 'Twilio Gateway', 'Phi-4 Mini', 'Faster-Whisper', 'ChromaDB', 'Piper TTS'].join("  ·  ")}
        </p>

        <section ref={archRef} className={styles.story}>
          <div className={styles.sticky}>
          <div ref={panelsRef} className={styles.panels}>
            <div className={styles.context}>
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '40px 40px' }} />
              <div className="max-w-6xl w-full flex flex-col gap-12 z-10">
                <div className="thesis-text flex items-center gap-4 text-primary opacity-80">
                  <ShieldCheck size={20} />
                  <span className="text-[10px] font-code tracking-[0.3em] uppercase">The Engineering Context</span>
                </div>
                <div className="flex flex-col gap-8 text-2xl md:text-4xl lg:text-5xl font-light leading-[1.2] tracking-tight">
                  <p className="thesis-text text-black/90 dark:text-white/90">
                    During admission season, institutions answer the same questions repeatedly. Callers may have to navigate phone menus or download an app to get an answer.
                  </p>
                  <p className="thesis-text text-black/90 dark:text-white/90">
                    For a Malayalam speaker, a text interface in another language adds a barrier. <span className="text-primary italic font-normal">Users just want to make a phone call.</span>
                  </p>
                  <p className="thesis-text text-xl md:text-2xl font-code tracking-widest uppercase text-primary/70 mt-8 border-l-2 border-primary pl-6 py-2">
                    Twilio connects an ordinary phone call to local speech recognition, translation and reasoning on an RTX 3080 Ti.
                  </p>
                </div>
              </div>
            </div>

            <CallExhibit />
            <EngineeringDecisions />
          </div>
          </div>
        </section>
        <AdminShowcase />

        {/* 04. Editorial Footer */}
        <footer className="py-32 px-8 md:px-16 lg:px-24 border-t border-black/10 dark:border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-12 bg-[#f4f4f0] dark:bg-[#050505] transition-colors duration-700">
          <div className="text-[10px] font-code opacity-40 uppercase tracking-[0.3em] font-bold">
            ENGINEERED BY HABEL • ZENTRY
          </div>
          <button
            onPointerEnter={() => router.prefetch("/projects/kolo")}
            onFocus={() => router.prefetch("/projects/kolo")}
            onClick={() => router.push("/projects/kolo", { scroll: false })}
            className="text-3xl md:text-[4vw] font-headline font-bold uppercase tracking-tighter hover:opacity-50 transition-opacity flex items-center gap-6 group relative"
          >
            <span className="text-[10px] font-code opacity-20 uppercase tracking-[0.4em] absolute -top-8 left-0">NEXT_PROJECT</span>
            <span>KOLO APP</span>
            <ArrowRight className="w-8 h-8 md:w-12 md:h-12 group-hover:translate-x-2 transition-transform" />
          </button>
        </footer>
      </main>
    </div>
  );
}