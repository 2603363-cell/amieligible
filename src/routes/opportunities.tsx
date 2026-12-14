import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo } from "react";
import { OpportunityCard } from "@/components/opportunity-card";
import { useProfile, useSaved } from "@/lib/device-store";
import { refreshListings } from "@/lib/library.functions";
import { libraryQuery } from "@/lib/library-query";
import { formatChecked, getFit } from "@/lib/opportunities";

type LibrarySearch = {
  type?: string;
  q?: string;
  cat?: string;
  level?: string;
  work?: string;
  sort?: string;
};

function text(v: unknown): string | undefined {
  return typeof v === "string" && v !== "" ? v.slice(0, 120) : undefined;
}

export const Route = createFileRoute("/opportunities")({
  validateSearch: (search: Record<string, unknown>): LibrarySearch => {
    const out: LibrarySearch = {};
    const type = text(search["type"]);
    const q = text(search["q"]);
    const cat = text(search["cat"]);
    const level = text(search["level"]);
    const work = text(search["work"]);
    const sort = text(search["sort"]);
    if (type) out.type = type;
    if (q) out.q = q;
    if (cat) out.cat = cat;
    if (level) out.level = level;
    if (work) out.work = work;
    if (sort) out.sort = sort;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Explore opportunities — Am I Eligible?" },
      {
        name: "description",
        content:
          "Search and filter checked job and internship listings plus official scholarship and admission portals for Pakistan and abroad.",
      },
      { property: "og:title", content: "Explore opportunities — Am I Eligible?" },
      {
        property: "og:description",
        content:
          "Search and filter checked job and internship listings plus official scholarship and admission portals for Pakistan and abroad.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(libraryQuery),
  component: Explore,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="wrap site-message">
      <h1>The library didn’t load</h1>
      <p>{error instanceof Error ? "Please refresh and try again." : "Please try again."}</p>
    </main>
  ),
  notFoundComponent: () => (
    <main className="wrap site-message">
      <h1>Page not found</h1>
    </main>
  ),
});

const CHIPS = [
  ["all", "All"],
  ["scholarship", "Scholarships"],
  ["admission", "Admissions"],
  ["internship", "Internships"],
  ["job", "Jobs"],
  ["saved", "Saved"],
] as const;

function Explore() {
  const { data } = useSuspenseQuery(libraryQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const profile = useProfile();
  const saved = useSaved();
  const queryClient = useQueryClient();
  const refresh = useServerFn(refreshListings);
  const refreshMutation = useMutation({
    mutationFn: () => refresh(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: libraryQuery.queryKey }),
  });

  const hasProfile = Object.keys(profile).length > 0;
  const active = CHIPS.some(([t]) => t === search.type) ? (search.type ?? "all") : "all";
  const listingCount = data.items.filter((o) => !o.isSource).length;

  const update = (patch: LibrarySearch) =>
    navigate({
      to: ".",
      search: (prev) => {
        const next: Record<string, string> = {};
        for (const [k, v] of Object.entries({ ...prev, ...patch })) {
          if (typeof v === "string" && v !== "" && v !== "all" && !(k === "sort" && v === "match"))
            next[k] = v;
        }
        return next;
      },
      replace: true,
      resetScroll: false,
    });
  const clear = () => navigate({ to: ".", search: {}, replace: true, resetScroll: false });

  const items = useMemo(() => {
    const q = (search.q ?? "").trim().toLowerCase();
    const cat = search.cat ?? "all";
    const level = search.level ?? "all";
    const work = search.work ?? "all";
    const list = data.items.filter(
      (o) =>
        (active === "all" || (active === "saved" ? saved.includes(o.id) : o.type === active)) &&
        (cat === "all" || o.type === cat) &&
        (level === "all" || o.isSource || o.levels.includes(level)) &&
        (work === "all" || !o.workMode || o.workMode === work || o.workMode === "Flexible") &&
        (!q ||
          [o.name, o.provider, o.field, o.summary, o.location, o.educationRequired]
            .join(" ")
            .toLowerCase()
            .includes(q)),
    );
    if (search.sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (search.sort === "type") return [...list].sort((a, b) => a.type.localeCompare(b.type));
    if (!hasProfile) return list;
    return list
      .map((o) => ({ o, score: getFit(o, profile).score }))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.o);
  }, [
    data.items,
    search.q,
    search.cat,
    search.level,
    search.work,
    search.sort,
    active,
    saved,
    profile,
    hasProfile,
  ]);

  const chips = CHIPS.map(([t, label]) => {
    const n =
      t === "all"
        ? data.items.length
        : t === "saved"
          ? data.items.filter((o) => saved.includes(o.id)).length
          : data.items.filter((o) => o.type === t).length;
    return (
      <button
        key={t}
        type="button"
        className={`filter-chip${active === t ? " selected" : ""}`}
        aria-pressed={active === t}
        onClick={() => update({ type: t, cat: "all" })}
      >
        {label} <span>{n}</span>
      </button>
    );
  });

  const banner = (
    <div className="live-data-banner">
      <span className="live-banner-icon">↻</span>
      <div className="live-banner-copy">
        <b>Where these listings come from</b>
        <p>
          Job and internship ads are stored from the SkillzDunya public jobs feed and re-checked
          every six hours. Scholarship and admission portals are linked, not copied — verify current
          calls, requirements and dates there.
        </p>
        <div role="status" aria-live="polite">
          {data.error ? <small>{data.error}</small> : null}
          <ul className="feed-list">
            {data.feeds.map((f) => (
              <li key={f.id} className={f.status === "error" ? "feed-error" : undefined}>
                <b>{f.name}</b> ·{" "}
                {f.status === "never"
                  ? "not checked yet"
                  : f.status === "ok"
                    ? `checked ${formatChecked(f.lastCheckedAt)} · ${f.message}`
                    : `last check failed ${formatChecked(f.lastCheckedAt)}${
                        f.lastSuccessAt
                          ? ` · showing listings stored ${formatChecked(f.lastSuccessAt)}`
                          : ""
                      }`}
              </li>
            ))}
          </ul>
          {refreshMutation.isError ? (
            <small>Refresh failed. Stored listings are still shown; please try again.</small>
          ) : refreshMutation.data ? (
            <small>{refreshMutation.data.message}</small>
          ) : null}
        </div>
      </div>
      <button
        className="button button-outline"
        id="refresh-live"
        type="button"
        disabled={refreshMutation.isPending}
        onClick={() => refreshMutation.mutate()}
      >
        {refreshMutation.isPending ? "Checking…" : "Refresh listings"}
      </button>
    </div>
  );

  return (
    <main className="wrap subpage">
      <div className="page-intro">
        <div>
          <div className="eyebrow">THE OPPORTUNITY LIBRARY</div>
          <h1>
            Good options.
            <br />
            <em>One clearer view.</em>
          </h1>
          <p>
            Explore checked job and internship ads plus official scholarship and admission portals.
            Filter by what matters to you.
          </p>
        </div>
        <div className="library-stat">
          <b>{listingCount}</b>
          <small>
            checked listings +<br />
            {data.items.length - listingCount} official portals
          </small>
        </div>
      </div>{" "}
      <div className="library-toolbar">
        <label className="search-box">
          <span>⌕</span>
          <input
            value={search.q ?? ""}
            onChange={(e) => update({ q: e.target.value })}
            id="search"
            type="search"
            placeholder="Search roles, skills, fields or keywords"
            aria-label="Search opportunities"
          />
        </label>
        <label className="filter-select">
          <span>TYPE</span>
          <select
            value={search.cat ?? "all"}
            onChange={(e) => update({ cat: e.target.value })}
            id="type-filter"
          >
            <option value="all">All opportunities</option>
            <option value="scholarship">Scholarships</option>
            <option value="admission">Admissions</option>
            <option value="internship">Internships</option>
            <option value="job">Jobs</option>
          </select>
        </label>
        <label className="filter-select">
          <span>LEVEL</span>
          <select
            value={search.level ?? "all"}
            onChange={(e) => update({ level: e.target.value })}
            id="level-filter"
          >
            <option value="all">Any level</option>
            <option value="intermediate">Intermediate</option>
            <option value="undergraduate">Undergraduate</option>
            <option value="graduate">Graduate</option>
          </select>
        </label>
        <label className="filter-select">
          <span>WORK SETUP</span>
          <select
            value={search.work ?? "all"}
            onChange={(e) => update({ work: e.target.value })}
            id="work-filter"
          >
            <option value="all">Any setup</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </label>
        <label className="filter-select">
          <span>ORDER BY</span>
          <select
            value={search.sort ?? "match"}
            onChange={(e) => update({ sort: e.target.value })}
            id="sort-filter"
          >
            <option value="match">Best fit</option>
            <option value="name">Name A–Z</option>
            <option value="type">Category</option>
          </select>
        </label>
      </div>{" "}
      <div className="filter-meta">
        <div className="filter-chips" id="filter-chips">
          {chips}
        </div>
        <span id="library-count">
          {items.length} current source{items.length === 1 ? "" : "s or listings"}
        </span>
      </div>{" "}
      {banner}
      <div id="library-results" className="opportunity-grid" hidden={items.length === 0}>
        {items.map((o) => (
          <OpportunityCard key={o.id} o={o} profile={profile} showFit={hasProfile && !o.isSource} />
        ))}
      </div>
      <div id="empty-state" className="empty-state" hidden={items.length > 0}>
        <span>⌕</span>
        <h3>No opportunities match those filters.</h3>
        <p>Try a broader search or clear your filters.</p>
        <button type="button" className="button button-outline" id="clear-filters" onClick={clear}>
          Clear filters
        </button>
      </div>
      <div className="library-bottom">
        <div className="eyebrow">A CLEARER NEXT STEP, NOT A PROMISE</div>
        <h2>
          Found something <em>interesting?</em>
        </h2>
        <p>See how it fits your profile, then confirm the details with the provider.</p>
        <Link to="/match" className="button button-primary">
          Build my opportunity map <span>↗</span>
        </Link>
      </div>
    </main>
  );
}
