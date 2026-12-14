import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { OpportunityCard } from "@/components/opportunity-card";
import { clearProfile, readProfile, saveProfile } from "@/lib/device-store";
import { libraryQuery } from "@/lib/library-query";
import { getFit, isOpportunityType, type Profile } from "@/lib/opportunities";

export const Route = createFileRoute("/match")({
  head: () => ({
    meta: [
      { title: "Match me — Am I Eligible?" },
      {
        name: "description",
        content:
          "Tell us where you are and see scholarships, admissions, internships and jobs that may fit. Your details stay on this device.",
      },
      { property: "og:title", content: "Match me — Am I Eligible?" },
      {
        property: "og:description",
        content:
          "Tell us where you are and see scholarships, admissions, internships and jobs that may fit. Your details stay on this device.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(libraryQuery),
  component: Match,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="wrap site-message">
      <h1>This page didn’t load</h1>
      <p>{error instanceof Error ? "Please refresh and try again." : "Please try again."}</p>
    </main>
  ),
  notFoundComponent: () => (
    <main className="wrap site-message">
      <h1>Page not found</h1>
    </main>
  ),
});

// profile key -> form field id, per opportunity type (same mapping as the original site)
const FIELD_MAP: Record<string, Record<string, string>> = {
  scholarship: {
    education: "scholarshipEdu",
    marks: "scholarshipMarks",
    field: "scholarshipField",
    fundingPreference: "fundingPreference",
  },
  admission: {
    education: "admissionEdu",
    marks: "admissionMarks",
    field: "admissionField",
    degreeLevel: "degreeLevel",
  },
  internship: {
    education: "internEducation",
    field: "internField",
    skills: "internSkills",
    experience: "internExperience",
    workMode: "internWorkMode",
  },
  job: {
    field: "jobField",
    skills: "jobSkills",
    experience: "jobExperience",
    workMode: "jobWorkMode",
    commitment: "jobCommitment",
    salary: "jobSalary",
  },
};

const DEFAULTS: Record<string, string> = {
  interest: "",
  location: "any",
  scholarshipEdu: "any",
  fundingPreference: "any",
  admissionEdu: "any",
  degreeLevel: "any",
  internEducation: "any",
  internWorkMode: "any",
  jobWorkMode: "any",
  jobCommitment: "any",
};

function Match() {
  const { data } = useSuspenseQuery(libraryQuery);
  const [values, setValues] = useState<Record<string, string>>(DEFAULTS);
  const [shown, setShown] = useState<Profile | null>(null);
  const [hint, setHint] = useState("Choose a type to begin");
  const resultsRef = useRef<HTMLElement>(null);
  const interest = values["interest"] ?? "";

  // Restore the profile saved on this device.
  useEffect(() => {
    const stored = readProfile();
    if (!isOpportunityType(stored.interest)) return;
    const next: Record<string, string> = {
      ...DEFAULTS,
      interest: stored.interest,
      location: stored.location ?? "any",
    };
    const record = stored as Record<string, string | undefined>;
    for (const [key, id] of Object.entries(FIELD_MAP[stored.interest] ?? {})) {
      const v = record[key];
      if (v != null) next[id] = v;
    }
    setValues(next);
    setShown(stored);
  }, []);

  const bind = (id: string) => ({
    value: values[id] ?? "",
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = e.target.value;
      if (id === "interest") {
        clearProfile();
        setShown(null);
        setHint(value ? "Add details and show your matches" : "Choose a type to begin");
        setValues({ ...DEFAULTS, interest: value, location: values["location"] ?? "any" });
        return;
      }
      setValues((v) => ({ ...v, [id]: value }));
    },
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const profile: Record<string, string> = { interest, location: values["location"] ?? "any" };
    for (const [key, id] of Object.entries(FIELD_MAP[interest] ?? {}))
      profile[key] = values[id] ?? "";
    saveProfile(profile);
    setShown(profile);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onReset() {
    clearProfile();
    setValues(DEFAULTS);
    setShown(null);
    setHint("Choose a type to begin");
  }

  const results = useMemo(() => {
    if (!shown?.interest) return [];
    return data.items
      .filter((o) => o.type === shown.interest)
      .map((o) => ({ o, score: getFit(o, shown).score }))
      .sort((a, b) => Number(a.o.isSource) - Number(b.o.isSource) || b.score - a.score)
      .slice(0, 8)
      .map((x) => x.o);
  }, [data.items, shown]);

  const resultText = shown
    ? `${results.length} current source${results.length === 1 ? "" : "s or open listings"} · verify details with provider`
    : hint;

  return (
    <main className="wrap subpage">
      {" "}
      <div className="page-intro">
        <div>
          <div className="eyebrow">
            <span className="live-dot"></span> YOUR STUDY + WORK OPPORTUNITY MAP
          </div>
          <h1>
            Start with <em>where you are.</em>
          </h1>
          <p>
            Choose the kind of opportunity you want. We’ll show only the details that help us find a
            better fit.
          </p>
        </div>
        <div className="intro-aside">
          <span className="privacy-icon">⌑</span>
          <span>
            <b>Private by design</b>
            <small>No account. Your details stay in this browser.</small>
          </span>
        </div>
      </div>{" "}
      <div className="match-layout">
        <form id="profile-form" className="profile-card" onSubmit={onSubmit}>
          {" "}
          <div className="card-heading">
            <span className="step-number">01</span>
            <div>
              <h2>What are you looking for?</h2>
              <p>Pick one path to tailor the form. You can change it any time.</p>
            </div>
          </div>{" "}
          <div className="form-grid common-fields">
            <label>
              Opportunity type
              <select {...bind("interest")} id="interest" required>
                <option value="">Choose a type</option>
                <option value="scholarship">Scholarship</option>
                <option value="admission">University admission</option>
                <option value="internship">Internship</option>
                <option value="job">Job</option>
              </select>
            </label>{" "}
            <label>
              Preferred city or region
              <select {...bind("location")} id="location">
                <option value="any">Open to anywhere</option>
                <option>Islamabad</option>
                <option>Lahore</option>
                <option>Karachi</option>
                <option>Peshawar</option>
                <option>Quetta</option>
                <option>Other / remote</option>
              </select>
              <small className="field-hint">Shared across all opportunity types.</small>
            </label>
          </div>{" "}
          <div id="field-prompt" className="field-prompt" hidden={interest !== ""}>
            <span>✳</span>
            <span>Choose an opportunity type above to see the relevant search fields.</span>
          </div>{" "}
          <div
            className="category-fields"
            data-fields-for="scholarship"
            hidden={interest !== "scholarship"}
          >
            <div className="category-heading">
              <span className="step-number">02</span>
              <div>
                <h3>Scholarship details</h3>
                <p>Check current criteria on the linked provider page.</p>
              </div>
            </div>
            <div className="form-grid">
              {" "}
              <label>
                Current education level
                <select {...bind("scholarshipEdu")} id="scholarshipEdu">
                  <option value="any">Choose your level</option>
                  <option value="intermediate">Intermediate / A Levels</option>
                  <option value="undergraduate">Undergraduate</option>
                  <option value="graduate">Graduate / Postgraduate</option>
                </select>
              </label>{" "}
              <label>
                Latest marks or CGPA
                <div className="input-suffix">
                  <input
                    {...bind("scholarshipMarks")}
                    id="scholarshipMarks"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    placeholder="e.g. 82"
                  />
                  <span>%</span>
                </div>
                <small className="field-hint">
                  Optional. Some providers set academic thresholds; confirm them on the official
                  page.
                </small>
              </label>{" "}
              <label>
                Subject or field of study
                <input
                  {...bind("scholarshipField")}
                  id="scholarshipField"
                  type="text"
                  placeholder="e.g. computer science, design"
                />
              </label>{" "}
              <label>
                Scholarship focus
                <select {...bind("fundingPreference")} id="fundingPreference">
                  <option value="any">Any scholarship type</option>
                  <option value="need">Need-based support</option>
                  <option value="merit">Merit-based support</option>
                </select>
              </label>{" "}
            </div>
          </div>{" "}
          <div
            className="category-fields"
            data-fields-for="admission"
            hidden={interest !== "admission"}
          >
            <div className="category-heading">
              <span className="step-number">02</span>
              <div>
                <h3>Admission details</h3>
                <p>Tell us what you want to study and your current academic stage.</p>
              </div>
            </div>
            <div className="form-grid">
              {" "}
              <label>
                Current education level
                <select {...bind("admissionEdu")} id="admissionEdu">
                  <option value="any">Choose your level</option>
                  <option value="intermediate">Intermediate / A Levels</option>
                  <option value="undergraduate">Undergraduate</option>
                  <option value="graduate">Graduate / Postgraduate</option>
                </select>
              </label>{" "}
              <label>
                Latest marks or CGPA
                <div className="input-suffix">
                  <input
                    {...bind("admissionMarks")}
                    id="admissionMarks"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    placeholder="e.g. 82"
                  />
                  <span>%</span>
                </div>
                <small className="field-hint">
                  Optional. Some programmes set academic thresholds; confirm them on the official
                  page.
                </small>
              </label>{" "}
              <label>
                Programme or subject
                <input
                  {...bind("admissionField")}
                  id="admissionField"
                  type="text"
                  placeholder="e.g. business, engineering, media"
                />
              </label>{" "}
              <label>
                Degree you want to pursue
                <select {...bind("degreeLevel")} id="degreeLevel">
                  <option value="any">Any degree level</option>
                  <option value="undergraduate">Bachelor’s / undergraduate</option>
                  <option value="graduate">Master’s / postgraduate</option>
                </select>
              </label>{" "}
            </div>
          </div>{" "}
          <div
            className="category-fields"
            data-fields-for="internship"
            hidden={interest !== "internship"}
          >
            <div className="category-heading">
              <span className="step-number">02</span>
              <div>
                <h3>Internship details</h3>
                <p>Share your study stage, interests and practical skills.</p>
              </div>
            </div>
            <div className="form-grid">
              {" "}
              <label>
                Current education level
                <select {...bind("internEducation")} id="internEducation">
                  <option value="any">Choose your level</option>
                  <option value="intermediate">Intermediate / A Levels</option>
                  <option value="undergraduate">Undergraduate</option>
                  <option value="graduate">Graduate / Postgraduate</option>
                </select>
              </label>{" "}
              <label>
                Field or internship area
                <input
                  {...bind("internField")}
                  id="internField"
                  type="text"
                  placeholder="e.g. research, software, communications"
                />
              </label>{" "}
              <label>
                Skills or tools
                <input
                  {...bind("internSkills")}
                  id="internSkills"
                  type="text"
                  placeholder="e.g. Excel, writing, Python"
                />
                <small className="field-hint">Separate skills with commas.</small>
              </label>{" "}
              <label>
                Experience
                <select {...bind("internExperience")} id="internExperience">
                  <option value="">Prefer not to say</option>
                  <option value="0">Entry level / no experience yet</option>
                  <option value="1">Less than 1 year</option>
                  <option value="2">1–3 years</option>
                  <option value="4">4+ years</option>
                </select>
              </label>{" "}
              <label>
                Work arrangement
                <select {...bind("internWorkMode")} id="internWorkMode">
                  <option value="any">Any arrangement</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </label>{" "}
            </div>
          </div>{" "}
          <div className="category-fields" data-fields-for="job" hidden={interest !== "job"}>
            <div className="category-heading">
              <span className="step-number">02</span>
              <div>
                <h3>Job search details</h3>
                <p>Match roles to your skills, experience and work preferences.</p>
              </div>
            </div>
            <div className="form-grid">
              {" "}
              <label>
                Job title or career area
                <input
                  {...bind("jobField")}
                  id="jobField"
                  type="text"
                  placeholder="e.g. data analyst, graphic design"
                />
              </label>{" "}
              <label>
                Skills you can offer
                <input
                  {...bind("jobSkills")}
                  id="jobSkills"
                  type="text"
                  placeholder="e.g. Excel, customer service, JavaScript"
                />
                <small className="field-hint">Separate skills with commas.</small>
              </label>{" "}
              <label>
                Work experience
                <select {...bind("jobExperience")} id="jobExperience">
                  <option value="">Prefer not to say</option>
                  <option value="0">Entry level / no experience yet</option>
                  <option value="1">Less than 1 year</option>
                  <option value="2">1–3 years</option>
                  <option value="4">4+ years</option>
                </select>
              </label>{" "}
              <label>
                Work arrangement
                <select {...bind("jobWorkMode")} id="jobWorkMode">
                  <option value="any">Any arrangement</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </label>{" "}
              <label>
                Schedule preference
                <select {...bind("jobCommitment")} id="jobCommitment">
                  <option value="any">Flexible / no preference</option>
                  <option value="fulltime">Full-time</option>
                  <option value="parttime">Part-time</option>
                </select>
              </label>{" "}
              <label>
                Minimum monthly salary (PKR)
                <div className="input-suffix">
                  <input
                    {...bind("jobSalary")}
                    id="jobSalary"
                    type="number"
                    min="0"
                    step="5000"
                    placeholder="Optional"
                  />
                  <span>Rs</span>
                </div>
                <small className="field-hint">
                  Compared only when a live ad provides salary details.
                </small>
              </label>{" "}
            </div>
          </div>{" "}
          <div className="form-note">
            <span>✳</span>
            <p>
              We compare your profile with current job ads and official source pages when available.
              A match is a guide—not an eligibility, admission or hiring decision.
            </p>
          </div>{" "}
          <div className="form-actions">
            <button className="button button-primary" type="submit">
              Show matching opportunities <span>↗</span>
            </button>
            <button className="text-button" type="button" id="reset-profile" onClick={onReset}>
              Clear my details
            </button>
          </div>
        </form>{" "}
        <aside className="match-side">
          <div className="side-card side-dark">
            <div className="eyebrow">ONE PROFILE, MORE NEXT STEPS</div>
            <h3>
              Study, skills
              <br />
              and work in <em>one search.</em>
            </h3>
            <p>
              Choose one path and we’ll ask for relevant details only. You stay in control of what
              you share.
            </p>
            <div className="side-list">
              <span>
                <i>01</i> Study support and admissions
              </span>
              <span>
                <i>02</i> Internships and entry-level jobs
              </span>
              <span>
                <i>03</i> Match signals, explained
              </span>
            </div>
            <div className="side-orb">✳</div>
          </div>
          <div className="side-card privacy-side">
            <span className="privacy-icon">⌑</span>
            <div>
              <b>Your profile stays on this device.</b>
              <p>We don’t ask for your name, CNIC or documents. Clear the form any time.</p>
            </div>
          </div>
        </aside>
      </div>{" "}
      <section id="results" ref={resultsRef} className="results-section" aria-live="polite">
        <div className="results-heading">
          <div>
            <div className="eyebrow">02 / YOUR OPPORTUNITY MAP</div>
            <h2>
              Possible next steps, <em>in view.</em>
            </h2>
          </div>
          <span id="result-count" className="result-count">
            {resultText}
          </span>
        </div>
        <div id="match-results" className="opportunity-grid">
          {results.map((o) => (
            <OpportunityCard key={o.id} o={o} profile={shown ?? {}} showFit={!o.isSource} />
          ))}
        </div>
        <div className="results-note">
          <span>ⓘ</span>
          <p>
            Job ads are re-checked automatically every six hours. Scholarship and admission links
            open the official provider source. *A profile fit is an estimate, not an eligibility,
            admission or hiring decision.
          </p>
          <Link to="/opportunities">Browse all opportunities →</Link>
        </div>
      </section>{" "}
    </main>
  );
}
