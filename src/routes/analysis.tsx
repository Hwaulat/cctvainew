import { createFileRoute } from "@tanstack/react-router";

import { AnalysisPage } from "@/components/pages/analysis-page";

export const Route = createFileRoute("/analysis")({
  head: () => ({
    meta: [
      { title: "Video Analysis — CCTV AI Monitor" },
      { name: "description", content: "Queue and monitor offline video analysis using selected AI models." },
    ],
  }),
  component: AnalysisPage,
});
