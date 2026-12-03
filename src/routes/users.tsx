import { createFileRoute } from "@tanstack/react-router";

import { UsersPage } from "@/components/pages/users-page";

export const Route = createFileRoute("/users")({
  head: () => ({
    meta: [
      { title: "Users Management — CCTV AI Monitor" },
      { name: "description", content: "Manage user accounts, roles, and module permissions." },
    ],
  }),
  component: UsersPage,
});
