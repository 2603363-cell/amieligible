import { Link } from "@tanstack/react-router";
import campus from "@/assets/card-campus.jpg.asset.json";
import students from "@/assets/card-students.jpg.asset.json";
import team from "@/assets/card-team.jpg.asset.json";
import work from "@/assets/card-work.jpg.asset.json";
import { toggleSaved, useSaved } from "@/lib/device-store";
import {
  formatChecked,
  formatDay,
  getFit,
  safeHref,
  typeNames,
  type Opportunity,
  type OpportunityType,
  type Profile,
} from "@/lib/opportunities";

const art: Record<OpportunityType, { url: string; alt: string }> = {
  scholarship: { url: campus.url, alt: "University campus building" },
  admission: { url: students.url, alt: "University students on campus" },
  internship: { url: team.url, alt: "Early-career team working together" },
  job: { url: work.url, alt: "People working at a shared office desk" },
};

export function SaveButton({ id }: { id: string }) {
  const saved = useSaved().includes(id);
  return (
    <button
      type="button"
      className={`save-button${saved ? " saved" : ""}`}
      aria-pressed={saved}
      onClick={() => toggleSaved(id)}
    >
      {saved ? "✓ Saved" : "＋ Save"}
    </button>
  );
}

export function OpportunityCard({
  o,
  profile,
  showFit = false,
}: {
  o: Opportunity;
  profile?: Profile;
  showFit?: boolean;
}) {
  const image = art[o.type];
  const fit = showFit && profile ? getFit(o, profile) : null;
  const summary = o.isSource
    ? o.summary
    : o.summary ||
      [
        o.educationRequired && `Education: ${o.educationRequired}`,
        o.experienceRequired && `Experience: ${o.experienceRequired}`,
      ]
        .filter(Boolean)
        .join(" · ") ||
      "Open the listing for full details and requirements.";

  return (
    <article className={`op-card ${o.isSource ? "source-card" : "live-job-card"}`}>
      <div className="op-card-image">
        <img src={image.url} alt={image.alt} width={900} height={420} loading="lazy" />
        <span>{typeNames[o.type]}</span>
      </div>
      <div className="op-card-content">
        <div className="op-topline">
          <span className="type-pill" data-type={o.type}>
            ↻ {typeNames[o.type]}
          </span>
          {fit ? (
            <span className="match-pill">{fit.score}% profile fit*</span>
          ) : (
            <span className="live-source-label">
              {o.isSource
                ? "Official portal · link only"
                : `Checked ${formatChecked(o.lastCheckedAt)}`}
            </span>
          )}
        </div>
        <div className="op-provider">{o.provider}</div>
        <h3>
          <Link to="/opportunity" search={{ id: o.id }}>
            {o.name}
          </Link>
        </h3>
        <p>{summary}</p>
        <div className="op-meta">
          <span>◎ {o.field || "All fields"}</span>
          <span>{o.location || o.region || "See listing"}</span>
          {o.isSource ? (
            <span>Deadline: check provider</span>
          ) : (
            <>
              <span>
                {o.deadline ? `Deadline: ${formatDay(o.deadline)}` : "Deadline: check provider"}
              </span>
              {o.salaryText ? <span>{o.salaryText}</span> : null}
              <span>Updated {formatChecked(o.lastCheckedAt)}</span>
            </>
          )}
        </div>
        {fit ? (
          <div className="op-why">
            ✳{" "}
            {fit.reasons.length
              ? fit.reasons.join(" · ")
              : "Add profile details to see fit signals"}
            . Estimate only — confirm the criteria with the provider.
          </div>
        ) : null}
        <div className="op-card-actions">
          <a href={safeHref(o.url)} target="_blank" rel="noopener noreferrer">
            {o.isSource ? "Open official listings" : "View official source"} <span>↗</span>
          </a>
          <SaveButton id={o.id} />
        </div>
        <div className="op-card-links">
          <Link to="/opportunity" search={{ id: o.id }}>
            Details
          </Link>
          {!o.isSource && o.applyUrl ? (
            <a href={safeHref(o.applyUrl)} target="_blank" rel="noopener noreferrer">
              Employer’s application page ↗
            </a>
          ) : null}
          {o.isSource ? <span>Verify current details on the provider’s site</span> : null}
        </div>
      </div>
    </article>
  );
}
