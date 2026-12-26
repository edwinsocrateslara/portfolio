# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two confirmed audiences, evaluated in different ways and on different budgets
of attention.

**Hiring managers at AI companies** — design leads and heads of product at
companies building AI products. They are assessing craft and, specifically,
whether this designer can operate inside an AI-native workflow rather than
describe one. They will read a case study.

**Recruiters and talent partners** — screening rather than evaluating. They
skim for role level, company names, recency, and fit against a brief. They
will not read a case study; they need the résumé path to be short and the
seniority legible fast.

The two are not in tension so much as differently paced: the same surface has
to reward a thirty-second skim and a ten-minute read.

## Product Purpose

A personal design portfolio whose success condition is a **senior or lead
in-house product design role**. Not contract enquiries, not peer recognition.

The measure is whether it gets to an interview and then supports one — so
depth per project matters more than breadth of project count, and anything
that reads as freelance-marketing works against it.

## Positioning

The portfolio is a chat interface. A visitor asks about the work and the work
answers, rather than scrolling a case-study page.

That is not a presentation choice layered on a conventional portfolio; it is
the claim itself. The designer's stated specialism is AI products,
conversational design, and agentic workflows, and the site is an instance of
the thing rather than a description of it. A neighbouring portfolio could copy
the visual system; it could not truthfully copy this without having built one.

## Operating Context

Evaluated in a browser, usually desktop, often in a tab opened from LinkedIn
or an application, frequently alongside a résumé PDF. Mobile matters for
recruiters specifically, who screen on phones.

The visitor arrives cold, gives it seconds, and either engages or leaves. The
front door has to work without instruction.

## Capabilities and Constraints

- Seven projects, each with a client, a short subtitle, a challenge, impacts,
  and a role description. The set and its framing are **fixed**.
- A 21-slide Meridian case-study deck, browsable and downloadable as a PDF.
- A chat that answers from a scripted layer first and falls through to the
  Claude API, whose system prompt is generated from the same source files.
- **Every claim the site makes about the designer traces to `lib/sources/`.**
  The chat must never invent an answer to avoid a fallback. This is enforced
  mechanically by `check:sources`. During the visual experiment it was also
  enforced by `check:frozen`, which was that branch's name for
  `scripts/check-content-frozen.mjs`; the experiment is over (see the
  appendix), and on main the script is deliberately not wired in — its header
  says why.
- The site is statically prerendered — every page, not only `/`; work that
  forces a page dynamic is a regression, not a tradeoff. Since 24 November
  that is `/`, `/resume`, `/about` and `/case-study/meridian-deck`, each with
  its own content in its HTML. (This read "at `/`", when `/` and the deck were
  the only pages.)

**The craft bar is an input, not something a tool elicits.** When a refinement
pass needs a quality benchmark, the project owner names two or three reference
products and their craft level becomes the bar. Impeccable only offers this
mechanic behind the canon action inside its replacement flow (`new-work.md`),
which is not a route this project takes; `polish.md` wants a quality bar as
context but has no way to ask for one. So it is supplied, not discovered.

**Explicitly undecided:** nothing outstanding from this interview.

## Brand Commitments

- **Name: "Edwin Socrates Lara".** Decided during init, replacing "EdwinOS".
  Executed on main. The Claude Design handoff bundle is still cited by its
  real filename, `EdwinOS 1D.dc.html`, because renaming a citation would
  falsify the provenance record.
- **The brand is a mark, not a name.** A filled mark in primary ink, in the
  rail and the mobile top bar — one form at both widths, because the top bar
  once said a different name from the rail, and that was the thing to avoid.
  It replaced the wordmark "Edwin" in Poppins 900 (20–21 October), which had
  replaced the sparkle. **No visible name inside the panes, accepted:** the
  hero's "I'm Edwin" carries it on the front door, the page title and metadata
  carry "Edwin Socrates Lara" everywhere, and so does the home control's
  accessible name ("Edwin Socrates Lara — home"). A mark is allowed to be a
  mark.
- **Links show a preview.** LinkedIn is where visitors arrive from, and until
  21 October a link to the site showed nothing. The card is the mark and
  "Edwin Socrates Lara" in Archivo — whose site this is, and nothing else; the
  site makes the case.
- **Chat-first interaction is binding.** A direction that turns this into a
  scrolling page violates the product, not the aesthetic.
