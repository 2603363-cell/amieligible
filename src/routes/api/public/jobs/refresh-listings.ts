import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { refreshFeeds } from "@/lib/library.server";

// Called by the managed schedule. Re-checks every feed and marks expired listings.
export const Route = createFileRoute("/api/public/jobs/refresh-listings")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        try {
          const result = await refreshFeeds({ force: true });
          return Response.json({ success: true, refreshed: result.refreshed });
        } catch (e) {
          console.error("scheduled refresh failed", e);
          return Response.json({ success: false }, { status: 500 });
        }
      },
    },
  },
});
