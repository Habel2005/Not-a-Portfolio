"use client";

import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Binary,
  Database,
  Languages,
  Plane,
  ArrowRight,
  Orbit,
} from "lucide-react";
import styles from "./narrative.module.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const TECH_DATA = {
  "AI & ML": ["Llama.cpp", "Faster-Whisper", "IndicTrans2", "ChromaDB"],
  "Web Development": [
    "Next.js",
    "React",
    "TypeScript",
    "Three.js",
    "WebGL",
    "GSAP",
  ],
  "Mobile Development": ["Flutter", "Dart", "Kotlin", "Android SDK"],
  "Backend & Tools": [
    "Python",
    "FastAPI",
    "Node.js",
    "Docker",
    "Firebase",
    "Supabase",
    "Twilio",
  ],
};
type TechCategory = keyof typeof TECH_DATA;

const symbols: Record<string, typeof Binary> = {
  "Llama.cpp": Binary,
  "Faster-Whisper": AudioLines,
  IndicTrans2: Languages,
  ChromaDB: Database,
};

function TechMark({ name }: { name: string }) {
  const Icon = symbols[name];
  if (Icon) return <Icon aria-hidden size={24} strokeWidth={1.6} />;
  const slug = name.toLowerCase().replace(".", "dot").replace(" sdk", "");
  return (
    <span
      aria-hidden
      className={styles.mark}
      style={{ maskImage: `url(/tech/${slug}.svg)` }}
    />
  );
}

function Interest({ flight = false }: { flight?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const play = () => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      setPlaying(true);
  };
  return (
    <button
      type="button"
      className={styles.interest}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") play();
      }}
      onClick={play}
      onFocus={play}
    >
      {flight ? "Aviation" : "Cosmology"}
      {playing && (
        <span
          aria-hidden
          className={flight ? styles.flight : styles.orbit}
          onAnimationEnd={() => setPlaying(false)}
        >
          {flight ? (
            <Plane size={22} fill="currentColor" />
          ) : (
            <Orbit size={46} strokeWidth={1} />
          )}
        </span>
      )}
    </button>
  );
}

