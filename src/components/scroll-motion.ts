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

export function bindScroll(scroller: HTMLElement) {
  const home = scroller === document.documentElement;
  const surface = home ? window : scroller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  const value = { top: scroller.scrollTop };
  let target = value.top;
  let direction = 0;
  let idle = 0;
  let touching = false;
  let armed = false;
  let fineUntil = 0;
  let landing: gsap.core.Tween | undefined;

  const wheel = gsap.quickTo(value, "top", {
    duration: .26,
    // Start with a little velocity, accelerate briefly, then coast to a stop.
    ease: (t: number) => 1 - (1 - t) ** 3 * (1 + 2 * t),
    onUpdate: write,
  });

  function write() {
    scroller.scrollTop = value.top;
  }

  function cancel() {
    clearTimeout(idle);
    armed = false;
    landing?.kill();
    landing = undefined;
    if (wheel.tween.isActive()) wheel.tween.pause();
  }

  function moveTo(top: number, done?: () => void) {
    cancel();
    value.top = scroller.scrollTop;
    const end = gsap.utils.clamp(0, scroller.scrollHeight - scroller.clientHeight, top);
    const distance = Math.abs(end - value.top);
    function finish() {
      landing = undefined;
      scroller.scrollTop = end;
      ScrollTrigger.update();
      done?.();
    }
    if (reduced.matches || distance < 2) return finish();
    landing = gsap.to(value, {
      top: end, duration: Math.min(done ? .33 : .52, .24 + distance * .00085),
      ease: "power2.inOut", onUpdate: write, onComplete: finish,
    });
  }

  function backgroundLocked() {
    return home && document.documentElement.style.overflow === "hidden";
  }

  function schedule() {
    clearTimeout(idle);
    if (!armed || touching || (!home && !chapterLandings.has(scroller))) return;
    idle = window.setTimeout(() => {
      if (backgroundLocked()) return cancel();
      if (wheel.tween.isActive()) return schedule();
      armed = false;
      const resolve = home ? homeLanding : chapterLandings.get(scroller);
      const top = resolve?.(scroller.scrollTop, direction);
      if (top !== undefined) moveTo(top);
    }, 145);
  }

  function onWheel(event: WheelEvent) {
    if (reduced.matches || backgroundLocked()) return;
    if (event.defaultPrevented) return cancel();
    const { deltaY, deltaX, deltaMode } = event;
    if (!deltaY || event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(deltaX) > Math.abs(deltaY)) {
      cancel();
      return;
    }
    // Let nested editors and other independently scrollable surfaces consume their own input.
    for (const node of event.composedPath()) {
      if (node === scroller) break;
      if (node instanceof HTMLElement && node.scrollHeight > node.clientHeight &&
          /auto|scroll/.test(getComputedStyle(node).overflowY)) return cancel();
    }

    const sign = Math.sign(deltaY);
    if (landing || sign !== direction) cancel();
    direction = sign;
    armed = true;
    schedule();

    // Pixel-precise gestures already have OS momentum. Only smooth coarse wheel ticks.
    const now = performance.now();
    if (deltaMode === 0 && (deltaX || Math.abs(deltaY) < 50 || deltaY % 10 !== 0)) fineUntil = now + 250;
    if (now < fineUntil || !event.cancelable || deltaMode === 2) {
      if (wheel.tween.isActive()) wheel.tween.pause();
      return;
    }
    event.preventDefault();
    const current = scroller.scrollTop;
    const pixels = deltaMode === 1 ? deltaY * 16 : deltaY;
    const base = wheel.tween.isActive() ? target : current;
    const scale = chapterLandings.has(scroller) ? .76 : .9;
    target = gsap.utils.clamp(0, scroller.scrollHeight - scroller.clientHeight, base + pixels * scale);
    wheel(target, current);
  }

  let lastTop = value.top;
  function onScroll() {
    const top = scroller.scrollTop;
    if (armed && top !== lastTop) direction = Math.sign(top - lastTop);
    lastTop = top;
    if (armed) schedule();
  }

  surface.addEventListener("wheel", onWheel as EventListener, { signal: events.signal, passive: false });
  surface.addEventListener("scroll", onScroll, options);
  surface.addEventListener("touchstart", () => { cancel(); touching = true; }, options);
  surface.addEventListener("touchmove", () => { armed = !reduced.matches && !backgroundLocked(); }, options);
  function release() {
    touching = false;
    schedule();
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
      cancel();
      wheel.tween.kill();
      events.abort();
    },
  };
}
