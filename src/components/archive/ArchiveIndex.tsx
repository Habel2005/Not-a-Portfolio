"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useReturn } from "@/components/navigation";

export type ArchiveProject = {
  name: string;
  category: string;
  description: string;
  images: string[];
  repo?: string;
  demo?: string;
  study?: string;
};

function Preview({ project }: { project: ArchiveProject }) {
  const [photo, setPhoto] = useState(0);
  const count = project.images.length;
  return (
    <figure className="min-w-0">
      <div className="flex items-center justify-center bg-[#131414] border border-white/10">
        <img className="block w-full h-auto max-h-[min(50svh,390px)] object-contain" loading="lazy"
          src={project.images[photo]} alt={project.name + " screenshot " + (photo + 1)} />
      </div>
      {count > 1 && <figcaption className="flex items-center justify-end gap-2 font-code text-xs text-white/75">
        <button aria-label="Previous screenshot" className="p-3 hover:text-primary" onClick={() => setPhoto((photo + count - 1) % count)}><ChevronLeft size={18} /></button>
        <span aria-live="polite">{photo + 1} / {count}</span>
        <button aria-label="Next screenshot" className="p-3 hover:text-primary" onClick={() => setPhoto((photo + 1) % count)}><ChevronRight size={18} /></button>
      </figcaption>}
    </figure>
  );
}

function ArchiveRow({ project, index, open, toggle }: {
  project: ArchiveProject; index: number; open: boolean; toggle: () => void;
}) {
  const [visited, setVisited] = useState(false);
  const id = "entry-" + index;
  const linkClass = "inline-flex items-center gap-1.5 py-2 border-b border-white/30 hover:border-primary hover:text-primary";
  return (
    <article className="archive-row border-b border-white/20">
      <h2><button aria-expanded={open} aria-controls={id} onClick={() => { setVisited(true); toggle(); }}
        className="group flex w-full items-center gap-4 md:gap-8 py-4 md:py-5 text-left focus-visible:outline-primary">
        <span className="font-code text-xs text-white/55">{String(index + 1).padStart(2, "0")}</span>
        <span className="flex-1 font-headline font-bold uppercase tracking-tighter leading-none text-[clamp(1.65rem,4vw,4rem)] group-hover:text-primary">{project.name}</span>
        <span className="hidden sm:block font-code text-xs text-white/65">{project.category}</span>
        <Plus aria-hidden size={20} className={'shrink-0 motion-safe:transition-transform ' + (open ? 'rotate-45 text-primary' : '')} />
      </button></h2>
      <div id={id} inert={!open} className={'grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 ' + (open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
        <div className="overflow-hidden">
          {visited && <div className="grid gap-5 sm:gap-10 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] pb-6 md:pb-10 sm:pl-12">
            <div className="sm:self-center">
              <p className="sm:hidden font-code text-xs text-primary mb-2">{project.category}</p>
              <p className="text-lg md:text-2xl max-w-[32ch] leading-snug text-white/90">{project.description}</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {project.study && <Link className={linkClass} href={'/projects/' + project.study} scroll={false}>Case study <ArrowUpRight size={15} /></Link>}
                {project.demo && <a className={linkClass} href={project.demo} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={15} /></a>}
                {project.repo && <a className={linkClass} href={'https://github.com/Habel2005/' + project.repo} target="_blank" rel="noreferrer">Source code <ArrowUpRight size={15} /></a>}
              </div>
            </div>
            <Preview project={project} />
          </div>}
        </div>
      </div>
    </article>
  );
}

export default function ArchiveIndex({ title, projects }: { title: string; projects: ArchiveProject[] }) {
  const goBack = useReturn();
  const [expanded, setExpanded] = useState<number | null>(null);
  return (
    <main className="h-screen w-full overflow-y-auto bg-[#050505] text-white font-body selection:bg-primary selection:text-black">
      <nav className="fixed top-0 left-0 p-5 md:p-9 z-50 mix-blend-difference">
        <button onClick={goBack} className="flex items-center gap-2 text-white hover:text-primary font-code text-xs uppercase"><X size={18} /> Back</button>
      </nav>
      <section className="max-w-[1500px] mx-auto px-5 md:px-12 pt-24 md:pt-28 pb-24">
        <h1 id="detail-heading" className="font-headline text-[clamp(2.8rem,8vw,8rem)] font-bold leading-none uppercase tracking-tighter mb-8 md:mb-12">{title}</h1>
        <div className="border-t border-white/30">
          {projects.map((project, i) => <ArchiveRow key={project.name} project={project} index={i} open={expanded === i}
            toggle={() => setExpanded(current => current === i ? null : i)} />)}
        </div>
      </section>
    </main>
  );
}
