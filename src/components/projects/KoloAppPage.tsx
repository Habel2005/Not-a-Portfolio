"use client";

import { ProductIntro } from "./ProductIntro";

import { useRef, useState } from "react";
import { X, Sun, Moon, ArrowRight } from "lucide-react";
import { useReturn } from "@/components/navigation";
import { useRouter } from "next/navigation";

const stack = [
  ["Kotlin", "Native Android development", "kotlin"],
  ["Jetpack Compose", "Declarative user interface"],
  ["Python", "Liturgical content processing", "python"],
  ["Firebase Firestore", "Content distribution", "firebase"],
  ["Jetpack DataStore", "Reading preferences and progress"],
  ["Kotlin Serialization", "Structured content models"],
  ["Hilt & Kotlin Coroutines", "Dependency management and asynchronous operations"],
];

const features = [
  {
    title: "Structured Prayer Reader",
    text: "Distinct formatting for chants, clergy instructions, spoken prayers and congregation responses preserves the structure of traditional liturgical books.",
    mark: <><path d="M7 4h22v29H7z M11 10h9 M14 15h11 M14 18h9 M11 27h12" /><path d="M11 22h14" strokeWidth="2.6" /></>,
  },
  {
    title: "Offline Prayer Library",
    text: "Download prayer books once and access them without an internet connection.",
    mark: <path d="M18 27c-4-3-8-4-14-3V8c5-1 9 0 14 3 4-3 9-4 14-3v16c-6-1-10 0-14 3V11 M25 11v9m-3-3 3 3 3-3" />,
  },
  {
    title: "Personalized Reading",
    text: "Adjust typography and line spacing, choose day, sepia or night mode, and keep the screen on for uninterrupted reading.",
    mark: <path d="m4 25 7-18 7 18 M7 19h8 M20 25l5-12 5 12 M22 21h6 M4 30h26" />,
  },
  {
    title: "Bookmarks & Progress",
    text: "Bookmark individual verses, navigate between sections and track reading progress across prayer books.",
    mark: <path d="M8 5h21v27H8z M19 5v13l3-3 3 3V5 M12 23h12 M12 27h8" />,
  },
];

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
        <section className="mx-auto max-w-6xl border-t border-current/20 px-6 py-12 md:px-12">
          <h2 className="font-headline text-4xl font-bold tracking-tight md:text-5xl">Traditional prayers, thoughtfully digitized.</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed">Kolo is a native Android prayer companion for the Malankara Jacobite Syrian Church, bringing Malayalam liturgical books into a customizable reading experience with offline access after the initial download.</p>
          <div className="mt-9 grid gap-9 md:grid-cols-[1fr_2fr]">
            <div>
              <h3 className="mb-4 font-headline text-2xl font-bold">Built with</h3>
              <dl className="divide-y divide-current/20 border-y border-current/20">
                {stack.map(([name, purpose, icon]) => (
                  <div key={name} className="py-2.5">
                    <dt className="flex items-center gap-2 font-semibold">{name}{icon && <img src={`/tech/${icon}.svg`} alt="" width="15" height="15" className="dark:invert" />}</dt>
                    <dd className="text-sm leading-6 opacity-80">{purpose}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className="mb-4 font-headline text-2xl font-bold">Key features</h3>
              <div className="grid gap-px overflow-hidden border border-current/20 bg-[#ccbeb4] dark:bg-[#56474a] sm:grid-cols-[1.1fr_1fr]">
                {features.map(({ title, text, mark }, index) => (
                  <article key={title} className={`relative p-5 ${index === 0 ? "border-l-4 border-double border-[#aa7877] bg-[#f1e6da] dark:bg-[#352529] sm:row-span-2 sm:flex sm:flex-col sm:justify-center" : "bg-[#faf8f4] dark:bg-[#16171d]"} ${index === 3 ? "sm:col-span-2" : ""}`}>
                    <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" className={`mb-3 text-[#85384b] dark:text-[#eab1ad] ${index === 0 ? "size-12" : "size-8"}`}>{mark}</svg>
                    <h4 className={`font-headline font-semibold tracking-tight ${index === 0 ? "text-3xl" : "text-xl"}`}>{title}</h4>
                    <p className="mt-2 max-w-prose leading-6">{text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <aside className="mt-8 max-w-3xl border-l-2 border-[#aa7877] pl-4">
            <h3 className="font-semibold">Behind the implementation</h3>
            <p className="mt-1 leading-6">A custom Python pipeline transforms Malayalam liturgical content into structured JSON, organizing books into sections, verses, speaker roles and formatting instructions.</p>
            <p className="mt-2 leading-6">The native Android reader interprets that structure dynamically, allowing flexible formatting and personalized reading controls.</p>
          </aside>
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