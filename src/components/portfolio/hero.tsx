"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Pencil, RotateCcw } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TopoCanvas } from "./topo-background";
import styles from "./hero.module.css";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const defaults = {
  design: "DESIGN",
  code: "CODE",
  quote:
    "Elevating visual identities through high-fashion aesthetics and cinematic precision.",
  accent: "#bde600",
  strength: 1,
  density: 13,
};

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const baseline = useRef<HTMLSpanElement>(null);
  const clip = useRef<SVGTextElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState(false);
  const [content, setContent] = useState(defaults);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(false), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-word]", {
        yPercent: 85,
        opacity: 0,
        duration: 1.35,
        stagger: 0.105,
        ease: "expo.out",
      });
      for (const [target, y] of [
        ["[data-name]", -250],
        ["[data-code]", 350],
      ] as const) {
        gsap.to(target, {
          y,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    });
    return () => mm.revert();
  }, []);

  // Font loading and responsive type both change the HTML baseline.
  useEffect(() => {
    const marker = baseline.current!;
    const align = () =>
      clip.current?.setAttribute("y", String(marker.offsetTop));
    const observer = new ResizeObserver(align);
    observer.observe(marker.parentElement!);
    document.fonts.addEventListener("loadingdone", align);
    align();
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", align);
    };
  }, [content.code]);

  const close = () => {
    setEditing(false);
    setToast(false);
    toggle.current?.focus({ preventScroll: true });
  };
  const focus = (key: string) => {
    if (editing)
      root.current
        ?.querySelector<HTMLInputElement>("#edit-" + key)
        ?.focus({ preventScroll: true });
  };
  return (
    <section
      ref={root}
      className={styles.hero}
      data-editing={editing}
      style={{ "--ink": content.accent } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "Escape" && editing) close();
      }}
    >
      <TopoCanvas settings={content} videoRef={video} />
      <div
        id="hero-inner-content"
        className="relative h-full flex flex-col justify-center px-6 md:px-12"
      >
        <div className={styles.composition}>
          <div className="text-metadata text-[10px] md:text-xs mb-6 md:mb-8 text-center lg:text-left">
            Hey, welcome to my portfolio
          </div>
          <h1 className={styles.title + " font-headline"}>
            <span
              data-name
              className={styles.line}
              onClick={() => editing && setToast(true)}
            >
              <span data-word>Habel</span>
            </span>
            <span
              className={styles.design + " " + styles.line}
              onClick={() => focus("design")}
            >
              <span
                data-word
                style={{
                  fontSize:
                    Math.min(1, 6 / Math.max(1, content.design.length)) + "em",
                }}
              >
                {content.design}
                <span aria-hidden="true" className={styles.cross}>
                  +
                </span>
              </span>
            </span>
            <span
              data-code
              className={styles.line + " " + styles.code}
              onClick={() => focus("code")}
            >
              <span
                data-word
                className={styles.glyphs}
                style={{
                  fontSize:
                    Math.min(1, 5 / Math.max(1, content.code.length)) + "em",
                }}
              >
                {content.code}
                <span
                  ref={baseline}
                  className="inline-block w-0 h-0"
                  aria-hidden="true"
                />
                <svg
                  aria-hidden="true"
                  width="0"
                  height="0"
                  className="absolute"
                >
                  <defs>
                    <clipPath id="hero-code">
                      <text ref={clip} x="0">
                        {content.code}
                      </text>
                    </clipPath>
                  </defs>
                </svg>
                <span hidden aria-hidden="true" className={styles.aperture}>
                  <video
                    ref={video}
                    preload="none"
                    loop
                    muted
                    playsInline
                    src="/lib/hack.mp4"
                  />
                </span>
              </span>
            </span>
          </h1>
          {toast && (
            <span role="status" className={styles.toast}>
              Nice try, but you can't change mE!
            </span>
          )}
        </div>
        <div className={styles.meta + " font-code"}>
          <p
            onClick={() => focus("quote")}
            className="max-w-[65%] md:max-w-xs text-[10px] sm:text-xs md:text-sm leading-relaxed tracking-[.08em] opacity-70 break-words"
          >
            {content.quote}
          </p>
          <button
            ref={toggle}
            type="button"
            aria-label={editing ? "Finish editing" : "Customize hero"}
            aria-expanded={editing}
            className={styles.toggle}
            onClick={() => (editing ? close() : setEditing(true))}
          >
            {editing ? <Check size={18} /> : <Pencil size={16} />}
          </button>
        </div>
        {editing && (
          <form
            aria-label="Customize hero"
            className={styles.panel + " font-code"}
            onSubmit={(e) => {
              e.preventDefault();
              close();
            }}
          >
            <div className="flex gap-3">
              {(["design", "code"] as const).map((key) => (
                <label key={key} className="min-w-0 flex-1">
                  {key}
                  <input
                    id={"edit-" + key}
                    maxLength={12}
                    value={content[key]}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        [key]: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <label>
              Quote
              <textarea
                id="edit-quote"
                rows={3}
                maxLength={145}
                value={content.quote}
                onChange={(e) =>
                  setContent({ ...content, quote: e.target.value })
                }
              />
            </label>
            <label className={styles.row}>
              Accent
              <input
                type="color"
                value={content.accent}
                onChange={(e) =>
                  setContent({ ...content, accent: e.target.value })
                }
              />
            </label>
            <label className={styles.row}>
              Distortion
              <input
                type="range"
                min="0"
                max="2"
                step=".05"
                value={content.strength}
                onChange={(e) =>
                  setContent({ ...content, strength: e.target.valueAsNumber })
                }
              />
            </label>
            <label className={styles.row}>
              Contours
              <input
                type="range"
                min="5"
                max="24"
                value={content.density}
                onChange={(e) =>
                  setContent({ ...content, density: e.target.valueAsNumber })
                }
              />
            </label>
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setContent(defaults)}
                className="flex items-center gap-2"
              >
                <RotateCcw size={14} />
                Reset
              </button>
              <button className="bg-black text-white px-4 py-2">Done</button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
