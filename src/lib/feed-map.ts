// Pure mapping from a SkillzDunya feed record to a stored listing row.

export type FeedJob = {
  id?: number | string;
  slug?: string;
  title?: string;
  url?: string;
  source_url?: string;
  apply_url?: string | null;
  official_source_url?: string | null;
  organization?: { title?: string } | null;
  organization_type?: string | null;
  is_international?: boolean;
  published_at?: string | null;
  deadline?: string | null;
  is_expired?: boolean;
  salary_range?: string | null;
  education_required?: string | null;
  experience_required?: string | null;
  cities?: { title?: string }[] | null;
  categories?: { title?: string }[] | null;
};

export type ListingRow = {
  source_id: string;
  dedupe_key: string;
  category: "job" | "internship";
  region: "pakistan" | "international";
  title: string;
  organization: string;
  description: string;
  location: string;
  field: string;
  education_required: string;
  experience_required: string;
  salary_text: string;
  deadline: string | null;
  published_at: string | null;
  source_url: string;
  apply_url: string;
  status: "active";
  last_checked_at: string;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function httpsUrl(value: unknown): string {
  try {
    const u = new URL(String(value ?? ""));
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

/** Returns null for records that must not be stored: expired, past deadline, untitled or without a source link. */
export function mapFeedJob(
  j: FeedJob,
  sourceId: string,
  today: string,
  checkedAt: string,
): ListingRow | null {
  const title = clean(j.title, 300);
  if (!title || j.is_expired) return null;
  const deadline = j.deadline && DAY.test(j.deadline) ? j.deadline : null;
  if (deadline && deadline < today) return null;
  const sourceUrl = httpsUrl(j.source_url) || httpsUrl(j.url);
  if (!sourceUrl) return null;
  const key = j.slug ?? j.id;
  if (key == null || key === "") return null;

  const categories = (j.categories ?? []).map((c) => clean(c.title, 60)).filter(Boolean);
  const cities = (j.cities ?? []).map((c) => clean(c.title, 60)).filter(Boolean);
  const isInternship = /\bintern(ship|ships|s|ee)?\b|\btrainee|\bapprentice/i.test(
    `${title} ${categories.join(" ")}`,
  );
  const international = j.is_international === true;

  return {
    source_id: sourceId,
    dedupe_key: `skillzdunya-${key}`,
    category: isInternship ? "internship" : "job",
    region: international ? "international" : "pakistan",
    title,
    organization: clean(j.organization?.title, 200),
    description: "",
    location:
      cities.slice(0, 6).join(", ") || (international ? "Overseas / international" : "Pakistan"),
    field: categories.slice(0, 3).join(" · ") || clean(j.organization_type, 80) || "Jobs",
    education_required: clean(j.education_required, 500),
    experience_required: clean(j.experience_required, 300),
    salary_text: clean(j.salary_range, 200),
    deadline,
    published_at: j.published_at && DAY.test(j.published_at) ? j.published_at : null,
    source_url: sourceUrl,
    apply_url: httpsUrl(j.official_source_url) || httpsUrl(j.apply_url),
    status: "active",
    last_checked_at: checkedAt,
  };
}
