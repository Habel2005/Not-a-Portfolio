"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useRef, useTransition, type ReactNode } from "react";
import { bindScroll, stopHomeScroll } from "./scroll-motion";
import { usePathname, useRouter } from "next/navigation";

type Origin = { link: HTMLElement; y: number };
type Navigation = {
  open: (path: string, link: HTMLElement) => void;
  ready: (page: HTMLElement, modal: boolean) => () => void;
};
const NavigationContext = createContext<Navigation | null>(null);
export function useNavigation() {
  return useContext(NavigationContext)!;
}

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(.2,.72,.16,1)";

// Measure each word independently so a wrapped source can settle on one line.
function words(element: HTMLElement) {
  const node = element.firstChild;
  if (!(node instanceof Text)) return [];
  const range = document.createRange();
  return Array.from(node.data.matchAll(/\S+/g), match => {
    range.setStart(node, match.index);
    range.setEnd(node, match.index + match[0].length);
    return { text: match[0], rect: range.getBoundingClientRect() };
  });
}

function moveTitle(heading: HTMLElement, label: HTMLElement, reverse: boolean, archive: boolean) {
  const source = words(label);
  const destination = words(heading);
  if (!source.length || source.length !== destination.length) return [];

  const duration = reverse ? 380 : archive ? 570 : 620;
  const style = getComputedStyle(heading);
  const scale = parseFloat(getComputedStyle(label).fontSize) / parseFloat(style.fontSize);
  const moving = destination.map(({ text, rect }, index) => {
    const word = document.createElement("span");
    word.textContent = text;
    word.setAttribute("aria-hidden", "true");
    Object.assign(word.style, {
      position: "fixed", top: "0", left: "0", fontFamily: style.fontFamily,
      fontSize: style.fontSize, fontWeight: style.fontWeight, letterSpacing: style.letterSpacing,
      lineHeight: "1", textTransform: style.textTransform, pointerEvents: "none",
      zIndex: 150, transformOrigin: "0 0",
    });
    document.body.append(word);
    const glyph = words(word)[0].rect;
    const start = source[index].rect;
    const dx = start.left - rect.left;
    const dy = start.top - rect.top;
    const at = (fraction: number, lift = 0) => {
      const size = 1 + fraction * (scale - 1);
      const x = rect.left + dx * fraction - glyph.left * size;
      const y = rect.top + dy * fraction - glyph.top * size - lift;
      return `translate(${x}px, ${y}px) scale(${size})`;
    };
    // When a line unwraps, clear the preceding words horizontally before rising.
    const unwrap = start.top > source[0].rect.top + 4 && rect.top === destination[0].rect.top;
    const bend = unwrap ? [{
      transform: `translate(${rect.left - glyph.left}px, ${rect.top + source[0].rect.height - glyph.top}px)`,
      color: "#c1ed00", offset: .65, easing: ease,
    }] : [];
    const animation = word.animate([
      { transform: at(1), color: "#c1ed00", offset: 0 },
      { transform: at(1), color: "#c1ed00", offset: .12, easing: ease },
      { transform: at(.82, 12), color: "#c1ed00", offset: .36, easing: ease },
      ...bend,
      { transform: at(.035), color: "#c1ed00", offset: .76, easing: ease },
      { transform: at(0), color: style.color },
    ], { duration, direction: reverse ? "reverse" : "normal", fill: "both" });
    animation.onfinish = animation.oncancel = () => word.remove();
    return animation;
  });
  const hidden = [label, heading].map(el => el.animate(
    { visibility: ["hidden", "hidden"] }, { duration }
  ));
  return [...moving, ...hidden];
}

