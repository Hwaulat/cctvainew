import { createFileRoute } from "@tanstack/react-router";

import { EventsPage } from "@/components/pages/events-page";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events — CCTV AI Monitor" },
      { name: "description", content: "Review AI detection results and log operator verification status." },
    ],
  }),
  component: EventsPage,
});
