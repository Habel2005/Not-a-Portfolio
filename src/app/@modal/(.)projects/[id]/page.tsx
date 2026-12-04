import { notFound } from "next/navigation";
import KoloAppPage from "@/components/projects/KoloAppPage";
import LearnQuestPage from "@/components/projects/LearnQuestPage";
import ZentryProjectPage from "@/components/projects/ZentryProjectPage";
import ZeroStudioPage from "@/components/projects/ZeroStudioPage";

export default async function ProjectModal({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    // ADDED: id="modal-scroller" so GSAP can find it!
    <div id="modal-scroller" className="fixed inset-0 z-[100] w-full h-full overflow-y-auto bg-black/40 backdrop-blur-md">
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
    </div>
  );
}