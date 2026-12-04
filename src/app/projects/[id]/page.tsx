import { notFound } from "next/navigation";
import KoloAppPage from "@/components/projects/KoloAppPage";
import LearnQuestPage from "@/components/projects/LearnQuestPage";
import ZentryProjectPage from "@/components/projects/ZentryProjectPage";
import ZeroStudioPage from "@/components/projects/ZeroStudioPage";
// Import your Zero and Zentry components here when they are ready

export default async function StandaloneProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Next.js pulls the "id" right out of the URL
  
  if (id === "kolo") return <KoloAppPage />;
  if (id === "learnquest") return <LearnQuestPage />;
  if (id === "zentry") return <ZentryProjectPage />;
  if (id === "zero") return <ZeroStudioPage />;

  // If the ID doesn't match your JSON, throw a 404
  return notFound(); 
}