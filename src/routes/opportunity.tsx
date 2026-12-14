import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { SaveButton } from "@/components/opportunity-card";
import { useProfile } from "@/lib/device-store";
import { libraryQuery } from "@/lib/library-query";
import { formatChecked, formatDay, getFit, safeHref, typeNames } from "@/lib/opportunities";

export const Route = createFileRoute("/opportunity")({
  validateSearch: (search: Record<string, unknown>): { id?: string } => {
    const id = search["id"];
    return typeof id === "string" && id !== "" ? { id: id.slice(0, 300) } : {};
  },
  head: () => ({
    meta: [
      { title: "Opportunity details — Am I Eligible?" },
      {
        name: "description",
        content:
          "Details available from the source, with a direct link to the official provider page.",
      },
      { property: "og:title", content: "Opportunity details — Am I Eligible?" },
      {
        property: "og:description",
        content:
          "Details available from the source, with a direct link to the official provider page.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(libraryQuery),
  component: Detail,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="wrap site-message">
      <h1>This listing didn’t load</h1>
      <p>{error instanceof Error ? "Please refresh and try again." : "Please try again."}</p>
    </main>
  ),
  notFoundComponent: () => (
    <main className="wrap site-message">
      <h1>Page not found</h1>
    </main>
  ),
});

const MISSING = "Not provided by the source — check the provider";

function Detail() {
  const { data } = useSuspenseQuery(libraryQuery);
  const { id } = Route.useSearch();
  const profile = useProfile();
  const o = data.items.find((x) => x.id === id);
  const hasProfile = Object.keys(profile).length > 0;

  return (
    <main className="wrap subpage detail-page">
      <Link className="back-link" to="/opportunities">
        ← Back to all opportunities
      </Link>
      {!o ? (
        <div className="detail-layout">
          <article className="detail-main">
            <div className="detail-hero">
              <h1>This listing is not available in the current library.</h1>
              <p>
                It may have expired or been removed. Open the opportunity library to see current
                listings and official source pages.
              </p>
              <Link className="button button-primary" to="/opportunities">
                Browse current listings <span>↗</span>
              </Link>
            </div>
          </article>
        </div>
      ) : (
        <div className="detail-layout">
          <article className="detail-main">
            <div className="detail-hero">
              <span className="type-pill" data-type={o.type}>
                {typeNames[o.type]}
              </span>
              <div className="provider">{o.provider}</div>
              <h1>{o.name}</h1>
              {o.summary ? <p>{o.summary}</p> : null}
              <a
                className="button button-primary"
                href={safeHref(o.url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {o.isSource ? "Open current provider page" : "Open the official source listing"}{" "}
                <span>↗</span>
              </a>
            </div>
            <div className="detail-body">
              {o.isSource ? (
                <section>
                  <h2>What to know</h2>
                  <p>
                    This is an official portal that we link to rather than copy. We do not hold its
                    individual listings, deadlines or eligibility rules. Check current eligibility,
                    deadlines and application instructions directly with the provider before
                    applying.
                  </p>
                </section>
              ) : (
                <>
                  <section>
                    <h2>Requirements listed by the source</h2>
                    <ul className="criteria-list">
                      <li>
                        <span>✓</span>Education: {o.educationRequired || MISSING}
                      </li>
                      <li>
                        <span>✓</span>Experience: {o.experienceRequired || MISSING}
                      </li>
                      <li>
                        <span>✓</span>Confirm the latest deadline and application route with the
                        provider
                      </li>
                    </ul>
                  </section>
                  <section>
                    <h2>How to apply</h2>
                    {o.applyUrl ? (
                      <p>
                        The source lists an application page run by the employer. Read the full
                        advertisement first, then apply there:{" "}
                        <a
                          className="inline-link"
                          href={safeHref(o.applyUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          employer’s application page ↗
                        </a>
                      </p>
                    ) : (
                      <p>
                        The source did not provide a direct application link. Open the source
                        listing for the application instructions in the advertisement.
                      </p>
                    )}
                  </section>
                  <section>
                    <h2>Before you apply</h2>
                    <div className="checklist">
                      <label>
                        <input type="checkbox" /> I checked the current role requirements on the
                        official page
                      </label>
                      <label>
                        <input type="checkbox" /> I confirmed the deadline and application route
                      </label>
                      <label>
                        <input type="checkbox" /> I know which documents or work samples are
                        required
                      </label>
                    </div>
                  </section>
                  <p>
                    Listing data from{" "}
                    <a
                      className="inline-link"
                      href={safeHref(o.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      SkillzDunya
                    </a>
                    . We have not verified it independently.
                  </p>
                </>
              )}
            </div>
          </article>
          <aside className="detail-sidebar">
            <div className="detail-aside-card">
              <h3>{o.isSource ? "Source details" : "At a glance"}</h3>
              <div className="snapshot-row">
                <span>Category</span>
                <span>{typeNames[o.type]}</span>
              </div>
              <div className="snapshot-row">
                <span>{o.isSource ? "Coverage" : "Location"}</span>
                <span>{o.location || o.region || MISSING}</span>
              </div>
              <div className="snapshot-row">
                <span>Field</span>
                <span>{o.field || MISSING}</span>
              </div>
              {!o.isSource ? (
                <>
                  <div className="snapshot-row">
                    <span>Salary</span>
                    <span>{o.salaryText || MISSING}</span>
                  </div>
                  <div className="snapshot-row">
                    <span>Posted</span>
                    <span>{o.publishedAt ? formatDay(o.publishedAt) : MISSING}</span>
                  </div>
                </>
              ) : null}
              <div className="snapshot-row">
                <span>Deadline</span>
                <span>{o.deadline ? formatDay(o.deadline) : "Check provider"}</span>
              </div>
              <div className="snapshot-row">
                <span>Last checked</span>
                <span>
                  {o.isSource ? "Not checked automatically" : formatChecked(o.lastCheckedAt)}
                </span>
              </div>
              <div className="snapshot-row">
                <span>Keep for later</span>
                <span>
                  <SaveButton id={o.id} />
                </span>
              </div>
            </div>
            {!o.isSource ? (
              <div className="detail-aside-card detail-score">
                <h3>Your profile fit*</h3>
                {hasProfile ? (
                  <p>
                    <b>{getFit(o, profile).score}%</b> profile comparison using details saved in
                    this browser. It is an estimate, not an eligibility or hiring decision.
                  </p>
                ) : (
                  <p>
                    Add your details to see how this compares with your profile. It is an estimate,
                    not a decision.
                  </p>
                )}
                <Link to="/match" className="button button-outline">
                  {hasProfile ? "Update my profile" : "Build my opportunity map"} <span>→</span>
                </Link>
              </div>
            ) : null}
            <div className="detail-aside-card detail-disclaimer">
              <p>Listings and deadlines may change. The provider page is the source of truth.</p>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
