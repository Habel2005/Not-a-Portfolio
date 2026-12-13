"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useNavigation } from "@/components/navigation";
import { alignExhibition } from "@/components/scroll-motion";
import Link from "next/link";
import type { exhibition } from "./exhibits/scene";
import { projects } from "./exhibits/projects";
import styles from "./project-matrix.module.css";

export function ProjectMatrix({ onLoaded }: { onLoaded?: () => void }) {
  const loaded = useRef(onLoaded);
  loaded.current = onLoaded;
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof exhibition> | null>(null);
  const keyboardSlide = useRef(false);
  const { open } = useNavigation();
  const pathname = usePathname();
  const [started, setStarted] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [active, setActive] = useState(-1);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // The pinned archive initially touches the viewport at its bottom edge.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio > 0) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.001 },
    );
    observer.observe(host.current!);
    const prepare = () => setStarted(true);
    const region = host.current!.parentElement!;
    region.addEventListener("focusin", prepare);
    return () => {
      observer.disconnect();
      region.removeEventListener("focusin", prepare);
    };
  }, []);

  const currentPath = useRef(pathname);
  currentPath.current = pathname;
  useEffect(() => {
    if (!started || fallback) return;
    let cancelled = false;
    let done = false;
    const ready = () => {
      if (!cancelled && !done) loaded.current?.();
      done = true;
    };
    const fail = () => {
      if (!cancelled) {
        setFallback(true);
        ready();
      }
    };
    import("./exhibits/scene")
      .then(({ exhibition }) => {
        if (cancelled) return;
        scene.current = exhibition(
          host.current!,
          ready,
          fail,
          setActive,
          setIndex,
          (i) => alignExhibition(() => scene.current?.open(i)),
          (i) => open("/projects/" + projects[i].id, host.current!.parentElement!.querySelectorAll("a")[i]),
        );
        scene.current.route(currentPath.current === "/");
      })
      .catch(fail);
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [open, fallback, started]);

  useEffect(() => {
    scene.current?.route(pathname === "/");
  }, [pathname]);

  useEffect(() => {
    if (keyboardSlide.current) {
      keyboardSlide.current = false;
      host.current?.parentElement
        ?.querySelector<HTMLAnchorElement>('a[data-current="true"]')
        ?.focus({ preventScroll: true });
    }
  }, [index]);

  return (
    <div
      className={styles.stage}
      aria-label="Project exhibition"
      role="region"
      inert={pathname !== "/"}
      onKeyDown={(e) => {
        if (fallback || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        if (e.currentTarget.hasAttribute("data-carousel")) {
          if (!projects[index + dir]) return;
          keyboardSlide.current = true;
          scene.current?.choose(index + dir);
        } else {
          const links = e.currentTarget.querySelectorAll("a");
          links[(active + dir + links.length) % links.length].focus();
        }
      }}
    >
      <div
        ref={host}
        aria-hidden="true"
        className="absolute inset-0 touch-pan-y cursor-none"
      />
      <nav
        aria-label="Projects"
        className={fallback ? styles.fallback : styles.links}
        aria-live="polite"
      >
        {projects.map((p, i) => (
          <Link
            key={p.id}
            href={"/projects/" + p.id}
            scroll={false}
            prefetch
            data-source
            className={styles.project}
            style={{ left: fallback ? undefined : p.center * 100 + "%" }}
            data-current={index === i}
            data-active={active === i}
            onFocus={(e) => {
              if (e.target.matches(":focus-visible")) scene.current?.focus(i);
            }}
            onBlur={() => scene.current?.focus(-1)}
            onMouseEnter={() => scene.current?.focus(i)}
            onMouseLeave={() => scene.current?.focus(-1)}
            onClick={(e) => {
              if (
                e.metaKey ||
                e.ctrlKey ||
                e.shiftKey ||
                e.altKey
              )
                return;
              e.preventDefault();
              const link = e.currentTarget;
              alignExhibition(() => {
                if (scene.current) scene.current.open(i);
                else open("/projects/" + p.id, link);
              });
            }}
          >
            <span data-label className="flex items-center gap-2 font-headline font-bold uppercase tracking-tighter">
              {p.name}
              <ArrowUpRight size={17} />
            </span>
            <span className="font-code uppercase">{p.category}</span>
          </Link>
        ))}
        {!fallback && (
          <div className={styles.controls}>
            <button
              aria-label="Previous project"
              disabled={!index}
              onClick={() => scene.current?.choose(index - 1)}
            >
              <ArrowLeft />
            </button>
            <span className="font-code text-[10px] tracking-widest">
              0{index + 1} / 04
            </span>
            <button
              aria-label="Next project"
              disabled={index === projects.length - 1}
              onClick={() => scene.current?.choose(index + 1)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </nav>
    </div>
  );
}
