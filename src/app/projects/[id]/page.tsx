import { Destination } from "@/components/navigation";
import { notFound } from "next/navigation";
import KoloAppPage from "@/components/projects/KoloAppPage";
import LearnQuestPage from "@/components/projects/LearnQuestPage";
import ZentryProjectPage from "@/components/projects/ZentryProjectPage";
import ZeroStudioPage from "@/components/projects/ZeroStudioPage";
// Import your Zero and Zentry components here when they are ready

export default async function StandaloneProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Next.js pulls the "id" right out of the URL
  
  if (id === "kolo") return <Destination><KoloAppPage /></Destination>;
  if (id === "learnquest") return <Destination><LearnQuestPage /></Destination>;
  if (id === "zentry") return <Destination><ZentryProjectPage /></Destination>;
  if (id === "zero") return <Destination><ZeroStudioPage /></Destination>;

  // If the ID doesn't match your JSON, throw a 404
  return notFound(); 
}

export function generateStaticParams() {
  return ["kolo", "learnquest", "zentry", "zero"].map((id) => ({ id }));
}
