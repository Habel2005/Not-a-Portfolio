import ArchiveIndex, { type ArchiveProject } from "./ArchiveIndex";

const projects: ArchiveProject[] = [
  {
    name: "The Last Horizon",
    repo: "GrandScape",
    category: "Three.js · Coastal atlas",
    description: "Explore a real-time coastal landscape by orbiting the shoreline and moving between five landmarks.",
    images: ["/services/web/horizon.jpg"],
    demo: "https://grand.notaportfolio.me",
  },
  {
    name: "Citadel of Valoria",
    repo: "Citadel-of-Valoria",
    category: "Voxel architecture",
    description: "A procedural voxel fortress with views of the gatehouse, courtyard and docks under changing light.",
    images: ["/services/web/citadel.jpg"],
    demo: "https://cool.notaportfolio.me",
  },
  {
    name: "Graphite",
    repo: "graphite",
    category: "Next.js · Studio portfolio",
    description: "A studio portfolio that borrows its paper textures, pencil marks and ruled grids from a sketchbook.",
    images: ["/services/web/graphite.jpg"],
    demo: "https://graphite-henna.vercel.app",
  },
  {
    name: "Zero Studio",
    repo: "ZERO-Digital-Creative-Studio",
    category: "WebGL · Motion",
    description: "A creative studio experiment pairing fluid shader graphics with choreographed type.",
    images: ["/projects/zero/desktop.jpg"],
    demo: "https://habel2005.github.io/ZERO-Digital-Creative-Studio/",
  },
  {
    name: "Aura Journal",
    repo: "Aura-Journal",
    category: "Journaling interface",
    description: "A digital journal concept built around reflection, gratitude and mood tracking.",
    images: ["/services/web/aura.jpeg"],
    demo: "https://aura-journal-eta.vercel.app/",
  },
  {
    name: "Mono Frame",
    repo: "Mono-Frame",
    category: "Fashion editorial",
    description: "A monochrome studio site with a fashion-led visual archive and oversized editorial type.",
    images: ["/services/web/mono.jpeg"],
    demo: "https://mono-frame-iota.vercel.app/",
  },
  {
    name: "Genesis Studio",
    repo: "Genesis-Studio",
    category: "Agency website",
    description: "A web design studio concept presenting services, selected work and the design process.",
    images: ["/services/web/genesis.jpeg"],
    demo: "https://genesis-studio-ashy.vercel.app/",
  },
  {
    name: "DashboardStudio",
    repo: "dashboardstudio",
    category: "ERP interface",
    description: "An evergreen-toned dashboard prototype for browsing revenue, appointments and invoices.",
    images: ["/services/web/dash.jpeg"],
    demo: "https://studio-123594774-74e7c.web.app/",
  },
  {
    name: "Personality Quiz",
    repo: "Personality_Quiz",
    category: "Adaptive questionnaire",
    description: "A short personality quiz that adjusts its questions in response to earlier choices.",
    images: ["/services/system/person.jpeg"],
    demo: "https://personality-quiz-lac-psi.vercel.app/",
  },
];

export default function WebArchive() {
  return <ArchiveIndex title="Web & Creative" projects={projects} />;
}