- **The voice panel sits beside the chat, never in place of it** (19 December,
  built behind `AVATAR_PANEL`, off until Edwin turns it on). Amelia is an AI
  guide — Nuance's one stock persona, not Edwin — who acts as a reference:
  asks what a visitor is hiring for, recommends projects specifically, links
  them, and says nothing about Edwin that `lib/edwin-context.md` does not.
  A floating panel, bottom right, every route, dismissible, desktop only. Two
  sizes (20 December): a resting tile — one line, nothing playing, no SDK —
  and one working size it opens to, 640 x 360, holding consent and then the
  call: Amelia's video at its own ratio, the visitor's self-view beside it. Any
  failure hides it quietly. Caps and their reasons: `lib/avatar/caps.ts`;
  grounding: `lib/avatar/persona.ts`. Edwin's rulings, 21–22 December:
  - **She cannot find the Ideas Dashboard.** It is not visible on the site, so
    its blocks are cut from the document in her prompt and `show_link`
    refuses it — by exclusion, not instruction (`lib/avatar/exclusions.ts`,
    held by check:avatar).
  - **What the open panel covers is accepted everywhere, the front door
    included** (22 December) — Edwin's call: it is open only by the
    visitor's choice. Amelia leaves links behind and the visitor reads after
    the call; no new tabs, no third size. Measured at 1440x900, over 43% of
    the pane's height: 57% of the résumé's text width, 60% of a thread's
    transcript, 21% of About's column, all 4 front-door chips; at 1280x720
    the front door's headline is down to one word and 71% of its input is
    covered. (The résumé was first accepted on "about 40%" — Claude's
    estimate from a screenshot, wrong.)
  - **No height guard.** One was built on 22 December — the panel offered
    only at 896px tall and up, where opening it cleared the headline and
    input — and removed the same day, because it was unworkable: Edwin's own
    browser window is 764px tall, so he, and most laptop visitors, would
    never have seen the panel. It shows on every window wider than 900px,
    at 640x360, whatever the height. Kept: the max-height that stops it a
    space below the header and scrolls inside on a short window, and the
    hide below 900px wide. A call is ended if the window drops to phone
    width mid-call, so a hidden panel never holds a live microphone.
  - **She is Amelia** (22 December), the name Edwin's journaling pilot gives
    the same Nuance face; `PERSONA_ID` stays `"mira"`, Nuance's id for it,
    never shown or spoken. **"Amelia is an AI, not Edwin."** is one claim in
    one wording, stated twice: it opens the consent notice and stays on
    screen beside her video through the call (`AI_DISCLOSURE`, held by
    check:avatar). Ours, because Nuance's own label in the video is
    undocumented and shrinks with her frame.
  - **Part of the document in her prompt, the rest read whole** (25
    December, superseding 22 December's "whole document"). On 22 December
    the whole served document went into her prompt (61,508 characters)
    after first tests showed her shallow on looked-up fragments. Nuance
    refused it with prompt_too_long. Its limit is 20,000 (docs: /limits,
    /configure/prompt, /errors). The 64,000 came from its API reference and
    openapi.json, where it is the field's schema maximum (a 422 above it),
    not the limit that refuses a prompt. We misread more than the docs
    misled: on 22 December the prompt page already said the prompt shares a
    length limit with the platform's own instructions and that a few
    thousand characters is plenty, and we built to 64,000 anyway. Every
    other Nuance number we use was then checked against the live /limits
    page (25 December). Edwin's call, a hybrid:
    - in the prompt, verbatim: the bio sections, Outside Work, his short
      answers (300 characters or less), and each project's summary — its
      opening paragraph, key impacts, role and what was at stake;
    - behind `read_section`: every section, whole, in results of up to
      24,000 characters — Nuance's limit for one tool result, verified on
      /limits and in its SDK; a section too long for one result comes as
      whole parts plus the ids of the rest;
    - her prompt tells her to read a project's full section before going
      deep, and to use what comes back in full rather than summarise it.
      Whether her earlier shallowness came from fragments or from having no
      instruction to go deep has not been tested; this tests both at once.
    Budget: prompt 16,680 characters of Nuance's 20,000 (tool instructions,
    551, and tools, 782, have limits of their own). Consequence kept:
    an edit to the prompted parts of `lib/edwin-context.md` is a new prompt,
    so a new Nuance review, and the build fails until the fingerprint is
    updated.
  - **Pronunciation is written into the prompt** (`lib/avatar/pronunciation.ts`):
    Nuance has no phonetic markup, so she writes respellings ("Coin-lee"),
    and her captions map them back to the written words at render, from
    literal strings only — the chat's email-autolink pattern. Lara is
    "Lah-ruh" (Edwin, 22 December).
  - **Calls are 10 minutes, the budget 60 minutes a day, 2 calls per
    visitor** (22 December): at most $1.00 a call and $6 a day. A call ends
    itself after a minute in which neither side speaks — Nuance has no
    silence timeout (`lib/avatar/idle.ts`).
  - **The panel is always there** (22 December): a 16:9 resting tile with a
    neutral figure — her picture cannot be used apart from a live call —
    and no Hide. One click opens the call window with the camera off and an
    on/off toggle; where the privacy paragraph was, one line saying her
    voice goes to Nuance Labs, with the full notice behind a link. Billing
    starts only at Start.
  - **The preview shows its failures** (22 December). WHY: quiet hiding is
    right for a visitor and cost Edwin real time — Start made the panel
    vanish, and he spent ten minutes suspecting the new prompt was too long
    for Nuance when it was his own per-IP limit (429), the same refusal that
    had hidden an earlier attempt. Off production, every path that would
    hide the panel shows why instead — the status verdict, the server's
    refusal with Nuance's own words, or the browser's connect error — and
    says whether the attempt counted against the day's calls. On production
    a visitor still sees nothing (`avatarDebug`, held by check:api).
  - **The per-visitor limit counts browsers, not addresses** (22 December,
    Edwin's call): 2 calls a day per browser, by a random first-party
    cookie (`avatar_visitor`, HttpOnly, set when Start is clicked), which
    is also the end_user_id Nuance gets. Per-IP could not tell one person
    calling twice from two colleagues on one office network. Clearing
    cookies gets round it — accepted, because the daily budget caps the
    spend either way. A per-IP cap of 8 stays as an abuse backstop only.
  - **A call that never started is handed back** (22 December): a blocked
    microphone or failed connect returns the visitor's call (and the
    address's), once per ticket, if no conversation was ever reported. The
    day's budget stays charged.
  - **No per-visitor limit on a preview** (22 December): testing kept
    hitting it. The day's budget and Nuance's balance still apply there,
    and if the preview and production share a Supabase project, preview
    calls spend production's day.
  - **The store is a free Supabase project** (`portfolio-avatar`; Edwin, 22
    December — replacing the paid plan recorded on 21 December), with its
    risk accepted: a free project pauses after a week of low database
    activity and does not wake on a request — Supabase documents only a
    manual restore from the dashboard — until Edwin notices, the panel is dark. What keeps it
    awake is the daily cron (`/api/avatar/sweep`), which queries the store on
    every run, quiet days and a missing Nuance key included, and answers 503
    when the store does not answer (`dailySweep`, held by check:api). Limits
    of that: Supabase says "a few user requests to the database each day"
    usually suffices and is "not a guarantee", and the cron makes about two
    a day; and it runs only on a production deployment with `AVATAR_PANEL=on`
    — until then, and whenever the flag is off, nothing keeps the project
    awake. Supabase emails the project owner about a week before a pause and
    again when it happens (`supabase/migrations/`, `lib/avatar/store.ts`).
- **A URL addresses a thread, never a page.** Recorded 24 November, before
  routing was built, as the constraint that work is held to. Projects, the
  résumé, the deck and About get real URLs so they can be shared and found.
  That does not break the premise that the portfolio IS a conversation —
  landing on `/work/retail-banking` puts a visitor inside a conversation
  already under way, the way a shared chat link does: the site's messages
  about the project, the composer live beneath them, the rail showing the
  other conversations. **The premise breaks only if a project URL renders as
  a page instead of a thread.** So:
  - What a project URL server-renders for search engines is the thread's
    own messages, finished. Never an article layout, a hero, or a "case
    study page" built because it would rank better. Proposing one for SEO is
    proposing the scrolling page the bullet above already rules out.
  - Typed answers get no URLs. A conversation stays a conversation; URLs
    address the lasting things — projects and documents.
  - **A project renders immediately, both ways — by decision (24
    November).** Arriving at a project URL and clicking a project in the rail
    are the same: the whole case study at once, landing at its top, not
    streamed block by block and not scrolled to its end. Streaming read as
    conversation inside a chat; someone arriving from a search result is not
    in one, and the two paths were made identical rather than split. Chat
    answers — typed questions, chips — still stream exactly as before; this
    is only the project reveals. A thread the visitor returns to (a revisit,
    back, forward) restores where they left it.
  - A project that is in the conversation but deliberately not listed (the
    off-rail vibe project, 24 November) gets no URL either, and opening it
    from chat does not change the address bar — **with one deliberate
    exception, ruled the same day:** opened while the address is another
    project's `/work/<slug>`, the address moves to `/`. The rule was "don't
    give it a URL", not "leave a wrong one showing": a URL claiming
    E-commerce while the screen shows the Ideas Dashboard is worse than no
    URL, because a refresh or a shared link lands on the wrong project, and
    `/` claims nothing. It is a push, so back returns to the project.
  
  The honest cost, accepted: a visitor can now arrive on a project, read it,
  and leave without typing. That was already true of a rail click; a URL makes
  it the commonest path, and the composer is there either way.
- **Voice is the designer's own**, recorded verbatim in
  `lib/sources/voice.md`. It is first-person, plain, and specific — "It usually
  starts with data", not "I leverage data-driven insights". Copy may be
  re-presented; it may not be rewritten.
- **No status or availability indicator.** An AVAILABLE badge was removed
  deliberately and is not to be reintroduced. The CURRENTLY block that
  followed it — "Designing the AI coach experience at FutureFit AI" — is
  also gone, replaced by a CONTACT block. **Nothing on the site now shows
  current work at a glance**; FutureFit is still the first rail row and the
  chat still answers it. That is intended, and is a stronger version of the
  same commitment: no recency signalling, no intent, no availability.

## Evidence on Hand

Real, in the repository:

- `lib/projects.ts` — case-study copy for all seven projects, authored and
  corrected in the repo.
- `lib/sources/resume.txt` — employment history, dates, education.
- `lib/sources/voice.md` — the designer's own writing, 38 sections. (It was
  20 when this list was written; the voice layer was rewritten to 37 on 2
  September, `c71e082`.)
