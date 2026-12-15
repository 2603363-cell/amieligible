<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Styling: the migrated site's stylesheet is `src/site.css` (class-based, imported unlayered from `src/styles.css`); Tailwind preflight is intentionally not loaded because that CSS relies on browser default spacing. Add page styles there, reusing its CSS variables.
- Listings data: feeds are fetched only on the server (`src/lib/library.server.ts`) and stored in `listings`; pages read through the `getLibrary` server function. The browser never calls a feed directly. Why: stored listings must survive feed outages and carry a last-checked time.
- Feed terms: the SkillzDunya feed allows only page 1 of each query without a key; never paginate unless `SKILLZDUNYA_API_KEY` is set. Do not scrape sources that have no feed; add them to `sources` as `directory` rows (link only).
- Scheduled refresh: `/api/public/jobs/refresh-listings` is called by a managed HTTP schedule; change its timing with the schedule tools, not SQL.
- Profile and saved listings live in browser storage (`src/lib/device-store.ts`, keys `aie-profile`, `aie-saved`); there are no user accounts.
