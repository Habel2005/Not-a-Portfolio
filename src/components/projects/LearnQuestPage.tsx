"use client";

import { ProductIntro } from "./ProductIntro";

import { useRef, useState } from "react";
import { X, Route, Telescope, Puzzle, MessagesSquare, Sun, Moon, ArrowLeft } from "lucide-react";
import { useReturn } from "@/components/navigation";

const stack = [
  ["Flutter & Dart", "Mobile application", "flutter"],
  ["Python & FastAPI", "Backend services", "python"],
  ["Gemini & Groq", "AI content generation"],
  ["Firebase", "Authentication, Firestore & notifications", "firebase"],
  ["YouTube, GitHub & SerpAPI", "Resource discovery"],
  ["RapidFuzz", "Course similarity matching"],
];

const features = [
  { title: "Personalized Courses", text: "Structured learning paths tailored to the user's interests, skill level and available time.", Icon: Route },
  { title: "Resource Discovery", text: "Finds relevant videos, articles and repositories from YouTube, GitHub and the web.", Icon: Telescope },
  { title: "Daily Challenges", text: "Personalized coding exercises, quizzes and short learning activities.", Icon: Puzzle },
  { title: "Progress & Community", text: "Track completed lessons, bookmark courses and participate in community discussions.", Icon: MessagesSquare },
];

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
        <section className="mx-auto max-w-6xl border-t border-black/20 px-6 py-12 dark:border-white/20 md:px-12">
          <h2 className="font-headline text-4xl font-bold tracking-tight md:text-5xl">A more personalized way to learn.</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed">LearnQuest combines AI-generated courses with online learning resources, tailoring content to each learner's interests, skill level and available time.</p>
          <div className="mt-9 grid gap-9 md:grid-cols-[1fr_2fr]">
            <div>
              <h3 className="mb-4 font-headline text-2xl font-bold">Built with</h3>
              <dl className="divide-y divide-black/15 border-y border-black/15 dark:divide-white/20 dark:border-white/20">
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
              <div className="grid gap-px overflow-hidden border border-black/15 bg-black/15 dark:border-white/20 dark:bg-white/20 sm:grid-cols-[1.15fr_1fr]">
                {features.map(({title, text, Icon}, index) => (
                  <article key={title} className={`p-5 ${index === 0 ? "bg-[#e8efcf] dark:bg-[#26311d] sm:row-span-2 sm:flex sm:flex-col sm:justify-center" : "bg-[#f9f8f5] dark:bg-[#020813]"} ${index === 3 ? "sm:col-span-2" : ""}`}>
                    <Icon aria-hidden="true" size={index === 0 ? 40 : 21} strokeWidth={1.4} className="mb-3 text-[#546827] dark:text-[#c4df80]" />
                    <h4 className={`font-headline font-semibold tracking-tight ${index === 0 ? "text-3xl" : "text-xl"}`}>{title}</h4>
                    <p className="mt-1 leading-6">{text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <aside className="mt-8 border-l-2 border-[#899d4a] pl-4">
            <h3 className="font-semibold">Behind the implementation</h3>
            <p className="mt-1 max-w-3xl leading-6">Instead of generating every course from scratch, the backend searches for similar existing courses using fuzzy matching. New courses are generated when needed, using Groq with Gemini as a fallback.</p>
          </aside>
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