- `lib/sources/meridian-case-study.txt` — the deck's verbatim text.
- `public/framer/<slug>/` — 37 real project images across 8 projects: 29
  screenshots with written alt text, and 8 previews that are decorative by
  decision and carry none. (This read "32 … with written alt text" when the
  previews still had alt and the vibe project's images had not arrived.)
- `public/meridian-case-study.pdf` — the real 21-slide deck.

**Absences that must not be fabricated:** there are no testimonials, no press,
no metrics beyond those already stated in the project copy, and no live demo
links.

FutureFit AI's Career Path Visualization has **no impacts block at all**, and
that is the truth and must stay until real post-launch data is cleared for
publication. When this was written the field read "work in progress; coming
soon", and this line said that wording must stay. It was the only placeholder
on the site and it rendered as a Key impacts block whose content was an
apology for itself, so the field was deleted rather than filled;
`lib/projects.ts` records why, and what would legitimately fill it. The
principle is unchanged — an absence is stated, never filled — and an absent
block states it better than a placeholder did.

## Product Principles

1. **The claim is demonstrated, not asserted.** The site's argument for
   AI-native practice is that it is one. Anything that makes it look like a
   conventional portfolio with a chat feature weakens the claim.
2. **Sourced or absent.** Nothing about the designer appears unless it traces
   to a source file. A gap is stated, never filled.
3. **Reward both budgets.** The same surface serves a thirty-second recruiter
   skim and a ten-minute hiring-manager read, without a separate "short
   version".
4. **Seniority is shown by judgment, not adjectives.** The work should read as
   decisions made and defended — which is what the case-study copy already
   does — rather than as claimed expertise.

## Accessibility & Inclusion

WCAG AA is an established requirement, not an aspiration: the incumbent system
already raised a locked palette value (`#767676` → `#8f8f8f`) because it failed
the 4.5:1 floor on real small text. Any direction inherits that bar. Motion
respects `prefers-reduced-motion`; this is implemented and verified, not
intended.

---

## Appendix: the impeccable experiment, August 2026

Not part of the impeccable product schema. Recorded so this is not
re-litigated later.

**What was tried.** An isolated branch (`experiment/impeccable`) evaluated
[impeccable](https://impeccable.style) v3.5.0 as an alternative to the
hand-built Bureau 1D system, with the content layer sealed by
`scripts/check-content-frozen.mjs` and its detector swapped in for
`check-design.mjs` as the build gate.

**What it concluded.** *The tool's mechanical half does not apply to this
codebase.* Its detector matches CSS syntax (`font-family:`) and not React
style-object syntax (`fontFamily:`). Reduced to one variable:

    const a = { fontFamily: "Inter" }   ->  0 findings
    const a = `font-family: Inter;`     ->  1 finding

This repo carries ~102 `style={{ }}` blocks and ~154 camelCase declarations,
so the detector is blind to most of its styling. Run against the whole of
`app/` and `components/` it returned **zero findings and exit 0** — and it
returned zero against a control file containing an AI-default purple gradient,
`Inter`, a clickable `div`, an `<img>` with no alt, a 20x20 button, and
`#999` on `#aaa`. `check-design.mjs`, sixty lines of grep, catches strictly
more here.

**What was kept.** `PRODUCT.md` itself, which the tool's `init` produced and
which is genuinely useful; `check-content-frozen.mjs`; and
`capture-compare.mjs`. The judgment half of the tool — its playbooks — read as
real design thinking and were not the problem.

**What was rejected.** Replacing Bureau 1D. The goal was refinement, and
impeccable's world-selection flow has no refinement path: `SKILL.md` states
"Refinement preserves; redesign replaces... Never split the difference into
polish on the discarded look," and the canon action still replaces `DESIGN.md`.

**If revisited:** check whether the detector has learned to read style objects.
That single gap is what made it inapplicable, not its taste.
