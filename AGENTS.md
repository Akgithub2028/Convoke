<!-- convex-ai-start -->

This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read
`convex/_generated/ai/guidelines.md` first** for important guidelines on
how to correctly use Convex APIs and patterns. The file contains rules that
override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running
`npx convex ai-files install`.

<!-- convex-ai-end -->

# Convoke — Agent Context Hub

Convoke is an open-source event management platform for event-production professionals. Prioritize simple workflows, speed, accessibility, and reliable organizer and speaker experiences.

This file is the centralized project memory. Keep it updated as decisions land.

## Project memory (read FIRST, keep updated)

| Doc | Memory type |
| --- | --- |
| `docs/memory/RULES.md` | Procedural — Aayaann's standing directives; binding |
| `docs/memory/DECISIONS.md` | Semantic — every decision + why |
| `docs/memory/BUILD-LOG.md` | Episodic — what actually happened, append per session |

Add to these the moment something new is decided, learned, or directed. Nothing here is
sacred — anything may be refactored toward the best possible product, following best
engineering and UX/UI practices.

## Source-of-truth documents (read before building anything)

| Doc | What it is |
| --- | --- |
| `docs/SPEC.md` | **The build spec** — IA, screens, acceptance criteria, data model |
| `docs/reference/acceptance-checklist.md` | Product acceptance checklist |
| `docs/reference/design-references.md` | **Design evidence base for the rule-19 reconciliation pass** — Attio/Stripe/Luma/Notion Calendar/Cal.com/Linear/Vercel/Sessionize/Juicebox teardowns, the accent-colour analysis (Petrol `#0F6E70`), and the ranked 10-change shortlist |
| `docs/video/transcript.md` | Product walkthrough overview |
| `docs/video/actions.md` | Detailed product screen and action analysis |
| `docs/video/ui_fidelity.md` | Extra pass: layout geometry, micro-style, usability cues |
| `docs/ux/01…05-*.md` | Forensic UI specs of all 42 brief screenshots, per product area |
| `docs/reference/brief.md` | Product requirements |
| `docs/reference/product-clarifications.md` | Product requirement clarifications |

## Scope (per brief + amendments)

**In:** CFP form builder with conditional logic + track routing · public submission flow ·
speaker portal (submissions, profile, tasks) · templated comms/reminders + `.ics` invites
(room details when known) · multi-round evaluation/scoring with evaluator assignment ·
drag-drop agenda with conflict detection (List/Day/Week/Rooms/Conflicts views) · real-time
outstanding-speaker-tasks dashboard.

**Out of scope:** Accelevents integration, wiki/HTML-embed resource pages,
embeddable gallery/itinerary widgets, AI-assisted review, payments, CRM, marketing.

**Clarified:** `.ics` is enough (no Gmail/Outlook APIs). Single CFP form with track options
is fine. Accepted speakers can still edit submissions (no locking needed). Co-speaker
portal accounts are nice-to-have. Airtable read-only is fine (bonus, not core) — we ship the mirror plus an opt-in, per-column write-back.

**Discord integration (approved 2027-01-01):** Event settings → Integrations links a Discord channel to one event, via a one-time organizer code and a verified Discord server manager. `/convoke cfp`, `agenda`, `publish` and `status` connect community discovery with the Convoke conference workflow. Only the linked organizer can run private status or privileged commands; published content drives opt-in automated announcements and native scheduled events. Demo previews never call Discord.

## Canonical domain language (match Sessionboard exactly)

- **Abstracts** = applications to speak (came through a form). **Sessions** = confirmed
  program items (e.g. sponsors, added manually). One pipeline, two origins.
- **Status pipeline:** `Draft → Pending → Accept Queue / Decline Queue → Accepted /
  Declined`, plus `Withdrawn` (speaker-initiated). Queues are staged decisions — the email
  goes out when the organizer commits the queue, not when the status is picked.
