import { notFound } from "next/navigation";
import WebArchive from "@/components/archive/WebArchive";
import MobileArchive from "@/components/archive/MobileArchive";
import SystemsArchive from "@/components/archive/SystemsArchive";

export default async function StandaloneArchivePage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (category === "web") return <WebArchive />;
  if (category === "mobile") return <MobileArchive />;
  if (category === "systems") return <SystemsArchive />;

  // If someone types /archive/pizza, throw a 404
  return notFound();
}