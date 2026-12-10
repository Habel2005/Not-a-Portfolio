import { Destination } from "@/components/navigation";
import { notFound } from "next/navigation";
import WebArchive from "@/components/archive/WebArchive";
import MobileArchive from "@/components/archive/MobileArchive";
import SystemsArchive from "@/components/archive/SystemsArchive";

export default async function StandaloneArchivePage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (category === "web") return <Destination><WebArchive /></Destination>;
  if (category === "mobile") return <Destination><MobileArchive /></Destination>;
  if (category === "systems") return <Destination><SystemsArchive /></Destination>;

  // If someone types /archive/pizza, throw a 404
  return notFound();
}

export function generateStaticParams() {
  return ["web", "mobile", "systems"].map((category) => ({ category }));
}
