import ArchiveIndex, { type ArchiveProject } from "./ArchiveIndex";

const projects: ArchiveProject[] = [
  {
    name: "LearnQuest",
    repo: "LearnQuest",
    category: "Flutter · Learning",
    description: "Personalized courses bring lessons, reading material and daily challenges into one mobile learning experience.",
    images: ["/projects/learnquest/a8.png", "/projects/learnquest/a1.png", "/projects/learnquest/a2.png", "/projects/learnquest/a3.png", "/projects/learnquest/a4.png", "/projects/learnquest/a5.png", "/projects/learnquest/a6.png", "/projects/learnquest/a7.png", "/projects/learnquest/a9.png", "/projects/learnquest/a10.png", "/projects/learnquest/a11.png", "/projects/learnquest/a12.png", "/projects/learnquest/a13.png", "/projects/learnquest/a14.png", "/projects/learnquest/a15.png", "/projects/learnquest/a16.png"],
    study: "learnquest",
  },
  {
    name: "Kolo",
    repo: "Kolo",
    category: "Kotlin · Prayer reader",
    description: "A customizable Malayalam prayer reader with bookmarks and offline access to downloaded books.",
    images: ["/projects/kolo/3.png", "/projects/kolo/1.png", "/projects/kolo/2.png", "/projects/kolo/4.png", "/projects/kolo/5.png", "/projects/kolo/6.png", "/projects/kolo/7.png"],
    study: "kolo",
  },
  {
    name: "Zentry Admin",
    repo: "zentry_app",
    category: "Call monitoring",
    description: "Browse call transcripts, transcription confidence and pipeline timings from the Zentry admin app.",
    images: ["/projects/zentry/8.png", "/projects/zentry/11.png", "/projects/zentry/5.png"],
  },
  {
    name: "TaskApp",
    repo: "TaskApp",
    category: "Flutter · Productivity",
    description: "An offline task manager with a calendar and priorities for planning daily work.",
    images: ["/services/mobile/task/task.jpeg", "/services/mobile/task/task1.jpeg", "/services/mobile/task/task2.jpeg", "/services/mobile/task/task3.jpeg", "/services/mobile/task/task4.jpeg"],
  },
  {
    name: "Chat Room",
    repo: "chat",
    category: "Flutter · Messaging",
    description: "An early Flutter experiment combining a word game and a Firebase-backed chat room.",
    images: ["/services/mobile/chat/app7.jpeg", "/services/mobile/chat/app.jpeg", "/services/mobile/chat/app2.jpeg", "/services/mobile/chat/app3.jpeg", "/services/mobile/chat/app4.jpeg", "/services/mobile/chat/app5.jpeg", "/services/mobile/chat/app6.jpeg"],
  },
  {
    name: "Student Portal",
    repo: "Student-Teacher-Portal",
    category: "Flutter · Education",
    description: "A mobile portal for students and teachers.",
    images: ["/services/mobile/academics/5.jpeg", "/services/mobile/academics/1.jpeg", "/services/mobile/academics/2.jpeg", "/services/mobile/academics/3.jpeg", "/services/mobile/academics/4.jpeg", "/services/mobile/academics/6.jpeg", "/services/mobile/academics/7.jpeg"],
  },
];

export default function MobileArchive() {
  return <ArchiveIndex title="Mobile Apps" projects={projects} />;
}
