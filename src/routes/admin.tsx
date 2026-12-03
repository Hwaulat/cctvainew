import { createFileRoute } from "@tanstack/react-router";

import { AdminPage } from "@/components/pages/admin-page";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administration — CCTV AI Monitor" },
      { name: "description", content: "Manage user roles, retention policies, worker health, and audit trails." },
    ],
  }),
  component: AdminPage,
});
