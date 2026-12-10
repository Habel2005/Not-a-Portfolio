"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./product.module.css";

const studio = "https://habel2005.github.io/ZERO-Digital-Creative-Studio/";
const github = "https://github.com/Habel2005/";
const products = {
  kolo: {
    name: "Kolo", total: 7, first: 3,
    summary: "An offline Android prayer book for the Malankara Jacobite Syrian Church, with adjustable type and reading themes.",
    links: [["Source code", github + "Kolo"]],
  },
  learnquest: {
    name: "LearnQuest", total: 20, first: 8,
    summary: "LearnQuest turns a topic into a personal learning path with short lessons drawn from the web.",
    links: [["Source code", github + "LearnQuest"]],
  },
  zentry: {
    name: "Zentry AI", total: 18, first: 8,
    summary: "A locally hosted voice agent answers phone calls, transcribes speech and responds in real time.",
    links: [["Backend", github + "Zentry/tree/new"], ["Admin app", github + "zentry_app"]],
  },
  zero: {
    name: "Zero Studio", total: 1, first: 1,
    summary: "A creative studio website built in a single HTML file, with interactive WebGL shaders and scroll-driven typography.",
    links: [["Visit site", studio], ["Source code", github + "ZERO-Digital-Creative-Studio"]],
  },
};

export function ProductIntro({ id }: { id: keyof typeof products }) {
  const { name, total, first, summary, links } = products[id];
  const [screen, setScreen] = useState(first);
  function step(direction: number) {
    setScreen(current => (current - 1 + direction + total) % total + 1);
  }
  return (
    <section className={styles.intro} data-product={id}>
      <div className={styles.copy}>
        <h1 className="font-headline font-bold uppercase tracking-tighter" id="detail-heading">{name}</h1>
        <p>{summary}</p>
        <div className={styles.links}>
          {links.map(([label, url]) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="font-code">
              {label}<ArrowUpRight size={16} />
            </a>
          ))}
        </div>
      </div>
      {id === "zero" ? (
        <a data-preview className={styles.website} href={studio} target="_blank" rel="noopener noreferrer">
          <img fetchPriority="high" src="/projects/zero/desktop.jpg" width="1600" height="960" alt="Open the Zero Studio website" />
        </a>
      ) : (
        <div className={styles.gallery} role="group" aria-label={name + " screenshots"}
          onKeyDown={event => {
            if (event.key === "ArrowLeft") step(-1);
            if (event.key === "ArrowRight") step(1);
          }}>
          <div className={styles.devices} data-preview>
            {id === "zentry" && <img width={676} height={1150} className={styles.companion} src="/projects/zentry/11.png" alt="Call transcript and AI summary" />}
            <img width={id === "kolo" ? 798 : id === "learnquest" ? 584 : 660} height={id === "kolo" ? 1706 : id === "learnquest" ? 1210 : 1112} fetchPriority="high" src={`/projects/${id}/${id === "learnquest" ? "a" : ""}${screen}.png`} alt={`${name} screen ${screen}`} />
          </div>
          <div className={styles.controls}>
            <button aria-label="Previous screenshot" onClick={() => step(-1)}><ChevronLeft /></button>
            <span className="font-code" aria-live="polite">{String(screen).padStart(2,"0")} / {String(total).padStart(2,"0")}</span>
            <button aria-label="Next screenshot" onClick={() => step(1)}><ChevronRight /></button>
          </div>
        </div>
      )}
    </section>
  );
}
