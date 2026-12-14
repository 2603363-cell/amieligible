// Client-safe types and matching logic for the opportunity library.

export type OpportunityType = "scholarship" | "admission" | "internship" | "job";

export const OPPORTUNITY_TYPES: OpportunityType[] = [
  "scholarship",
  "admission",
  "internship",
  "job",
];

export const typeNames: Record<OpportunityType, string> = {
  scholarship: "Scholarship",
  admission: "Admission",
  internship: "Internship",
  job: "Job",
};

export function isOpportunityType(value: unknown): value is OpportunityType {
  return typeof value === "string" && (OPPORTUNITY_TYPES as string[]).includes(value);
}

export type Opportunity = {
  id: string;
  /** true for an official portal we only link to; false for a listing pulled from a checked feed */
  isSource: boolean;
  type: OpportunityType;
  name: string;
  provider: string;
  region: string;
  location: string;
  field: string;
  summary: string;
  /** official source page for the listing or portal */
  url: string;
  applyUrl: string;
  salaryText: string;
  educationRequired: string;
  experienceRequired: string;
  deadline: string | null;
  publishedAt: string | null;
  lastCheckedAt: string | null;
  sourceName: string;
  levels: string[];
  workMode: string;
};

export type FeedStatus = {
  id: string;
  name: string;
  provider: string;
  url: string;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  status: "ok" | "error" | "never";
  message: string;
};

export type Library = {
  items: Opportunity[];
  feeds: FeedStatus[];
  /** set when stored listings could not be read; the official-source directory is still returned */
  error: string | null;
};

export type Profile = {
  interest?: string;
  location?: string;
  education?: string;
  marks?: string;
  field?: string;
  fundingPreference?: string;
  degreeLevel?: string;
  skills?: string;
  experience?: string;
  workMode?: string;
  commitment?: string;
  salary?: string;
};

function norm(value: string | undefined): string[] {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export type Fit = { score: number; reasons: string[] };

/**
 * Compares a saved profile with an opportunity. The score is an estimate to help
 * ordering, never an eligibility, admission or hiring decision.
 */
export function getFit(o: Opportunity, p: Profile): Fit {
  let score = 40;
  const reasons: string[] = [];

  if (p.interest && p.interest !== "all") {
    if (o.type === p.interest) {
      score += 14;
      reasons.push("opportunity type matches");
    } else {
      score -= 30;
      reasons.push("different opportunity type");
    }
  }

  if (p.education && p.education !== "any") {
    if (o.levels.includes(p.education)) {
      score += 12;
      reasons.push("education level may fit");
    } else if (o.type === "scholarship" || o.type === "admission") {
      score -= 12;
      reasons.push("study level may differ");
    }
  }

  const text = norm(`${o.field} ${o.name} ${o.summary}`);
  const field = norm(p.field);
  if (field.length) {
    const hits = field.filter((t) => text.includes(t));
    if (hits.length) {
      score += Math.min(15, 6 + hits.length * 3);
      reasons.push("field or role aligns");
    } else {
      score -= 3;
    }
  }

  const skills = norm(p.skills);
  if (skills.length) {
    const hits = skills.filter((t) => text.includes(t));
    if (hits.length) {
      score += Math.min(18, 6 + hits.length * 4);
      reasons.push(`${hits.length} skill match${hits.length === 1 ? "" : "es"}`);
    } else {
      score -= 4;
      reasons.push("review the requested skills");
    }
  }

  if (p.location && p.location !== "any") {
    const wanted = p.location.toLowerCase();
    const place = `${o.location} ${o.region}`.toLowerCase();
    if (place.includes(wanted)) {
      score += 7;
      reasons.push("location may fit");
    } else if (!o.isSource && o.workMode !== "Remote") {
      score -= 8;
      reasons.push("location may not fit");
    }
  }

  if (p.workMode && p.workMode !== "any" && o.workMode) {
    if (o.workMode === p.workMode || o.workMode === "Flexible") {
      score += 7;
      reasons.push("work arrangement matches");
    } else {
      score -= 7;
      reasons.push("work arrangement differs");
    }
  }

  return { score: Math.max(20, Math.min(score, 98)), reasons };
}

/** Deterministic date-time text (same on server and browser). */
export function formatChecked(iso: string | null): string {
  if (!iso) return "not checked yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "not checked yet";
  return (
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Karachi",
    }).format(d) + " PKT"
  );
}

export function formatDay(day: string | null): string {
  if (!day) return "";
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

/** Only https links are opened; anything else falls back to a harmless anchor. */
export function safeHref(value: string): string {
  try {
    const u = new URL(value);
    return u.protocol === "https:" ? u.href : "#";
  } catch {
    return "#";
  }
}
