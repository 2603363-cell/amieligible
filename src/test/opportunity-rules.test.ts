import { describe, expect, it } from "vitest";
import { directoryItem } from "@/lib/directory";
import { mapFeedJob } from "@/lib/feed-map";
import { getFit } from "@/lib/opportunities";
import { partnerSchema } from "@/lib/partner-schema";

const base = { slug: "abc", title: "Data Analyst", source_url: "https://skillzdunya.com/job/abc" };
const NOW = "2026-12-14T00:00:00.000Z";

describe("feed listings", () => {
  it("drops expired ads and ads past their deadline", () => {
    expect(mapFeedJob({ ...base, is_expired: true }, "s", "2026-12-14", NOW)).toBeNull();
    expect(mapFeedJob({ ...base, deadline: "2026-12-13" }, "s", "2026-12-14", NOW)).toBeNull();
    expect(mapFeedJob({ ...base, deadline: "2026-12-14" }, "s", "2026-12-14", NOW)?.deadline).toBe(
      "2026-12-14",
    );
  });

  it("requires an https source link and gives duplicates the same key", () => {
    expect(
      mapFeedJob({ ...base, source_url: "http://insecure.example/x" }, "s", "2026-12-14", NOW),
    ).toBeNull();
    const a = mapFeedJob(base, "s", "2026-12-14", NOW);
    const b = mapFeedJob({ ...base, title: "Data Analyst (updated)" }, "s", "2026-12-14", NOW);
    expect(a?.dedupe_key).toBe("skillzdunya-abc");
    expect(b?.dedupe_key).toBe(a?.dedupe_key);
  });

  it("files internships separately from jobs", () => {
    expect(
      mapFeedJob({ ...base, title: "Summer Internship Programme" }, "s", "2026-12-14", NOW)
        ?.category,
    ).toBe("internship");
    expect(
      mapFeedJob({ ...base, title: "International Sales Officer" }, "s", "2026-12-14", NOW)
        ?.category,
    ).toBe("job");
  });
});

describe("profile fit", () => {
  const job = {
    ...directoryItem({
      id: "x",
      type: "job",
      name: "Data Analyst",
      provider: "P",
      region: "Lahore",
      field: "Analytics",
      summary: "",
      url: "https://example.org",
    }),
    isSource: false,
  };

  it("stays between 20 and 98 and rewards a matching type and field", () => {
    const match = getFit(job, { interest: "job", field: "data analyst", location: "Lahore" });
    const mismatch = getFit(job, { interest: "scholarship" });
    expect(match.score).toBeGreaterThan(mismatch.score);
    expect(match.score).toBeLessThanOrEqual(98);
    expect(mismatch.score).toBeGreaterThanOrEqual(20);
    expect(getFit(job, {}).score).toBe(40);
  });
});

describe("partner form", () => {
  const ok = {
    organization: "Example University",
    contactName: "Ayesha Khan",
    email: "a@example.edu.pk",
    organizationType: "",
    opportunityType: "",
    website: "",
    message: "We would like to list our scholarships.",
    trap: "",
  };
  it("accepts a complete message and rejects a bad email or short message", () => {
    expect(partnerSchema.safeParse(ok).success).toBe(true);
    expect(partnerSchema.safeParse({ ...ok, email: "not-an-email" }).success).toBe(false);
    expect(partnerSchema.safeParse({ ...ok, message: "hi" }).success).toBe(false);
    expect(partnerSchema.safeParse({ ...ok, website: "http://plain.example" }).success).toBe(false);
  });
});
