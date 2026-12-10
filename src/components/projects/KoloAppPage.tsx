"use client";

import { ProductIntro } from "./ProductIntro";

import { useRef, useState } from "react";
import { X, Cpu, ShieldCheck, Sun, Moon, ArrowRight } from "lucide-react";
import { useReturn } from "@/components/navigation";
import { useRouter } from "next/navigation";

export default function KoloAppPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const goBack = useReturn();
  const router = useRouter();

  // State for theme toggle (Defaults to true/dark for Kolo's native aesthetic)
  const [isDark, setIsDark] = useState(true);

  return (
    <div className={isDark ? "dark" : ""}>
              
        {/* Editorial Navigation */}
        <nav className="fixed top-0 left-0 w-full px-6 py-4 md:px-12 md:py-6 flex justify-between items-center z-50 mix-blend-difference text-white">
          <button
            onClick={() => goBack()}
            className="flex items-center gap-4 text-[10px] font-code uppercase tracking-[0.3em] hover:text-primary transition-colors group pointer-events-auto"
          >
            <X className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
            <span>Back</span>
          </button>
          
          <div className="flex items-center gap-12">

            {/* Theme Toggle Button */}
            <button 
              onClick={() => setIsDark(!isDark)}
              className="flex items-center pointer-events-auto justify-center w-8 h-8 rounded-full border border-white/20 hover:border-primary hover:text-primary transition-colors"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </nav>
        
      <main ref={containerRef} className="bg-[#f9f8f5] dark:bg-[#020813] text-[#050505] dark:text-[#F0F4F8] h-screen w-full overflow-y-auto font-body selection:bg-primary selection:text-black overflow-x-hidden transition-colors duration-700">

        <ProductIntro id="kolo" />
        <p className="mx-auto max-w-screen-2xl border-t border-current/10 px-6 py-8 md:px-16 font-code text-xs leading-6 tracking-wide opacity-60">
          {['Kotlin Native', 'Jetpack Compose', 'Offline-First', 'Firebase Pipeline'].join("  ·  ")}
        </p>

        <section className="py-12 px-8 max-w-screen-2xl mx-auto w-full">
          <div>
            <div className="grid lg:grid-cols-2 gap-16">

              {/* System Manifest */}
              <div>
                <div className="flex items-center gap-6 mb-12">
                  <div className="w-12 h-px bg-primary/40"></div>
                  <h3 className="text-[10px] font-code opacity-40 uppercase tracking-[0.4em]">[02] SYSTEM_MANIFEST</h3>
                </div>

                <div className="border-t border-black/10 dark:border-white/10">
                  {[
                    { label: "Core Language", value: "Kotlin Native" },
                    { label: "UI Framework", value: "Jetpack Compose" },
                    { label: "Persistence", value: "DataStore / Room" },
                    { label: "Data Pipeline", value: "Python + Firebase" }
                  ].map((dep, i) => (
                    <div key={i} className="flex flex-row items-center justify-between py-6 border-b border-black/5 dark:border-white/5 group hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-all px-4 -mx-4">
                      <span className="font-light text-black/60 dark:text-white/60 text-xl tracking-tight group-hover:text-black dark:group-hover:text-white group-hover:pl-2 transition-all">{dep.label}</span>
                      <span className="text-[10px] font-code text-black/20 dark:text-white/20 tracking-[0.2em] uppercase group-hover:text-primary transition-colors">{dep.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Core Objectives - High Fashion Grid */}
              <div className="space-y-16">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-px bg-primary/40"></div>
                  <h3 className="text-[10px] font-code opacity-40 uppercase tracking-[0.4em]">[03] EXECUTION_LOG</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6 group">
                    <ShieldCheck className="w-6 h-6 text-primary/40 group-hover:text-primary transition-colors" />
                    <h4 className="text-xl font-headline font-bold uppercase tracking-tight">Accessible by Design</h4>
                    <p className="text-sm font-light text-black/40 dark:text-white/40 leading-relaxed group-hover:text-black/60 dark:group-hover:text-white/60 transition-colors">
                      Engineered with extreme care so that elderly Malayalam-speaking congregation members can navigate complex liturgical routines with absolute ease.
                    </p>
                  </div>

                  <div className="space-y-6 group">
                    <Cpu className="w-6 h-6 text-primary/40 group-hover:text-primary transition-colors" />
                    <h4 className="text-xl font-headline font-bold uppercase tracking-tight">JSON-Driven Engine</h4>
                    <p className="text-sm font-light text-black/40 dark:text-white/40 leading-relaxed group-hover:text-black/60 dark:group-hover:text-white/60 transition-colors">
                      Intricate poetic formatting and speaker mapping are rendered dynamically from simple, highly-structured JSON configuration files.
                    </p>
                  </div>

                  <div className="md:col-span-2 p-12 bg-black/[0.02] dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-6 group hover:border-primary/20 dark:hover:border-primary/20 transition-all">
                    <div className="flex justify-between items-start">
                      <h4 className="text-2xl font-headline font-bold uppercase tracking-tight">Reader-Centric Utility</h4>
                      <span className="text-[10px] font-code text-primary/40">v1.0_STABLE</span>
                    </div>
                    <p className="text-base font-light text-black/50 dark:text-white/50 leading-relaxed max-w-2xl">
                      A dedicated in-book reader menu provides live, seamless controls. Users can instantly adjust typography size, tweak line spacing, and switch themes without ever leaving the prayer flow.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Editorial Footer */}
        <footer className="py-24 px-8 border-t border-black/10 dark:border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-[#f9f8f5] dark:bg-[#020813] transition-colors duration-700">
          <div className="text-[10px] font-code opacity-40 uppercase tracking-[0.2em]">
            ENGINEERED BY HABEL • KOLO 
          </div>
          <button 
            onPointerEnter={() => router.prefetch("/projects/learnquest")}
            onFocus={() => router.prefetch("/projects/learnquest")}
            onClick={() => router.push("/projects/learnquest", { scroll: false })}
            className="text-3xl md:text-[4vw] font-headline font-bold uppercase tracking-tighter hover:opacity-50 transition-opacity flex items-center gap-6 group relative"
          >
            <span className="text-[10px] font-code opacity-20 uppercase tracking-[0.4em] absolute -top-8 left-0">NEXT_PROJECT</span>
            <span>LEARNQUEST</span>
            <ArrowRight className="w-8 h-8 md:w-12 md:h-12 group-hover:translate-x-2 transition-transform" />
          </button>
        </footer>
      </main>
    </div>
  );
}