import { createFileRoute, Link } from "@tanstack/react-router";
import applicant from "@/assets/applicant-at-desk.jpg.asset.json";
import student from "@/assets/student-at-desk.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Am I Eligible? — Your next step, made clearer" },
      {
        name: "description",
        content:
          "Find scholarships, admissions, internships and jobs in one place, matched to your next step.",
      },
      { property: "og:title", content: "Am I Eligible? — Your next step, made clearer" },
      {
        property: "og:description",
        content:
          "Find scholarships, admissions, internships and jobs in one place, matched to your next step.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main>
      {" "}
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="live-dot"></span> A clearer starting point for study and work across
            Pakistan
          </div>
          <h1>
            Your future has options.
            <br />
            <em>Let’s find yours.</em>
          </h1>
          <p className="hero-lede">
            Scholarships, admissions, internships and jobs are scattered across many sites. We bring
            more options together and help you see what may fit your goals.
          </p>
          <div className="hero-actions">
            <Link to="/match" className="button button-primary">
              Build my opportunity map <span>↗</span>
            </Link>
            <Link to="/opportunities" className="button button-quiet">
              Explore all opportunities <span>→</span>
            </Link>
          </div>
          <div className="trust-row">
            <div className="avatar-stack">
              <i>A</i>
              <i>F</i>
              <i>H</i>
              <i>+</i>
            </div>
            <span>For students, graduates and job seekers</span>
            <span className="trust-sep">·</span>
            <span>Free to explore</span>
          </div>
        </div>{" "}
        <div className="hero-art photo-hero">
          <img
            src={applicant.url}
            width={1896}
            height={662}
            fetchPriority="high"
            className="hero-photo"
            alt="A job applicant reviewing application papers beside a laptop"
          />
          <div className="photo-overlay"></div>
          <div className="photo-top-note">
            <span className="photo-live-dot"></span> MADE FOR YOUR NEXT STEP
          </div>
          <div className="photo-bottom-card">
            <img
              src={student.url}
              width={265}
              height={293}
              className="photo-inset"
              alt="Student exploring an opportunity on a laptop"
            />
            <div className="photo-card-copy">
              <small>ONE PROFILE, MORE PATHWAYS</small>
              <b>Study. Work. Your next move.</b>
              <span>Find options that fit your goals</span>
            </div>
            <span className="photo-card-arrow">↗</span>
          </div>
          <div className="photo-tag">
            STUDY <i>·</i> SKILLS <i>·</i> WORK
          </div>
        </div>
      </section>{" "}
      <section className="proof-strip">
        <div className="wrap proof-inner">
          <span>ONE CLEARER START FOR</span>
          <b>Scholarships</b>
          <i></i>
          <b>University admissions</b>
          <i></i>
          <b>Internships & jobs</b>
          <span className="proof-right">
            Built around your next step <span>↗</span>
          </span>
        </div>
      </section>{" "}
      <section className="section wrap" id="how-it-works">
        <div className="section-heading">
          <div>
            <div className="eyebrow">MORE THAN A LIST OF LINKS</div>
            <h2>
              Turn “where do I start?”
              <br />
              into a <em>clear next step.</em>
            </h2>
          </div>
          <p>
            Find more than a listing: explore what may fit, understand what to check, and plan a
            next step for study or work.
          </p>
        </div>
        <div className="feature-grid">
          <article className="feature-card feature-dark">
            <div className="feature-index">01 / SEE YOUR FIT</div>
            <div className="feature-visual fit-visual">
              <div className="fit-ring">
                <span>
                  YOUR
                  <br />
                  PROFILE
                </span>
              </div>
              <span className="fit-chip chip-a">92% match</span>
              <span className="fit-chip chip-b">Need-based</span>
              <span className="fit-chip chip-c">Lahore</span>
            </div>
            <h3>A match that explains itself.</h3>
            <p>
              See which profile details line up with an opportunity and which requirements still
              need a closer look.
            </p>
            <Link to="/match" className="text-link">
              Build my map <span>→</span>
            </Link>
          </article>
          <article className="feature-card">
            <div className="feature-index">02 / SEE WHAT’S NEXT</div>
            <div className="feature-visual path-visual">
              <div className="path-step complete">✓</div>
              <div className="path-bar"></div>
              <div className="path-step active-step">2</div>
              <div className="path-bar"></div>
              <div className="path-step">3</div>
              <div className="path-labels">
                <span>Find a fit</span>
                <span>Check criteria</span>
                <span>Apply</span>
              </div>
              <div className="path-callout">
                Your next step: confirm the official criteria <span>↗</span>
              </div>
            </div>
            <h3>Make progress, not just bookmarks.</h3>
            <p>
              A small, practical action plan helps turn promising opportunities into applications.
            </p>
            <Link to="/match" className="text-link">
              See how matching works <span>→</span>
            </Link>
          </article>
          <article className="feature-card feature-green">
            <div className="feature-index">03 / KEEP IT YOURS</div>
            <div className="feature-visual privacy-visual">
              <div className="privacy-lock">⌕</div>
              <div className="privacy-caption">
                YOUR PROFILE
                <br />
                <b>ON THIS DEVICE</b>
              </div>
              <span className="privacy-rays">✦</span>
              <div className="privacy-badge">No account needed</div>
            </div>
            <h3>Your details stay yours.</h3>
            <p>
              Try the prototype without signing up. Your demo profile stays in this browser, with a
              clear way to remove it.
            </p>
            <Link to="/match" className="text-link">
              Try it privately <span>→</span>
            </Link>
          </article>
        </div>
      </section>{" "}
      <section className="manifesto">
        <div className="wrap manifesto-inner">
          <div className="manifesto-icon">✦</div>
          <div>
            <div className="eyebrow">THE IDEA IN ONE LINE</div>
            <h2>
              Not just “you qualify.”
              <br />
              <em>Here’s how to get closer.</em>
            </h2>
          </div>
          <p>
            When you’re short of a requirement, a useful answer isn’t a dead end. It’s a clearer
            view of what’s missing and what to explore next.
          </p>
          <Link to="/match" className="button button-light">
            Find my next step <span>↗</span>
          </Link>
        </div>
      </section>{" "}
      <section className="section wrap split-section">
        <div>
          <div className="eyebrow">A BETTER KIND OF MATCH</div>
          <h2>
            Built for the
            <br />
            <em>in-between moments.</em>
          </h2>
          <p className="body-copy">
            Your marks are only one part of your story. Your skills, experience, field, location and
            goals matter too. Am I Eligible? helps you compare study and work options in one place.
          </p>
          <Link to="/opportunities" className="text-link">
            Explore the opportunity library <span>→</span>
          </Link>
        </div>
        <div className="quote-card">
          <div className="quote-mark">“</div>
          <blockquote>
            It doesn’t decide your future for you. It makes the next move easier to see.
          </blockquote>
          <div className="quote-by">
            <span className="quote-avatar">✦</span>
            <span>
              <b>Am I Eligible?</b>
              <small>Your opportunity companion</small>
            </span>
          </div>
          <div className="quote-decoration">
            ↗<br />✦
          </div>
        </div>
      </section>{" "}
      <section className="cta-band wrap">
        <div>
          <div className="eyebrow">YOUR NEXT STEP STARTS HERE</div>
          <h2>
            Let’s make the search
            <br />
            <em>feel smaller.</em>
          </h2>
        </div>
        <Link to="/match" className="button button-primary">
          Build my opportunity map <span>↗</span>
        </Link>
      </section>{" "}
    </main>
  );
}
