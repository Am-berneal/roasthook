<p align="center">
  <img src="./assets/logo.svg" alt="RoastHook logo" width="480" />
</p>

<p align="center">
  <strong>AI roasts your GitHub profile — and actually notices when you've pushed new code since the last one.</strong>
  <br />
  No stale cached roasts. No stranger webhooks. No support ticket to opt out.
</p>

<p align="center">
  <a href="https://react.dev/"><img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white"></a>
  <a href="https://vitejs.dev/"><img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white"></a>
  <a href="https://tailwindcss.com/"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white"></a>
  <a href="https://reactrouter.com/"><img alt="React Router" src="https://img.shields.io/badge/React_Router-6-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white"></a>
  <br />
  <a href="https://developers.cloudflare.com/pages/"><img alt="Cloudflare Pages" src="https://img.shields.io/badge/Cloudflare_Pages-Functions-F38020?style=for-the-badge&logo=cloudflare&logoColor=white"></a>
  <a href="https://developers.cloudflare.com/d1/"><img alt="Cloudflare D1" src="https://img.shields.io/badge/Cloudflare_D1-SQLite-F38020?style=for-the-badge&logo=cloudflare&logoColor=white"></a>
  <a href="https://platform.openai.com/docs/models/gpt-4o-mini"><img alt="OpenAI" src="https://img.shields.io/badge/OpenAI-gpt--4o--mini-412991?style=for-the-badge&logo=openai&logoColor=white"></a>
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-lightgrey?style=for-the-badge"></a>
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#why-roasthook">Why</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#technical-architecture">Architecture</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#project-structure">Structure</a> ·
  <a href="#api-reference">API reference</a> ·
  <a href="#environment-variables">Env vars</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#deploying-to-cloudflare">Deploying</a> ·
  <a href="#security--privacy">Security</a> ·
  <a href="#decisions-worth-reviewing">Decisions</a> ·
  <a href="#not-verified-yet">Not verified</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#contributing">Contributing</a>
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

<p align="center">
  <img src="./assets/how-it-works.svg" alt="RoastHook request flow: username submitted, freshness checked against GitHub's public Events API, cache hit serves instantly, cache miss calls GitHub REST and OpenAI gpt-4o-mini, result written to D1" width="820" />
</p>

