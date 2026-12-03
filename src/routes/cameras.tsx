import { createFileRoute } from "@tanstack/react-router";

import { CamerasPage } from "@/components/pages/cameras-page";

export const Route = createFileRoute("/cameras")({
  head: () => ({
    meta: [
      { title: "Areas & Cameras — CCTV AI Monitor" },
      { name: "description", content: "Manage camera directory, connection status, recording, and assigned AI models." },
    ],
  }),
  component: CamerasPage,
});
