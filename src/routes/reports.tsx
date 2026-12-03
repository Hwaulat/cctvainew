import { createFileRoute } from "@tanstack/react-router";

import { ReportsPage } from "@/components/pages/reports-page";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports — CCTV AI Monitor" },
      { name: "description", content: "Operational metrics summary, camera availability, and CSV report export." },
    ],
  }),
  component: ReportsPage,
});
