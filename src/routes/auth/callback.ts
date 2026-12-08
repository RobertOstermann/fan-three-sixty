import { createFileRoute } from "@tanstack/react-router";

import { handleOAuthCallback } from "@/server/auth";

export const Route = createFileRoute("/auth/callback")({
  server: {
    handlers: { GET: ({ request }) => handleOAuthCallback(request) },
  },
});
