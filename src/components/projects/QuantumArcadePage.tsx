"use client";

import { ProductIntro } from "./ProductIntro";

import { useState } from "react";
import { useReturn } from "@/components/navigation";
import { useRouter } from "next/navigation";
import { X, Sun, Moon, ArrowRight } from "lucide-react";

const arcade = "https://habel2005.github.io/the_hand/";
const games = [
  ["Hand Battle Arena", "hand", "the_hand", "An articulated 3D hand moves between rock, paper and scissors. Choose a gesture and compete round by round against the computer."],
  ["Asteroid Evasion", "space", "space", "Steer through randomly spawning asteroids and reach planets to restore health. Bounding-sphere collisions govern each encounter."],
  ["Rocket Collector", "arcadev2", "arcadev2", "Collect energy against the clock and dodge moving obstacles as the difficulty rises, using keyboard or touch controls."],
  ["Void Runner", "voidrunner", "void_runner", "Flip gravity to clear randomized obstacles, build combos and survive an accelerating course with particles and synthesized sound."],
];

export default function QuantumArcadePage() {
  const goBack = useReturn();
  const router = useRouter();

  // State for theme toggle (Defaults to true/dark for the WebGL aesthetic)
  const [isDark, setIsDark] = useState(true);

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
      <main className="bg-[#f4f4f0] dark:bg-[#050505] text-[#050505] dark:text-[#ffffff] h-screen w-full overflow-y-auto overflow-x-hidden font-body selection:bg-primary selection:text-black transition-colors duration-700">
        
        <ProductIntro id="quantum-arcade" />
        <section className="mx-auto max-w-6xl border-t border-current/20 px-6 py-12 md:px-12">
          <h2 className="max-w-3xl font-headline text-4xl font-bold tracking-tight md:text-6xl">An exploration of interactive worlds.</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed">Quantum Arcade brings together independently playable browser games, experimenting with skeletal animation, real-time 3D environments, gravity-based mechanics and procedural 2D graphics.</p>
          <h3 className="mt-8 font-headline text-2xl font-bold">Built with</h3>
          <dl className="my-4 grid gap-4 border-y border-current/20 py-5 sm:grid-cols-2 lg:grid-cols-3">
            {[["Three.js & WebGL","Real-time 3D rendering","threedotjs"],["Canvas API","2D game rendering"],["JavaScript","Game logic and mechanics"],["GLTF / GLB","3D models and skeletal rigs"],["Web Audio API","Synthesized game sound effects"],["HTML & CSS","Arcade interface and HUD design"]].map(([name, purpose, icon]) => (
              <div key={name}><dt className="flex items-center gap-2 font-semibold">{icon && <img src={`/tech/${icon}.svg`} width="18" height="18" alt="" className="dark:invert" />}{name}</dt><dd className="text-sm leading-6 opacity-80">{purpose}</dd></div>
            ))}
          </dl>
          <h3 className="mb-5 mt-10 font-headline text-3xl font-bold">Inside the arcade</h3>
          <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            {games.map(([name, image, path, description], index) => (
              <article key={path} className={index === 0 ? "lg:row-span-3" : "grid items-start gap-4 border-t border-current/20 pt-4 sm:grid-cols-[.8fr_1fr]"}>
                <img src={`/projects/quantum-arcade/${image}.webp`} alt={`${name} gameplay`} loading="lazy" className="w-full bg-[#111018] object-contain" />
                <div className={index === 0 ? "mt-4" : ""}>
                  <h4 className={`font-headline font-bold tracking-tight ${index === 0 ? "text-4xl" : "text-2xl"}`}>{name}</h4>
                  <p className="my-2 max-w-prose leading-6">{description}</p>
                  <a href={arcade + path + ".html"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-current py-1 font-medium" aria-label={`Play ${name}`}>Play game <ArrowRight size={15} /></a>
                </div>
              </article>
            ))}
          </div>
          <a className="my-7 inline-flex items-center gap-3 underline underline-offset-4" href={arcade+"arcade.html"} target="_blank" rel="noopener noreferrer"><img alt="" width="48" src="/projects/quantum-arcade/arcade_classic.webp" loading="lazy" />Play Classic Rocket Collector</a>
          <aside className="max-w-3xl border-l-2 border-[#ce6141] pl-5">
            <h3 className="font-headline text-lg font-bold">Behind the implementation</h3>
            <p className="mt-2 leading-6">Three.js renders the spatial 3D games, while the Canvas API powers the lightweight 2D games. Hand Battle Arena manipulates the bones of rigged hand models to interpolate gestures. Each game handles its own movement, collisions, scoring and game state.</p>
          </aside>
        </section>

        <footer className="py-32 px-8 md:px-16 lg:px-24 flex flex-col md:flex-row justify-between items-start md:items-center gap-12 bg-[#f4f4f0] dark:bg-[#050505] transition-colors duration-700">
          <div className="text-[10px] font-code opacity-40 uppercase tracking-[0.2em] font-bold">
            ENGINEERED BY HABEL • QUANTUM ARCADE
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