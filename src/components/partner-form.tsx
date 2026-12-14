import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { submitPartnerInterest } from "@/lib/library.functions";
import {
  ORGANIZATION_TYPES,
  PARTNER_OPPORTUNITY_TYPES,
  partnerSchema,
  type PartnerInput,
} from "@/lib/partner-schema";

const empty: PartnerInput = {
  organization: "",
  contactName: "",
  email: "",
  organizationType: "",
  opportunityType: "",
  website: "",
  message: "",
  trap: "",
};

export function PartnerForm() {
  const [values, setValues] = useState<PartnerInput>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof PartnerInput, string>>>({});
  const [done, setDone] = useState(false);
  const send = useServerFn(submitPartnerInterest);
  const mutation = useMutation({
    mutationFn: (input: PartnerInput) => send({ data: input }),
    onSuccess: (r) => {
      if (r.ok) {
        setDone(true);
        setValues(empty);
      }
    },
  });
  const failed = mutation.isError || (mutation.data && !mutation.data.ok);

  const set = (key: keyof PartnerInput) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setDone(false);
  };

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = partnerSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<keyof PartnerInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof PartnerInput | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  }

  const err = (key: keyof PartnerInput) =>
    errors[key] ? (
      <small className="field-error" id={`partner-${key}-error`}>
        {errors[key]}
      </small>
    ) : null;
  const aria = (key: keyof PartnerInput) =>
    errors[key] ? { "aria-invalid": true, "aria-describedby": `partner-${key}-error` } : {};

  return (
    <section className="wrap partner-form-section" id="interest">
      <form className="profile-card" onSubmit={onSubmit} noValidate>
        <h2>Express partner interest</h2>
        <p className="lede">
          Tell us about your organisation and the opportunity you would like listed. Nothing is
          published automatically; details are verified first.
        </p>
        <div className="form-grid">
          <label>
            Organisation name
            <input
              type="text"
              value={values.organization}
              onChange={set("organization")}
              autoComplete="organization"
              {...aria("organization")}
            />
            {err("organization")}
          </label>
          <label>
            Your name
            <input
              type="text"
              value={values.contactName}
              onChange={set("contactName")}
              autoComplete="name"
              {...aria("contactName")}
            />
            {err("contactName")}
          </label>
          <label>
            Work email
            <input
              type="email"
              value={values.email}
              onChange={set("email")}
              autoComplete="email"
              {...aria("email")}
            />
            {err("email")}
          </label>
          <label>
            Website (optional)
            <input
              type="url"
              value={values.website}
              onChange={set("website")}
              placeholder="https://"
              {...aria("website")}
            />
            {err("website")}
          </label>
          <label>
            Organisation type
            <select value={values.organizationType} onChange={set("organizationType")}>
              <option value="">Choose one</option>
              {ORGANIZATION_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            What would you like to list?
            <select value={values.opportunityType} onChange={set("opportunityType")}>
              <option value="">Choose one</option>
              {PARTNER_OPPORTUNITY_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="span-2">
            About the opportunity
            <textarea
              value={values.message}
              onChange={set("message")}
              maxLength={3000}
              {...aria("message")}
            />
            {err("message")}
          </label>
          <label className="trap-field" aria-hidden="true">
            Leave this field empty
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.trap}
              onChange={set("trap")}
            />
          </label>
        </div>
        <div className="form-actions">
          <button className="button button-primary" type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Sending…" : "Send partner interest"} <span>↗</span>
          </button>
        </div>
        <div aria-live="polite">
          {done ? (
            <p className="form-status success">Thank you. Your message has been received.</p>
          ) : failed ? (
            <p className="form-status error">
              Your message could not be sent. Please check your connection and try again.
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
