# RoastHook

AI roasts your GitHub profile, and actually notices when you've pushed new
code since the last one — no stale cached roasts, no stranger webhooks.

## Why this exists

Every similar roast tool we checked has two problems: the roast is cached
forever (clean up your profile, the joke doesn't change), and there's no
real self-serve way to opt out. RoastHook checks your actual public GitHub
activity before deciding whether to re-roast, and opting out is instant.

GitHub doesn't let a stranger's webhook subscribe to your profile without
you installing a GitHub App first — that breaks "paste any username, zero
friction." So instead of a webhook, RoastHook polls GitHub's public events
feed, which is ETag-cacheable: an unchanged profile costs nothing to
re-check, and a roast only regenerates when something you actually did
shows up. GitHub's own docs say this can lag 30 seconds to a few hours —
activity-aware, not real-time.

## Stack

- **Frontend**: React 18 + React Router, built with Vite, styled with
  Tailwind using the exact design tokens from `roasthook_design_system.md`
  (colors, type scale, spacing, motion).
- **Backend**: Cloudflare Pages Functions (`functions/`), framework-agnostic
  — no server framework, just `onRequestGet`/`onRequestPost` handlers.
- **Database**: Cloudflare D1 (SQLite).
- **Model**: OpenAI `gpt-4o-mini` via raw `fetch`.

## Pages / routes

| Route | What it does |
|---|---|
| `/` | Roast any username. Real request to `/api/roast`, shows cached-vs-fresh status, "How the freshness check works" + FAQ writeups. |
| `/r/:username` | Permalink for a saved roast, with expandable roast history (`/api/roast/:username`). |
| `/opt-out` | Self-serve opt-out (`/api/opt-out`). |
| `/battle` | Two usernames roasted and judged head-to-head by one model call (`/api/battle`) — this is a new real feature, not in the original SvelteKit MVP. |
| `/embed` | Live badge markdown snippet, with the actual badge JSON schema shown. |
| `/action` | GitHub Action YAML for refreshing the badge in CI. |
| `/badge/:username.json` | shields.io-compatible badge endpoint. |

## What changed from the SvelteKit prototype

- Rebuilt the entire frontend in React + React Router (was Svelte).
- Backend ported from SvelteKit server routes to Cloudflare Pages Functions
  (`functions/`) — same logic in `functions/_lib/github.js`,
  `freshness.js`, `roast.js`, byte-for-byte where framework-agnostic.
- **New feature, not just a port**: `/battle` and `/api/battle` are new —
  the Stitch mockup for this page only swapped displayed usernames on
  submit and never generated real content. This version calls the model
  once per battle, generates a real roast for each fighter from their own
  GitHub activity, and has the model pick a winner with a one-line verdict.
  Not cached, since two independently-moving profiles make a stored battle
  result stale almost immediately.
- Expanded writeups on the home page (a real "how the freshness check
  works" explainer and an FAQ section) and on `/embed` and `/action`
  (explaining what the action actually does and why no extra secret is
  needed) — these didn't exist as real content in the Stitch mockups,
  which only had headline + one paragraph each.
- Added `public/_redirects` for SPA client-side routing to work once
  deployed to Cloudflare Pages (local `wrangler pages dev` falls back to
  `index.html` automatically; production needs this file explicitly).

## Local setup

```bash
npm install
cp .env.example .dev.vars   # fill in OPENAI_API_KEY; GITHUB_API_KEY is optional
npx wrangler d1 create roasthook   # then paste the returned database_id into wrangler.toml
npx wrangler d1 execute roasthook --local --persist-to=.wrangler/state --file=database.sql
npm run build
npx wrangler pages dev dist --port 8788
```

In a second terminal, for hot-reloading the frontend while Functions run
on 8788:

```bash
npm run dev
```

(`vite.config.js` proxies `/api` and `/badge` to `localhost:8788`.)

## Deploying

```bash
npx wrangler d1 create roasthook                 # once, production DB
# paste the returned database_id into wrangler.toml
npx wrangler d1 execute roasthook --remote --file=database.sql
npx wrangler pages secret put OPENAI_API_KEY
npm run deploy
```

## Decisions worth reviewing

- **Polling, not webhooks.** Documented above — this is the core
  architectural trade-off of the whole project, not an oversight.
- **Opt-out is unauthenticated.** Anyone can opt any username out by just
  typing it. Fine for a weekend demo, not fine to ship as-is — see below.
- **Battle results aren't cached.** Deliberate: unlike a single roast,
  which is still a reasonable answer until new activity appears, a battle
  result between two profiles has no natural "still valid" window.
- **Badge truncates at 37 characters.** Matches shields.io's typical badge
  width; longer roasts get cut with an ellipsis rather than wrapped.

## Not verified yet

- **Opt-out authentication.** Nothing here proves the person opting out a
  username actually owns that GitHub account. A real launch needs OAuth or
  a signed-commit challenge before this ships.
- **Rate limiting.** No per-IP or per-username throttling on `/api/roast`
  or `/api/battle` — both call an LLM, so this is a real cost exposure.
- **GitHub Action itself.** The YAML on `/action` documents the intended
  interface; the actual `roasthook/roasthook-action@v1` action referenced
  there doesn't exist yet and would need to be built and published
  separately.
- **This sandbox's own network restriction**, not a RoastHook bug: this
  development session's outbound GitHub access is scoped to repositories
  explicitly attached to the session, so `/api/roast` and `/api/battle`
  return a 403 from GitHub's API here. Confirmed locally with a raw `curl`
  to `api.github.com/users/<name>` returning the same restriction message.
  Everything up to and including that external call — opt-out checks,
  freshness logic, the privacy-preserving 404s, D1 reads/writes — was
  verified working end-to-end against a real local database before this
  point in the request path.