- **Statuses use identical wording in organizer and speaker UIs.** Colors: green =
  Accepted/Accept Queue, amber = Pending/Decline Queue, red = Declined.
  **ONE EXCEPTION — the two staged queues are never speaker-facing:** the speaker portal
  renders `accept_queue` / `decline_queue` as **Pending** (same word, same amber pill),
  because the whole point of a queue is that nothing is announced until the organizer
  commits it. Masked once, server-side, in `convex/portal.ts::submissionSummary`; every
  organizer surface keeps the real queue status.
- **Editing a submission from the portal closes when the CFP closes — for everyone,
  accepted included** (acceptance CFP-16 hard-fails any exemption; reversal recorded in
  DECISIONS.md 2026-08-11). Acceptance itself never locks editing while the CFP is
  open, and `events.portalSettings.allowSubmissionEdits` is the organizer's escape
  hatch after the deadline. One verdict, `convex/portal.ts::editLockFor`, drives both
  the greyed-out drawer and the mutation's refusal sentence.
- **Track** = colored single-select (drives routing + agenda columns). **Tags** = gray
  multi-select. **Format / Level / Language** = plain dropdowns.
- **Evaluation** happens via **Evaluation Plans**: a plan bundles evaluators + assigned
  submissions + rounds; evaluators see "My Evaluations"; progress is tracked per evaluator.
- **Session Submitter ≠ Speaker(s)** — a submission has a submitter plus 1..n participants
  with roles (Speaker / Chairperson / Moderator).
