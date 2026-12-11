import { Destination } from "@/components/navigation";
import { notFound } from "next/navigation";
import KoloAppPage from "@/components/projects/KoloAppPage";
import LearnQuestPage from "@/components/projects/LearnQuestPage";
import ZentryProjectPage from "@/components/projects/ZentryProjectPage";
import QuantumArcadePage from "@/components/projects/QuantumArcadePage";

export default async function StandaloneProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Next.js pulls the "id" right out of the URL
  
  if (id === "kolo") return <Destination><KoloAppPage /></Destination>;
  if (id === "learnquest") return <Destination><LearnQuestPage /></Destination>;
  if (id === "zentry") return <Destination><ZentryProjectPage /></Destination>;
  if (id === "quantum-arcade") return <Destination><QuantumArcadePage /></Destination>;

  // If the ID doesn't match your JSON, throw a 404
  return notFound(); 
}

export function generateStaticParams() {
  return ["kolo", "learnquest", "zentry", "quantum-arcade"].map((id) => ({ id }));
}
