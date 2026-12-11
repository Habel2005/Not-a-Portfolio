"use client";

import { useEffect, useState, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import Link from "next/link";
import { useNavigation } from "@/components/navigation";

const repositoryIndex = [
  {
    id: "01",
    title: "Web & Creative",
    img: "/services/web/horizon.jpg",
    route: "/archive/web"
  },
  {
    id: "02",
    title: "Mobile Apps",
    img: "/projects/kolo/3.png",
    route: "/archive/mobile"
  },
  {
    id: "03",
    title: "Systems & Utilities",
    img: "/projects/quantum-arcade/desktop.jpg",
    route: "/archive/systems"
  },
];

export function ServicesHover() {
  const [activeImg, setActiveImg] = useState<string>(repositoryIndex[0].img);
  const [isHovered, setIsHovered] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const { open } = useNavigation();

  const move = useRef<(x: number, y: number) => void>(null);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 768px) and (hover: hover) and (pointer: fine)", () => {
      const preview = previewRef.current!;
      const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.32;
      const x = gsap.quickTo(previewRef.current, "x", { duration, ease: "power3.out" });
      const y = gsap.quickTo(previewRef.current, "y", { duration, ease: "power3.out" });
      move.current = (left, top) => {
        const margin = 20;
        const right = window.innerWidth - preview.offsetWidth - margin;
        x(Math.min(right, Math.max(right - window.innerWidth * 0.08, left + 32)));
        y(Math.max(margin, Math.min(window.innerHeight - preview.offsetHeight - margin, top - preview.offsetHeight * 0.65)));
      };
      return () => { move.current = null; };
    });
    return () => media.revert();
  }, []);

  return (
    <section
      // Added min-h-[100svh] and flex to perfectly center the content and fill the whole screen on mobile
      className="min-h-[100svh] flex flex-col justify-center py-20 md:pt-32 md:pb-8 bg-foreground text-background relative overflow-hidden"
      onPointerMove={e => move.current?.(e.clientX, e.clientY)}
    >
      <div className="px-6 md:px-8 max-w-7xl mx-auto w-full relative z-10">
        {/* Adjusted bottom margin for mobile */}
        <div className="text-metadata text-primary mb-12 md:mb-32 opacity-80 uppercase tracking-widest">
          03 / Capabilities
        </div>

        <div className="w-full">
          {repositoryIndex.map((item) => (
            <Link
              key={item.id}
              data-source
              href={item.route}
              scroll={false}
              prefetch
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                event.preventDefault();
                setIsHovered(false);
                open(item.route, event.currentTarget);
              }}
              // Adjusted vertical padding for mobile items
              className="group relative border-b border-background/10 py-8 md:py-20 flex items-center cursor-pointer"
              onPointerEnter={event => {
                if (!move.current || event.pointerType === "touch") return;
                move.current(event.clientX, event.clientY);
                setActiveImg(item.img);
                setIsHovered(true);
              }}
              onPointerLeave={() => setIsHovered(false)}
            >
              {/* Tightened gap for mobile */}
              <div className="flex items-baseline gap-6 md:gap-12 w-full motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-in-out motion-safe:md:group-hover:translate-x-4 motion-safe:md:group-focus-visible:translate-x-4">
                <span className="text-metadata opacity-20 hidden sm:block">{item.id}</span>

                <div className="flex items-center justify-between md:justify-start gap-6 md:gap-8 w-full min-w-0">
                  {/* Scaled text for mobile so it doesn't awkwardly break lines */}
                  <h3 data-label className="text-4xl sm:text-5xl md:text-[clamp(2.75rem,6.6vw,7rem)] font-headline font-bold uppercase tracking-tighter group-hover:text-primary transition-colors duration-500">
                    {item.title}
                  </h3>

                  {/* Arrow remains visible on desktop, hidden on very small screens to save space */}
                  <div className="hidden sm:block shrink-0 overflow-hidden h-8 w-8 md:h-16 md:w-16 relative">
                    <ArrowUpRight className="w-full h-full text-background transition-transform duration-700 md:translate-y-full md:group-hover:translate-y-0" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div
        ref={previewRef}
        aria-hidden="true"
        className={`hidden md:block fixed top-0 left-0 w-[22vw] max-w-[340px] aspect-[1.55] pointer-events-none z-[5] motion-safe:transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
      >
        {repositoryIndex.map(item => (
          <img key={item.id} src={item.img} alt="" loading="lazy"
            className={`absolute inset-0 w-full h-full border border-white/20 bg-neutral-900 motion-safe:transition-opacity duration-300 ${item.id === "02" ? "object-contain" : "object-cover"} ${item.img === activeImg ? "opacity-100" : "opacity-0"}`} />
        ))}
      </div>

      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:40px_40px]" />
    </section>
  );
}
