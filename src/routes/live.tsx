import { createFileRoute } from "@tanstack/react-router";

import { LivePage } from "@/components/pages/live-page";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Monitoring — CCTV AI Monitor" },
      { name: "description", content: "Monitor live camera grid with area filters, status filters, and AI detection overlays." },
    ],
  }),
  component: LivePage,
});
