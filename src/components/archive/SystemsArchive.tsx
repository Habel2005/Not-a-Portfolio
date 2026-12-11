import ArchiveIndex, { type ArchiveProject } from "./ArchiveIndex";

const projects: ArchiveProject[] = [
  {
    name: "Zentry AI",
    repo: "Zentry",
    category: "Speech · Telephony",
    description: "A Malayalam telephone assistant that connects speech recognition, translation and retrieval-assisted responses.",
    images: ["/projects/zentry/8.png", "/projects/zentry/11.png", "/projects/zentry/5.png"],
    study: "zentry",
  },
  {
    name: "Quantum Arcade",
    repo: "the_hand",
    category: "Three.js · Canvas",
    description: "A browser arcade of 2D and 3D games, from gravity-flip survival to a rigged-hand battle arena.",
    images: ["/projects/quantum-arcade/desktop.jpg"],
    demo: "https://habel2005.github.io/the_hand/",
    study: "quantum-arcade",
  },
  {
    name: "FlashFlow",
    repo: "flashflow",
    category: "Flashcard study tool",
    description: "Create flashcard decks and review their contents in a lightweight study interface.",
    images: ["/services/system/flash.jpeg"],
    demo: "https://flashflow-tau.vercel.app/",
  },
  {
    name: "OmniDash",
    category: "Repository analytics",
    description: "An analytics dashboard comparing repository traffic, clones and live tracking events across projects.",
    images: ["/services/system/omnidash.jpg"],
    demo: "https://omni-dash-five.vercel.app/",
  },
];

export default function SystemsArchive() {
  return <ArchiveIndex title="Systems & Utilities" projects={projects} />;
}
