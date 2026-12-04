"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { exhibition, projects } from "./exhibits/scene";
import styles from "./project-matrix.module.css";

export function ProjectMatrix({ onLoaded }: { onLoaded?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof exhibition> | null>(null);
  const keyboardSlide = useRef(false);
  const loaded = useRef(onLoaded);
  loaded.current = onLoaded;
  const router = useRouter();
  const pathname = usePathname();
  const [fallback, setFallback] = useState(false);
  const [active, setActive] = useState(-1);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (fallback) return;
    let done = false;
    const ready = () => {
      if (!done) loaded.current?.();
      done = true;
    };
    const fail = () => {
      setFallback(true);
      ready();
    };
    try {
      scene.current = exhibition(
        host.current!,
        ready,
        fail,
        setActive,
        setIndex,
        (i) => router.push("/projects/" + projects[i].id, { scroll: false }),
      );
    } catch (error) {
      console.warn("Using archive links", error);
      fail();
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, [router, fallback]);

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
            prefetch={false}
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
                !scene.current ||
                e.metaKey ||
                e.ctrlKey ||
                e.shiftKey ||
                e.altKey
              )
                return;
              e.preventDefault();
              scene.current.open(i);
            }}
          >
            <span className="flex items-center gap-2 font-headline font-bold uppercase tracking-tighter">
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