function rowSurface(link: HTMLElement) {
  const row = link.getBoundingClientRect();
  return `inset(${Math.max(0, row.top)}px 0 ${Math.max(0, innerHeight - row.bottom)}px)`;
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const origin = useRef<Origin | null>(null);
  const outgoing = useRef<Animation[]>([]);
  const returning = useRef<Animation[]>([]);
  const busy = useRef(false);
  const [pending, start] = useTransition();

  const reset = useCallback(() => {
    outgoing.current.forEach(animation => animation.cancel());
    outgoing.current = [];
    busy.current = false;
  }, []);

  useLayoutEffect(() => {
    if (pending || path !== "/") return;
    reset();
    if (origin.current) {
      const { link, y } = origin.current;
      origin.current = null;
      if (link.isConnected) {
        window.scrollTo({ top: y, behavior: "instant" });
        link.focus({ preventScroll: true });
      }
    }
  }, [path, pending, reset]);

  const open = useCallback((href: string, link: HTMLElement) => {
    if (busy.current) return;
    reset();
    returning.current.forEach(animation => animation.cancel());
    stopHomeScroll();
    busy.current = true;
    origin.current = { link, y: scrollY };
    if (!reduced()) {
      const label = link.querySelector<HTMLElement>("[data-label]")!;
      outgoing.current.push(label.animate([
        { color: "#c1ed00" },
        { color: "#c1ed00", transform: "translateY(-6px)" },
      ], { duration: 240, easing: ease, fill: "forwards" }));
      link.parentElement?.querySelectorAll("[data-source]").forEach(other => {
        if (other !== link) outgoing.current.push(other.animate(
          { opacity: [1, 0.2] }, { duration: 180, fill: "forwards" }
        ));
      });
    }
    start(() => router.push(href, { scroll: false }));
  }, [router, reset]);

  const ready = useCallback((page: HTMLElement, modal: boolean) => {
    returning.current.forEach(animation => animation.cancel());
    returning.current = [];
    const heading = page.querySelector<HTMLElement>("h1")!;
    const home = modal ? document.getElementById("portfolio-home") : null;
    const link = home && (origin.current?.link ??
      home.querySelector<HTMLElement>(`[data-source][href="${location.pathname}"]`));
    if (link && !origin.current) origin.current = { link, y: scrollY };
    const label = link?.querySelector<HTMLElement>("[data-label]");
    const source = label?.offsetWidth && link?.getAttribute("href") === location.pathname;
    const archive = location.pathname.startsWith("/archive/");
    const animations: Animation[] = [];
    const root = document.documentElement;
    const preview = page.querySelector<HTMLElement>("[data-preview]");
    const overflow = root.style.overflow;
    if (home) {
      stopHomeScroll();
      home.inert = true;
      root.style.overflow = "hidden";
      page.focus({ preventScroll: true });
    }
    busy.current = false;
    if (!reduced() && source && label && link) {
      animations.push(...moveTitle(heading, label, false, archive));
      if (archive) {
        animations.push(page.animate(
          [{ clipPath: rowSurface(link), opacity: 0 }, { opacity: 1, offset: .13 }, { clipPath: "inset(0)", opacity: 1 }],
          { duration: 290, delay: 150, fill: "backwards", easing: "cubic-bezier(.55,0,.2,1)" }
        ));
        page.querySelectorAll(".archive-row, nav").forEach(row => animations.push(row.animate(
          { opacity: [0, 1], transform: ["translateY(18px)", "none"] },
          { duration: 275, delay: 310, easing: ease, fill: "backwards" }
        )));
      } else if (preview) {
        window.dispatchEvent(new CustomEvent("exhibit-align", { detail: preview.getBoundingClientRect() }));
        const phone = preview.querySelectorAll("img").length === 1 && preview.tagName !== "A";
        animations.push(page.animate({ opacity: [0, 1] },
          { duration: phone ? 190 : 140, delay: 380, fill: "backwards", easing: "ease-in-out" }));
        page.querySelectorAll("nav, [data-product] p, [data-product] h1 ~ div, [data-product] button").forEach(part => {
          animations.push(part.animate({ opacity: [0, 1] },
            { duration: 210, delay: 440, fill: "backwards" }));
        });
      }
    } else if (!reduced()) {
      animations.push(page.animate({ opacity: [.65, 1] }, { duration: 220, easing: ease }));
    }
    return () => {
      const visible = heading.getBoundingClientRect().bottom > 0;
      animations.forEach(animation => animation.cancel());
      if (!home) return;
      home.inert = false;
      root.style.overflow = overflow;
      if (location.pathname !== "/" || !label || !link || reduced()) return;
      if (visible && source) returning.current.push(...moveTitle(heading, label, true, archive));
      if (archive) {
        link.parentElement?.querySelectorAll("[data-source]").forEach(other => {
          if (other !== link) returning.current.push(other.animate(
            { opacity: [0, 1] }, { duration: 180, delay: 180, fill: "backwards" }
          ));
        });
        const surface = document.createElement("div");
        surface.className = "fixed inset-0 z-[100] bg-[#050505] pointer-events-none";
        document.body.append(surface);
        const collapse = surface.animate([
          { clipPath: "inset(0)", opacity: 1 },
          { clipPath: rowSurface(link), opacity: 0 },
        ], { duration: 320, easing: ease });
        collapse.onfinish = collapse.oncancel = () => surface.remove();
        returning.current.push(collapse);
      } else if (preview && visible) {
        const box = preview.getBoundingClientRect();
        const copy = preview.cloneNode(true) as HTMLElement;
        copy.setAttribute("aria-hidden", "true");
        copy.inert = true;
        Object.assign(copy.style, {
          position: "fixed", margin: "0", top: box.top + "px", left: box.left + "px",
          width: box.width + "px", height: box.height + "px", zIndex: 120,
        });
        document.body.append(copy);
        const fade = copy.animate({ opacity: [1, 0] }, { duration: 170 });
        fade.onfinish = fade.oncancel = () => copy.remove();
        returning.current.push(fade);
      }
    };
  }, []);

  return <NavigationContext.Provider value={{ open, ready }}>{children}</NavigationContext.Provider>;
}

export function Destination({ children, modal = false }: { children: ReactNode; modal?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const goBack = useReturn();
  const { ready } = useNavigation();
  useLayoutEffect(() => {
    const page = ref.current!;
    const cleanup = ready(page, modal);
    const motion = bindScroll(page.querySelector("main")!);
    return () => {
      motion.destroy();
      cleanup();
    };
  }, [ready, modal]);
  return (
    <div ref={ref} id={modal ? "modal-scroller" : undefined} tabIndex={-1}
      onKeyDown={event => { if (event.key === "Escape" && modal) goBack(); }}
      role={modal ? "dialog" : undefined} aria-modal={modal || undefined}
      aria-labelledby="detail-heading"
      className="fixed inset-0 z-[100] overflow-hidden bg-[#050505] outline-none [&_main]:overscroll-y-contain">
      {children}
    </div>
  );
}

export function useReturn() {
  const router = useRouter();
  return () => {
    if (document.getElementById("modal-scroller")) router.back();
    else router.replace(location.pathname.startsWith("/projects/") ? "/#archive" : "/#services");
  };
}
