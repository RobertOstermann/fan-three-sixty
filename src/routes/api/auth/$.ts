import { createFileRoute } from "@tanstack/react-router";

import { handleAuthRequest } from "@/server/auth";

const handler = ({ request }: { request: Request }) =>
  handleAuthRequest(request);

export const Route = createFileRoute("/api/auth/$")({
  server: { handlers: { GET: handler, POST: handler } },
});
