import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Landing = (position: number, direction: number) => number | undefined;
export const chapterLandings = new WeakMap<HTMLElement, Landing>();

function homeLanding(position: number, direction: number) {
  const height = window.innerHeight;
  const archive = document.getElementById("archive")!;
  const revealEnd = position + archive.getBoundingClientRect().top;
  if (position < revealEnd) {
    if (direction > 0 && position >= revealEnd * .58) return revealEnd;
    if (direction < 0 && position <= revealEnd * .38) return 0;
    return;
  }

  for (const id of ["archive", "narrative", "services", "footer"]) {
    const section = document.getElementById(id)!.getBoundingClientRect();
    // Approach long sections at the edge we enter, leaving their interiors free.
    const offset = direction > 0 ? section.top : section.bottom - height;
    if (offset * direction > 0 && Math.abs(offset) < height * .23) return position + offset;
  }
}

let homeMotion: ReturnType<typeof bindScroll> | undefined;

export function bindHomeScroll() {
  const motion = bindScroll(document.documentElement);
  homeMotion = motion;
  return () => {
    motion.destroy();
    homeMotion = undefined;
  };
}

export function stopHomeScroll() {
  homeMotion?.cancel();
}

export function alignExhibition(open: () => void) {
  const offset = document.getElementById("archive")!.getBoundingClientRect().top;
  if (homeMotion) homeMotion.moveTo(window.scrollY + offset, open);
  else open();
}

export function scrollHomeTo(top: number, immediate = false) {
  if (homeMotion) homeMotion.moveTo(top, undefined, immediate);
  else window.scrollTo({ top, behavior: "instant" });
}

export function bindScroll(scroller: HTMLElement) {
  const home = scroller === document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  let direction = 0;
  let idle = 0;
  let touching = false;
  let armed = false;

  function backgroundLocked() {
    return home && document.documentElement.style.overflow === "hidden";
  }

  const lenis = new Lenis({
    wrapper: home ? window : scroller,
    content: scroller,
    // Read the live scroll extent as archive rows expand and pins refresh.
    naiveDimensions: true,
    autoRaf: false,
    smoothWheel: true,
    syncTouch: false,
    allowNestedScroll: true,
    lerp: .085,
    virtualScroll({ event, deltaY, deltaX }) {
      if (reduced.matches || backgroundLocked() || event.defaultPrevented) return false;
      if (event.type !== "wheel") return false;
      if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(deltaX) > Math.abs(deltaY)) return false;
      if (!deltaY) return false;
      // Shed remaining momentum immediately when the gesture reverses.
      const sign = Math.sign(deltaY);
      const remaining = lenis.targetScroll - lenis.animatedScroll;
      if (remaining * sign < 0) lenis.reset();
      direction = sign;
      armed = true;
      schedule();
      return true;
    },
  });

  function tick(seconds: number) {
    lenis.raf(seconds * 1000);
  }
  gsap.ticker.add(tick);
  lenis.on("scroll", () => {
    ScrollTrigger.update();
    if (armed && lenis.isScrolling === "native") {
      direction = lenis.direction;
      schedule();
    }
  });

  function cancel() {
    clearTimeout(idle);
    armed = false;
    lenis.reset();
  }

  function moveTo(top: number, done?: () => void, immediate = false) {
    cancel();
    const distance = Math.abs(top - scroller.scrollTop);
    lenis.scrollTo(top, {
      immediate: immediate || reduced.matches || distance < 2,
      duration: Math.min(done ? .33 : .52, .24 + distance * .00085),
      easing: gsap.parseEase("power2.inOut"),
      onComplete: () => {
        ScrollTrigger.update();
        done?.();
      },
    });
  }

  function settle() {
    if (!armed || touching || backgroundLocked()) return;
    // Let wheel inertia run out before evaluating the existing landing zones.
    if (Math.abs(lenis.targetScroll - lenis.animatedScroll) > 6) {
      idle = window.setTimeout(settle, 50);
      return;
    }
    armed = false;
    const resolve = home ? homeLanding : chapterLandings.get(scroller);
    const top = resolve?.(scroller.scrollTop, direction);
    if (top !== undefined) moveTo(top);
  }

  function schedule() {
    clearTimeout(idle);
    if (touching || (!home && !chapterLandings.has(scroller))) return;
    idle = window.setTimeout(settle, 145);
  }

  const surface = home ? window : scroller;
  // A browser focus change or history restore can move the native scroller mid-coast.
  surface.addEventListener("scroll", () => {
    if (lenis.isScrolling === "smooth" && Math.abs(lenis.actualScroll - lenis.animatedScroll) > 1) {
      cancel();
    }
  }, options);
  surface.addEventListener("touchstart", () => {
    cancel();
    touching = true;
  }, options);
  surface.addEventListener("touchmove", () => {
    armed = !reduced.matches && !backgroundLocked();
  }, options);
  function release() {
    touching = false;
    if (armed) schedule();
  }
  surface.addEventListener("touchend", release, options);
  surface.addEventListener("touchcancel", release, options);
  window.addEventListener("pointerdown", cancel, options);
  window.addEventListener("keydown", cancel, options);
  window.addEventListener("resize", cancel, options);
  window.addEventListener("popstate", cancel, options);
  document.addEventListener("visibilitychange", cancel, options);
  reduced.addEventListener("change", cancel, options);
  return {
    cancel, moveTo,
    destroy() {
      clearTimeout(idle);
      events.abort();
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
