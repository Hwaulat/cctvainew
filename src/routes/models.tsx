import { createFileRoute } from "@tanstack/react-router";

import { ModelsPage } from "@/components/pages/models-page";

export const Route = createFileRoute("/models")({
  head: () => ({
    meta: [
      { title: "AI Models — CCTV AI Monitor" },
      { name: "description", content: "Manage AI model registry, area assignments, and inference parameters." },
    ],
  }),
  component: ModelsPage,
});
