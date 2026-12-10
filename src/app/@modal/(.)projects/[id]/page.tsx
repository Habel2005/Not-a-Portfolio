import { Destination } from "@/components/navigation";
import { notFound } from "next/navigation";
import KoloAppPage from "@/components/projects/KoloAppPage";
import LearnQuestPage from "@/components/projects/LearnQuestPage";
import ZentryProjectPage from "@/components/projects/ZentryProjectPage";
import ZeroStudioPage from "@/components/projects/ZeroStudioPage";

export default async function ProjectModal({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Destination modal>
      {id === "kolo" ? (
        <KoloAppPage />
      ) : id === "learnquest" ? (
        <LearnQuestPage />
      ) : id === "zentry" ? (
        <ZentryProjectPage />
      ) : id === "zero" ? (
        <ZeroStudioPage />
      ) : (
        notFound()
      )}
    </Destination>
  );
}