export function StudioNarrative() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<TechCategory>("AI & ML");

  useEffect(() => {
    const ctx = gsap.context(() => {
      // ==========================================
      // ANIMATION 1: The Scrubbed Depth Entrance
      // Matches the scrollbar exactly. Reversible.
      // ==========================================
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const introTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#panel-1",
            start: "top 90%", // Starts when top of panel hits 90% down the screen
            end: "center center", // Ends exactly when panel is centered
            scrub: 1.5, // Smooth scrubbing, fully reversible
          },
        });

        // Left Text: Slides right, scales up, removes blur
        introTl.fromTo(
          ".slide-me",
          { x: "-40vw", scale: 0.6, filter: "blur(12px)", opacity: 0 },
          {
            x: 0,
            scale: 1,
            filter: "blur(0px)",
            opacity: 1,
            ease: "power1.out",
          },
          0,
        );

        // Right Text: Slides left, scales up, removes blur
        introTl.fromTo(
          ".slide-myself",
          { x: "40vw", scale: 0.6, filter: "blur(12px)", opacity: 0 },
          {
            x: 0,
            scale: 1,
            filter: "blur(0px)",
            opacity: 1,
            ease: "power1.out",
          },
          0,
        );

        // Foreground Card (Fast Parallax) - Starts lower, moves faster
        introTl.fromTo(
          ".card-parallax",
          { y: "25vh", rotation: -12, opacity: 0 },
          { y: 0, rotation: -4, opacity: 1, ease: "power2.out" },
          0,
        );

        // Background Bio (Slow Parallax) - Starts slightly lower
        introTl.fromTo(
          ".bio-parallax",
          { y: "10vh", opacity: 0 },
          { y: 0, opacity: 1, ease: "power1.out" },
          0,
        );

        // ==========================================
        // ANIMATION 2: The 3D Horizontal Track Slide
        // ==========================================
      });
      mm.add("(min-width: 1024px)", () => {
        const trackTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top", // Pins exactly at the top
            end: "+=200%", // Controls how long you scroll to slide across
            pin: true,
            scrub: 1,
          },
        });

        // Slide the whole track left
        trackTl.to(
          trackRef.current,
          {
            xPercent: -50,
            ease: "none",
          },
          0,
        );

        // Z-Space Reveal for Terminal: Scales up from background as it slides in
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          trackTl.fromTo(
            terminalRef.current,
            { scale: 0.8, rotateY: 15, opacity: 0.5 },
            { scale: 1, rotateY: 0, opacity: 1, ease: "power2.out" },
            0.2, // Starts slightly after the slide begins
          );
      });

      // ==========================================
      // ANIMATION 3: The Velocity Pendulum Physics
      // ==========================================
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rotate = gsap.quickSetter(
          sectionRef.current!.querySelector(".card-swing"),
          "rotation",
          "deg",
        );
        let angle = 0;
        let velocity = 0;
        const tick = (_time: number, delta: number) => {
          const step = Math.min(delta / (1000 / 60), 3);
          velocity -= Math.sin((angle * Math.PI) / 180) * 0.12 * step;
          velocity *= Math.pow(0.97, step);
          angle += velocity * step;
          rotate(angle);
        };
        const stop = () => gsap.ticker.remove(tick);
        ScrollTrigger.create({
          trigger: sectionRef.current,
          onToggle(self) {
            if (self.isActive) gsap.ticker.add(tick);
            else stop();
          },
          onUpdate(self) {
            const elapsed = Math.min(gsap.ticker.deltaRatio(), 3);
            velocity +=
              gsap.utils.clamp(-4, 4, self.getVelocity() * 0.00015) * elapsed;
          },
        });
        return stop;
      });
      return () => mm.revert();
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-transparent"
    >
      {/* THE TRACK: Holds both full-screen panels.
        Mobile: Flex-col, natural vertical scroll.
        Desktop: Flex-row, 200vw width for horizontal scroll.
      */}
      <div
        ref={trackRef}
        className="flex flex-col lg:flex-row w-full lg:w-[200vw] will-change-transform"
      >
        {/* =========================================
            PANEL 1: ME & MYSELF (Tight Collage Layout)
            ========================================= */}
        <div id="panel-1" className="relative w-full lg:w-[100vw] min-h-screen lg:h-screen flex flex-col items-center justify-center px-6 md:px-16 py-32 lg:py-0">

          {/* Top Label */}
          <div className="absolute top-12 left-6 lg:top-24 lg:left-12 text-metadata uppercase opacity-40 font-code tracking-[0.2em] slide-me hidden sm:block">
            02 / Journey
          </div>

          {/* The Centered Cinematic Text Container */}
          <div className="relative w-full max-w-5xl flex flex-col md:flex-row justify-center items-center z-10 select-none mb-16 lg:mb-0">

            <h2 className="slide-me text-[24vw] md:text-[14vw] font-headline font-bold leading-[0.8] uppercase tracking-tighter z-10 drop-shadow-2xl text-foreground">
              ME &
            </h2>

            <h2 className="slide-myself text-[24vw] md:text-[14vw] font-headline font-bold leading-[0.8] uppercase tracking-tighter text-primary italic z-20 md:-ml-8 md:mt-24 drop-shadow-2xl">
              MYSELF.
            </h2>

          </div>

          {/* Overlay Layout
            Mobile: Relative flow (flex-col).
            Desktop: Absolute overlay (inset-0).
          */}
          <div className="w-full lg:absolute lg:inset-0 lg:max-w-6xl mx-auto flex flex-col-reverse md:flex-row items-center md:items-end justify-between lg:justify-center pointer-events-none gap-16 lg:gap-0 z-20 mt-12 lg:mt-0">

            {/* The Pinned Card - Overlaps bottom left */}
            <div className="card-parallax relative lg:absolute lg:bottom-[10%] lg:left-[10%] pointer-events-auto z-30 w-full max-w-[280px] self-start md:self-auto ml-4 md:ml-0">
              <div
                className="card-swing will-change-transform"
                style={{ transformOrigin: "50% -8px" }} // Anchors exactly at the red pin
              >
                <div className="bg-white text-void-black p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-black/5 w-full">
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-red-600 rounded-full shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.4),2px_2px_4px_rgba(255,255,255,0.3)] z-20" />

                  <div className="text-[9px] font-code text-blend-violet mb-4 uppercase tracking-[0.3em] opacity-40">
                    Some Extra Stuff
                  </div>

                  <h5 className="text-xl md:text-2xl font-headline font-bold uppercase leading-none mb-3 tracking-tighter">
                    <Interest flight /> & <br /> <Interest />
                  </h5>

                  <p className="text-[9px] md:text-[10px] opacity-60 uppercase leading-relaxed font-code tracking-tighter mb-6">
                    Drawn to flight systems, black holes, late night sky watching & endless curiosity.
                  </p>

                  <div className="pt-4 border-t border-black/10 flex justify-between items-center text-black/40 text-[9px] font-code">
                    <div tabIndex={0} className="relative group cursor-help">
                      <span>FUN FACT: A BLACK HOLE CAN TAKE ABOUT 10<sup>67</sup> YEARS TO DIE.</span>
                      <div className="absolute left-0 bottom-6 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-focus:opacity-100 group-focus:scale-100 transition-all duration-300 z-50">
                        <div className="bg-[#050505] text-white p-3 rounded shadow-2xl w-[200px]">
                          <p className="text-[14px] leading-none font-code tracking-tighter break-all">
                            10<sup>67</sup>={Array.from({ length: 68 }).map((_, i) => (
                              <span
                                key={i}
                                className="inline-block opacity-0 group-hover:animate-zeroReveal group-focus:opacity-100 motion-reduce:opacity-100"
                                style={{
                                  animationDelay: `${i * 0.02}s`,
                                }}
                              >
                                {i === 0 ? "1" : "0"}
                              </span>
                            ))}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* The Bio Narrative - Overlaps bottom right */}
            <div className="bio-parallax relative lg:absolute lg:bottom-[15%] lg:right-[10%] w-full md:w-[60%] lg:w-[35%] pointer-events-auto z-20 self-end md:self-auto pr-4 md:pr-0">
              <p className="text-xl md:text-2xl font-body leading-snug opacity-70 border-l border-primary/50 pl-6 backdrop-blur-sm bg-background/30 p-4 rounded-xl">
                My journey started with tinkering in Linux environments and
                building cat games on Scratch. Today, I architect self-hosted AI
                infrastructure and engineer native applications.
              </p>
            </div>
          </div>
        </div>

        {/* =========================================
            PANEL 2: THE TERMINAL OS
            ========================================= */}
        <div className="relative w-full lg:w-[100vw] min-h-screen flex items-center px-6 md:px-12 lg:px-[9vw] py-20 lg:py-0 border-t lg:border-t-0 lg:border-l border-foreground/5">
          <div className="w-full max-w-screen-xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-16 items-center">
              {/* Left Column: Interactive Categories */}
              <div className="col-span-1 lg:col-span-5 space-y-6 md:space-y-8 z-10">
                <div className="text-metadata uppercase opacity-40 font-code tracking-[0.2em]">
                  The Arsenal
                </div>
                <h4 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold uppercase tracking-tight leading-[0.9]">
                  Tools I <br className="hidden md:block" />
                  <span className="text-primary italic">Know</span>.
                </h4>

                <div className={styles.categories}>
                  {(Object.keys(TECH_DATA) as TechCategory[]).map(
                    (category, idx) => (
                      <button
                        key={category}
                        aria-pressed={activeCategory === category}
                        aria-controls="tools-output"
                        onClick={() => setActiveCategory(category)}
                        className="font-headline"
                      >
                        <span className="font-code">0{idx + 1}</span>
                        {category}
                        <ArrowRight size={18} aria-hidden />
                      </button>
                    ),
                  )}
                </div>
              </div>
              <div className="lg:col-span-7 min-w-0 perspective-[1000px]">
                <div
                  ref={terminalRef}
                  className={styles.terminal + " font-code"}
                >
                  <div className={styles.bar}>
                    <span aria-hidden className={styles.lights} />
                    habel@system:~/tools
                  </div>
                  <div id="tools-output" aria-live="polite" aria-atomic="true">
                    <div className={styles.path}>
                      <span aria-hidden>~/</span>
                      {activeCategory}
                      <i aria-hidden />
                    </div>
                    <ul
                      key={activeCategory}
                      className={styles.list}
                      data-count={TECH_DATA[activeCategory].length}
                    >
                      {TECH_DATA[activeCategory].map((name, index) => (
                        <li
                          key={name}
                          style={{ animationDelay: index * 38 + "ms" }}
                        >
                          <TechMark name={name} />
                          {name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
