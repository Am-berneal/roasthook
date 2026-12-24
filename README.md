<p align="center">
  <img src="./assets/logo.svg" alt="RoastHook logo" width="480" />
</p>

<p align="center">
  <strong>AI roasts your GitHub profile — and actually notices when you've pushed new code since the last one.</strong>
  <br />
  No stale cached roasts. No stranger webhooks. No support ticket to opt out.
</p>

<p align="center">
  <a href="#license"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <a href="https://developers.cloudflare.com/pages/"><img alt="Deploys on Cloudflare Pages" src="https://img.shields.io/badge/deploys%20on-Cloudflare%20Pages-f38020"></a>
  <a href="https://react.dev/"><img alt="React 18" src="https://img.shields.io/badge/frontend-React%2018-61dafb"></a>
  <a href="https://developers.cloudflare.com/d1/"><img alt="Cloudflare D1" src="https://img.shields.io/badge/database-Cloudflare%20D1-f38020"></a>
  <a href="https://platform.openai.com/docs/models/gpt-4o-mini"><img alt="OpenAI gpt-4o-mini" src="https://img.shields.io/badge/model-gpt--4o--mini-412991"></a>
</p>

<p align="center">
  <a href="#why-roasthook">Why</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#features">Features</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#project-structure">Structure</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#deploying-to-cloudflare">Deploying</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#faq">FAQ</a>
</p>

---

## Overview

