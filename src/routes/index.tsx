import { createFileRoute } from "@tanstack/react-router";

import { OverviewPage } from "@/components/pages/overview-page";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — CCTV AI Monitor" },
      { name: "description", content: "Daily overview of cameras, AI analytics, event priorities, and service health by Ragdalion Technology." },
    ],
  }),
  component: OverviewPage,
});
