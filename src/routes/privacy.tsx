import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { clearDeviceData } from "@/lib/device-store";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — Am I Eligible?" },
      {
        name: "description",
        content: "What Am I Eligible? stores, where it is kept and how to clear it.",
      },
      { property: "og:title", content: "Privacy — Am I Eligible?" },
      {
        property: "og:description",
        content: "What Am I Eligible? stores, where it is kept and how to clear it.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  const [cleared, setCleared] = useState(false);
  return (
    <main className="wrap subpage prose-page">
      <div className="page-intro">
        <div>
          <div className="eyebrow">PRIVACY</div>
          <h1>
            Your details <em>stay yours.</em>
          </h1>
          <p>What this site stores, where it is kept and how to remove it.</p>
        </div>
      </div>
      <div className="detail-body">
        <section>
          <h2>Kept on this device only</h2>
          <p>
            The details you enter on Match me and the listings you save are stored in this browser.
            They are not sent to us, there is no account, and we do not ask for your name, CNIC or
            documents. They will not appear on your other devices.
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="button button-outline"
              onClick={() => {
                clearDeviceData();
                setCleared(true);
              }}
            >
              Clear my details and saved listings
            </button>
          </div>
          <div aria-live="polite">
            {cleared ? (
              <p className="form-status success">
                Your profile and saved listings were removed from this browser.
              </p>
            ) : null}
          </div>
        </section>
        <section>
          <h2>Sent to us only if you use the partner form</h2>
          <p>
            If you send the partner form, we store the organisation name, your name, email, website
            and message so we can reply. This form is for organisations, not applicants.
          </p>
        </section>
        <section>
          <h2>Listings and outside links</h2>
          <p>
            Job and internship listings come from the SkillzDunya public jobs feed. Links open the
            provider’s own website, which has its own privacy practices.
          </p>
        </section>
      </div>
    </main>
  );
}
