import { createFileRoute } from "@tanstack/react-router";
import { PartnerForm } from "@/components/partner-form";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      { title: "For partners — Am I Eligible?" },
      {
        name: "description",
        content:
          "How universities, scholarship providers and employers can propose opportunities, and the proposed partner model.",
      },
      { property: "og:title", content: "For partners — Am I Eligible?" },
      {
        property: "og:description",
        content:
          "How universities, scholarship providers and employers can propose opportunities, and the proposed partner model.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Partners,
});

function Partners() {
  return (
    <main>
      <section className="partner-hero">
        <div className="wrap partner-hero-inner">
          <div>
            <div className="eyebrow">
              <span className="live-dot"></span> FOR UNIVERSITIES, FOUNDATIONS & EMPLOYERS
            </div>
            <h1>
              Meet rising talent
              <br />
              <em>
                at the moment
                <br />
                it matters.
              </em>
            </h1>
            <p>
              Help the right candidates discover your opportunity, with clear role or eligibility
              details and a direct route to apply.
            </p>
            <a href="#model" className="button button-primary">
              See the partner model <span>↓</span>
            </a>
          </div>
          <div className="partner-visual">
            <div className="partner-orbit"></div>
            <div className="partner-card">
              <div className="partner-card-top">
                <span>PARTNER INSIGHT</span>
                <span className="verified-chip">● VERIFIED</span>
              </div>
              <div className="partner-card-title">
                Your opportunity
                <br />
                <b>in the right hands.</b>
              </div>
              <div className="reach-bar">
                <span></span>
              </div>
              <div className="reach-labels">
                <small>PROFILE FIT</small>
                <b>Relevant reach</b>
                <small>OFFICIAL LINK</small>
              </div>
              <div className="partner-card-footer">
                <span>Student-first. Outcome-aware.</span>
                <span>✳</span>
              </div>
            </div>
            <div className="partner-ring-label">
              BETTER DISCOVERY
              <br />
              FOR EVERYONE
            </div>
          </div>
        </div>
      </section>{" "}
      <section className="wrap partner-problem">
        <div className="eyebrow">THE GAP WE CAN CLOSE</div>
        <h2>
          Great opportunities
          <br />
          shouldn’t be <em>hard to find.</em>
        </h2>
        <div className="problem-grid">
          <article>
            <span>01</span>
            <h3>People miss the signal.</h3>
            <p>
              Eligibility rules, dates and application details are spread across many provider
              sites.
            </p>
          </article>
          <article>
            <span>02</span>
            <h3>Providers miss good fits.</h3>
            <p>
              Broad promotion can reach many people while leaving the most relevant candidates
              unsure where to begin.
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>Trust needs a source.</h3>
            <p>
              Clear criteria and an official application route help students know what to verify.
            </p>
          </article>
        </div>
      </section>{" "}
      <section className="model-section" id="model">
        <div className="wrap">
          <div className="model-heading">
            <div>
              <div className="eyebrow">A SUSTAINABLE FINANCIAL MODEL</div>
              <h2>
                Free for students.
                <br />
                <em>Funded by partners.</em>
              </h2>
            </div>
            <p>
              Students and job seekers should never pay to discover an opportunity or submit an
              application. Organizations fund the tools and distribution that make their verified
              opportunities easier to find.
            </p>
          </div>
          <div className="model-grid">
            <article className="model-card model-free">
              <div className="model-number">01</div>
              <div className="model-label">CANDIDATE ACCESS</div>
              <h3>
                Always free
                <br />
                to explore.
              </h3>
              <p>
                No paid rankings. No application fees. Anyone can search, compare, save locally and
                check their fit without paying.
              </p>
              <span className="model-tag">USER VALUE</span>
              <div className="model-price">
                Rs 0 <small>for users</small>
              </div>
            </article>
            <article className="model-card">
              <div className="model-number">02</div>
              <div className="model-label">PARTNER LISTINGS</div>
              <h3>
                Clear, trusted
                <br />
                opportunity pages.
              </h3>
              <p>
                Universities, scholarship providers and employers can pay for verified profiles,
                richer eligibility or role details and direct application links.
              </p>
              <span className="model-tag teal-model">RECURRING SAAS</span>
              <div className="model-price">
                Tiered <small>annual plans</small>
              </div>
            </article>
            <article className="model-card">
              <div className="model-number">03</div>
              <div className="model-label">RECRUITMENT CAMPAIGNS</div>
              <h3>
                Reach the right
                <br />
                student and job-seeker cohorts.
              </h3>
              <p>
                Partners can sponsor clearly labelled discovery campaigns filtered by study level,
                skill set, role family or region.
              </p>
              <span className="model-tag gold-model">CAMPAIGN REVENUE</span>
              <div className="model-price">
                Fixed-fee <small>campaigns</small>
              </div>
            </article>
          </div>
          <div className="model-principles">
            <div>
              <span>✓</span>
              <b>Paid placement is always labelled.</b>
            </div>
            <div>
              <span>✓</span>
              <b>Payment never changes a student's match score.</b>
            </div>
            <div>
              <span>✓</span>
              <b>No sale of candidate profiles or documents.</b>
            </div>
            <div>
              <span>✓</span>
              <b>Official provider links stay visible.</b>
            </div>
          </div>
          <div className="revenue-note">
            <span>↗</span>
            <p>
              <b>Prototype economics, not a claim of existing revenue.</b> This model is a proposal
              for a future service. The project demo contains no payments, partner accounts or live
              contracts.
            </p>
          </div>
        </div>
      </section>{" "}
      <section className="wrap partner-cta">
        <div>
          <div className="eyebrow">A PARTNERSHIP THAT STARTS WITH TRUST</div>
          <h2>
            Help make the next
            <br />
            opportunity <em>easier to see.</em>
          </h2>
          <p>
            Interested organizations can propose a listing below. Details are verified before
            anything is published.
          </p>
        </div>
        <a className="button button-primary" href="#interest">
          Express partner interest <span>↗</span>
        </a>
      </section>
      <PartnerForm />
    </main>
  );
}
