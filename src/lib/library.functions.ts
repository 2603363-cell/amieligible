import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { fetchLibrary, refreshFeeds } from "./library.server";
import { partnerSchema } from "./partner-schema";

export const getLibrary = createServerFn({ method: "GET" }).handler(async () => fetchLibrary());

// Public by design: anyone may ask for a re-check. The server skips it when feeds were checked in the last 10 minutes.
export const refreshListings = createServerFn({ method: "POST" }).handler(async () => {
  try {
    return await refreshFeeds({ force: false });
  } catch (e) {
    console.error("refresh failed", e);
    return {
      refreshed: false,
      message: "Refresh failed. Showing stored listings; please try again.",
    };
  }
});

export const submitPartnerInterest = createServerFn({ method: "POST" })
  .inputValidator((d) => partnerSchema.parse(d))
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("partner_submissions").insert({
      id,
      organization: data.organization,
      contact_name: data.contactName,
      email: data.email,
      organization_type: data.organizationType,
      opportunity_type: data.opportunityType,
      website: data.website,
      message: data.message,
    });
    if (error) {
      console.error("partner submission failed", error.message);
      return { ok: false as const };
    }
    if (data.trap) return { ok: true as const }; // filled by a bot: stored, not emailed
    await notifyOwner(
      {
        subject: "New partner interest on Am I Eligible?",
        text: `Organisation: ${data.organization}\nContact: ${data.contactName}\nEmail: ${data.email}\nOrganisation type: ${data.organizationType || "-"}\nOpportunity type: ${data.opportunityType || "-"}\nWebsite: ${data.website || "-"}\n\n${data.message}`,
        replyTo: data.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `partner-${id}` },
    );
    return { ok: true as const };
  });
