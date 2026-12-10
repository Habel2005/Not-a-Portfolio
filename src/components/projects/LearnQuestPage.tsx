"use client";

import { ProductIntro } from "./ProductIntro";

import { useRef, useState } from "react";
import { X, Github, Sun, Moon, ArrowLeft } from "lucide-react";
import { useReturn } from "@/components/navigation";

export default function LearnQuestPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const goBack = useReturn();
  
  // State for theme toggle (defaults to light)
  const [isDark, setIsDark] = useState(false);

  return (
    <div className={isDark ? "dark" : ""}>
              {/* Editorial Navigation - HUD Style */}
        <nav className="fixed top-0 left-0 w-full px-6 py-4 md:px-12 md:py-6 flex justify-between items-center z-50 mix-blend-difference text-white">
          <button 
            onClick={() => goBack()}
            className="flex items-center gap-4 text-[10px] pointer-events-auto font-code uppercase tracking-[0.3em] hover:text-primary transition-colors group"
          >
            <X className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" /> 
            <span>Back</span>
          </button>
          
          <div className="flex items-center gap-12">

            {/* Theme Toggle Button */}
            <button 
              onClick={() => setIsDark(!isDark)}
              className="flex items-center justify-center w-8 h-8 rounded-full border border-white/20 hover:border-primary hover:text-primary transition-colors pointer-events-auto"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </nav>

      <main ref={containerRef} className="bg-[#f9f8f5] dark:bg-[#020813] text-[#050505] dark:text-[#F0F4F8] h-screen w-full overflow-y-auto font-body selection:bg-primary selection:text-black overflow-x-hidden transition-colors duration-700">
        

        <ProductIntro id="learnquest" />
        <p className="mx-auto max-w-screen-2xl border-t border-current/10 px-6 py-8 md:px-16 font-code text-xs leading-6 tracking-wide opacity-60">
          {['Flutter Native', 'Gemini API', 'Groq', 'Python Backend', 'Firebase', 'Youtube v3 API','Github API','SERP API'].join("  ·  ")}
        </p>

        <section className="py-12 px-8 max-w-screen-2xl mx-auto w-full">
          <div>
            <div className="grid lg:grid-cols-2 gap-16">
              
              {/* System Architecture Manifest */}
              <div>
                <div className="flex items-center gap-6 mb-12">
                  <div className="w-12 h-px bg-primary/40"></div>
                  <h3 className="text-[10px] font-code opacity-40 uppercase tracking-[0.4em]">[02] SYSTEM_ARCHITECTURE</h3>
                </div>
                
                <div className="border-t border-black/10 dark:border-white/10">
                  {[
                    { label: "Frontend", value: "Flutter 3.26.0 (Dart 3.6.0)" },
                    { label: "AI Engines", value: "Gemini / LLaMA and Mixtral via Groq" },
                    { label: "Data Pipeline", value: "Python + Web Scraping via SERP API" },
                    { label: "Backend Infrastructure", value: "Firebase Cloud Ecosystem" },
                    { label: "Messaging", value: "Firebase FCM Stack" }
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
                    <div className="text-[10px] font-code text-primary opacity-40 group-hover:opacity-100 transition-opacity">OBJ_01</div>
                    <h4 className="text-xl font-headline font-bold uppercase tracking-tight">Dynamic Learning Paths</h4>
                    <p className="text-sm font-light text-black/40 dark:text-white/40 leading-relaxed group-hover:text-black/60 dark:group-hover:text-white/60 transition-colors">
                      Automatically scales difficulty from Beginner to Expert based on user progress and semantic analysis of their interactions.
                    </p>
                  </div>
                  
                  <div className="space-y-6 group">
                    <div className="text-[10px] font-code text-primary opacity-40 group-hover:opacity-100 transition-opacity">OBJ_02</div>
                    <h4 className="text-xl font-headline font-bold uppercase tracking-tight">Algorithmic Curation</h4>
                    <p className="text-sm font-light text-black/40 dark:text-white/40 leading-relaxed group-hover:text-black/60 dark:group-hover:text-white/60 transition-colors">
                      Leverages Python web scrapers paired with Gemini and Groq APIs to digest and summarize articles, videos, and GitHub resources instantly.
                    </p>
                  </div>

                  <div className="md:col-span-2 p-12 bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5 space-y-6 group hover:border-primary/40 dark:hover:border-primary/40 transition-all">
                    <div className="flex justify-between items-start">
                      <h4 className="text-2xl font-headline font-bold uppercase tracking-tight">Social Accountability</h4>
                      <span className="text-[10px] font-code text-primary">v1.1_STABLE</span>
                    </div>
                    <p className="text-base font-light text-black/50 dark:text-white/50 leading-relaxed max-w-2xl">
                      Features a built-in community discussion framework powered by Firebase, creating a peer-to-peer ecosystem that reinforces individual micro-learning habits through real-time notifications.
                    </p>
                  </div>
                </div>
              </div>
              
            </div>
          </div>
        </section>

        {/* Editorial Footer / Navigation */}
        <footer className="py-24 px-8 border-t border-black/10 dark:border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-[#f9f8f5] dark:bg-[#020813] transition-colors duration-700">
          <div className="text-[10px] font-code opacity-40 uppercase tracking-[0.2em]">
            ENGINEERED BY HABEL • LEARNQUEST
          </div>
          
          <button 
            onClick={() => goBack()}
            className="text-4xl md:text-[5vw] lg:text-[4vw] font-headline font-bold uppercase tracking-tighter hover:text-primary transition-colors flex items-center gap-8 group relative pointer-events-auto"
          >
            <span className="text-[10px] font-code opacity-20 uppercase tracking-[0.5em] absolute -top-10 left-0">BACK_TO_HOME</span>
            <span>INDEX</span>
            <ArrowLeft className="w-10 h-10 md:w-16 md:h-16 group-hover:-translate-x-4 transition-transform duration-500 ease-out" />
          </button>
        </footer>
      </main>
    </div>
  );
}