**RoastHook** generates an AI roast of any public [GitHub](https://github.com) profile — yours or
a stranger's, no login required — and keeps it honest by checking your real
activity before serving a cached answer. It was built as a weekend-scoped
hackathon prototype, then rebuilt from [SvelteKit](https://kit.svelte.dev/)
into [React](https://react.dev/) with expanded copy and one genuinely new
feature (profile-vs-profile battles).

## Why RoastHook

Every comparable roast tool we researched shares the same two flaws:

| Problem in existing tools | What RoastHook does instead |
|---|---|
| Roast is generated once and cached forever — clean up your profile, the joke never updates | Polls [GitHub's public Events API](https://docs.github.com/en/rest/activity/events) before serving a cached roast, and only regenerates when something new actually happened |
| Opting out means filing a GitHub issue and waiting on a maintainer | Self-serve [`/opt-out`](#-pages--routes) page — instant, no account needed |
| Opted-out profiles still leak the fact that they opted out (different 404 vs. "never roasted") | Identical response either way — opting out is never a distinguishable public signal |
| "Live" badges are either static or refresh on every page load (slow, rate-limit risk) | [ETag](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/ETag)-aware polling: unchanged profiles cost nothing to re-check |

## How it works

```
 you paste a username
         │
         ▼
 ┌───────────────────┐      cache hit, no new       ┌──────────────────────┐
 │ /api/roast (POST)  │────── activity found ───────▶│ serve cached roast    │
 └─────────┬──────────┘                              └──────────────────────┘
           │ cache miss, or new public event found
           ▼
 ┌───────────────────────────┐     ┌───────────────────────────┐
 │ GitHub REST: profile+repos │────▶│ OpenAI gpt-4o-mini: roast  │
 └───────────────────────────┘     └──────────────┬────────────┘
                                                    ▼
                                      ┌───────────────────────────┐
                                      │ write to D1 (roasts +      │
                                      │ roast_history), return it  │
                                      └───────────────────────────┘
```

GitHub does **not** let a stranger's [webhook](https://docs.github.com/en/webhooks/about-webhooks) subscribe to your
profile without you first installing a [GitHub App](https://docs.github.com/en/apps) — confirmed via
[GitHub's community discussion forum](https://github.com/orgs/community/discussions). That's
incompatible with "paste any username, zero friction," so RoastHook polls
the public events feed instead of using a true webhook. GitHub's own docs
note event delivery can lag [30 seconds to several hours](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api) — RoastHook is
**activity-aware**, not real-time, and says so rather than pretending otherwise.

## Features

| Page | Route | What it does |
|---|---|---|
| 🔥 Roast | [`/`](#) | Paste any GitHub username, get an AI roast, see cached-vs-fresh status |
| 🔗 Permalink | `/r/:username` | Shareable page for a saved roast, with an expandable roast-history timeline |
| 🙈 Opt-out | `/opt-out` | Remove a profile from future roasts, instantly, with no account needed |
| ⚔️ Battle | `/battle` | Two profiles roasted and judged head-to-head in a single model call — real generations, real winner, not a hardcoded mockup |
| 🏷️ Embed docs | `/embed` | Copy-paste [shields.io](https://shields.io/endpoint)-compatible badge markdown for your README |
| ⚙️ Action docs | `/action` | [GitHub Actions](https://docs.github.com/en/actions) YAML to refresh your badge on push or on a schedule |
| 🖼️ Badge | `/badge/:username.json` | Machine-readable badge endpoint, shields.io `endpoint` schema |

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | [React 18](https://react.dev/) + [React Router](https://reactrouter.com/) via [Vite](https://vitejs.dev/) | Fast dev loop, standard SPA routing |
| Styling | [Tailwind CSS](https://tailwindcss.com/) | Tokens lifted directly from the generated [Google Stitch](https://stitch.withgoogle.com/) design system |
| Backend | [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/) | Framework-agnostic `onRequestGet`/`onRequestPost`, no server framework needed |
| Database | [Cloudflare D1](https://developers.cloudflare.com/d1/) | SQLite at the edge, free tier friendly |
| Model | [OpenAI `gpt-4o-mini`](https://platform.openai.com/docs/models/gpt-4o-mini) | Cheap enough per-roast to run as a public demo |
| Freshness signal | [GitHub public Events API](https://docs.github.com/en/rest/activity/events) | ETag-cacheable, no auth or app install required |

## Project structure

```
roasthook/
├── assets/
│   └── logo.svg                 — README logo
├── functions/                   — Cloudflare Pages Functions (the backend)
│   ├── _lib/
│   │   ├── github.js            — GitHub REST + Events API helpers
│   │   ├── freshness.js         — cache-vs-fresh decision logic
│   │   └── roast.js             — OpenAI calls (single roast + battle)
│   ├── api/
│   │   ├── roast.js             — POST: generate or serve a cached roast
│   │   ├── roast/[username].js  — GET: saved roast + history, for /r/:username
│   │   ├── opt-out.js           — POST: self-serve opt-out
│   │   └── battle.js            — POST: two-fighter roast battle
│   └── badge/[username].json.js — GET: shields.io-compatible badge
├── src/
│   ├── components/               — Layout, RoastHistory
│   ├── pages/                    — Home, Permalink, OptOut, Battle, EmbedDocs, ActionDocs, NotFound
│   └── lib/                      — api.js (fetch helpers), time.js
├── database.sql                  — D1 schema (roasts, roast_history)
├── wrangler.toml                 — Pages + D1 binding config
└── public/_redirects             — SPA fallback for client-side routes
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- An [OpenAI API key](https://platform.openai.com/api-keys)
- The [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) (installed automatically as a dev dependency)

### Setup

```bash
git clone https://github.com/<your-username>/roasthook.git
cd roasthook
npm install

cp .env.example .dev.vars        # fill in OPENAI_API_KEY (GITHUB_API_KEY is optional)

npx wrangler d1 create roasthook # copy the returned database_id into wrangler.toml
npx wrangler d1 execute roasthook --local --persist-to=.wrangler/state --file=database.sql

npm run build
npx wrangler pages dev dist --port 8788
```

In a second terminal, for frontend hot-reload while Functions run on `8788`:

```bash
npm run dev
```

`vite.config.js` proxies `/api` and `/badge` requests to `localhost:8788`.

## Deploying to Cloudflare

```bash
npx wrangler d1 create roasthook                  # once, for production
# paste the returned database_id into wrangler.toml

npx wrangler d1 execute roasthook --remote --file=database.sql
npx wrangler pages secret put OPENAI_API_KEY

npm run deploy
```

See [Cloudflare's Pages Functions docs](https://developers.cloudflare.com/pages/functions/) for binding
additional environment variables or a custom domain.

## Decisions worth reviewing

- **Polling instead of webhooks** — the core architectural trade-off of the whole project, explained [above](#how-it-works), not an oversight.
- **Opt-out is unauthenticated** — anyone can opt any username out by typing it. Fine for a demo, not fine to ship as-is.
- **Battle results aren't cached** — a result between two independently-moving profiles has no natural "still valid" window, unlike a single roast.
- **Badge text truncates at 37 characters** — matches typical [shields.io](https://shields.io/) badge width; longer roasts are cut with an ellipsis rather than wrapped.

## Not verified yet

- [ ] **Opt-out authentication** — nothing proves the person opting out a username owns that GitHub account. Needs OAuth or a signed-commit challenge before shipping.
- [ ] **Rate limiting** — no per-IP or per-username throttling on `/api/roast` or `/api/battle`, and both call a paid model.
- [ ] **The GitHub Action itself** — `/action` documents the intended `roasthook/roasthook-action@v1` interface; that action doesn't exist yet and would need to be built and published separately.
- [ ] **This dev sandbox's own network restriction** (not a RoastHook bug): this build environment's outbound GitHub access is scoped to attached repositories, so `/api/roast` and `/api/battle` return a `403` from GitHub's API *here only*, confirmed via a raw `curl` to `api.github.com` returning the identical restriction message. Everything up to that external call — opt-out checks, freshness logic, the privacy-preserving 404s, D1 reads/writes — was verified working end-to-end against a real local database.

## Roadmap

- [ ] Verified GitHub OAuth for opt-out
- [ ] Rate limiting per IP / per username
- [ ] Publish the real `roasthook-action`
- [ ] Persisted leaderboard for `/battle` results
- [ ] SVG badge rendering (not just the JSON endpoint) so plain `<img>` embeds work without [shields.io](https://shields.io/endpoint) as a middleman

## FAQ

<details>
<summary><strong>Why does this exist when roast tools already exist?</strong></summary>
<br>
Because the ones we checked cache forever and have no real opt-out — see <a href="#why-roasthook">Why RoastHook</a>.
</details>

<details>
<summary><strong>Is the freshness check instant?</strong></summary>
<br>
No — see <a href="#how-it-works">How it works</a>. GitHub's own latency guidance is 30 seconds to a few hours.
</details>

<details>
<summary><strong>Can I get my profile removed?</strong></summary>
<br>
Yes, any time, via <code>/opt-out</code> — no form, no waiting, and it's not publicly distinguishable from "never roasted."
</details>

## License

[MIT](./LICENSE) — do whatever you want with it, including roasting it.

## Credits

- Design system generated with [Google Stitch](https://stitch.withgoogle.com/)
- Fonts: [Mulish](https://fonts.google.com/specimen/Mulish), [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), [Spline Sans Mono](https://fonts.google.com/specimen/Spline+Sans+Mono)
- Badge format: [shields.io `endpoint` schema](https://shields.io/endpoint)
