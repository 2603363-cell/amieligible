import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { directoryItem, fallbackDirectory } from "./directory";
import { mapFeedJob, type FeedJob, type ListingRow } from "./feed-map";
import {
  isOpportunityType,
  type FeedStatus,
  type Library,
  type Opportunity,
} from "./opportunities";

const FEED_BASE = "https://skillzdunya.com/api/v1/jobs?status=open";
// Without a key the feed allows page 1 of each filtered query (up to 5 ads). With an approved
// key (SKILLZDUNYA_API_KEY) it returns up to 100 per query.
const FEED_QUERIES: Record<string, string[]> = {
  "skillzdunya-pk": [
    "sort=newest",
    "sort=deadline",
    "sort=popular",
    "sort=newest&government=true",
    "sort=newest&government=false",
    "sort=newest&q=internship",
  ],
  "skillzdunya-intl": ["sort=newest&international=true", "sort=deadline&international=true"],
};
const MIN_REFRESH_GAP_MS = 10 * 60 * 1000;

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function fetchLibrary(): Promise<Library> {
  try {
    const db = publicClient();
    const today = todayUtc();
    const [sources, listings] = await Promise.all([
      db.from("sources").select("*").order("sort_order").order("id"),
      db
        .from("listings")
        .select("*")
        .eq("status", "active")
        .or(`deadline.is.null,deadline.gte.${today}`)
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("id")
        .limit(600),
    ]);
    if (sources.error || listings.error) throw new Error("read failed");

    const names = new Map(sources.data.map((s) => [s.id, s.provider]));
    const feeds: FeedStatus[] = sources.data
      .filter((s) => s.kind === "feed")
      .map((s) => ({
        id: s.id,
        name: s.name,
        provider: s.provider,
        url: s.url,
        lastCheckedAt: s.last_checked_at,
        lastSuccessAt: s.last_success_at,
        status: s.last_status === "ok" ? "ok" : s.last_status === "error" ? "error" : "never",
        message: s.last_message,
      }));

    const items: Opportunity[] = [];
    for (const l of listings.data) {
      if (!isOpportunityType(l.category)) continue;
      items.push({
        id: l.dedupe_key,
        isSource: false,
        type: l.category,
        name: l.title,
        provider: l.organization || "See listing",
        region: l.region === "international" ? "Overseas / international" : "Pakistan",
        location: l.location,
        field: l.field,
        summary: l.description,
        url: l.source_url,
        applyUrl: l.apply_url,
        salaryText: l.salary_text,
        educationRequired: l.education_required,
        experienceRequired: l.experience_required,
        deadline: l.deadline,
        publishedAt: l.published_at,
        lastCheckedAt: l.last_checked_at,
        sourceName: names.get(l.source_id) ?? "",
        levels: ["intermediate", "undergraduate", "graduate"],
        workMode: "",
      });
    }
    for (const s of sources.data) {
      if (s.kind !== "directory" || !isOpportunityType(s.category)) continue;
      items.push(
        directoryItem({
          id: s.id,
          type: s.category,
          name: s.name,
          provider: s.provider,
          region: s.region,
          field: s.field,
          summary: s.summary,
          url: s.url,
        }),
      );
    }
    return { items, feeds, error: null };
  } catch (e) {
    console.error("library read failed", e);
    return {
      items: fallbackDirectory,
      feeds: [],
      error: "Stored listings are unavailable right now. Official portals are still listed below.",
    };
  }
}

export type RefreshResult = { refreshed: boolean; message: string };

async function fetchFeed(query: string, apiKey: string | undefined): Promise<FeedJob[]> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (apiKey) headers["X-Api-Key"] = apiKey;
  const res = await fetch(`${FEED_BASE}&per_page=${apiKey ? 100 : 5}&${query}`, {
    headers,
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) throw new Error(`feed responded ${res.status}`);
  const body = (await res.json()) as { data?: unknown };
  return Array.isArray(body.data) ? (body.data as FeedJob[]) : [];
}

/** Checks every feed, stores new and changed listings, and marks expired ones. */
export async function refreshFeeds(opts: { force: boolean }): Promise<RefreshResult> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const now = new Date();
  const checkedAt = now.toISOString();
  const today = todayUtc();

  const current = await supabaseAdmin
    .from("sources")
    .select("id,last_checked_at")
    .eq("kind", "feed");
  if (current.error) throw new Error("could not read sources");
  if (!opts.force) {
    const allRecent =
      current.data.length > 0 &&
      current.data.every(
        (s) =>
          s.last_checked_at &&
          now.getTime() - new Date(s.last_checked_at).getTime() < MIN_REFRESH_GAP_MS,
      );
    if (allRecent) {
      return { refreshed: false, message: "Listings were checked in the last 10 minutes." };
    }
  }

  const apiKey = process.env["SKILLZDUNYA_API_KEY"] || undefined;
  let failed = 0;
  let stored = 0;

  for (const [sourceId, queries] of Object.entries(FEED_QUERIES)) {
    const results = await Promise.allSettled(queries.map((q) => fetchFeed(q, apiKey)));
    const ok = results.filter((r) => r.status === "fulfilled");
    if (ok.length === 0) {
      failed += 1;
      await supabaseAdmin
        .from("sources")
        .update({
          last_checked_at: checkedAt,
          last_status: "error",
          last_message: "The feed could not be reached.",
        })
        .eq("id", sourceId);
      continue;
    }
    const rows = new Map<string, ListingRow>();
    for (const r of ok) {
      for (const job of r.value) {
        const row = mapFeedJob(job, sourceId, today, checkedAt);
        if (row) rows.set(row.dedupe_key, row);
      }
    }
    let message = `${rows.size} open listing${rows.size === 1 ? "" : "s"} confirmed`;
    let status = "ok";
    if (rows.size > 0) {
      const up = await supabaseAdmin
        .from("listings")
        .upsert([...rows.values()], { onConflict: "dedupe_key" });
      if (up.error) {
        console.error("listing upsert failed", up.error.message);
        status = "error";
        message = "Listings were fetched but could not be saved.";
        failed += 1;
      } else {
        stored += rows.size;
      }
    }
    await supabaseAdmin
      .from("sources")
      .update({
        last_checked_at: checkedAt,
        last_status: status,
        last_message: message,
        ...(status === "ok" ? { last_success_at: checkedAt } : {}),
      })
      .eq("id", sourceId);
  }

  // Expiry: past deadline, or no deadline and not confirmed open for 14 days. Old expired rows are removed.
  const staleCut = new Date(now.getTime() - 14 * 86_400_000).toISOString();
  const purgeCut = new Date(now.getTime() - 60 * 86_400_000).toISOString();
  await supabaseAdmin
    .from("listings")
    .update({ status: "expired" })
    .eq("status", "active")
    .lt("deadline", today);
  await supabaseAdmin
    .from("listings")
    .update({ status: "expired" })
    .eq("status", "active")
    .is("deadline", null)
    .lt("last_checked_at", staleCut);
  await supabaseAdmin
    .from("listings")
    .delete()
    .eq("status", "expired")
    .lt("last_checked_at", purgeCut);

  if (failed === Object.keys(FEED_QUERIES).length) {
    return {
      refreshed: false,
      message: "The job feeds could not be reached. Showing stored listings.",
    };
  }
  return {
    refreshed: true,
    message:
      failed > 0
        ? `Checked with problems: ${stored} listings confirmed, one feed failed.`
        : `Checked just now: ${stored} open listings confirmed.`,
  };
}
