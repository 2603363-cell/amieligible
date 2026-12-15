# Am I Eligible?

Helps people in Pakistan find scholarships, university admissions, internships and jobs, and links each one to its official source.

## Pages

- `/` home
- `/match` profile form and matching opportunities (profile stays in the browser)
- `/opportunities` searchable library with filters, saved listings and feed status
- `/opportunity?id=…` details for one listing or portal
- `/partners` partner model and partner interest form
- `/privacy` what is stored and how to clear it

## Setup

```
bun install
bun run dev      # http://localhost:8080
bun run test
```

Built with TanStack Start (React) and Lovable Cloud (database, scheduled job, owner email). Publish from the Lovable editor.

## Data sources

| Source | How it is used |
| --- | --- |
| SkillzDunya public jobs API (`https://skillzdunya.com/api/v1/jobs`) | Open job and internship ads are fetched on the server, stored in the `listings` table and linked back to their SkillzDunya page, as its licence asks. Without a key only page 1 (up to 5 ads) of each query is allowed. |
| HEC, Erasmus Mundus, NUST, LUMS, Punjab University, DAAD, National Jobs Portal, UN Careers | No feed is used. They are stored in `sources` as official links only; visitors verify current details on the provider's site. |

## Scheduled refresh

A managed schedule named `refresh-listings` calls `POST /api/public/jobs/refresh-listings` every six hours. Each run re-checks the feeds, stores new and changed ads (duplicates share one key), marks ads past their deadline as expired and removes long-expired ones. Visitors can also press **Refresh listings**; the server skips a re-check when one ran in the last 10 minutes. Each feed's last check time and result is shown on the Explore page.

## Environment variables

Set by Lovable Cloud: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `LOVABLE_API_KEY`, `LOVABLE_CRON_SECRET`, and the `VITE_SUPABASE_*` values in `.env`.

Optional: `SKILLZDUNYA_API_KEY` — a free key from https://skillzdunya.com/api-access. When set, each feed query returns up to 100 ads instead of 5.

## Partner form

Submissions are stored in `partner_submissions` and a notification is emailed to the project's owner.
