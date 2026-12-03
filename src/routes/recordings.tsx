import { createFileRoute } from "@tanstack/react-router";

import { RecordingsPage } from "@/components/pages/recordings-page";

export const Route = createFileRoute("/recordings")({
  head: () => ({
    meta: [
      { title: "Recordings & Clips — CCTV AI Monitor" },
      { name: "description", content: "Review CCTV recording timelines and create evidence clips for specific time ranges." },
    ],
  }),
  component: RecordingsPage,
});
