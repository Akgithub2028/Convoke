<p align="center">
  <img src="public/favicon.svg" width="56" alt="Convoke logo" />
</p>

<h1 align="center">Convoke</h1>

<p align="center">
  <b>Call for papers, agenda and speaker management — in one fast, simple tool.</b><br/>
  Open-source event management for every team.
</p>

<p align="center">
  <a href="https://convoke-gray.vercel.app">convoke-gray.vercel.app</a> ·
  <a href="#try-it-now">Try it now</a> ·
  <a href="#what-it-does">Features</a> ·
  <a href="#self-host">Self-host</a> ·
  <a href="#for-developers">API &amp; MCP</a> ·
  <a href="LICENSE">MIT</a>
</p>

Convoke runs the whole speaker side of a conference: you collect talk submissions
through a call-for-papers form, review and decide on them, send the acceptance and
decline emails, give every speaker a portal to finish their profile and their to-dos,
and drag the accepted talks onto a schedule that catches clashes as you build it. It is
free, MIT-licensed, and you can self-host it.

## Try it now

Try the public Convoke demo using the seeded workspace, or run the same flows locally.

| I want to… | Go to |
| --- | --- |
| **Run an event** (organizer) | [convoke-gray.vercel.app/login](https://convoke-gray.vercel.app/login) → `organizer@demo.convoke.example` / `demo2026` (also printed on the page) |
| **Submit a talk** (public CFP) | [convoke-gray.vercel.app/submit/ai-engineer/ai-summit-2026/cfp](https://convoke-gray.vercel.app/submit/ai-engineer/ai-summit-2026/cfp) — use any email, you land in the speaker portal |
| **See what a speaker sees** | Organizer → Speakers → any row → *Open their portal* (passwordless link) |
| **Browse a published program** | [convoke-gray.vercel.app/e/ai-engineer/ai-summit-2026](https://convoke-gray.vercel.app/e/ai-engineer/ai-summit-2026) |
| **Read the docs** | [convoke-gray.vercel.app/docs](https://convoke-gray.vercel.app/docs) |
| **Watch the product tour** | [15-second MP4](public/launch.mp4) |

![Convoke product tour](public/screenshots/platform-tour.gif)


<details>
<summary><b>The dashboard, still</b></summary>

![The organizer dashboard — live submission counts, the decision pipeline, and which speakers to chase first](public/screenshots/dashboard.png)

</details>

## What it does

**Call for papers.** Build the form in a wizard: your own questions, conditional
questions that only appear when they're relevant, and track routing. Turn fields on and
off, mark them required, set a close date and a per-person submission limit. Speakers
submit through a five-step public flow with drafts.

**Review and decide.** All submissions in one table with status tabs. Stage your
accepts and declines into queues, then commit once — that is what sends the decision
emails, creates each new speaker's onboarding tasks, and flips every screen at the same
time. Nothing is announced before you press the button.

**Evaluation rounds.** Bundle evaluators, submissions and rounds into a plan, distribute
the work, and track who has finished. Evaluators only see "My evaluations".

**Agenda.** Drag talks onto a day × room grid. Room clashes *and* double-booked speakers
flag in red as you drag, not after a refresh. Auto-place the leftovers, then publish the
public schedule when you're ready.

**Speaker portal.** Passwordless — speakers arrive from an emailed link. They edit their
talk, fill in their bio, upload a headshot and slides (versioned, and you approve them),
and tick off their tasks. You watch the outstanding ones on the dashboard in real time.

**Emails and calendar invites.** Templated emails with placeholders, reminder sweeps, and
`.ics` invites that carry the room once you've assigned one. There's a public `.ics` feed
for the whole program too.

**Embeds.** Build a schedule or speaker widget for your event website in a visual editor
and copy the snippet.

**Dark mode** for organizers who want it — light by default, dark or follow-the-system in account settings.

Also in the box: multi-tenant workspaces with roles and email invites, one-click Airtable
sync, a REST API, an MCP server, and an in-app AI copilot — see
[For developers](#for-developers).

<details>
<summary><b>More screenshots</b></summary>

| | |
| --- | --- |
| ![Submissions triage table with staged accept and decline queues](public/screenshots/submissions.png) | ![Form builder — the questions step](public/screenshots/form-builder.png) |
| ![Agenda day view with rooms as columns](public/screenshots/agenda.png) | ![Speaker portal](public/screenshots/portal.png) |


</details>

## For developers

**REST API** — Bearer-authenticated, paginated, 110 operations. Events, forms,
submissions, speakers, tasks, evaluations, tracks, rooms, statuses, and webhooks with
HMAC signatures and a delivery log. OpenAPI spec and an interactive reference at
[`/docs/api`](https://convoke-gray.vercel.app/docs/api).

```sh
curl -H "Authorization: Bearer <key>" \
  https://your-deployment.convex.site/v1/event/ai-summit-2026/sessions
```

Self-hosting? The base is your own deployment's Convex site URL (or whatever custom
domain you point at it via `VITE_PUBLIC_API_URL`).

The `/v1/event/{slug}/schedule.ics` feed needs no credential.

**MCP server** — 84 tools in 12 groups (workspaces & events · CFP forms · submissions &
decisions · agenda · speakers · speaker tasks · files & review · email · evaluation ·
event setup · webhooks & embeds · activity). Every tool that writes refuses without
`confirm: true`, so destructive operations are gated rather than missing;
`delete_event` also demands the event's exact name. The current list renders at
[`/docs/mcp`](https://convoke-gray.vercel.app/docs/mcp).

```sh
claude mcp add convoke --transport http https://<your-convex-site>/mcp \
  --header "Authorization: Bearer <key from Settings → API & MCP>"
```

Claude and ChatGPT connectors need no key: add the `/mcp` URL and sign in — it is a real
OAuth 2.1 authorization server (dynamic client registration + PKCE). A key is an
*identity*, not a bypass: every call runs the same workspace-membership checks as the web
app. Keys are stored hashed, shown once, and revoke instantly.

**AI copilot** — press <kbd>⌘I</kbd> anywhere in the app. It drives that same MCP server,
so it can answer questions ("who hasn't finished onboarding?") or do the work ("schedule
the unscheduled talks"). Anything destructive stops at an approval card first, and
results render as real product UI instead of prose.

## Stack

[TanStack Start](https://tanstack.com/start) (React 19) for routing and SSR ·
[Convex](https://convex.dev) as the backend — reactive database, file storage, crons, and
the HTTP endpoints that serve `/v1` and `/mcp` · [Better Auth](https://better-auth.com)
for accounts · [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com) ·
[Vercel](https://vercel.com) for hosting.

Vercel serves the TanStack Start SSR application. Every screen subscribes to Convex queries so counts and statuses update without a refresh. Application code lives in `src/routes` and `convex/`.

## Self-host

```sh
git clone https://github.com/Akgithub2028/Convoke convoke && cd convoke
pnpm install
pnpm dev:setup                    # provisions a free Convex backend (interactive login)
pnpm dev                          # http://localhost:3000
pnpm exec convex run seed:setup   # demo event, organizer account, sample data
```

Sign in with `organizer@demo.convoke.example` / `demo2026`. Seeding is always an
explicit step — nothing is created on deploy. Two knobs for self-hosting:

- `seed:setup` accepts your own password, so the sample data doesn't come with the
  publicly known one: `pnpm exec convex run seed:setup '{"password": "your-own"}'`
- Demo entrances in the UI (the credentials card on `/login`, the demo entry points on
  the homepage, the demo speaker shortcut on `/portal`) only render when the build sets
  `VITE_DEMO_MODE=1`. Set it only on deployments that contain seeded demo data. Local `pnpm dev`
  always shows the demo entrances.

### Deploy to Vercel

1. Create a Convex project and run `pnpm exec convex deploy`. Set `BETTER_AUTH_SECRET` and `SITE_URL` on that deployment. Use the actual Vercel production URL for `SITE_URL`.
2. Import `Akgithub2028/Convoke` into Vercel. Choose the TanStack Start framework preset and Node.js 24.
3. Set the Vercel environment variables documented in `.env.example`. Use the Convex URLs from your own deployment. Set `VITE_SITE_URL` to the assigned Vercel URL.
4. Deploy. For approved preview origins, configure `EXTRA_TRUSTED_ORIGINS` on Convex.
5. Optionally configure `RESEND_API_KEY` and a verified `EMAIL_FROM` on Convex, and `OPENROUTER_API_KEY` on Vercel.

For Discord, configure `DISCORD_APPLICATION_ID`, `DISCORD_PUBLIC_KEY` and `DISCORD_BOT_TOKEN` on Convex, set the Discord interaction endpoint to `/discord/interactions` on the Convex site URL, and register the slash command with `node scripts/register-discord.mjs`. The event-level integration settings guide organizers through server installation and channel linking. See the [Discord guide](src/routes/docs/guide/discord.tsx).

For a public demo, seed a dedicated backend and set `VITE_DEMO_MODE=1` before building. The hosted demo uses a dedicated Convex project and the production Vercel URL above.

```sh
APP_URL=https://convoke-gray.vercel.app CONVEX_SITE_URL=https://your-deployment.convex.site pnpm smoke
```

## Tests and CI

```sh
pnpm test          # 444 unit tests (vitest)
pnpm test:e2e      # Playwright — 16 flow suites plus smoke, crawl and accessibility
pnpm test:flows    # Playwright — only the 16 end-to-end flow suites
pnpm test:backend  # 585 live checks across 36 sections against a real Convex deployment
```

Run `pnpm typecheck && pnpm lint && pnpm build` and the test suites before releases. Vercel can deploy the production branch automatically when connected to the repository.

## License

Convoke is released under the [MIT License](LICENSE). Copyright © 2026 Aayaann Kausar.

## Design system

The design system is at [`/design-system`](https://convoke-gray.vercel.app/design-system). Right-click the logo anywhere in the app to access the brand assets.

