import { Destination } from "@/components/navigation";
import { notFound } from "next/navigation";
import WebArchive from "@/components/archive/WebArchive";
import MobileArchive from "@/components/archive/MobileArchive";
import SystemsArchive from "@/components/archive/SystemsArchive";

export default async function ArchiveModal({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return (
    <Destination modal>
      {category === "web" ? (
        <WebArchive />
      ) : category === "mobile" ? (
        <MobileArchive />
      ) : category === "systems" ? (
        <SystemsArchive />
      ) : (
        notFound()
      )}
    </Destination>
  );
}