- **Sponsors** (Sessionboard's "Groups") = companies with a package on the event. Their
  **contacts** are ordinary `people` rows with `sponsorId` (same passwordless portal),
  and the sessions they add are ordinary `submissions` with `sponsorId` — no CFP. Bounded
  by the sponsor's `sessionLimit` (withdrawn/declined hand the slot back) and the event's
  `sponsorPortal.closeAt`; new ones start Pending unless `newSessionStatus: "accepted"`.
  Rules live once in `convex/lib/sponsors.ts`; organizer CRUD + MCP cores in
  `convex/sponsors.ts`; the portal side at the bottom of `convex/portal.ts`.
  Sponsors have their OWN portal at **`/sponsor`** (sign-in `/sponsor/t/:token`, tabs
  Overview · Sessions · Company · Team, plus Tasks only when the organizers assigned
  the contact one, and "Your details" in the account menu) — same person token
  and shared chrome (`src/components/portal/portal-frame.tsx`) as the speaker portal,
  never labelled "speaker". The SPEAKER profile (bio, headshot, links) exists only in
  `/portal`: a contact who presents nothing is sent from `/portal` to `/sponsor`; one
  who presents (their own proposal or a company session they're on) is both, and
  switches from the account menu (`portalModeFor`). Sponsor sessions answer the event's
  CFP questions (primary form, or the one picked in Settings → Event details → Sponsor
  portal) minus file questions, and ignore the form's close date. Tiers and company
  fields are set up in Settings → Fields & options. A sponsor contact is ALWAYS a protected identity in
  `submit.identify` (their token opens the whole company). Asked for by Kelsey (AI
  Engineer ops) on 2026-10-10 — see `docs/reference/sponsors-cross-analysis.md`.

## The product surfaces

1. **Organizer app** — left sidebar: Dashboard · Copilot · Program (Forms,
   Submissions, Evaluation, Agenda) · Speakers (Speakers, Sponsors, Files, Communications) ·
   Share (Public page, Embeds), with Event settings pinned separately at the bottom.
2. **Public CFP** (`/submit/:workspaceSlug/:eventSlug/:formSlug`) — de-chromed,
   centered card, 5-step tracker. Legacy event/form and single-segment form links
   resolve to the same canonical CFP; a bare event slug opens that event's primary form:
   Welcome → Account → Submission → Participants → Review; then "Continue to portal".
3. **Speaker portal** (`/portal`, entered through `/portal/t/:token`) — tabs: Home,
   Submissions, Profile, Tasks. **Sponsor portal** (`/sponsor`, via `/sponsor/t/:token`)
   — tabs: Overview, Sessions, Company, Team (+ Tasks when assigned). Sponsor company
   fields beyond logo/website/description are ORGANIZER-DEFINED (`sponsorFields`) —
   nothing like "LinkedIn" is hardcoded.
4. **Form builder** — 6-step wizard (Submission Setup → Welcome Screen → Abstract
   Information → Participant Information → Form Settings → Notifications) with
   per-field Required/Enabled toggles, locked system fields
   (First/Last/Email), participant-role min/max, close date, submission limits.

### Speaker identity — how a portal token is earned (security-critical)

The `portalToken` is a bearer credential: whoever holds it reads that speaker's
submissions, drafts, tasks, files and profile. No passwords, ever — but **typing an email
address is not proof of owning it**, so `submit.identify` hands a token to exactly two
callers:

- a **brand-new address** for that event (nothing behind it to steal — this is the common
  path and it is unchanged: straight through, no inbox trip); or
- a caller that **already presents the matching token** (same-browser sessionStorage
  resume, or the emailed link).

Everything else — any address with a submission, a co-speaker credit, a task, an upload or
a filled-in profile — gets a sign-in link mailed to it through the ordinary outbox
(`portal_link`, ≤3/hour, `/submit/{event}/{form}?t={token}`), and the response says
*nothing* else: no token, no name, no drafts, no counts, no cap errors. The wizard shows
"we've sent a secure link to {email}" with resend + use-a-different-address. `?t=` is
consumed into sessionStorage and stripped from the URL on arrival; `/portal/t/{token}`
works as it always has. Full reasoning in `docs/memory/DECISIONS.md` ("Typing an email is
not proof of owning it"); the code comment lives at the top of `convex/submit.ts`.

## Design system (from screenshots + video)

Light mode only. Primary blue `#2F5CE0`, page bg `#F8FAFC`, cards white with `1px`
border + subtle shadow, navy text `#1B1E27`, muted `#64748B`. Radius: 8px inputs/buttons,
12px cards. Status badges: soft-tinted pills (amber `#FEF3C7`/`#92400E`, green
`#D1FAE5`/`#065F46`). Left sidebar ~240px with grouped sections. Right slide-over drawers
(~480px) for create/detail flows. Tables: checkbox column, sticky header, status pills,
`...` row actions. Wizards: left step rail with checkmarks, dark active step, Back/Next
footer. Labels above inputs, red asterisk for required, "(i)" tooltips on non-obvious
fields. Proper component pickers everywhere (real date pickers, dropdowns) — no raw text
inputs for structured data.

**Our differentiators (from product feedback complaints): speed — Sessionboard is sluggish and he
said so repeatedly — plus simplicity. Copy the structure, cut the clutter.**

## Verify before claiming done

```sh
pnpm typecheck && pnpm lint && pnpm build
```

Preview the production build locally before deployment. Every flow must work via ordinary links/forms/buttons
(the test user is a browser agent).

## Deployment

Convoke is configured for TanStack Start on Vercel with Convex as its backend.
Use the environment variables in `.env.example` and deploy the backend to a
dedicated Convex project. Run typecheck, lint, build, and the test suite before release.
The repository is intended to live at github.com/Akgithub2028/Convoke.

## Stack facts

TanStack Start v1 + Convex + shadcn/ui on **Base UI (not Radix — no react-hook-form
`form` component; use `field.tsx`)** + Vercel via Nitro.
Routes in `src/routes` (file-based; never edit `routeTree.gen.ts`). Convex wired through
`@convex-dev/react-query` in `src/router.tsx`. Add UI components with
`pnpm dlx shadcn@latest add <name>`.

## Working agreements

- Push to GitHub only with explicit approval from Aayaann. Never add a co-author trailer.
- Keep this file updated when decisions, learnings, or scope changes land.
- Deep specs live in `docs/`; this file holds only the always-needed facts.
- Keep the existing sanitized prompt archive. Regenerate personal session records only when explicitly requested. Commit and push changes only when authorized.