Every request to [`POST /api/roast`](./functions/api/roast.js) checks opt-out status first, then asks
[`isStale()`](./functions/_lib/freshness.js) whether the cached roast is still good. That function
ETag-polls [GitHub's public Events API](https://docs.github.com/en/rest/activity/events): a `304 Not Modified`
means nothing happened since the last roast, so the cached text is served instantly with no model
call at all. Only when a newer public event is found does it call the
[GitHub REST API](https://docs.github.com/en/rest) for the profile and repos, hand that to
[OpenAI `gpt-4o-mini`](https://platform.openai.com/docs/models/gpt-4o-mini), and write the result to
[Cloudflare D1](https://developers.cloudflare.com/d1/).

GitHub does **not** let a stranger's [webhook](https://docs.github.com/en/webhooks/about-webhooks) subscribe to your
profile without you first installing a [GitHub App](https://docs.github.com/en/apps) — confirmed via
[GitHub's community discussion forum](https://github.com/orgs/community/discussions). That's
incompatible with "paste any username, zero friction," so RoastHook polls
the public events feed instead of using a true webhook. GitHub's own docs
note event delivery can lag [30 seconds to several hours](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api) — RoastHook is
**activity-aware**, not real-time, and says so rather than pretending otherwise.

## Technical architecture

<p align="center">
  <img src="./assets/architecture.svg" alt="RoastHook architecture: React SPA in the browser talks to Cloudflare Pages, which serves static assets and runs Pages Functions, which read and write Cloudflare D1 and call the GitHub REST API and OpenAI API" width="820" />
</p>

Three logical layers, deployed as a single [Cloudflare Pages](https://developers.cloudflare.com/pages/) project:

- **Client** — a [React 18](https://react.dev/) single-page app built with [Vite](https://vitejs.dev/) and
  routed with [React Router](https://reactrouter.com/). It only ever talks to its own origin
  (`/api/*`, `/badge/*`); it holds no secrets and makes no third-party calls directly.
- **Edge compute** — [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/), a set of
  file-routed, framework-agnostic handlers under [`functions/`](./functions). They run per-request at
  Cloudflare's edge, next to the data, instead of in a long-lived server process.
- **Data + external APIs** — [Cloudflare D1](https://developers.cloudflare.com/d1/) (SQLite) stores roasts and
  history; the [GitHub REST API](https://docs.github.com/en/rest) supplies profile data and the freshness
  signal; the [OpenAI API](https://platform.openai.com/docs/api-reference) generates the actual roast text.
  Both are called only from Functions, never from the browser, so API keys never reach the client.

Shipping is a single command — [`npm run deploy`](./package.json) runs
`vite build` then [`wrangler pages deploy`](https://developers.cloudflare.com/workers/wrangler/commands/#deploy) —
with no separate server to provision.

## Screenshots

AI-generated UI mockups from a shared design system, then wired up to the real API described above —
nothing below is a static image pretending to be a working app.

| | |
|---|---|
| **Roast** (`/`) <br> ![Home page: username input and AI-generated roast result](./assets/screenshots/home.png) | **Permalink** (`/r/:username`) <br> ![Shareable roast page with expandable history](./assets/screenshots/permalink.png) |
| **Battle** (`/battle`) <br> ![Two profiles roasted head-to-head with a winner badge](./assets/screenshots/battle.png) | **Roast history** <br> ![Timeline of past roasts with activity annotations](./assets/screenshots/roast-history.png) |
| **Opt-out** (`/opt-out`) <br> ![Self-serve opt-out form](./assets/screenshots/opt-out.png) | **Not found** (opted-out / never roasted) <br> ![Privacy-preserving empty state](./assets/screenshots/not-found.png) |
| **Embed docs** (`/embed`) <br> ![Copyable badge markdown and rendered preview](./assets/screenshots/embed.png) | **Action docs** (`/action`) <br> ![GitHub Actions YAML for CI badge refresh](./assets/screenshots/action.png) |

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
| Styling | [Tailwind CSS](https://tailwindcss.com/) | Tokens lifted directly from a shared design-system spec (colors, type scale, spacing, motion) |
| Backend | [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/) | Framework-agnostic `onRequestGet`/`onRequestPost`, no server framework needed |
| Database | [Cloudflare D1](https://developers.cloudflare.com/d1/) | SQLite at the edge, free tier friendly |
| Model | [OpenAI `gpt-4o-mini`](https://platform.openai.com/docs/models/gpt-4o-mini) | Cheap enough per-roast to run as a public demo |
| Freshness signal | [GitHub public Events API](https://docs.github.com/en/rest/activity/events) | ETag-cacheable, no auth or app install required |

## API reference

All endpoints live under [`functions/`](./functions) as [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/).

| Method | Path | Body | Response |
|---|---|---|---|
| `POST` | [`/api/roast`](./functions/api/roast.js) | `{ "username": string }` | `{ username, roast, cached, fresh }` — `403` if opted out, `404` if the GitHub user doesn't exist |
| `GET` | [`/api/roast/:username`](./functions/api/roast/%5Busername%5D.js) | — | `{ username, roast, updatedAt, history[] }` — `404 { message: "not_found" }` if never roasted **or** opted out (identical either way) |
| `POST` | [`/api/opt-out`](./functions/api/opt-out.js) | `{ "username": string }` | `{ username, opted_out: true }` |
| `POST` | [`/api/battle`](./functions/api/battle.js) | `{ "fighter1": string, "fighter2": string }` | `{ fighter1: {username, roast}, fighter2: {username, roast}, winner, verdict }` |
| `GET` | [`/badge/:username.json`](./functions/badge/%5Busername%5D.json.js) | — | [shields.io `endpoint` schema](https://shields.io/endpoint): `{ schemaVersion, label, message, color }` |

## Environment variables

Set locally in `.dev.vars` (copy from [`.env.example`](./.env.example)) and in production via
[`wrangler pages secret put`](https://developers.cloudflare.com/workers/wrangler/commands/#secret).

| Variable | Required | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | ✅ | Authenticates calls to the [OpenAI API](https://platform.openai.com/docs/api-reference) for roast and battle generation |
| `GITHUB_API_KEY` | optional | A [GitHub personal access token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) raises the unauthenticated [rate limit](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) from 60 to 5,000 requests/hour |

## Security & privacy

- **No accounts, no stored credentials.** Nobody signs in; there's nothing to breach beyond the roast text itself.
- **API keys never reach the browser.** `OPENAI_API_KEY` and `GITHUB_API_KEY` are only read inside [Pages Functions](https://developers.cloudflare.com/pages/functions/), which run server-side at Cloudflare's edge — see [Technical architecture](#technical-architecture).
- **Opt-out is indistinguishable from never-roasted.** The [`/api/roast/:username`](./functions/api/roast/%5Busername%5D.js) handler returns the exact same `404` body for both, so opting out can't be used to fingerprint who has used RoastHook.
- **Known gap**: opt-out has no ownership check yet — see [Not verified yet](#not-verified-yet) and the [Roadmap](#roadmap).

## Project structure

```
roasthook/
├── assets/
│   ├── logo.svg                 — README logo
│   ├── how-it-works.svg         — request-flow diagram
│   ├── architecture.svg         — layer/component diagram
│   └── screenshots/             — generated UI mockups, per page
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

Every comparable tool we researched has the same two flaws: the roast is generated once and cached
forever, so cleaning up your profile never changes the joke, and opting out means filing a GitHub
issue and waiting on a maintainer to act on it. RoastHook fixes both: it checks your real GitHub
activity via the <a href="https://docs.github.com/en/rest/activity/events">public Events API</a>
before ever serving a cached answer, and <code>/opt-out</code> is instant and self-serve, no ticket
required. See <a href="#why-roasthook">Why RoastHook</a> for the full comparison table.
</details>

<details>
<summary><strong>Is the freshness check instant?</strong></summary>
<br>

No. RoastHook polls <a href="https://docs.github.com/en/rest/activity/events">GitHub's public Events
API</a> instead of using a webhook, because GitHub doesn't allow a stranger's webhook to subscribe to
your profile without you installing a <a href="https://docs.github.com/en/apps">GitHub App</a> first —
that would break the "paste any username" experience. GitHub's own guidance is that public event
delivery can lag <a href="https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api">30
seconds to several hours</a> depending on load. So if you push a commit and refresh immediately, you
might briefly still see the old roast — RoastHook is activity-aware, not real-time, and the
<a href="#how-it-works">How it works</a> section explains the trade-off in full.
</details>

<details>
<summary><strong>Can I get my profile removed?</strong></summary>
<br>

Yes, any time, through <a href="#"><code>/opt-out</code></a> — no form, no account, no waiting on a
maintainer. Once opted out, your profile's permalink and badge both return the exact same response as
a profile that was <em>never</em> roasted (see <a href="./functions/api/roast/%5Busername%5D.js"><code>functions/api/roast/[username].js</code></a>),
so opting out is never a distinguishable public signal. The one caveat, listed under
<a href="#not-verified-yet">Not verified yet</a>: there's currently no check that you actually own the
username you're opting out, so this shouldn't be trusted in production without adding one.
</details>

<details>
<summary><strong>Does RoastHook need my GitHub login or any permissions on my account?</strong></summary>
<br>

No. Every lookup goes through <a href="https://docs.github.com/en/rest">GitHub's public REST API</a>
using only a username — no OAuth, no personal access token from you, no scopes requested. The optional
<code>GITHUB_API_KEY</code> environment variable (see <a href="#environment-variables">Environment
variables</a>) belongs to whoever runs the instance, purely to raise the unauthenticated rate limit
from 60 to 5,000 requests/hour; it is never tied to the profile being roasted.
</details>

<details>
<summary><strong>Can I roast a private profile, or one that doesn't exist?</strong></summary>
<br>

Only public GitHub data is used, so a private profile simply returns <code>404 No such GitHub user</code>
from <a href="./functions/api/roast.js"><code>/api/roast</code></a> — the same response as a typo'd or
nonexistent username. RoastHook has no way to distinguish "private" from "doesn't exist," by design,
since trying to tell them apart would itself leak information about private accounts.
</details>

<details>
<summary><strong>Why is there a roast "battle" mode — what does it actually compare?</strong></summary>
<br>

<a href="#features"><code>/battle</code></a> sends both usernames' real profile and repo data to
<a href="https://platform.openai.com/docs/models/gpt-4o-mini">OpenAI's <code>gpt-4o-mini</code></a> in
a single request (see <a href="./functions/api/battle.js"><code>functions/api/battle.js</code></a>),
which writes an individual roast for each fighter and picks a winner with a one-line verdict. It's
entirely qualitative — there's no scoring rubric like stars or commit count — and nothing is cached,
since a verdict between two independently-moving profiles has no natural "still valid" window the way
a single roast does.
</details>

<details>
<summary><strong>Can I self-host this, or does it only work on Cloudflare?</strong></summary>
<br>

The backend is written against the <a href="https://developers.cloudflare.com/pages/functions/">Cloudflare
Pages Functions</a> request/response contract and <a href="https://developers.cloudflare.com/d1/">D1</a>'s
query API specifically, so as shipped it's Cloudflare-only. Porting it elsewhere mainly means swapping
<a href="./functions/_lib/github.js"><code>functions/_lib/</code></a>'s D1 calls for another SQL store —
the GitHub and OpenAI logic in that folder has no Cloudflare-specific dependency and can be reused as-is.
</details>

<details>
<summary><strong>What does it cost to run?</strong></summary>
<br>

<a href="https://developers.cloudflare.com/pages/">Cloudflare Pages</a> and
<a href="https://developers.cloudflare.com/d1/">D1</a> both have generous free tiers suitable for a
personal instance. The only metered cost is <a href="https://openai.com/api/pricing/">OpenAI API usage</a>
for <code>gpt-4o-mini</code>, which only runs on a cache miss — see <a href="#how-it-works">How it
works</a> — so cost scales with how often people's GitHub activity changes, not with page views. There
is currently no rate limiting (see <a href="#not-verified-yet">Not verified yet</a>), so a public
instance should add some before costs become a concern.
</details>

## Contributing

Issues and pull requests are welcome.

1. [Fork the repo](https://docs.github.com/en/get-started/quickstart/fork-a-repo) and clone your fork.
2. Follow [Getting started](#getting-started) to run it locally.
3. Make your change and confirm `npm run build` still succeeds.
4. Open a [pull request](https://docs.github.com/en/pull-requests) describing what changed and why.

Please read [Decisions worth reviewing](#decisions-worth-reviewing) and [Not verified yet](#not-verified-yet)
first — several known gaps (opt-out auth, rate limiting) are open invitations, not oversights nobody noticed.

## License

Released under the [MIT License](./LICENSE) — one of the most permissive open-source licenses available (see the
[plain-English summary on choosealicense.com](https://choosealicense.com/licenses/mit/)).

| You may | You must | You may not |
|---|---|---|
| ✅ Use commercially | ✅ Keep the [copyright notice](./LICENSE) in copies | ❌ Hold the authors liable for damages |
| ✅ Modify the source | ✅ Keep the license text in copies | |
| ✅ Distribute copies | | |
| ✅ Sublicense | | |
| ✅ Use privately | | |

In short: fork it, deploy your own instance, roast your friends, sell a hosted version if you want —
just keep the [license file](./LICENSE) attached and don't expect a warranty. SPDX identifier:
[`MIT`](https://spdx.org/licenses/MIT.html).

## Acknowledgements

RoastHook is built on a handful of open tools and conventions. None of them sponsor this project —
they're credited here because the project genuinely depends on them.

**Typography** — the design system's three typefaces, all open-source and served via [Google Fonts](https://fonts.google.com/):

| Typeface | Used for | Specimen |
|---|---|---|
| [Mulish](https://fonts.google.com/specimen/Mulish) | Display headings, page titles | [Google Fonts page](https://fonts.google.com/specimen/Mulish) |
| [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) | Body copy, paragraphs | [Google Fonts page](https://fonts.google.com/specimen/Instrument+Sans) |
| [Spline Sans Mono](https://fonts.google.com/specimen/Spline+Sans+Mono) | Code, labels, the mono-styled UI chrome | [Google Fonts page](https://fonts.google.com/specimen/Spline+Sans+Mono) |

**Badges & icons:**

- Badge markup follows the [shields.io](https://shields.io/) `endpoint` schema (used by [`/badge/:username.json`](./functions/badge/%5Busername%5D.json.js)) and its [`for-the-badge` style](https://shields.io/badges) (used at the top of this README).
- Logos inside badges are pulled from [Simple Icons](https://simpleicons.org/), an open-source library of brand icons, rendered through shields.io's `logo=` parameter.

**Runtime & platform:**

- [React](https://react.dev/), [React Router](https://reactrouter.com/), [Vite](https://vitejs.dev/), and [Tailwind CSS](https://tailwindcss.com/) — the entire frontend toolchain, all open-source.
- [Cloudflare Pages](https://developers.cloudflare.com/pages/), [Pages Functions](https://developers.cloudflare.com/pages/functions/), [D1](https://developers.cloudflare.com/d1/), and the [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) — hosting, compute, database, and deploy tooling.
- [GitHub's REST API](https://docs.github.com/en/rest) and [public Events API](https://docs.github.com/en/rest/activity/events) — the data source this entire project is built around.
- [OpenAI's `gpt-4o-mini`](https://platform.openai.com/docs/models/gpt-4o-mini) via the [Chat Completions API](https://platform.openai.com/docs/api-reference/chat) — generates every roast and battle verdict.

If you spot something uncredited, [open a PR](#contributing) — this list is meant to be accurate, not just polite.
