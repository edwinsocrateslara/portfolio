# Edwin Socrates Lara — Visual Identity, Direction 1D "Bureau"

Source of truth for this repo's visual system. Supersedes all prior design
documentation. Origin: Claude Design handoff bundle (`EdwinOS 1D.dc.html`),
direction "1D — Bureau."

Near-neutral dark with a single accent hue, four radius steps, one type
family (Archivo) with a mono label voice (IBM Plex Mono), and a filled brand
mark. Same content, IA, and component set as before — this is an identity
layer only.

## Color tokens

All colors are CSS custom properties on `:root` in `app/globals.css`.
**Ground and ink are fixed values; surfaces and hairlines are not.**

**Ground and ink** — RGB triplets, so `rgb(var(--x) / <alpha>)` works:

| Token | Value |
|---|---|
| `--bureau-bg` | `#131313` |
| `--bureau-text-primary` | `#e8e8e8` |
| `--bureau-text-secondary` | `#a0a0a0` |
| `--bureau-text-muted` | `#8f8f8f` |
| `--bureau-accent` | `#0496ff` (was `#7fdd3c` until 25 November; see § Accent) |
| `--bureau-on-accent` | `#131313` |

**Layers** — white at an alpha, composited over whatever is behind:

| Token | Value | Over `#131313` |
|---|---|---|
| `--layer-1` | `white / 4%` | `#1c1c1c` |
| `--layer-2` | `white / 7%` | `#242424` |
| `--hairline` | `white / 14%` | `#343434` |
| `--hairline-strong` | `white / 23%` | `#4a4a4a` |

The alphas are solved so they composite to the exact greys this system used
to hard-code. On flat ground nothing moves — verified by sampling the
rendered pixel, not by arithmetic: a chip interior reads `28` before and
after.

The point is what happens when the ground is **not** flat. Over a project
screenshot, a fixed grey stays stubbornly grey and announces itself as a
panel bolted on top; an alpha layer takes the light behind it. Elevation becomes compositional — a layer inside a layer is
automatically lighter, with no second token and no decision to make.

`--layer-blur` (`20px`) is applied **deliberately, never as a default**:
`backdrop-filter` forces a new compositing layer, and on a surface with
nothing behind it that is pure cost. Today it is on two surfaces: the sampler
cards and the chat dock. The dock's blur has the transcript scrolling under it
and is doing visible work — see **The dock has no rule**. This line said "the
sampler cards only" from 12 August, and the dock took its blur the next day
(`58e6d58`).

*Outstanding:* those cards were blurred because the hero glow sat behind
them, and that glow has since been deleted as dead code. Nothing is behind
them now, so the blur is currently unpaid-for by this rule's own terms.
Flagged in the code, awaiting a decision rather than removed in passing.

Write the prefixed `-webkit-backdrop-filter` **first** and the standard
property **last**. Next 16's CSS minifier dedupes the pair and keeps whichever
comes last; with the standard one written first it was dropped from the
bundle entirely, leaving Firefox — which honours only the unprefixed form —
with no blur. Confirmed by reading the served CSS.

Tailwind's `theme.colors` no longer carries `surface` / `elevated` / `border`
/ `border-strong`. They are not RGB triplets any more so they cannot take
Tailwind's `<alpha-value>` slot, and all four had **zero** usages as
utilities.

**`--bureau-text-muted` deviates from the locked palette.** The direction's
literal value is `#767676`, which only reaches 3.4–4.1:1 contrast on these
surfaces — below the WCAG AA floor of 4.5:1 — and it carries real small text
(tags, captions, meta lines). Raised to `#8f8f8f` (4.8–6.1:1, passes AA).
Confirmed with the project owner.

**The palette carries exactly one hue: the accent.** Everything else — ground,
ink, layers, hairlines — is neutral, and the accent is restricted to
structural marks rather than surfaces. See **Accent** below for how the hue
was chosen and where it is allowed to appear.

The old blue accent (`#1e96fc`) and its dependents (a "Sunshine" amber scale,
a warm-accent orange, a blue-tinted "golden shadow" glow system) are still
gone, and were not reinstated by adding an accent back. Emphasis that used to
be color-coded still lives mostly in **value and form**: mono
`text-secondary` for eyebrows/indices, underlines for links, and outline vs.
filled for badge states (see Components below). The accent supplements that;
it did not replace it.

*This list also named underlines for "hero emphasis". The front door had an
underlined phrase until 10 August (`d3f4cea`), carried none from then until 28
August, and since then its one emphasis is the aurora — on "designer &
builder" (`095a987`) until 25 November, on "product builder" since, the role
claim both times — chromatic, so it is under **Two chromatic colours
arrived**, not here. See also Known judgment call 2.*

## Accent

`--bureau-accent` is **`#0496ff`, hue 205°, since 25 November.** It is the only
hue in the system.

**REOPENED 25 NOVEMBER, AND OVERRIDDEN BY JUDGMENT.** Edwin changed the accent
from lime to `#0496ff`, reopening the 24 November ruling below that "the
accent stands". The screenshot measurement that follows is kept as **the
reason it was lime**, and it was not shown wrong: 205° sits in the 195–210°
band it warns against, the dominant hue of three projects. The override is a
judgment call, recorded as one: a 2px bar beside a 40px thumbnail will not
disappear, and it is checked live rather than by the histogram.

| ground | lime `#7fdd3c` | blue `#0496ff` |
|---|---|---|
| backdrop `#000000` | 12.31:1 | 6.81:1 |
| pane `#131313` | 10.89:1 | 6.03:1 |
| rail `#292929` | 8.53:1 | 4.72:1 |
| IMPACT callout `#1c1c1c` | 9.99:1 | 5.53:1 |
| active rail row `#323232` | 7.52:1 | 4.16:1 |
| `#131313` drawn on the accent (SEND's arrow) | 10.89:1 | 6.03:1 |

Every accent use is a mark or an edge, so the standard is 3:1, and all clear;
the margin roughly halved. **The aurora was re-derived from the blue**, not
swapped: `#70c3ff` → `#9b99ff`, the old 36° span rotated to start at 205°,
minimum 7.43:1 along the ramp (see **Two chromatic colours arrived**).

*Everything below, to the end of the hue measurement, is the case for the
lime as it was made. Where this section and the inventory say "lime", read it
as the accent at the time.*

`--bureau-accent` was `#7fdd3c`, hue 95°.

**It was chosen by measurement, not taste.** The site's chrome sits next to 32
real project screenshots, so the accent's job is to stay legible against them.
All 32 were decoded in-browser, downsampled to 96×96, converted to HSL and
binned into 24 × 15° buckets weighted by `saturation × (1 − |L−0.5| × 1.4)`,
discarding greys (`s < 0.18`), voids (`L < 0.10`) and blowouts (`L > 0.93`) so
that UI chrome inside the screenshots would not dominate the result.

Reproduce with `node scripts/sample-hues.mjs` (needs the dev server and Chrome
on `--remote-debugging-port=9222`).

**The corpus is the seven Work projects as of 12 August, and the vibe
project is not in it.** Its 5 images (4 detail, 1 preview) landed on 19
August, a week after this measurement, and no re-run is recorded.
`sample-hues.mjs` reads all of `public/framer/`, so a re-run would include
them. The 95° choice is argued from 32 of the 37 images the accent now sits
beside.

**RULED 24 November: the accent stands, and this is not reopened.** The note
above is a statement of what the evidence covers, not a pending task: the
decision was not to re-sample. A future reader finding the
gap should read it as known and accepted, not as an unfinished measurement.

The corpus came out as two masses with a void between them:

| Band | Share of chromatic pixels |
|---|---|
| Warm `0–45°` | **43.4%** |
| Cool `165–240°` | **47.0%** |
| Magenta `315–345°` | 5.1% |
| Everything else | under 5% |

Per project, the dominant bin: Coinley `210°`, FutureFit `240°/150°`,
Volkswagen `195°`, E-commerce `30°`, Complex Ntwrk `15°`, Product Management
`225°`, Meridian `30°` with teal at `165°`.

**What this ruled out.** Cyan-teal was the intuitive choice and is wrong:
`195–210°` is the second-largest bin in the corpus and the *dominant* hue in
three separate projects, so a cyan accent would vanish against the rail
thumbnails that carry it and fight Meridian directly. Amber is worse — `30–45°`
is the single biggest bin. Magenta-pink is both occupied and the reference
product's signature.

**What was rejected on judgment rather than data.** Violet `278°` scored
just as clean on collision. The AI-default gradient ends at `#764ba2`, hue
272° — six degrees away — and this repo names that gradient as the tell for
generated design work (`PRODUCT.md`, impeccable appendix). A portfolio arguing
for AI-native craft cannot wear it.

`95°` carries **0.3% of corpus mass within 45°** — the lowest of any candidate
— and reaches **10.9:1** on the ground, which is why it works as text and as a
1px hairline and not only as a fill.
`--bureau-on-accent` (`#131313`) sits on it at the same 10.9:1.

**Where the accent is allowed** — structural marks only:

- the active rail bar (2px left border)
- the input focus ring and the `:focus-visible` outline
- the textarea caret
- the SEND fill, once there is something to send
- the IMPACT left rule and its square marker
- ~~the shimmer's rim on a chip or download pill~~ — **dormant, see below**

### ⚠ OPEN QUESTION: rule 6 now has two dormant exceptions and no live ones

The top-of-view wash is switched off. The shimmer's rim went white. **Both of
rule 6's structural exceptions currently guard nothing**, which means the rule
actually in force is the plain one — *the accent may never be a surface* — and
the two carve-outs are machinery waiting for a consumer.

That is a fair state and both are deliberately kept (see below and the wash's
own note). But it is worth asking, at some point that is not now: **do these
exceptions describe the system, or do they only remember it?** A rule whose
every exception is dormant is either well-designed and waiting, or carrying two
paragraphs that no longer correspond to anything.

Recorded here so it is a live question rather than something rediscovered by
whoever next reads the rule and cannot tell which.

### The sheen replaced the shimmer (25 November)

**The chips and download pills now carry a sheen:** a soft band of white light
(`--sheen-ink`, white at 10%) that sweeps across the pill's face in 1.65s, then
rests off the pill, on a **6s** loop (3s until later on 25 November: the sweep
kept its length and only the rest grew, from 1.35s to 4.35s). It's Magic UI **Shiny Button's idea, ported, not
installed**, built the way the shimmer was: CSS keyframes, no Motion, no
dependency. It loops rather than waiting for hover, so it runs on touch. It's
white, so rule 6 has nothing to say about it, and it stops under reduced motion,
where the band parks off the pill rather than freezing on it. The same four
`.chip` elements carry it, the two `<a download>` links included. Everything the
shimmer's port fixed by measurement stays: the opaque backdrop
(`--layer-1-flat`), no `transform-gpu` (the only transform is on the band, a
child, never on the pill), and `.chip`'s `position: relative`, `overflow:
hidden` and `isolation: isolate`. What went is the travelling rim and its tuning
(`--shimmer-blur`, `--shimmer-inset`, and the allow-list entry that excused the
blur's 1px).

**Do not install the stock Shiny Button.** Checked from Magic UI's own registry
(`https://magicui.design/r/shiny-button.json`), 25 November:

1. **Its border shine is invalid CSS in every browser.** The inline
   `backgroundImage` writes `var(--primary)/10%`, Tailwind's opacity shorthand,
   inside a plain style attribute, where it is not a colour. Tested: it
   computes to `none`, so the edge highlight never draws.
2. **It assumes a dark-mode class.** Its dark styling is all `dark:` variants.
   This repo sets no `darkMode` strategy, so Tailwind's default follows the
   visitor's OS: on a light-mode machine the label renders `rgb(0,0,0,65%)`,
   near-black on this site's dark pill. Its glow classes also use Tailwind v4
   syntax; this site is on 3.4.
3. **It leaves a transform behind.** It's a `motion.button` animating scale (0.8
   → 1 on mount, 0.95 on tap), which leaves a transform on the element: the same
   class of thing as the `transform-gpu` that broke the lightbox, by making it a
   containing block for `position: fixed` descendants.

It also ignores reduced motion, masks its own label so the text fades as the
band passes, needs the `motion` package and a `--primary` this site doesn't
have, renders a `<button>` only (two of the four pills are `<a download>`), and
its raw `rgb()` literals fail `check:design` ten times.

### The masked rim — dormant, and admitted on a bad number

*(The shimmer was replaced by the sheen on 25 November, above; the sheen is
white too, so all of this stands.)* **The shimmer is white now, so `--accent-rim` has zero consumers and rule 6's
second exception guards nothing.** That is the same state the top-of-view wash's
exception is in, and it is recorded the same way: dormant pending a decision,
not an oversight. The token, the narrowing and its four near-miss fixtures all
stay — they cost nothing and deleting them would lose the proof that the
narrowing is a narrowing.

**But it should not be reactivated on the argument that admitted it, because
that argument was measuring the wrong thing.** The case made below was "the
visible rim is about 0.7px, narrower than the 2px rail bar this rule already
permits". 0.7px is the *geometric* rim — the strip of gradient the backdrop
does not cover. The layer also carries `filter: blur(2px)`, and a 0.7px strip
blurred by 2px paints about **4.69px**. Measured:

| blur | inset | geometric | apparent |
|---|---|---|---|
| 2px | 0.05em | 0.69px | **4.69px** |
| 2px | 0.02em | 0.27px | 4.27px |
| 0 | 0.05em | 0.69px | 0.69px |

So the rim that shipped was **more than twice the width of the rail bar**, not
half of it. The exception may still be defensible — a soft moving highlight is
not the same object as a 2px static bar — but it has to be argued on apparent
width, and it was not. If anything ever wants this exception again, that is the
number to argue from.

### The narrowing itself, kept for whenever it is wanted

The shimmer paints a conic gradient in the accent and then covers all but a rim
of it with an opaque backdrop inset by `0.05em`. **The visible result is about
0.7px wide — narrower than the 2px rail bar the rule already permits.** The
declaration is a background; the render is an edge.

Rule 6 now recognises that structurally, never by class name, on three
conditions — each a property of what a masked rim *is*:

1. CSS, not JSX. A component cannot mint one inline.
2. The value is a gradient using **`--accent-rim`**, never `--bureau-accent`
   directly. Same mechanism as `--hero-glow`: naming the token is a declaration
   of intent that a grep can check, and tuning a rim can never move the accent
   that marks controls.
3. The same block carries a **negative z-index**. A rim sits behind the thing
   that masks it; a surface does not.

`check-design.mjs` proves this is a narrowing rather than a hole the same way it
proves the wash's: four near-miss fixtures, each dropping one condition, all of
which must still fire.

**What it still lets through, said plainly rather than discovered later:** a
grep cannot measure how much of the gradient the backdrop actually covers. Any
negative-z-index gradient declared through `--accent-rim` passes — including one
nothing masks. The rule narrows *who* may paint an accent, not *how much* shows.
That is the same limitation the wash exception carries, and the same answer: the
token makes it a reviewed decision rather than an available one.

### The inset highlight needed no rule change

`box-shadow: inset 0 -8px 10px` on a shimmer control was raw hex — `#ffffff1f`
and `#ffffff3f`. That is not a rule problem, it is a missing token. Two more
rungs on the white-alpha family (`--layer-1` 0.04, `--layer-2` 0.07, `--hairline`
0.14, `--hairline-strong` 0.23) now carry it:

| token | value |
|---|---|
| `--highlight-inset` | `rgb(255 255 255 / 0.12)` |
| `--highlight-inset-strong` | `rgb(255 255 255 / 0.25)` |

0.25 is close to `--hairline-strong`'s 0.23 and is **not** it. A hairline is an
edge; this is a wash inside a box. Pointing one at the other would rebuild the
coincidence this system keeps removing.

**It is a surface treatment nothing else on the site has.** Chips and download
pills now carry an inset highlight and no other control does. That is a real
inconsistency and it is the price of the effect, recorded here rather than
found later.

### Two chromatic colours arrived

The aurora on the front-door headline is the only chromatic thing in an
otherwise achromatic system: `--aurora-1` and `--aurora-2`, **`#70c3ff` →
`#9b99ff` since 25 November**, re-derived from the blue accent rather than
swapped: the old pair's 36° span, rotated to start at the accent's 205° (205° →
241°) and kept light. Checked along the whole ramp, as below: ends **9.68:1**
and **7.43:1** on `#131313`, minimum **7.43:1**, at the second stop. Until then
they were `#00ff87` → `#60efff`, green to cyan, and the figures below are that
pair's. They are tokenised rather than inlined precisely so a later audit
sees them in the palette instead of buried in a keyframe. Raw hex is correct at
a `:root` token definition and nowhere else — rule 4 exempts exactly that case.

**It was four, and two of them failed contrast.** The original set was Magic
UI's defaults: `#ff0080`, `#7928ca`, `#0070f3`, `#38bdf8`. Measured against
`--bureau-bg`, `#7928ca` is **2.63:1** and `#0070f3` is **4.08:1** — so the
phrase ramped through a stop below 1.4.3's 3:1 floor for large text, and did it
on the first sentence a visitor reads. The replacement runs **13.85:1** at one
end and **13.53:1** at the other, with a minimum of **13.43:1** anywhere on the
ramp.

A GRADIENT HAS TO BE CHECKED ALONG ITS LENGTH, not at its stops. Luminance is
not monotonic between two colours — one channel can fall while another rises —
so the darkest point can sit in the interior. It does here: the minimum is at
`t≈0.69`, below both endpoints. It is a 0.10 dip on a 13.4 floor and changes
nothing, but the *shape* is the point, and `check:design` cannot compute it.

### Why a stroke passes rule 6

The typing indicator draws the accent as an SVG `stroke`, and rule 6 does not
flag it. That is correct by the rule's own logic, not an oversight.

Rule 6 covers `background`, `background-color`, `background-image` and `fill`
— the properties that paint an area. It deliberately excludes `border-color`,
`outline`, `caret-color` and `color`, because those mark an edge or a glyph,
which is what the accent is *for*. **A stroke is that same category**: it is a
line with a width, not a region. A 24px indicator drawn in 8.33-unit strokes
paints less area than the 2px rail bar the rule already permits.

The indicator does not name the accent at all. It draws with
`stroke="currentColor"` and its wrapper sets `color: rgb(var(--bureau-accent))`,
so the token is the only source and there is no hex to drift.

### What rule 6 cannot see

**Rule 6 walks `.tsx` under `app/` and `components/`, plus `app/globals.css`.
Nothing else.** A colour written into any other file type is invisible to it.

This was proven, not assumed: a JSON file placed in `lib/` containing both an
accent-coloured Lottie fill layer and the literal string
`background: rgb(var(--bureau-accent))` produced **zero findings**.

It matters here because the indicator was traced from a Lottie file. Had we
shipped the animation as JSON and recoloured it by pasting the accent hex in,
the gate could not have caught the duplication — the one place the accent was
hardcoded would have been the one place the rule cannot look. That is a reason
the SVG trace is safer than the JSON, independent of the 45 KB.

If a future change puts colour in JSON, YAML, or an `.svg` file on disk, rule
6 must be extended to scan it or it is not covering that colour.

**Where it is forbidden.** It marks an edge or a state; the moment it paints a
region it stops being a signal and becomes a theme. So: not a surface, not a
large painted area, not a gradient — **with exactly one documented exception,
which is currently switched off.**

**Behind a flag, not on this list:** the voice panel (`AVATAR_PANEL`, off;
`components/avatar/avatar-panel.tsx`, styles at the end of `globals.css`)
paints the accent in one place — its controls' `:focus-visible` outline, 2px,
an allowed use. Its primary control is marked by text and border contrast, not
the accent. When the flag goes on, that outline joins the table below.

**Every place the accent paints today**, measured on the rendered pages across
all six surfaces rather than read from source:

| where | property | size |
|---|---|---|
| active rail row — `.rail-item[data-active]` | `border-left-color` | 2px |
| active document row — `.rail-doc[data-active]` (mobile sheet only, since 24 November) | `border-left-color` | 2px |
| active header link — `.site-header-link[aria-current="page"]` | `border-bottom-color` | 2px |
| the résumé timeline node | `background` | 8px |
| the IMPACT callout's rule | `border-left-color` | 2px |
| the IMPACT marker | `background` | 8px |
| the chat caret | `caret-color` | 1px |
| SEND, once there is something to send | `background` + `border` | 34px |
| the input's focus ring | `box-shadow` at 11% | 2px |
| the lightbox's focus ring | `outline` | 2px |
| the input's "working" pulse dot | `background` | 8px |
| the typing indicator's sparkle | `stroke` (via `color`) | 24px glyph |

Twelve uses, none wider than 34px, all `#0496ff` since 25 November (lime
before). With the wash off the accent is **purely structural**: active state,
focus, caret, send, working, and two marks. (Ten until 25 November: the
inventory taken for the blue found the pulse dot and the typing indicator,
both accent all along and both described elsewhere in this file, missing from
this table. Nine until 24 November, when the documents moved into the header
and its active link took the rail row's 2px edge, turned to sit on the bar's
bottom.)

Defined and read by nothing: `--accent-rim` (the shimmer rim is white) and
Tailwind's `accent` / `on-accent` colour names. Not the accent at all: the
aurora (its own two stops), the chips' shimmer, the link card, the favicon,
and the 32px and Apple icons.

**The brand mark is not on this list, and that was decided, not missed.** It
is in primary ink. Lime was rendered beside primary before it was built
(21 October) and ruled out on meaning: **lime means state here** — active,
focus, caret, send, working — and a permanently lime identity mark reads as
"on" all the time. Density was the supporting point, not the case: the mark
inks 44.5% of its box, 2.6× the sparkle's 16.9%, about 456px² at 32 — still
only half of SEND's 34px disc, so area alone would not have decided it.

The sparkle the brand used to be was lime because it was the same object as
the thinking indicator. That relationship ended with the sparkle-as-brand, so
the reason went with it. The typing indicator, which keeps the sparkle, is
still lime.

**Rule 6 now sees an inherited fill.** The mark is `fill="currentColor"`, so
its colour is whatever `color` its button sets — and rule 6 matched `fill:`
declarations, never an SVG fill whose colour arrives as a `color`. That hole
was open from the rule's first commit (`cd99088`, 12 August) to 21 October;
nothing went through it, because no `currentColor` fill existed in the repo
before this mark. The sparkle was never in it: it is `fill="none"
stroke="currentColor"`, a stroke, which the accent is for. A second hole of the
same age closed with it — Tailwind's `bg-accent` / `fill-accent`, which the
config has generated since the first commit and the rule never read. Both are
specified, and their limits listed, in `check-design.mjs` above
`checkInheritedFills`; both were proven open in a copy before the fix and
proven closed by putting the real mark in lime.

**`app/icon.svg` is colour in an `.svg` on disk**, which the paragraph above
says rule 6 must then cover. It does not need to: `check:design`'s
`favicon-token-drift` fails the build unless the file's two fills are exactly
`--bureau-bg` and `--bureau-text-primary`, so the accent cannot get in. (Its
drawing is held separately, by `favicon-mark-drift`, since 25 November.)

### The top-of-view wash — OFF, for now

**The wash paints nowhere.** One rule turns all five off:

```css
.hero-band::before, .deck-glow::before, .about-glow::before,
.resume-glow::before, .reveal-glow::before { content: none; }
```

`content: none` stops the pseudo-element being generated, so there is no box
and no compositing layer — unlike `display: none` or `opacity: 0`, which keep
painting nothing at a cost. **Delete that one rule and the wash comes back.**
Nothing else was touched: the five selectors, the `--hero-glow-*` tokens, the
gradient recipe and rule 6's structural exception are all intact, including the
0.13 → 0.20 alpha work solved against the contrast floor.

Why it went: on a real capture at 1440 the wash composites to `rgb(41,59,27)`
over the ground — an olive that reads as a stain rather than a decision, and
the largest chromatic gesture on a site whose every other accent use is 8px or
smaller.

**Rule 6's exception is DORMANT, PENDING A DECISION THAT HAS NOT BEEN MADE.**
Not dead, and not an oversight. The gradients are still in the file, so
`isTopOfViewWash` still recognises and permits them and `check-design` still
reports zero — the exception currently guards five rules that paint nothing.

⚠ **Do not tidy this away.** A reader finding an exception with no visible
consumer will reasonably want to delete it, and that would be deciding
something nobody decided. The wash is off *for now*. Removing it for good is a
four-step sequence, and all four steps happen together or none do:

1. delete the five `::before` blocks
2. delete the `--hero-glow-*` tokens
3. remove the exception from rule 6 in `check-design.mjs`
4. retire its four near-miss fixtures from the self-test

Doing step 3 alone would fail the build on gradients that are still declared.
Doing 1 and 2 without 3 and 4 would leave the exception genuinely dead, which
is the state this note exists to prevent being reached by accident.

Until that decision is taken, the off-switch is the whole change and everything
else stands ready.

**The allowlist was never where the wash lived.** Rule 6's three
`no-accent-surface` entries are the SEND fill, the IMPACT marker and the
résumé's timeline node — all three still painting. The wash was permitted by
rule, not by entry, which is why turning it off leaves the allowlist untouched.

What follows is the reasoning as it stood while the wash was on. Kept, because
it is what would have to be re-argued.

### Why it was on five surfaces

The wash was on **five** surfaces — the front door,
the deck, About, Résumé, and the reveals — which is every pane a visitor can
open. At that point it is not an exception to "the accent is never a surface";
it is the house style, and the rule was what had gone stale.

So rule 6 states it directly: the accent may not be a surface, EXCEPT as the
top-of-view wash. The three allowlist entries are gone. The wash is recognised
**structurally, never by class name** — a `::before`, using `--hero-glow` and
not the control accent, at `z-index: -1` with `pointer-events: none`. Drop any
one of those four and the gate fires as it always did; `check-design`'s
self-test carries a fixture for each near-miss, so the narrowing is proven to
be a narrowing rather than a hole.

What follows is the original argument for allowing it once.

### The original one exception: the front-door glow

`.hero-band` carries a lime radial — an ellipse from top centre at 13% alpha
fading out by 64%. That is the accent as a surface, and it is the largest
painted area on the site. It was taken deliberately, with the tradeoff
understood, because the front door has one job.

Three things keep it from becoming a precedent:

1. **It uses `--hero-glow`, its own token**, defaulting to the accent's value
   but separately tunable. The wash can be re-hued or removed without moving
   the accent that marks controls.
2. **Rule 6 watches `--hero-glow` too.** Renaming a colour is not a way past
   the check — that would make the rule trivially defeatable.
3. **The site is allowlisted by name, with its reason in the entry.** The rule
   is unchanged everywhere else; a second accent surface anywhere still fails
   the build.

Gradients were previously **not** allowlistable at all, on the reasoning that a
gradient is never a control. That absolutism is relaxed to accommodate this
one decision — but the finding still reads `(GRADIENT)` in the detail string,
so an entry waiving one is visibly waiving a painted area and cannot be
mistaken for waiving a control. The default is still failure.

**If a second site ever needs an entry, the rule has stopped meaning anything**
and the exception should be reconsidered rather than extended.

This is enforced, not just documented — **`check:design` rule 6** fails the
build on `--bureau-accent` inside a `background`, `background-color`,
`background-image` or `fill`. `border-color`, `outline`, `caret-color` and
`color` are deliberately out of scope: those mark an edge or a glyph, which
is what the accent is *for*.

Rule 6 is the only rule that reads `app/globals.css` as well as the
components. The token layer is where an accent surface would actually get
written — the hero wash lived there — so a checker walking only `.tsx` would
have been blind to the case it exists to catch.

A grep cannot measure rendered size, so **"larger than a control" is not
decided by the rule**. Every accent fill is flagged, and the judgment is
recorded in the checker's `ALLOW` map where somebody has to write down why
that element is a control. Two entries today: the SEND fill and the 8px
IMPACT marker — the same two listed above. There was a third, `.chip-solid`,
which went when the Side of Desk pane was deleted and took its only callers
with it.

**A gradient is the exception and cannot be allowlisted at all.** A gradient
is never a control, and an accent gradient is precisely how the hero wash
would have turned green the moment the accent gained hue. Verified by writing
that gradient back in: the build exits 1 naming the rule, and adding an
`ALLOW` entry for it does not silence it.

## Radius

**Four steps, not one.** The system opened at a flat 2px everywhere, on the
theory that near-square edges read as precise. In practice 2px reads as
*unstyled*: at that radius a card and a bare `div` are the same object, and
the surface has to work harder to say what is a thing.

| Token | Value | Use for |
|---|---|---|
| `--bureau-radius-media` | `8px` | image tiles, thumbnails, previews |
| `--bureau-radius-card` | `12px` | panels, cards, bubbles, the chat input once it grows |
| `--bureau-radius-btn` | `8px` | buttons that are not pills |
| `--bureau-radius-chip` | `9999px` | chips, badges, circular icon controls, the chat input at rest |

`media` and `btn` share a value and are kept apart because they answer
different questions; a future change to one should not silently move the
other.

**There is no rule that a single-sided border forces radius 0.** Edwin was
told there was one (26 November), and a search of this file, the stylesheet
and the components found nothing, so it is written down here to stop it being
re-derived. A box with a border on one side and a radius renders fine: the
border follows the corner and tapers toward the sides that have none. The Key
Impacts card has done this all along (a 2px accent left edge, 1px elsewhere,
`--bureau-radius-card` on all four corners), and on 26 November the rail's
project rows and the mobile sheet's document rows took `--bureau-radius-btn`
with their 2px active bar, letting it curve with the corner the same way.
Rounding them needed no inset: the rows already sat `--space-8` in from the
rail's edges, so the 22px thumbnail edge did not move.

**Icon-only controls are circles, not rounded squares.** Anything whose whole
job is one glyph — the lightbox's close and arrows, the chat's SEND — takes
`chip` and equal width and height. A rounded square reads as a small panel
that happens to contain an icon; a circle reads as a control. The rule is the
label: if it has one, it is a button and takes `btn`; if it has only a glyph,
it is a control and takes `chip`.

Every value is a multiple of 4 except the pill, which is the documented
`9999px` exception already named under The 4px rule.

**Where an image meets a card edge, round the outer corners only.** The
sampler's preview sits flush against its footer block, so it rounds its top
two corners at `calc(card - 1px)` — the border's width — and leaves the
bottom square. Rounding all four would leave two crescents of card visible
under the image.

### The dock has no rule

The input dock had a `border-top` hairline separating it from the scrolling
pane. It is gone. The input is a fully-round, hairlined, filled object with its
own edge on all four sides, and a rule a few pixels above its curve read as a
seam rather than as structure — two horizontal lines saying the same thing.

**What marks the boundary is the dock itself: a translucent fill over a blur,
with the transcript scrolling underneath it.** No line, and no hard clip.

This is the scrim the earlier version of this section predicted would be
needed. It said the fix, if the bare cut read badly, was "a short scrim at the
bottom of `.pane-scroll`". It was built as a dock treatment instead, which does
the same job from the other side and does one thing the gradient could not:
it gives the input a surface to sit on, which it had lacked since the rule came
off.

**The fill does the work; the blur softens what the fill does not fully hide.**
Verified with real text parked underneath — blur alone leaves a legible grey
smear competing with the placeholder, and shows a seam where blurring starts.
`rgb(var(--bureau-bg) / 0.72)` plus `blur(var(--layer-blur))` together suppress
it. Unlike the sampler's blur, **this one has something behind it** and is
doing visible work by the rule at the top of this document.

### The dock is out of flow, and why not sticky

`.pane-dock` is `position: absolute` against `.pane`, and `.pane-scroll` fills
the whole pane so content passes beneath it.

Sticky inside the scroller is the tidier-looking option and it is wrong here.
`.pane-scroll` reserves a 4px scrollbar gutter, so a sticky child is laid out
in the content box — 4px narrower than the pane — and its fill stops short of
the right edge. Measured at 1440: a 1172px dock in a 1176px pane. It also
needs a negative margin matched to the scroller's horizontal padding, which
differs by breakpoint; at 380 the desktop value overshot by 36px. Positioning
against `.pane` sidesteps the gutter entirely and leaves the column-alignment
fix above untouched.

**The scroller reserves the dock's height as `--dock-h`,** published by a
`ResizeObserver` in `app-shell`. Without it the last message sits permanently
underneath the dock. It cannot be a constant: the dock is 90px at rest and
220px with the input grown to its 180px ceiling, so a fixed value would either
strand the last message early or leave it half-covered. A `ResizeObserver`
rather than an effect keyed to the input's value, because the dock also
changes height on viewport rewraps and font load, which a value-keyed effect
cannot see.

Verified at both widths, scrolled fully to the bottom: the last message clears
the dock by 8px, and with the input at its ceiling the reserve tracks it —
1440: dock 90 → 220, reserve follows; 380: dock 82 → 212, reserve follows.

Two ways this reserve goes wrong, both found by measuring rather than reading:

- The mobile breakpoint overrides `.pane-scroll`'s padding, and **must keep the
  bottom reserve**. Writing `0` there silently undid `--dock-h` at mobile only,
  while desktop still looked correct.
- The deck and vibe-coding panes share `.pane-scroll` and have **no composer**,
  so they must reserve nothing. Left to the fallback they carried 80px of dead
  space at the bottom — invisible on a scrolling pane until you reach the end
  of it. `--dock-h` is set to `0px` explicitly when no dock is mounted.

### The chat input is the one radius that moves

It is fully round (`radius-chip`) at rest and steps to `radius-card` once it
grows past one line. No new value — both tokens already exist, and the scale
is unchanged.

This is geometry, not taste. The SEND button is bottom-anchored 12px in from
the right edge, and a fully round container's corner radius is half its
height — so as the field auto-grows toward its 180px ceiling, the curve eats
that 12px inset. Measured clearance between the two painted edges:

| Height | Fully round | `radius-card` |
|---|---|---|
| 1 line, 50px | 8.0px clear | 8.0px clear |
| 2 lines, 74px | 3.0px clear | 8.0px clear |
| 3 lines, 98px | **1.9px outside** | 8.0px clear |
| 4 lines, 122px | **6.9px outside** | 8.0px clear |
| 6 lines, 180px | **18.9px outside** | 8.0px clear |

So it is not a tall-field edge case: clearance decays from the second line on
and crosses zero between two and three, degrading exactly when the visitor is
composing their longest message. That crossing used to sit between three and
four, at the older 66px field with a 12px inset — a smaller inset has less
margin before the curve reaches it, which is the kind of thing that moves
silently when padding changes and is why none of these numbers are written
into the code. At the 180px ceiling the field also scrolls,
and a 4px scrollbar thumb inside a 90px corner is clipped at both ends. Card
radius is flat because its geometry does not depend on height.

The step also carries meaning rather than only avoiding a collision: round
reads as "one line, ready", squared as "you are drafting".

**The threshold is derived, never written down** — `lineHeight + paddingTop +
paddingBottom + border`, read from computed style. A literal `66` would be a
fourth place that number lives and would go silently wrong the next time the
type step or the padding moves.

The focus ring needs no handling: it is a `box-shadow`, so it follows
`border-radius` in both states on its own.

## The 4px rule

Every spacing value and every element dimension is a multiple of 4.

**Type sizes are NOT on this grid, and this section used to say they were.**
It read "every spacing value, every element dimension, and every font size is a
multiple of 4", and then treated `control` at 14/21 as the single exception to
that. The canonical statement is in the type ramp below — *"Type sizes are not
bound to the 4px grid and never have been — 14/21 and 20/30 both predate this
ramp"* — and the two could not both be true. An audit found them describing
incompatible systems, with no way to tell which was authoritative.

This one deferred, because the ramp is where the argument lives: the ladder is
geometric and binding it to a 4px lattice would force it back into the
arithmetic ramp it replaced. `check:design` has always agreed with the ramp —
its off-grid rules read lengths, not font sizes.

**Line-height is the one derived value, and it is exempt from the grid.** It
is 1.5× the font size at every step but one, which means it lands off the grid
at most of them — 12px type gets 18px leading, 20px type gets 30px. That is correct
and intentional. Forcing line-height onto multiples of 4 would either
break the ratio or constrain the type scale to sizes divisible by 8.
The ratio matters more than the grid here, because leading is a
relationship between two numbers rather than a measurement in space.

**The step that is not 1.5× is `display`, at 50/58, under one bounded
exception:** steps of 40px and above may tighten to no lower than 1.15×. The
rule and its argument are under **Line-height: 1.5×, with one bounded
exception** below.

This paragraph used to read **"There is no exception. The ratio holds at every
step."** That was true when it was written on 13 August, when the largest step
was 28. It stopped being true on 27 August: the 1.25 ladder put the front door
at 50, and the bounded exception was argued and written into this document the
same evening (`4cff98e`), including the counter-argument that nearly won. What
follows is the history that sentence summarised, and its argument still
stands.

There used to be one exception: a `hero` step at 52 / 60 rather than 52 / 78,
on the argument that display type tightens as it scales. That step existed to
carry the front-door headline and nothing else, and when the headline moved to
`h2` at weight 400 it had zero users. Both the step and its exception were
deleted rather than left in the scale — an exception that exists to justify
one value stops being a rule about type and becomes a note about history.

A `hero` step came back on 19 August, at 28/42, and the distinction mattered:
the old one was removed when its last user left, not because one user is too
few. The new one had a user, was exactly 1.5x, and carried no exception. It
replaced a 28/48 that would have been the first leading exception since the
deletion above. It was retired on 27 August, when the front door took the
display step (`4bf4b18`).

**Display is not the 52/60 exception coming back, and that is the
distinction worth keeping.** That exception was granted to one value. This one
is a bound on a range — 40px and above, never tighter than 1.15× — so it
states a rule about large type rather than excusing a number.

**`control` at 14/21 is off the type LADDER, which is a different claim.** It
is not an exception to the 4px rule — no type size is on that grid — it is the
one step that breaks the ramp's geometric progression. A chip label wants to
sit between the 12px label voice and the 16px body voice, because 12 reads
small on a 44px target and 16 reads like prose inside a pill. Its own section
is below, under "The 14/21 step is off the ladder, and kept on purpose".

Other exceptions to the 4px grid, all deliberate: **1px** hairlines — as a
border, and equally as a `width` or a `height` where the hairline is drawn as
a box rather than an edge — the **2px** left border on the active rail row and
the focus ring that matches it, and **9999px** for fully-round pills.
Letter-spacing is optical tracking rather than layout, is sub-pixel by nature,
and is also exempt.

The hairline clause used to say "1px borders". It was written when every
hairline in the system was a `border`, and the résumé's timeline is the case
that broke it: the spine's rule is a `height: 1px` box and its line is a
`width: 1px` box, because a border cannot be animated from one end. Same
value, same reason, different property — so the exception is about the
HAIRLINE, not about the property it happens to be spelled with.

This line used to name **2px radii** as an exception too. It no longer exists:
the radius scale opened flat at 2px and was replaced by the four steps below,
every one of them a multiple of 4 except the pill. The exception outlived the
values it was written for — an exception with no consumer is a permission
nobody asked for, so it retires rather than waiting for a use. `check-design`
allowed `border-radius: 2px` on the strength of this sentence; it no longer
does.

**Type may be set in a `.type-*` rule, or once on `body` from the ramp's own
tokens, and nowhere else.** The second clause is the document default, and it
is narrow on purpose: `body { font-size: var(--type-body-size) }` is permitted,
`body { font-size: 16px }` is not, even though the two render the same today.
The default exists so it cannot drift from the step it mirrors, and a literal
can. `check-design`'s `css-inline-type` enforces exactly that shape.

It was made explicit late. Before, `body` set only the family, and the default
resolved to 16/24/400 Archivo out of three unrelated sources — the browser's
own `font: medium`, Tailwind preflight's `line-height: 1.5`, and that one
declaration. That happens to be exactly `.type-body`, which is why a missing
`.type-*` class has never produced a visible symptom on this site: an unclassed
element renders identically to a classed one. An audit across all six surfaces
found seven unclassed text nodes, every one `.sr-only` and none of them
visible. The discipline held. It was held by habit, not by the stylesheet.

Exempt from the grid is not exempt from the token layer. Tracking lives in
`--track-*`, named by the voice or the step it corrects and never by the
element that uses it:

| Token | Value | Corrects |
|---|---|---|
| `--track-display` | -0.03em | Archivo display, every step from 26 up |
| `--track-caption` | 0.4px | Archivo at 12, the floor |
| `--track-caps-body` | 1.4px | Plex Mono caps at 16 |
| `--track-caps-label` | 1.2px | Plex Mono caps at 12 |
| `--track-caps-sans` | 0.05em | Archivo caps, both rail steps |

**Five values**, read from `app/globals.css`, and `TRACK_BUDGET` in
`check-design` is 5. It was six until the wordmark became Poppins 900 in mixed
case: `--track-wordmark` (0.8px, Plex Mono caps at 700) tracked the brand when
the brand was "EDWIN LARA", lost its only reader, and retired, and the budget
came down with it rather than leaving a free slot.

**It was nine, and how it got there is the review this budget exists for.**
The budget was raised from 8 to 9 when the rail moved to Archivo (`93b48ec`,
27 August). The raise *was* the review: a row here plus a paragraph at
`TRACK_BUDGET`. The ask started at three values and came down to one. The
brand stayed mono, so it needed nothing, and the rail's two caps steps collapse
into a single correction when it is written in **em** rather than px. `0.05em`
is 0.6px at 12 and 0.8px at 16.

Seven hours later the same day, the 1.25 ladder collapsed the four
display-tracking tokens — `-hero` −1px at 28, `-h2` −1px at 32, `-sub` −0.6px
at 24 and `-title` −0.4px at 20 — into one em value (`97b52af`). The reason is
under **Tracking: five tokens** below. In the same commit `--track-badge` became
`--track-wordmark`, after the one thing it tracks. The budget then stood at 9
against 6 real tokens, which let three new tokens arrive without the review,
until M8 (`3956bee`, 3 September) set it to the real count.

While `--track-wordmark` existed, its 0.8px equalled `--track-caps-sans` at 16
and was **not** the same value — the wordmark was mono caps at 700, solved from
a different face. Pointing one at the other would have rebuilt the kind of
coincidence this document keeps deleting.

The ramp runs monotonically with optical size — large sans
tightens, small sans opens, mono caps open furthest. Read the mono pair in
**em**, not px, or it looks like it runs backwards: 1.4/16 is 0.088em and
1.2/12 is 0.100em, so the smaller caps do open further. The absolute pixel
value falling as the type shrinks is what makes that confusing written down.

When display tracking was four tokens, `--track-display-hero` deliberately
repeated h2's -1px: 28 and 32 were close enough that a different correction
would have been false precision, and it had its own name so the two could
diverge if either step moved. The collapse to one em value settled that
question the other way — a proportional correction cannot repeat itself by
accident, because it is stated once.

**A sixth value has to earn a row in this table**, and `check-design`'s
`tracking-budget` rule is what makes that true rather than aspirational — it
fails the build at six. Its sibling `tracking-literal` fails on any
`letter-spacing` px value outside this block, which is how the `-0.6px` left
behind in the mobile `@media` block was eventually found. Two values for one
role is a nudge, not a step: if a label needs different tracking in one place
than the same label gets everywhere else, move the whole role or leave it
alone. Splitting mono caps into `-body` and `-label` was NOT that — it is one
role at two steps, which is what the display rows have always been.

## Spacing

Spacing encodes **relatedness**. Before reaching for a pixel value, decide
how related the two things are, then use the level that expresses it. Each
level is double the one before, so the jumps read as distinct rather than
as noise.

| Token | Value | Use for |
|---|---|---|
| `--space-within` | `8px` | Parts of one thing — a label and its value, an icon and its text |
| `--space-between` | `16px` | Things in a group — cards in a list, stacked images |
| `--space-group` | `32px` | Between groups — a list and the block after it |
| `--space-section` | `64px` | Major regions — the bands of the landing page |

Always written as `var(--space-*)` — in a style object or in a component
class in `globals.css`. They were briefly also exposed as Tailwind
utilities (`p-within`, `gap-between`); those reached zero usages and are
gone, because a utility cannot be used inside a CSS rule and keeping both
split the vocabulary by file type.

The level is the meaning; the pixel value is an implementation detail. If
two levels both seem plausible, that is a signal to reconsider the
grouping rather than to invent a value in between.

### Raw scale

For element **dimensions** — widths, heights, control sizes — which
express size rather than relatedness, and for the rare spacing case no
level fits:

`--space-4` `8` `12` `16` `20` `24` `32` `40` `48` `56` `64` `80`

*`48` was retired on 26 August (`a8c2b07`) with no consumer, and this list kept
naming it — stale for three months. It came back on 24 November as the
documents header's height (`--header-h`), which made the list true again.*

`--space-4` (4px) doubles as the documented tight half-step inside
`within`, for optical cases where 8px is visibly too loose. `--space-44`
exists for one reason — the touch-target floor below.

### An icon-only control's glyph is half its target

**Half the short side of the hit target, rounded to the 4px grid.** That is the
whole rule, and it predicts a size for any control this system has not built
yet: give it a target, halve it, land on the grid.

| control | target | half | glyph |
|---|---|---|---|
| SEND | 34×34 | 17 | 16 |
| lightbox close, chevrons | 40×40 | 20 | 20 |
| rail contact links | 44×44 | 22 | 20 |
| mobile top bar brand mark | 44×44 | 22 | 20 |
| rail document rows | 247×48 | 24 | 24 |

**It was derived, not decided.** Every one of those already sat at 45–50% of
its target before the rule was written down — it names what the system was
already doing. The single exception was the lightbox at 18, and 18 turned out
to be a `size={18}` literal that no rule had ever produced. Writing the rule
down is what made that visible; four controls agreeing and one not is a
finding, where five arbitrary numbers are just five numbers.

**"Icon-only" is the precondition, and it is doing work.** A mark with type
beside it answers to the cap height instead — see [Icons](#icons). The live
case that shows the boundary is the doc-link card: its trailing mark is 16 in a
58px card, nowhere near half the card, and that is correct because it sits
beside the card's 16px title and is sized against that title's cap.

**The brand used to be this example, and no longer is.** It was a 16px sparkle
beside the mobile top bar's wordmark — 1.43× the 16px wordmark's cap at 800
wide, which is what the cap rule asks for, and 1.91× at 640 and below, where
the wordmark stepped to 12 and the mark did not, and the rule would have given
12. That miss was recorded and never ruled on. Before that it was the rail's
brand at 1440: a 16px sparkle in a 72px row, 22% of it, correct because it sat
beside a wordmark — applying the target rule would have given 36 and been
absurd. From 3 September (`26f3fee`) the rail carried the mark alone at 32,
answering to neither rule: an off-ramp size chosen so the brand could not be
mistaken for the 24px typing indicator.

The brand was then the wordmark "Edwin" (20 October), with no mark beside it,
so both cases — and the open 1.91× question — closed by removal rather than by
ruling. Since 21 October it is a filled mark alone, which brings it back to
this rule at one width and not the other:

- **The mobile top bar applies it.** An icon-only control with a 44px target
  takes 20 — the row in the table above. The button had been only as wide as
  its content, which for a 20px glyph made the target 20×44; it is 44×44 now
  (`min-width: var(--space-44)`), with the glyph flush left and the extra
  width as hit area to its right. Measured on the build: 44×44 at 380, 700 and
  880 wide, and a point 20px right of the glyph hits the button.
- **The header's mark does not either (since 25 November).** It is 32: the
  48px bar less `--space-within` on each side (`--brand-mark-size`). The rail's
  40, below, ended when the mark left the rail.
- **(History, 21 October – 25 November.) The rail does not, and says why.** Its 40 is the thumbnail column's size,
  above the mark's own legibility floor — see [The brand mark: a fill, outside the
  ramp](#the-brand-mark-a-fill-outside-the-ramp). The rule cannot settle it:
  the row's height is the mark plus its padding, so "half the target" would
  chase its own tail (an 88 row asks for 44, a 96 row for 48). The size was
  chosen on the 1× render instead.

The sparkle is the typing indicator only.

Two rules, and which applies is decided by one question: is there type beside
this mark?

### Touch targets

Most controls in this system are **42px tall**, not 44. That is deliberate and
it is not an oversight to be "fixed" by a later audit.

42 was the chip's own arithmetic when this was written: 8px padding + 24px
line-height + 8px padding + 2×1px border. Prompt chips are no longer 42 —
they are 47, for the reasons below.

**The rail's rows are not one height, and the shared left edge does not come
from their height.** Measured: project rows are **56** and carry a 40px
thumbnail; document rows are **48** and carry a 24px glyph. What aligns them is
the COLUMN, not the row — both reserve 40px starting at x=22, so both end at 62
and every label starts at 70. Doc rows were 42 while their icon was 16.

*(An earlier version of this paragraph said every row was 56, the thumbnail 32
and the doc icon "also 32". All three were stale; the numbers above are
measured off the rendered rail.)*

**Row height used to be derived from the chat input's 66px height, and no
longer is** — the field is 50px now, and a claim that one number explains both
would be false.

WCAG **2.5.8 (AA)** requires 24×24 and every control clears it. **2.5.5 (AAA)**
asks for 44×44, and this system takes the AA floor plus the density in exchange
— a portfolio read on a laptop is not a phone keypad.

**Four exceptions at `--space-44`.** Two are on mobile and are navigation: the
menu toggle and the brand mark. On a phone the rail is hidden behind the sheet,
so these are the only way *out* of a view and the only way *home*. A control
that is the sole route somewhere does not get to be 18px because the rest of
the system likes 42.

**Prompt chips are 47px** — `--space-12` above and below a 14/21 control
label, plus the 2px border. Not 44: no `--space-*` token lands on 44 with a
21px line box (it wants 10.5) or on this system's usual 42 (9.5), and an
off-grid spacing token invented to hit a round number is a worse trade than
three pixels. `--space-8` would give 39 — below both 42 and 2.5.5's 44, a
smaller target for a larger label.

The number moves with the label and the arithmetic has been stale twice, so it
belongs in one place: **12/18 + 12 = 44 · 14/21 + 12 = 47 · 16/24 + 12 = 50.**
The earlier claim that chips "were 42 at body type" described a state with
`--space-8` padding that had already been replaced when it was written.

**The rail's contact links are 44×44** — a fourth `--space-44` exception, and
the only one that is not navigation. They are icon-only, so there is no label
to set the height and the target has to be stated outright. They were 18px
before the CONTACT block was built, which failed 2.5.8 outright on the one row
a recruiter on a phone is actually trying to hit; a later pass took them to
44, which clears 2.5.5 as well.

*(This paragraph said 26px, built from `--space-4` and a 12px label. That
described a state that no longer ships — the links are icon-only now and the
box is 44.)*

The third `--space-44` exception is **SEND**, which is 34×34 painted and 44×44
to the pointer. It is
icon-only, so the visible circle is sized to the glyph rather than to the hand,
and the target is restored with a centred `::after` rather than by inflating
the button. 2.5.5 is about the target, not the paint. Centred rather than
anchored, so the extra area is symmetric around the glyph instead of hanging
off one edge and swallowing clicks meant for the field.

Grid: 3 columns desktop → 2 at 860px → 1 at 560px.

## Typography

**Two families.**

One UI/prose family (**Archivo**, weights 400–800) plus a mono voice
(**IBM Plex Mono**, weights 400–600). Which one speaks where is decided by
Product/Data below, not by a list of component names. Loaded via
`next/font/google` in `app/layout.tsx` as `--font-archivo` /
`--font-plex-mono`; `tailwind.config.ts` maps `font-sans` → Archivo and
`font-mono` → IBM Plex Mono. No serif anywhere in this system.

#### The display face, 20–21 October — retired

For one day the system was "two families, plus one display face for the name
only": **Poppins 900, latin, setting exactly one string — the wordmark "Edwin"
in `.type-wordmark`.** It was neither voice; the name is not interface copy.
It left when the brand became a filled mark (21 October). With no name set in
type the face had no reader, so all of it went in one change: the next/font
call, `--ff-poppins`, `.type-wordmark` and its mobile step, the artboard's font
link, and `check:design` rule 8. Recorded because it was a real decision, and
because the method is reusable:

- **The licence was narrow on purpose.** Rule 8 (`display-face-scope`) failed
  the build on any reader of `--ff-poppins` but `.type-wordmark`, and
  `display-face-weight` on any load but `["900"]`, latin. It was proven by
  breaking (`389d3cb`): a second weight, the variable axis, the token in
  `.type-name`, the token in `.type-wordmark, .type-page`, and the token in an
  inline `fontFamily` and an inline `font` shorthand each failed the build —
  and five of those six had passed the gate as it stood before rule 8.
- **The rule retired with its subject, not for failing.** A gate with nothing
  to guard passes forever, and a pass that cannot fail reads exactly like a
  clean room. If a display face comes back, restore `389d3cb`'s rule and
  fixtures rather than rewriting them from memory.
- **The loading method, measured.** Production build, cold cache, 5 runs each;
  the Poppins latin file was 7.6KB:

  |                     | 3G FCP | font done | at FCP      | unthrottled FCP | font |
  |---------------------|--------|-----------|-------------|-----------------|------|
  | swap + preload      | 1056   | 874       | loaded 5/5  | 40              | 18   |
  | optional + preload  | 1036   | 871       | loaded 5/5  | 48              | 16   |
  | swap, no preload    | 1036   | 1382      | loading 5/5 | 36              | 23   |

  3G was 300ms RTT, 1.6Mbps. Without the preload the wordmark painted in the
  fallback sans and swapped ~350ms later every run; preloaded, the file landed
  ~180ms before first paint. `optional` was rejected because where it differs
  — the preload missing first paint — it keeps the fallback for the whole
  visit. The next face this system loads for a single visible string should be
  measured the same way.

Plex Mono's 700 retired in the same commit that brought Poppins in
(`0228406`). It was loaded for the old wordmark —
"EDWIN LARA" in mono caps — and nothing else; it does not come back with the
mark, which is not type.

### Size ranks. Weight sorts.

**The governing sentence, and the one to read before adding anything to the
ramp.** SIZE says which level a thing is on. WEIGHT says what kind of thing it
is at that level. The two axes never encode the same information, which is what
stops them contradicting each other — note that the largest step is the
lightest: `.type-display` is 400 and `.type-name` is 700. If weight tracked rank
that would be backwards. It does not, so it is not.

**The ceiling: at most three weights may share one rank.** Mono at 12 currently
uses all three — 400 values, 500 attributes, 600 labels. A fourth kind arriving
at a rank is not a weight problem to be solved with a fourth weight. **It is
evidence that the level is overloaded and needs a size of its own.** The file
type chip on a doc-link card was the first thing to test this: it was mono 12 at
700, and it became `.type-label` rather than a fourth weight.

### The ramp

**Six steps, a 1.25 ladder, every rung populated.**

| step | size / lh | ratio | voice |
|---|---|---|---|
| data | 12 / 18 | floor | Data |
| control | 14 / 21 | *off-ladder* | Product |
| body | 16 / 24 | ×1.33 | Product |
| section | 20 / 30 | ×1.25 | Data |
| name | 26 / 39 | ×1.30 | Product |
| page | 32 / 48 | ×1.23 | Product |
| display | 50 / 58 | ×1.56 | Product |

The ramp this replaced added a constant, so each step was a smaller
*proportion* of the one below it — 16→20 is +25%, 28→32 is +14% — and the top
could never separate from the bottom however many steps were added. A geometric
ladder makes every jump the same perceptual size, so distance compounds.

**Every rung is populated, and that is a rule rather than an observation.** The
previous ramp defined 24/36 and rendered it nowhere above 640px. A step with no
consumer is a step someone will eventually use for the wrong reason. The 40 rung
is deliberately unbuilt: nothing on this site sits between a page title and the
front door, which is why display jumps ×1.56 instead of ×1.25 twice.

**Type sizes are not bound to the 4px grid and never have been** — 14/21 and
20/30 both predate this ramp. Binding a geometric ladder to a 4px lattice would
force it back into the arithmetic ramp it replaced. Spacing is still on the grid.

**12px is the floor.** There is no step below it.

#### The 14/21 step is off the ladder, and kept on purpose

**It is not a rung.** 12→14 is ×1.167 and 14→16 is ×1.143; neither is 1.25 and
neither is trying to be. It sits between the floor and the body step, and its
**only consumer is the prompt chip.**

That is a deliberate exception to the rule two paragraphs up — every rung
populated, no step without a reason. This step inverts it: **one component is
the reason.** It is recorded here rather than left to be inferred, because it
has already been deleted once by someone reasoning from the count.

**The history, in order** — read from `git log` of `.chip` in
`app/globals.css` and of `components/chat/prompt-chip.tsx`:

| | size | commit | what happened |
|---|---|---|---|
| 1 | **16 / 24** | before `58e6d58` | where chips started: `.type-body`, `--space-8` padding, 42px. |
| 2 | **12 / 18** | `58e6d58`, 13 Aug | dropped to `.type-caption` with `--space-12` padding, a 44px target. The argument: label size and hit size are independent, so the label can shrink while the target grows. |
| 3 | **14 / 21** | `e673671`, 19 Aug | `.type-control` created for the chips: their own step. |
| 4 | **16 / 24** | `49a9344`, 27 Aug | the step was retired as a single-consumer leftover during the move to the 1.25 ladder, and chips merged up into `.type-body` — **an error.** They landed on exactly the composer's type: same family, size, leading, weight and tracking, separated only by colour. A suggestion and the thing you act with read as peers. |
| 5 | **12 / 18** | `df170f3`, 27 Aug | dropped to `.type-caption` again, "so they sit under the composer" — and where `.chip`'s padding had always pointed (12 + 18 + 12 + 2 = 44). Correct arithmetic, and too small for something you tap. |
| 6 | **14 / 21** | `8e78b5f`, 27 Aug | back, 19 minutes later, as a step held for one component. |

This table used to begin at row 3 and call it "where chips started". That was
false rather than stale: chips started at 16, and without the first two rows
it read as though 14 were the original and 12 and 16 were one-off detours,
when each had been tried twice.

**So: if you are reading this because you found a step with one consumer and
wondered whether it is a leftover — it is not.** It was taken for one once,
it was deleted for that reason, and the two sizes either side of it were each
tried twice and were wrong both times. The ladder governs ranks; this is a control label, and 14 is
the size it wants.

**No tracking on `.type-control`,** and that is a decision rather than an
omission. `.type-caption`'s 0.4px exists to open up 12px counters; carrying it
to 14 would be inheriting a value tuned for a different size, which is the
mistake the four display-tracking tokens were making before they collapsed into
one em value. At 14 the counters do not need the help.

### Line-height: 1.5×, with one bounded exception

**Line-height is 1.5× at every step. Steps of 40px and above may tighten to no
lower than 1.15×. Nothing below 40px may tighten at all.**

This is a bound on a range, not a licence per step. Only `display` qualifies,
at 50/58 — 1.16×.

The reason is measurable rather than aesthetic. Archivo's cap height is ~0.72em,
so at 50px the ink band is ~36px and 1.5× leading would put 39px of air between
two baselines: **more space than letter.** A two-line headline stops reading as
one object and starts reading as two sentences. Leading exists to help the eye
find the start of the next line, and a two-line block barely asks that of it.
Material Design tightens to 1.12× at Display Large and 1.25× at Headline for the
same reason, against a strict 1.5× at Body.

The counter-argument, recorded because it nearly won: an exception-free rule is
worth something a ratio cannot price, and by block area the strict version is
actually *larger* — 50/75 would occupy more of the viewport than 50/58. It gets
there through air rather than letterforms, which is why the exception was taken.

### Mobile steps down the ladder, not off it

At ≤640px each rung moves down by one, so the ratio survives the breakpoint:
**display 50→32, page 32→26, name 26→20.** Leading returns to a strict 1.5×,
because the tightening bound does not reach below 40.

The rule this replaced sent both 28 and 32 to 24, which made two levels the
desktop distinguishes identical on a phone.

`.type-wordmark` stepped too, 20→16, while it existed (20–21 October): one
role at two sizes, each the smallest rung whose cap cleared the largest label
beside it by 1.25× — 14.16 against the WORK header's 10.98 at 1440 (1.29×),
and 11.33 against MENU's 8.23 at 380 (1.38×). It retired with Poppins; the
brand is a mark, and its two sizes come from [the mark's own
floor](#the-brand-mark-a-fill-outside-the-ramp) and the target rule.

Before that it stepped 16→12 when the wordmark was "EDWIN LARA" in Plex Mono caps — the
rail's brand at 1440 and the top bar's, until the rail carried a sparkle alone
from `26f3fee`. The 12 used to be a second class, `.type-badge`, which an audit
measuring only 1440 reported as having zero instances.

### The thirteen classes

Thirteen again since 21 October, when `.type-wordmark` retired with Poppins;
fourteen for the one day it existed. Thirteen when this table was first
written, too (`4cff98e`, 27 August). That commit
also deleted `.type-control`, as a single-consumer leftover, three minutes
after the chips had stopped using it. It came back for the chips 89 minutes
later (`8e78b5f`) — see **The 14/21 step is off the ladder, and kept on
purpose**.

| class | family | size | wt | tracking | voice |
|---|---|---|---|---|---|
| `.type-display` | Archivo | 50/58 | 400 | −0.03em | Product |
| `.type-page` | Archivo | 32/48 | 700 | −0.03em | Product |
| `.type-name` | Archivo | 26/39 | 700 | −0.03em | Product |
| `.type-body` | Archivo | 16/24 | 400 | — | Product |
| `.type-control` | Archivo | 14/21 | 400 | — | Product |
| `.type-body-strong` | Archivo | 16/24 | 600 | — | Product |
| `.type-rail-section` | Archivo | 16/24 | 600 | 0.05em ᴜᴘ | Product |
| `.type-action` | Archivo | 12/18 | 600 | 0.05em ᴜᴘ | Product |
| `.type-caption` | Archivo | 12/18 | 400 | 0.4px | Product |
| `.type-section` | Mono | 20/30 | 600 | 1.4px ᴜᴘ | Data |
| `.type-label` | Mono | 12/18 | 600 | 1.2px ᴜᴘ | Data |
| `.type-attribute` | Mono | 12/18 | 500 | — | Data |
| `.type-value` | Mono | 12/18 | 400 | — | Data |

**`.type-attribute` and `.type-value` are the split.** `.type-meta` was 40
elements doing five jobs in one style — dates, role lines, client groups,
institutions and the six tools bands, all indistinguishable. Weight now
separates *a thing* from *an attribute of a thing*, at the same rank, with no
new size.

The 500 was measured before it was adopted, at 12px on `#131313` at 1×:
**+28.9% ink over 400**, which is 2.4× the signal of the secondary→muted colour
step this site already relies on, and 62% of the 400→600 step used for labels.
If it ever fails on a display, the fallback is +0.2px tracking on
`.type-attribute` — **not** colour, which is already carrying the
primary/secondary/muted hierarchy.

**`.type-body-strong` is the Product-side equivalent.** A doc-link card title is
not a rank above body; it is a different kind of thing at the same rank. It also
could not be `.type-name`: the card is 58px tall and 26/39 does not fit in it.

### Tracking: five tokens

*This heading read "six tokens". It was corrected to six on 20 October
(`ece07e7`), and `--track-wordmark` retired 96 minutes later with the move to
Poppins (`0228406`), which took `TRACK_BUDGET` to 5 and left the heading one
behind. The table under **The 4px rule** lists the five.*

There were nine, four of which were display tracking at one value per size —
and they were not consistent with each other: −1px at 28 is −0.036em, −1px at 32
is −0.031em, −0.6 at 24 is −0.025em, −0.4 at 20 is −0.020em. Four tokens
encoding one intention, badly. `--track-display: -0.03em` states it once and
scales to rungs that do not exist yet. This was a normalisation, not an
identity: 20px tightened −0.4→−0.6 and 32px loosened −1→−0.96.


**These classes are the only way to set type.** Components must not
re-declare `font-family`, `font-weight`, `font-size`, `line-height`, or
`letter-spacing` inline. Seventeen distinct font sizes accumulated in this
codebase precisely because inline re-declaration was available and easier
than picking a role.

### Two voices: Product and Data

The type system has exactly two voices, and the question that assigns them is
**is the interface speaking, or reporting?**

**PRODUCT VOICE — Archivo.** The interface speaking to the reader. Prose, page
titles, navigation, buttons, links, prompts, and the primary scan anchor of an
entry.

**DATA VOICE — IBM Plex Mono.** The interface reporting about something. Dates,
counts, statuses, categories, technical inventories, structural labels,
indices, locations, run figures, secondary role information, captions.

The gut-check, when a case is genuinely unclear: **would it sound natural said
aloud?** Then it is Product. **Would it make sense in a table, a log, a tag or
a spec sheet?** Then it is Data.

Call them Product and Data. Not "editorial", not "system", not "meta" — those
were earlier names for overlapping ideas, and carrying two names for one
concept is how a system drifts.

#### What "scan anchor" means, exactly

The scan-anchor clause is the one that hands `Backbase` to Product voice while
the role and dates beside it stay Data. It is narrow on purpose, because read
loosely it justifies anything — a date is also something a reader scans for.

**The scan anchor is the ONE element per entry that NAMES the entry.** Not the
most prominent element, not whatever the eye lands on first, not "the important
bit". The test is substitution: if you replaced this element with a blank, could
you still say which entry you were looking at? If no, it is the anchor. If yes,
it is one of the entry's attributes and belongs to Data voice.

An entry gets exactly one. `Backbase` names the role; `Senior Product Designer`
and `Nov 2020` describe it. `Graduate Diploma, Interactive Design` names the
credential; `CFC Media Lab` says where it came from. A list of nine attributes
does not get nine anchors.

#### What this replaced, and why

The previous rule was *"mono for meta — machine-generated or recorded fact, and
labels the site applies to its own content"*. It was an improvement on what came
before it and it still produced contradictions that a full audit found:

- **Page titles.** `Resume`, `About`, `Case Study` are headings, and the old
  rule sent headings to mono. They are Archivo and always looked right. Under
  Product/Data they are the product introducing a page — correct as built.
- **Employer and qualification names.** The old rule made these a coin-flip:
  arguably recorded fact, arguably not. The scan-anchor clause settles it.
- **Headings were one category and they are not.** `Resume` is the product
  introducing a page. `Experience` is a structural label on a list. Both are
  headings; they do different jobs and take different voices.

The reframing costs no code. Everything above is already built the way the new
rule describes.

#### What is Data voice today

| what | where | clause |
|---|---|---|
| dates | résumé | dates |
| role lines — `Senior Product Designer` | résumé | secondary role information |
| institutions — `CFC Media Lab, Toronto…` | résumé | secondary role information |
| client groups — `Fintech`, `Viafoura` | résumé | categories |
| `STACK` / `CADENCE` / `CORPUS` / `OUTPUT` / `PRODUCTION` / `BUILD` and their values | vibe reveal | run figures |
| `Tools` / `Experience` / `Education` | résumé | structural labels |
| band labels — `AI & LLM work`, `Design` | résumé | structural labels |
| `The challenge` / `My role` / `Key impacts` | reveals | structural labels |
| photo captions, book attributions | About | captions |
| `Toronto, Canada` | résumé, About | locations |
| `Meridian · Mobile Banking · 21 slides` | deck | counts |
| `01` / `02` | reveals | indices |
| the six tools bands — 55 terms | résumé | technical inventories |

#### No exception now

Every string on the site is Product or Data. The brand is a filled mark, not
type, so it has no voice to be an exception in. For one day (20–21 October)
`.type-wordmark` — "Edwin" in Poppins 900 — was set in neither voice; that
retired with the face (see **Typography**).

**The brand used to be the one exception INSIDE the two voices, and the argument is
worth keeping.** As "EDWIN LARA" it was IBM Plex Mono at 16/24 weight 700. By
the rule it was Product voice — the product naming itself, the most "said
aloud" string on the site — and it stayed Data-voiced because a brand mark is
allowed to be its own thing. For a while there was a second reason: with the
rail in Archivo, the rail's wordmark was the only place mono appeared on every
surface; that stopped holding when the rail's brand became a sparkle alone
(`26f3fee`). The wordmark leaving Plex does not contradict the first reason. It
took it further: a brand mark allowed to be its own thing had its own face for
a day, and is not type at all now, so the two voices have no exception left in
them. The argument for one
size per view is unchanged — alone at the top it reads as a mark; two sizes of
it in one view would read as a texture.

#### One boundary that needs a reading

The rail's `Work` and `Vibe Coding` are structural labels, which the rule sends
to Data — and they are Archivo. They label groups of things you click. They are
navigation furniture, not a report about content, so Product wins. For any
future heading on that boundary the question is the same one: does it describe
content, or does it organise targets?

#### The audit reads zero

Every typeset element on every surface is on the side the rule assigns it.
Measured on the rendered pages, not the source: 319 instances, 151 distinct
strings, six surfaces, nothing unclassifiable and nothing on the wrong side.

The last thing to move was the résumé's six tools bands — 55 terms,
`Claude API · OpenAI API · TypeScript · React · Figma · …`. A technical
inventory is the interface reporting, so it is Data voice; they had been
Archivo at 16/24. Both this rule and the one it replaced gave the same answer
from different directions, which is what made it a decision rather than a
preference. They are now `.type-value`, mono 12/18, and the section is **48px
shorter** at the same thirteen lines — the one case where the rule-correct
answer was also the better-looking one.

**What separates a label from its contents once they share a size and a
family.** The band label is `.type-label` and the terms are `.type-value`, both
mono 12/18. Four things carry the hierarchy and none of them is size: **case**
(caps against sentence case), weight (600 against 400), tracking (1.2px against
none) and colour (muted against primary). Case does most of the work.

That is the vibe reveal's `STACK` block's arrangement rather than the résumé
dates'. The dates are both sentence case and lean on colour alone, which works
because they sit in a narrow column with nothing else in it. A label sitting
directly above its own contents needs more than colour, and caps is what
provides it.

Both voices are load-bearing. That split is what keeps an achromatic palette
legible without color.

### The panes already share a top rung — the difference is half-leading

**Do not "fix" this.** Someone will measure the deck, About and a project
reveal, see the first line of the reveal sitting higher, and add a few pixels
to close it. Those pixels would be wrong.

All three scrolling panes are `.pane-scroll` and share its
`padding-top: var(--space-group)`. Measured from the pane's content top at
1440×900 on 20 October, with ink top as the first pixel row inside the
element's box that differs from the ground by more than 24 across three
channels:

| view | box top | ink top | first element |
|---|---|---|---|
| deck | **32** | 42 | `.type-page` 32/48 |
| About | **32** | 42 | `.type-page` 32/48 |
| project reveal | **32** | 41 | `.type-name` 26/39 |
| front door | 225 | 233 | `.type-display` 50/58, `--hero-anchor: 25dvh` |

The table used to name `.type-h2` and `.type-title` — classes from before the
1.25 ladder (27 August) — and read 38 / 38 / 36 / 231. The class names were
renamed out from under it; the ink tops were measured by an earlier method
this document did not record, so the change between the two sets is not
evidence that anything moved.

#### The front door is exempt from the top rung, on purpose

`.pane-front` sets `padding: 0 var(--space-40) var(--space-64)` — **zero top**,
against the 32 every other pane takes from `.pane-scroll`. That is an exemption,
not a miss, and it is worth stating because a padding audit will find it and
want to close it.

The band below it is **top-anchored, not centred**: both `.pane-front` and
`.hero-band` are `justify-content: flex-start`, and the offset lives on the band
as `padding-top: var(--hero-anchor)` — 25dvh at desktop, `--space-80` below
900px. Centring was tried and rejected; the note on `.hero-band` records why, in
short that it made the space below the chips a remainder and pulled the sampler
back up into the viewport.

The reason the offset has to live on the BAND rather than on the scroller is the
wash. `.hero-band::before` is the top-of-view glow, `inset: 0 0 auto 0` on the
band. Give the scroller 32px of top padding and the band starts 32px down, so
the glow starts 32px down, and the front door opens with a flat strip above it.
Measured at 1440: the band's box top is 0 and the headline's is 225, so the
25dvh is doing exactly the job the 32 does elsewhere — it is the same rung,
expressed on the element that also has to carry the glow.

The BOTTOM padding is not an exemption. The front door's `--space-64` is the
only real bottom value on a dockless pane, and the deck, About and Résumé
reserve nothing on purpose — see the dock-reserve note above, where `--dock-h`
is set to `0px` explicitly rather than left to a fallback.

**The box tops are identical.** What differs is where the glyphs start inside
their own line box: a 32px face in a 48px box begins 10px down, a 26px face in
a 39px box begins 9px. That is the same rule already stated for the rail —
optical distances are paddings plus a fixed, known offset, and the offset is a
property of the type step, not a spacing decision. Closing a 1px gap here would
put a non-rung value into the one layer that cannot carry rungs. (It was a 2px
gap when the reveal opened at 20/30; the argument does not depend on the size.)

The reveal's ink moved 35 → 36 when its opening line went from `.type-body` to
`.type-title`, and moved again when it became `.type-name`. Both were
consequences of the type change, not the goal of it.

The front door is the only real difference, and it is deliberate:
`--hero-anchor` anchors the hero rather than padding it.

### A project reveal opens at one step up

The first line of a reveal is `.type-name` (26/700); every paragraph under it
is `.type-body` (16/400). It earns the step because it is the opening
statement of the case study, and the same class does the same job on the About
page's opening sentence — one rule, not two.

It is deliberately **not** a heading. Weight alone at body size was tried and
rejected: at 16/600 it read as bold prose inside a paragraph, not as a first
line.

**It opened at 20/700, and the argument for 20 was never re-run at 26.** As
first written, this section chose `.type-title` at 20 because against
`.type-h2` at 32/700 "the line stays clearly subordinate to it, so a reveal
still reads as a conversation rather than as a page with a title." On 27
August the move to the 1.25 ladder took it to `.type-name` at 26 (`49a9344`),
and that move was **forced, not argued**: the new ramp has no Archivo step at
20 — 20/30 is now `.type-section`, which is mono and Data voice — so the only
Archivo steps above body are 26, 32 and 50. The commit's stated reason is
that the lede is "a rank above body"; it does not engage the subordination
test. At 26 the line sits one rung under `.type-page` at 32/700, and nobody
has checked whether a reveal still reads as a conversation at that size.

Ruled on 20 October: 26 stays. The site has been looked at at 26 for weeks and
is the spec. The gap is written here so it is a known untested call rather than
a silently blessed one, and it covers About's opening sentence too, which
shares the class.

The flag lives on the block, set in `buildProjectBodyBlocks`, the same reason
the block ORDER lives there. A project with no tagline emits no block at all,
so nothing renders an empty bubble.

**There used to be a second consumer, and a consequence on it.** The flag was
put on the block so the chat reveal and `/case-study/[slug]` could not
disagree about which line was the opening one. That page had its own
project-header card whose title was also `.type-title`, so two equal-rank lines
sat near the top — it read because the header was inside a bordered card with
a thumbnail and a mono eyebrow. The standalone route was deleted on 20 August
(`263f220`); the chat reveal is now the only consumer.

## Icons

Four sizes — 12, 16, 20, 24 — and two rules that produce them. Which rule
applies depends on one question: is there type beside this mark?

One mark sits off the ramp, with a stated reason: the brand mark in the
header at 32 — the header's 48 less `--space-within` above and below
(`--brand-mark-size`). It was the rail's brand at 40, the size of the
thumbnails beside it, from 21 October until it moved into the full-width
header on 25 November. (This paragraph still said "the rail's brand at 40"
until 19 December.)
The brand has been off the ramp before, for a different cause. The
first was a 32px sparkle in the rail, sized to separate it from the 24px
typing indicator — its reason was a collision, and the record of that ruling
is at the typing indicator's token in `app/globals.css`. The brand was then
the wordmark "Edwin" for a day, and is now a filled mark — see [The brand
mark: a fill, outside the ramp](#the-brand-mark-a-fill-outside-the-ramp).

### Beside type → 1.4× the cap height of the visible neighbour

An icon next to words answers to the height of the letters, not to the font
size. Two live cases, and both land on the 4px grid with no rounding tension,
which is the argument for 1.4 over a neighbouring ratio:

| neighbour | cap | ×1.4 | icon | measured |
|---|---|---|---|---|
| 12px label — the download pills | 8.2 mono / 8.6 Archivo | 11.5–12.0 | **12** | 1.46× |
| 16px title — doc-link cards, prose | 11.0 | 15.4 | **16** | 1.46× |

This row also listed SEND, which was wrong rather than stale: SEND is
icon-only, has no type beside it, and is sized by the target rule below — 16
from a 34px target. The two rules give the same number there, which is why the
mistake was invisible.

**"Visible neighbour" is load-bearing, and getting it wrong is what produced
the one real error here.** The doc-link card's trailing mark was sized at 12
because the span it lives in is `.type-label` at 12px — but that span holds
nothing a reader can see. It contains the screen-reader announcement and the
icon. The type actually beside the mark is the card's 16px title, and against
that the 12px mark was 1.09× cap: a speck in a 58px card. Sizing a mark against
its *wrapper* rather than against the *type a reader sees* is the mistake to
watch for; it is invisible in source and obvious on screen.

### Standalone → half its hit target

A control with no text beside it has no cap to answer to. What it has is the
box you click, and half of it — on the grid — is the glyph. That rule is stated
in full under Spacing, because it is a rule about targets rather than about
icons and it predicts sizes for controls that do not exist yet: see
[An icon-only control's glyph is half its target](#an-icon-only-controls-glyph-is-half-its-target).
It gives **16** (a 34px SEND), **20** (a 40px lightbox button, a 44px contact
link) and **24** (a 48px rail row).

The two rules agree at 16 and at 24, which is why this is one ramp and not two.

### 18 is gone, and it is the reason to have a rule at all

The lightbox controls were 18. No rule produced that number: it arrived as a
`size={18}` literal on the close button, the chevrons were 20, and unifying the
three *down* to 18 spread the leftover instead of replacing it. Half of a 40px
button is 20. Deleting 18 takes the ramp from five sizes to four.

The rail's 24 was the same shape of problem, caught earlier: it was Lucide's
default `size` prop — right, and unstated, so a library change would have
resized the rail silently. Half of a 48px row is 24. It is now a decision that
happens to agree with the default.

### Stroke: constant ratio to 16, constant ink above it

`stroke-width` is in the viewBox's user units, not pixels, and a Lucide glyph's
viewBox is 24 units. So a *constant* stroke already holds *relative* weight
constant — the mark keeps the same density as the letters at any size. That is
the right target while an icon is competing with letterforms.

Above 16 it stops being right. The marks up there are large because of the box
they sit in, not because they matter more, and a constant 2 would give the
site's heaviest ink to its least important mark. So above 16 the target
switches to absolute ink, held at 1.5px.

| size | stroke | ink | target |
|---|---|---|---|
| 12 | 2 | 1.00 | 1:12 ratio |
| 16 | 2 | 1.33 | 1:12 ratio |
| 20 | 1.8 | 1.50 | 1.5px ink |
| 24 | 1.5 | 1.50 | 1.5px ink |

The rail's previous 1.25 painted 1.25px — *lighter* than a 16px mark beside it,
which made the largest glyph on the site also the faintest.

Sizes are CSS tokens and strokes are TypeScript constants, and the split is
mechanical rather than a preference: Lucide takes `strokeWidth` as a number
prop, which a custom property cannot reach.

### The one exception: the sparkle

It has one call site, the typing indicator, at 24 — on the ramp. Its
**stroke** is 8.33 in a 100-unit viewBox, read off the rendered SVG, which is
the same 1:12 ratio expressed in its own coordinate space; at 24 it paints
2.00px where the rule asks for 1.50.

It had three call sites before the wordmark: the indicator at 24, the brand
beside the mobile top bar's wordmark at 16 (1.33px, agreeing with everything
else), and the rail's brand alone at 32 (2.67px). Before 3 September (`26f3fee`)
the rail's was also the 16 beside a wordmark. The stroke stayed 8.33 at every
size, for the reason below.

It is left alone deliberately. The path and its stroke are a trace of a Lottie
source, documented in `docs/provenance/typing-indicator/`; re-picking the
stroke would make it no longer a trace. Recorded as an exception rather than
assumed to be fine.

### The brand mark: a fill, outside the ramp

`components/ui/brand-mark.tsx`, from `docs/provenance/brand-mark/source.svg`.
**A fill, not a stroke** — so nothing in this section's stroke machinery
applies to it: no stroke width to agree or disagree with the 1:12 ratio, and no
`ICON_STROKE_*`. It is not an exception to the stroke rule; it is outside it.

**The mark was replaced on 25 November: a ten-arm asterisk** (Edwin's
`logo.svg`; provenance in `docs/provenance/brand-mark/`). Seven arms above the
horizontal, 30° apart; three below, 45° apart; each about 50 units wide in a
550 box (`MARK_VIEWBOX` is `-0.5 0 550 550` — square, centred on the hub; the
source is 549 × 550). It is an auto-trace and is kept verbatim.

**What limits a filled mark is its finest feature — and this one's are
wedges.** The gaps between arms narrow to nothing at the hub, as in any star,
so there is no single gap width to divide by. What was measured, on a 1×
raster: how many of the ten arms separate in the outer ring, and how close to
the ground the most-closed gap gets.

| size | arm at 1× | arms separate | closest gap | where |
|---|---|---|---|---|
| 14 | 1.27px | 10 | 19% grey | — |
| **16** | 1.45px | 10 | 8% grey | **the tab icon** (see the favicon, below) |
| 20 | 1.82px | 10 | clean | mobile top bar — and at 1× too |
| **32** | 2.9px | 10 | clean | **the header, since 25 November** |
| 40 | 3.6px | 10 | clean | the rail, until 25 November |

**Its floor is about 16**, against the previous mark's 26. When the asterisk
arrived neither size moved: 40 was the thumbnail's size and 20 the target
rule, and neither argument depended on the drawing.

**On 25 November the mark left the rail for the full-width header, at 32, and
the 40 argument ENDED WITH THE MOVE.** It was "the thumbnail's size, because
it sits in the thumbnails' column" — true while the mark was the rail's first
row, false the moment it left that column, so it is not carried over. 32 is
the header's 48 less `--space-within` (8) above and below, written as that
calculation in `--brand-mark-size`. The mark's left edge is x=30, the rail's
text column (8 of backdrop plus `--rail-inset`), so it still sits over the
thumbnails, aligned with them rather than sized by them. The bullets below
about the rail's 40 are history. Coverage is 38.6% ink against the previous mark's
44.5% — a little lighter, not enough to change anything below.

**HISTORY — the previous mark (21 October – 25 November)**, kept as written
because it was correct for the mark it describes. Its drawing was on a 10-unit
module in a 260-unit box: bars 20, the narrowest gaps 10. A gap was one device
pixel at 26px on a 1× screen; below that the interior closed.

| size | finest gap at 1× | bar | where |
|---|---|---|---|
| 16 | 0.62px — a blob | 1.23 | nowhere (see the favicon, below) |
| 20 | 0.77px | 1.54 | mobile top bar (2–3× on a phone: ≥1.5 device px) |
| 24 | 0.92px | 1.85 | — |
| 32 | 1.23px | 2.46 | the rail, 21 October — clears the floor, interior greys |
| 36 | 1.38px | 2.77 | rendered as the fallback |
| **40** | **1.54px** | 3.08 | **the rail** |

- **ENDED 25 NOVEMBER, kept as history: "The rail: the thumbnail's size, and that is the reason."** The mark was
  not a bigger element in the rail; it is the same size as what is already
  there — 40×40 at x=22, the box every project thumbnail below it occupies.
  The token says so: `--brand-mark-size: var(--rail-thumb-size)`, the same
  way `--rail-doc-col` follows the thumbnail. That argument survives a
  question about the size in a way taste does not.
- **Legibility is what prompted it.** It was 32 for the mark's first hours
  (21 October), stated then as "the first `--space` step above 26". That was
  true and not enough: rendered at 1× the 1.23px gaps fall between pixel
  boundaries and the interior went grey. At 40 the arms' teeth separate;
  36 was rendered beside it as the fallback. Neither icon rule produced it,
  and that is stated rather than hidden: the mark is alone (no cap height),
  and the target rule has nothing fixed to halve (see the table above).
- **(History, the rail's brand row.) Measured against what surrounds it:** 3.58× the WORK header's cap
  (11.17), 0.8× its width, the same 22px left edge, and 61.8px of clear
  space to its cap at any mark size, because the row grows with the mark.
  Brand row 88; the list scrolls 25px past its fold at 1440×900 and 225 at
  1440×700 (at 32: 80, 17, 217).
- **The mobile top bar: 20**, by the target rule — see the table in [An
  icon-only control's glyph is half its
  target](#an-icon-only-controls-glyph-is-half-its-target).
- **Colour: primary, from the button.** The SVG is `fill="currentColor"` and
  the button sets `color` — the same pattern as the sparkle's stroke. The
  source hardcoded white through an embedded `<style>`; the style, its class
  and the layer ids were dropped, and only the path data was kept. Why not
  lime is under [What rule 6 cannot see](#what-rule-6-cannot-see) — lime
  means state.
- **It does not collide with the indicator.** Rendered side by side on the
  built site, for the asterisk (25 November): the mark is static, filled,
  primary, 40, ten arms; the indicator is lime, stroked, animated, 24, four
  points. Different on colour, fill, motion, size, place and form, so the
  collision ruling stays history — but they are now the same family of shape,
  both stars, which the previous mark was not.
  **Corrected 25 November:** this listed the mark as "symmetric" among the
  differences. True of the previous mark, false of the asterisk (seven arms
  above, three below). Corrected rather than left: a record that states a
  false difference is worse than no record.
- **Colour, for the asterisk: the ruling carries, and the argument is
  stronger.** Lime means state. The indicator is a lime star; a lime asterisk
  would read as its sibling — the site thinking — not as the site's mark.
- **No visible name inside the panes, accepted.** The button's
  `aria-label` — "Edwin Socrates Lara — home" — carries the name, as it did
  when the sparkle held this row; the hero's "I'm Edwin" carries it on the
  front door and the page title carries it everywhere. A mark is allowed to be
  a mark.

**(Previous mark, history.) Measured at 1×, the floor is a floor, not a
guarantee of crispness.** At 32
the outer bars held, but the gaps are 1.23px and do not land on pixel
boundaries, so the interior antialiased to grey — which is why the rail is 40.
At 40 the arms' teeth separate cleanly and the outer bars are solid; the
central ring still antialiases, at any size this rail can hold. At 20 on a 1× screen — a
desktop window narrower than 900, which gets the top bar — the interior closes
into a grey lump; it holds on a phone. Both rendered on the build.

**The sub-900 softness was ruled, not missed (21 October): accepted.** A narrow
desktop window on a 1× screen is a thin enough slice that a third size, and a
third token to carry it, is not worth it. 24 between 641 and 899 was the
alternative considered; its gaps would still be 0.92px, under a pixel.

**Since 25 November that ruling is MOOT — not accepted, moot.** "Accepted"
meant a known defect was left in place on purpose; with the asterisk there is
no defect to accept. Rendered at 820 on a 1× screen, the 20px mark's ten arms
separate cleanly. The paragraphs above are the previous mark's, kept as
history.

### The favicon: 32 and 180, and the drawing holds at 16

**"No 16" is SUPERSEDED (25 November).** The asterisk's ten arms separate at
true 16 on a 1× screen, light tab and dark — rendered from both the SVG and
the PNG. So no separate 16 is drawn and none is needed: the browser's 16 is
the same drawing, and it reads. The record below was correct for the mark it
was written about and is kept as history.

**`app/icon.svg` is a copy of the mark, held to it.** It cannot import, so its
path and box are copies of `MARK_PATH` and `MARK_VIEWBOX`, and
`check:design`'s **`favicon-mark-drift`** fails the build when either stops
matching. Until 25 November nothing did: `favicon-token-drift` held the
favicon's two colours and not its drawing, so replacing the mark in the
component alone would have passed every gate while every browser tab kept the
old one. Proved by breaking: the component's path changed alone fails; the
gate as it stood the day before passes the same change.

HISTORY — decided 21 October for the previous mark:

- **No 16px drawing.** At 16 the mark's finest gap is 0.62px and the
  interior is a blob at 1×. No simplified 16 exists, and one was not drawn.
- **`app/icon.svg`** — the vector, for browsers that take an SVG favicon. It
  is the **one embedded `<style>` in the system, and the exception is
  stated:** a favicon is a separate document, so `currentColor` has nothing
  to inherit from and the tokens cannot reach it. It answers to
  `prefers-color-scheme` instead — the mark in `--bureau-bg` on a light tab
  bar, in `--bureau-text-primary` on a dark one. Those two literals are
  copies, and `check:design`'s `favicon-token-drift` fails the build when
  either stops matching its token, or when the file is gone.
- **`app/icon1.tsx` → a 32px PNG**, for browsers that do not take SVG. A PNG
  cannot follow the colour scheme, so it carries the site's ground: primary
  ink on `#131313`, full-bleed so the 1.23px gaps survive. (For the asterisk,
  full-bleed is a choice, not a necessity.)
- **`app/apple-icon.tsx` → 180px**, opaque (iOS fills transparency with
  black), the mark at 120 so iOS's corner rounding never reaches it.

**What "no 16" can and cannot mean.** A tab draws its icon at 16 CSS px. On a
2× screen that is 32 device pixels and the mark holds. On a 1× screen the
browser rasterises whichever file it chose down to 16 device pixels, and the
result is soft — rendered on the build from both the SVG and the PNG. No file
choice prevents that; the decision is that nothing was *drawn* for 16, so the
softness is the browser's scaling of a 32 rather than a 16 shipped as if it
were finished.

The PNGs and the link card are generated by `next/og` at build time and read
their colours out of `app/globals.css` (`lib/image-tokens.ts`), so they cannot
drift. All four are static in the build output.

### The link card

`app/opengraph-image.tsx`, 1200×630: the mark at 128 and "Edwin Socrates Lara"
in Archivo 400 with `--track-display`, primary on the ground — the hero's
setting at the card's own size, 80. LinkedIn is where visitors arrive from
(PRODUCT.md), and until this a link to the site showed nothing. The face is a
3.5KB subset of exactly those letters (`assets/og/README.md`); a letter
outside it renders silently in `next/og`'s bundled Noto Sans, so changing the
name means regenerating the subset. Its four inline type properties are in
`check:design`'s ALLOW with the reason: satori has no stylesheet.

**Every page names it explicitly** (`lib/page-metadata.ts`, 24 November). The
file convention attaches the card to the root's Open Graph, and a page that
states its own Open Graph — which every routed page must, or its link preview
would carry the home page's title — replaces that object whole, image
included. The first build of the routing work's metadata shipped no `og:image`
on any page for that reason; `check:routes` now fails a page without one. The
explicit URL carries no content hash, so after changing the card, refresh it in
LinkedIn's Post Inspector rather than waiting for the cache.

## Chat column alignment

The messages pane scrolls and the input does not, so the scrollbar takes
width from one and not the other. Left unhandled, the content column sat
2px left of the input at desktop and 4px narrow on mobile.

Both sides now reserve a scrollbar gutter:

- the messages pane gets `scrollbar-gutter: stable`, so the space is
  reserved whether or not it is currently overflowing;
- the input wrapper gets `overflow: hidden` + `scrollbar-gutter: stable`,
  which reserves the identical gutter without ever showing a scrollbar.

Reserving a gutter is deliberate rather than padding by
`--chat-scrollbar`. That token is the WebKit thumb width; Firefox ignores
`::-webkit-scrollbar` and takes `scrollbar-width: thin`, whose rendered
width is browser- and platform-defined and cannot be set to a length. A
fixed padding would therefore be wrong in Firefox, while a reserved
gutter matches whatever that browser actually uses.

`scrollbar-width` is scoped behind `@supports not
selector(::-webkit-scrollbar)`. Chrome 121+ also honours it, and setting
it there disables `::-webkit-scrollbar` entirely — collapsing the 4px
thumb to a zero-width overlay scrollbar.

Verified by measuring `getBoundingClientRect` at 1440px and 480px, in
both the overflowing and non-overflowing states: text bubble, image,
impact card and follow-up chips all share the input's left and right
edges. The impact card is narrower on the right by design
(`max-width: 520px`).

## Components

*Three of the entries below — Nav, Card with its grid gutter, and Badge —
describe components from the Bureau 1D handoff that no longer exist. They are
kept and marked as history because each carries a decision someone would
otherwise re-make.*

- **Nav** — *historical.* The handoff's top nav: `.type-label`,
  `text-secondary`; hover → `text-primary` + 1px underline. It went when the
  sidebar app shell replaced the scrolling page (`43f53d3`, 11 August); the
  rail is the site's index now.
  **It carried an availability dot, and that is gone on purpose, not with the
  nav.** It was removed the same day (`de393af`) for a reason that holds
  regardless of where a dot would sit: Bureau 1D is achromatic, so a dot cannot
  carry the green/amber convention that makes a bare status dot legible —
  without the word it is decoration. It also rendered twice, because the mobile
  top bar had one with no label at all. `PRODUCT.md` § Brand Commitments then
  made the absence binding: no status or availability indicator, no recency
  signalling. Do not reintroduce one as a styling detail.
- **Card** — *historical.* The Selected Work grid card: `surface` fill or
  none, 1px `border`, `radius-card`. Image **1:1** (matches the source preview
  images), unfiltered. Index bottom-right, mono. Hover: border →
  `border-strong`, lift 1px. The grid was removed with the old page
  (`43f53d3`) because the rail lists every project; the front door's sampler
  cards are its nearest descendant, described under **The front door**.
- **Grid gutter** (Selected Work) — *historical,* with the grid — `group`
  (32px).
- **Chip / tag** — see **Chips** below; one primitive, pill radius. Tag text
  `text-muted` `.type-attribute`; prompt-chip `text-secondary` `.type-control`,
  with an optional `.type-attribute` prefix. This entry said `.type-body` with
  a mono `→` prefix, which was the chip before the history under **The 14/21
  step is off the ladder**.
- **Badge** — *historical.* Default = 1px `border-strong` + mono
  `text-secondary`; **live/active = filled `accent` on `on-accent`**, the one
  deliberate inversion in the system, reserved for "this is on." The badges
  were deleted with the Side of Desk pane that held their only callers (see
  **Chips** and Known judgment call 3). The inversion rule outlives them: SEND
  takes the filled accent only once there is something to send.
- **Input** — rest: `layer-1`/`hairline`, `radius-chip`. Focus: border →
  `text-secondary` + a 2px `accent`-at-11% ring (`--bureau-focus-ring`) — a
  glow, not the indicator; the border is the indicator. (This said 3px, the
  ring's value from the token layer's first commit until it moved onto the 4px
  grid's 2px exception on 26 August, `925dc05`; the argument for 2 over 4 is
  at the token.) Steps
  to `radius-card` once it grows past one line — see **The chat input is the
  one radius that moves**. SEND is an **icon-only circle**, muted at rest and
  filled `accent` with `on-accent` ink once there is something to send; 34×34
  painted, 44×44 to the pointer. Its size, inset and the field's right gutter
  are all `calc()`d from `--input-rest-h`, so none of them is a number anyone
  has to keep in step. Sending: opacity `.55`, mono
  "SENDING" + pulse (`.animate-bureau-pulse`).
- **External link** — `<NewTabMark />`: trailing `↗` in `text-muted`, plus
  visually-hidden "(opens in a new tab)" text so the warning is announced
  rather than only drawn. The glyph is `aria-hidden`, or a screen reader
  would say it twice. **On every `target="_blank"` in the app** — the rail
  footer's LinkedIn link, the doc-link card, and inline markdown links in chat
  prose. When this was written the list also had the rail's RESUME row, which
  now opens the Résumé pane in place, and the case-study header's Portfolio
  link, which went with the standalone route (`263f220`). Before this, four
  external links carried no signal at all, visible or announced.
  `glyph={false}` is for links that already have their own mark: the doc-link
  card has a download `↓`, and two arrows on one control read as two
  different actions, so it takes the announcement without a second glyph. The
  LinkedIn link takes it too, because the logo is its mark.
- **Callout / doc link** — `surface`, 1px `border`, 2px `accent` left rule
  for emphasis blocks (e.g. IMPACT). Doc link = square "PDF" glyph + UI
  title + mono meta line + `↓`.

## Chips

**One primitive, one size, one fill.** Before this there were three separate
inline-styled implementations — the prompt chips, `In Progress`, and `Live` —
each re-deriving its own padding and hover.

It briefly had three variants for the badges — `.chip-sm`, `.chip-solid` and
`.chip-quiet`. All three died with the Side of Desk pane, which held their only
callers, and were deleted rather than left as CSS with a documentation entry
and nothing rendering them.

**Size is chosen by role, not by taste.**

| Class | Type step | Padding | Target | For |
|---|---|---|---|---|
| `.chip` | control, 14/21 | `12 / 16` | **47px** | an action the visitor can take |

This table said caption, 12/18, at 44px. That was the chip on 13 August, when
this section was written, and it is the state the type ramp's history records
as tried twice and wrong both times — "too small for something you tap." The
chips have been at `.type-control` since 27 August (`8e78b5f`). The full
sequence, all six steps, is under **The 14/21 step is off the ladder, and kept
on purpose**; the 47px arithmetic is under **Touch targets**.

**The argument this section made still holds, and the size it reached did
not.** `.chip` used to take body type, on the reasoning that shrinking a tap
target's label works against it. That was reversed deliberately: the label
dropped to 12 and the padding rose to `--space-12`, so the text read small
while the target was **44px** — `12 + 18 + 12 + 2`. Measured, not assumed. The
argument was right about targets and wrong about the link between them: label
size and hit size are independent, and treating them as one cost the chips
more weight than an action of that scale earns. That independence is exactly
why 14 could come back without touching the padding: 14/21 + 12 + 12 + 2 = 47.

**Archivo, not the mono label voice, and the difference matters.** This was
argued when chips were at caption, and both caption and label were 12/18. But
`label` is mono, uppercase and tracked — the system-chrome voice, for nav,
badges, indices and meta. Chips carry things a person would actually say, so
they take Archivo in sentence case. Setting them in `label` made the front door
shout its own prompts in uppercase mono, and made them ~40% wider: the four
front-door chips measured 1312px on one row at `label` against **885px** at
`caption`. `.type-control` is Archivo in sentence case too, so the argument
carries over unchanged; the widths were measured at 12 and are not current.

**Fill:**

- **default** — `surface` + hairline. The resting state of everything.

Hover lives in CSS, not React state. Three components each held a `useState`
for it, which is both more code and worse: a hover that waits on a re-render
is a hover that can miss.

The `5px 9px` optical padding the status badges carried is gone. It
compensated for uppercase mono tracking against a 2px corner; at pill radius
that asymmetry is not visible, so the exception retires rather than being
inherited.

## Loading

**The four-pointed sparkle is the typing indicator, and only that**, at
`--indicator-size` (24). It was also the brand mark — alone in the rail at 32,
and beside the wordmark in the mobile top bar at 16 — until the wordmark
"Edwin" replaced it (20 October), and a filled mark replaced that (21
October). That ended the collision Edwin had accepted between the
two lime sparkles, and with it the relationship that made the collision worth
keeping: the indicator was the site's mark, smaller, appearing when the site
was thinking. It is a loading glyph now. The ruling and its phase measurements
are kept as history at `--indicator-size` in `app/globals.css`. The filled
mark does not reopen it: it differs from the indicator in colour, technique,
motion and symmetry, not only in size, and was rendered beside it to check.

One component, `components/ui/sparkle.tsx`, one traced path. It has one caller
now and stays its own file because it IS the trace the provenance documents.
It is a 15%-opacity track, a
40% arc and a 3% leading dot, the last two rotating one full turn every
1.6667s via `stroke-dashoffset`.

It carries **no visible text**. It is `aria-hidden` and purely decorative.

**The announcement lives in a persistent live region in the shell**, not on the
indicator. `role="status" aria-live="polite"`, `sr-only`, permanently mounted
and empty until needed. A live region that appears with its content already
inside is announced inconsistently across screen readers; one already in the
tree whose text changes is announced reliably.

This is new behaviour rather than a port. The previous indicator rendered the
word "Generating" in a plain `div` with no `role` and no `aria-live`, which
announces nothing on its own — a screen reader user got that word only if they
happened to be browsing that subtree. Removing the visible label is what
prompted adding the announcement that had never been there.

**Under `prefers-reduced-motion: reduce` it renders a static frame, not
nothing.** Removing it would leave a silent gap where the response will appear
and reintroduce the shift the size token exists to prevent. Withheld in two
places — the `usePrefersReducedMotion` hook does not apply the animation
classes, and a media query zeroes the animation anyway.

**This path is live and easy to miss.** `activeBusy` is
`isTypingIn(...) || isApiLoading`, and while the scripted stream skips the
indicator entirely under reduce, `isApiLoading` does not consult the motion
preference — a real network call still takes seconds. Verified by driving the
app with reduce emulated: the scripted path shows nothing, the API path renders
at 24×24 with the animation classes absent and zero animations running.

It was traced from a Lottie file rather than played from one. `lottie-web` is
45 KB gzipped at its lightest build against ~0.4 KB of inline SVG, and the
source has no gradients, no image assets and every bezier handle at zero — so
the trace is exact, not an approximation. The file and the full derivation are
kept in `docs/provenance/typing-indicator/`, which does not ship.

### Entrance animations are opacity-only, and that is a constraint

**No entrance animation in this app sets a `transform`.** Not a preference — a
rule with a specific failure behind it.

Every entrance animation runs with `animation-fill-mode: both`, so the final
keyframe persists after the animation ends. A keyframe that ends on
`translateY(0)` therefore leaves `matrix(1,0,0,1,0,0)` on the element, which is
not `none` — and **a non-none transform makes that element the containing block
for every `position: fixed` descendant.**

`.animate-slide-up` used to rise 8px, and it sits on the wrapper around every
chat message. So the image lightbox — `position: fixed; inset: 0` — sized
itself to the message bubble instead of the viewport, leaving the header, the
input and the left of the page uncovered. Raising `z-index` does nothing: the
element is geometrically confined, not painted underneath. The symptom looks
exactly like a stacking bug and is not one.

The class now animates opacity only. Measured after the change: settled
`transform: none`, so nothing downstream is a containing block. `ImageLightbox`
still portals to `document.body`, which is correct on its own merits — an
overlay covering the viewport should not depend on every ancestor staying
transform-free — but it is no longer the thing holding the lightbox together.

**Cost, measured rather than assumed.** A/B across a full seven-block reveal,
identical streaming, animation disabled by CSS only so React re-renders the
same number of times:

| | style recalcs | layouts | CLS |
|---|---|---|---|
| with the animation | 874 | **19** | **0** |
| `animation: none` | 802 | **19** | **0** |

**Zero additional layouts** — opacity composites, so the animation never
reaches layout. ~72 recalcs across seven blocks is ~10 each. The ~800 baseline
is React re-rendering the thread on each append and has nothing to do with the
animation; attributing the total to it would have been wrong.

The 8px rise was dropped deliberately, not lost. Frozen at matched progress it
travelled 8 → 5 → 2.5 → 0.7 → 0px while opacity ran 0 → 1, so the fade was
already doing the perceptual work and the transform was carrying the hazard for
almost nothing.

**If a transform ever goes back into a `fill-mode: both` keyframe, this
returns.** Check the overlay's `getBoundingClientRect()` first: if it matches
its container rather than the viewport, this is why.

## The rail

### The shell: two panels on a black backdrop (25 November)

**The rail and the pane are rounded panels; the header is a band above them.**
Behind them is `--bureau-backdrop` (`#000000`), showing at the corners, between
the panels and round the outside. The pane keeps `--bureau-bg` (`#131313`); the
rail is `--bureau-rail` (`#292929`). Each is a token named for its job.

- **Why `#292929`.** Chosen from five sampled shades by measurement. `1F1F1F`
  is 1.13:1 above the pane and, rendered, was no step at all: the black gap
  did all the separating. `292929` is 1.28:1, a visibly lighter panel, with
  secondary text at 5.56:1 and muted at 4.50:1, the AA floor; the rail sets no
  muted text. `333333` and `474747` are 1 and 3 levels off the flattened
  `--hairline` and `--hairline-strong`, a rail the colour of the borders.
  `3D3D3D` drops secondary text to 4.15:1.
- **Opaque, not a layer.** The `--layer-*` tokens are white at an alpha,
  solved over `#131313`; over black they would land on other greys. A panel
  is an opaque ground, and the layers sit inside it and stay compositional.
- **One gap, one level: `--space-within` (8).** "Parts of one thing": the
  header, the rail and the pane are three parts of one surface. The 8 sits
  under the header, between the panels and round the outside.
- **THE GAP UNDER THE HEADER: RULED, REMOVED, RESTORED, all on 25 November.**
  Three rulings, each with its reason kept:
  1. **Ruled:** the 8 under the header is what makes it its own band rather
     than a lid (`--space-between` there was rejected as making it a
     different kind of thing from the panels).
  2. **Removed** (`48489cb`), detailed in the next bullet: content running up
     under the bar, the way a sticky header works, was what Edwin wanted,
     and the gap stopped it at the panel's edge.
  3. **Restored** (the second reversal): seen live, the panels meeting the
     line read worse than the band did. **ACCEPTED CONSEQUENCE, chosen
     knowingly:** content stops at the pane panel's top edge, 8px below the
     line, and cannot run under the bar while the gap is there. Don't remove
     the gap to "fix" that; it was tried, and it was worse. The top corners
     are rounded again, and the headline offset subtracts the header and the
     gap again.
- **REJECTED (25 November): the header's line sliding down over the gap on
  scroll.** Tried in `e5402d2` and reverted: at rest the gap showed, and once
  the pane was scrolled the line slid 8px down to sit just above the panels,
  so content passed under a solid edge. The behaviour read right, but the
  header's black area visibly grew 8px with it, and that cannot be
  separated from the movement. **The header and the gap are the same black,
  so the line is the only thing marking where the header's black ends; the
  header cannot visibly stay 48 while its line moves.** Measured, nothing
  actually grew (header box 48, mark at 8, links at 0, panels at 56 in both
  states); the growth was the line. Each way out broke something already
  ruled: a header shade of its own (a colour change), a second line (two
  edges), or no slide. So the line is fixed at the bottom of the 48, the gap
  shows at all times, and nothing moves on scroll. Content being cut at the
  pane panel's hard top edge is correct and wanted, not a defect.
- **THE GAP SCROLLS AWAY (26 November): a fourth ruling, which supersedes the
  accepted consequence without removing the gap.** On desktop the pane's box
  now starts at the header's line and the visible panel is a clip-path inset
  by the 8px gap. A scroll-driven animation carries the clip's top from +8 to
  −12 over the first 20px of scroll (the gap plus the 12px radius), so the
  panel's top edge, rounded corners included, travels up under the header's
  line 1:1 with the content, and content then runs under the header.
  - **The resting state is unchanged, and was measured as such:** five routes
    (`/`, `/resume`, `/about`, the case study, a project) at 1440 and 380,
    pixel-diffed against the previous build at rest. Identical, apart from a
    residue of at most 6 levels out of 255 (invisible) along the pane's bottom
    edge on two routes. First content, the dock, and the scroll range
    unchanged everywhere. One compensating rule was needed: the front door's
    dot field is positioned against the pane, so it is offset by the gap,
    or its pattern moved 8px at rest.
  - **The scrolled state** (the panel meeting the line, square top corners) is
    the look rejected as a *resting* state in ruling 2's reversal. It now
    appears only after scrolling, which is the case it was wanted for.
  - **The rail keeps its gap**; only the pane scrolls.
  - **The line-slide rejection still stands:** the header's line never moves.
  - **Firefox, without scroll timelines, falls back to the fixed gap.** The
    animation is behind `@supports`; unsupported, an animation with `both`
    fill would snap to its end state and remove the gap entirely.
  - Mobile is untouched.
  - **WHERE "THE LINE" IS, TO THE PIXEL: row 47; the panel starts at row
    48.** The header is 48 tall and border-box, so its 1px bottom line is
    drawn INSIDE the 48, on its last row: y=47 (the pixel spanning 47–48).
    The pane's box, and the visible panel once the gap has scrolled away,
    start at y=48, the row directly below it, so the two abut with nothing
    between them. "The pane's box starts at the header's line", above and in
    `588edcb`'s message, and "they started at the line, 48", below, both use
    48 for the line; read them as "immediately under the line". The
    one-pixel difference is that, not a gap. Measured on the live site, 19
    December, at 1440×900: the line `#242424` at row 47 in both the rail and
    pane columns, black at 48–55 at rest, the panel's `#131313` from 56 at
    rest and from 48 at scrollTop 8 and beyond.
  - **SCROLL POSITION CARRYING BETWEEN DOCUMENTS: CLOSED BY EDWIN, 19
    DECEMBER.** Left open on 26 November: résumé, About, the case study and
    the project threads share one scroller (`.pane-scroll` is the same DOM
    element across all of them), so a position could carry from one to the
    next. Measured on 19 December in HEADLESS Chrome 159 against the live
    site at 1440×900, switching by the header links: a position of 40px or
    less carried over unchanged (0 → 0, 20 → 20, 35 → 35), and any larger one
    (120, 300, 500, 700, 900) landed at exactly 40, never 0 — the top
    padding (32 + the 8 gap) scrolled out of view, so the document opened
    with the gap already gone. The cause was not traced; Next's
    scroll-into-view on navigation was the guess. **It does not reproduce in
    Edwin's own browser, and he closed it.** Kept here so that the next
    person who measures the 40px snap headlessly finds it already recorded
    and already closed, rather than re-finding it.
- **(History: the removal, 48489cb.) No gap under the header; content runs
  under the bar.** The first build put the same 8 under the header, ruled as *what
  makes the header its own band rather than a lid* (and `--space-between`
  there was rejected as making it a different kind of thing). That reasoning
  is kept here because the reversal is not a correction of it: the gap did
  its job, and its job turned out to block the one Edwin wanted, content
  running up under the bar the way a sticky header works. The gap stopped it
  at the panel's top edge instead. The header is opaque black, so "under the
  bar" and "cut at its line" look identical: the panels now **meet the
  header's line**, both of them (the rail could have kept its gap; rendered
  both ways, the two tops lining up was chosen), with **square top
  corners**, because rounded ones would leave black notches at each end of the
  line. Bottom corners keep 12. At 380 the pane and the sheet meet the top
  bar's line the same way. The fold did not move: headline 225, input 373,
  first chip 439 at 1440×900; 157 and 381 at 380. *Restored the same day,
  see the bullet above.*
- **Radius: `--bureau-radius-card` (12),** whose table already lists "panels".
  No rule bends. The brief for this change said it would break a "2px flat
  radius" rule; that premise was outdated, Edwin's own, from a doc line rather
  than the code. The flat 2px was retired on 12 August (`2d52398`), see Radius.
- **The rail's right border retires;** the black gap separates the panels.
- **The header keeps a bottom border, edge to edge** (Edwin, 25 November),
  ruled alongside the gap below it as two devices for two jobs: the border
  marks the band across the whole viewport, 0 to 1440; the gap separates the
  panels from it. The gap was removed and restored (above); the line stayed
  throughout.
  (The first build left the border out as "two devices doing one job", which
  was true only while both were read as separating the panels. Superseded by
  this ruling.) It sits at the bottom of the 48, inside it: the header is
  border-box, so the bar stays 48 and the fold does not move — headline 225,
  input 373, first chip 439 at 1440×900. Below the gap it would have sat on
  the panels' top edge and been cut by their corners. The header steps out by
  `--space-within` each side to reach the viewport's edges and pays it back in
  padding, so the mark stays at x=30 and the last label on the pane's gutter.
  The mobile top bar keeps its line the same way, edge to edge; at 380 the
  headline is 157 and the input 381, exactly as before the panels.
- **Its weight: `--hairline`, the plain one — chosen, not defaulted.** Both
  weights were measured and rendered at 1440 and 380:

  | token | on black | read |
  |---|---|---|
  | **`--hairline`** | `#242424`, **1.35:1** | quiet; barely there at 1× |
  | `--hairline-strong` | `#3b3b3b`, 1.87:1 | a clear edge |

  For comparison, `--hairline` made 1.49:1 on `#131313` before the panels.
  The strong one was recommended, because the line marks a band and the plain
  one nearly disappears at 1×. Edwin kept the plain one: it reads right
  against black. A quiet edge is the ruling; don't "fix" its faintness.

**THE HEADER WENT FULL WIDTH: A REVERSAL of 24 November's "pane-only".** The
reason it was pane-only, kept: *the rail's mark owns the top-left*, so a bar
across the whole width would have sat on top of it. The reversal keeps that
reason by moving the mark into the bar: it is the header's first item, at
x=30 over the thumbnails' column, home on click, with the same accessible name
("Edwin Socrates Lara — home"). The rail's 88px brand row is gone; the panel
starts with WORK. The header is a `<header>` child of the shell's grid, and
the `.pane-column` wrapper, which only held a pane-only header over the pane,
retired with it. Proved after the move: the same `<header>` element through
header links, a rail project, back, back, forward and the mark, with 0
document loads; with JavaScript off, the server's HTML marks Resume, About
and Case Study active on their own routes and nothing on `/` or a project.

**The fold, re-measured.** The panels start 56 down (header 48 + gap 8), so the
headline offset subtracts the gap as well as the header (§ the front door).
While the gap was removed (48489cb) they started at 48, directly under the
line (which is row 47, the header's last; see § The shell), and the gap's
subtraction went with it; both came back with the gap. Headline 225, input
373, first chip 439 at 1440×900 in every version, the same as
before, and the same at 1280×800 (200) and 1440×700 (175). The pane is 8px
shorter at the bottom, so the front door scrolls 70 instead of 62 (220 instead
of 212 at 700 tall). At 380 the mobile offset subtracts the gap too: headline
156, input 380, 1px higher than before because the top bar's hairline went.
The pane is 1152 wide at 1440 (24 narrower).

**Two copies found and held while doing this.**
- **check:paint read its background from the shot's corner pixel.** At a
  rounded corner on black that pixel is black, so every `#131313` pixel would
  have counted as content and an empty pane would have passed forever. Proved:
  with every document pane made empty, the old check measured 99.99% and
  PASSED; the fixed one reads the pane element's own computed ground, skips
  the corners, measures 0.00% and fails all three.
- **`themeColor` in `app/layout.tsx`** (the browser's own toolbar colour) was
  `#131313`, a copy of a token that check:design's allow-list *excused* by
  value and nothing *held*. It is `#000000` now, to meet the top bar, and
  `theme-color-drift` fails the build unless it equals `--bureau-backdrop`.

### The documents (24 November)

**The documents left the rail on 24 November.** Case Study, Resume and About
are a thin header on desktop — 48 tall, in flow, text only (pane-only until
25 November; full width since, above), right-aligned to the pane's 40px gutter, the active link marked by a 2px
accent bottom edge (`.site-header`, `components/shell/document-links.tsx`). At
900px and below the top bar has no room, so they stay in the rail as its
document group, which is now the MOBILE SHEET's only. One list renders both;
CSS shows whichever applies. The sections below about the document group, its
divider rule, its label edge and its glyph describe the sheet.

**Changing the rail or the document links means running the browser tools**
(24 November): check:paint, check:threads, check:geometry, and the artboard
setups in `scripts/setups/` through canvas-artboard. They drive the rail by
hand and need a browser, so none is a build gate.

**The incident this rule carries.** In one day, three changes to the rail and
its links broke FOUR tools, and every build gate passed each time:

1. Piece 1 (the Ideas Dashboard leaves the rail) broke `setups/vibe.js` and
2. check:geometry's vibe surface — both clicked a row that no longer existed.
3. Item 3 (the documents move to a header) broke check:geometry at 380: its
   new selector took only a VISIBLE link, and at 380 the only copy is in the
   closed sheet.
4. `setups/meridian.js` had the same visible-only flaw from before, and the
   item-4 rewrite kept it.

`check:tools` was written after the first two, and catches their class — a
tool naming a slug the rail doesn't list or a pane that isn't a document, or
the components dropping the `data-*` handles. It does NOT catch the other
class, a selector that resolves on one width and not another. **And the gate
was written by the same process that caused the break it was written for:
breaks 3 and 4 were made in the same session as the gate, by the author of
the gate, and were found only by running the tools at 380.** A gate covers
the class someone has already seen. Running the tools is how the next class
gets seen.

**A gate that reads BUILD OUTPUT can fail only in CI — a different class, and
the first one broke the first deploy after it shipped** (24 November).
Every gate before `check:routes` read source, so it ran the same everywhere.
`check:routes` reads what `next build` wrote, and where Next writes depends on
who runs it: Vercel's build machines set `NEXT_ENABLE_ADAPTER=1`, Next runs
under Vercel's adapter ("Applying modifyConfig from Vercel" in the log), and
prerendered pages go to `.next/server/route-cache/<kind>/<route key>/$/`
instead of `.next/server/app/`. The gate passed here on every run, including
`vercel build` run here, and failed every Vercel deploy from 51106e6 on, with
13 "not static" problems right under a build log listing all 20 pages
prerendered. Four deploys failed — piece 5 (00:26 UTC), item 3, item 4, the
tools commit (01:59 UTC) — and the live site stayed on f08fdee, with nothing
saying so except a red Vercel status on each commit that nobody looked at,
until the owner read the log.

So: **a gate that reads build output is proven in the deploy's environment,
not this machine's.** For this repo that means running it after
`NEXT_ENABLE_ADAPTER=1 npx vercel@<the version in Vercel's log> build --prod`
on a scratch copy — that reproduced the 13 problems exactly, and is what the
fix was proved against. And such a gate must fail as "I can't find the
output" when it can't find the output, never as a verdict on the pages:
check:routes now says BUILD OUTPUT LAYOUT NOT RECOGNISED when neither layout
is present.

**The push is not the deliverable; the deploy is.** "Pushed" was reported
four times and read as "live" for two hours while every one of those deploys
had failed. After a push, wait for the commit's Vercel status and report the
deploy's outcome — Ready, or the failure — never the push alone.

**ONE PATTERN, NOT TWO.** Both incidents on 24 November were gates that
PASSED WHERE THEY WERE WRITTEN AND FAILED WHERE THEY RAN. check:tools was
proved in the build and the breaks it was written for live in tools no build
runs (the 380 class it cannot see was found only by running them).
check:routes was proved on this machine and broke on Vercel's. In both, the
place the gate was checked was not the place the thing it guards happens.
So before a gate ships, ask it **"where does this actually run?"** — which
machine, which environment, which width, which builder — and prove it
THERE: run the browser tools at 1440 and 380; run a build-output gate under
Vercel's adapter; check a deploy, not a push. A gate proved only where it was
written has been proved somewhere else.

**A SAMPLE OF 30 EXPLAINED BY INSPECTING 1** (25 November) — a third failure
mode, distinct from both above. Those were gates checked in the wrong place;
this is evidence read in the wrong amount. Investigating content showing in
the gap under the header, a scroll sampler found lit pixels in that gap in up
to 25 of 30 mid-scroll frames. ONE frame was inspected; in it the whole page,
header included, sat 2px high (a torn capture), and that explanation was
applied to all of them. "Nothing paints in the gap" was then reported twice,
and the owner's own screenshot showed text in it.

Re-run properly, every frame classified, the 129 lit frames were in fact all
torn, so the conclusion happened to hold for headless Chrome. It was luck,
not evidence, and it said nothing about the owner's screen, where the frame
was not torn: the header and both panels sat exactly where the layout puts
them, and only the text crossed its clip.

**How the investigation ended, so it does not read as unfinished.** There was
no clip bug. Edwin was describing THIS CHAT INTERFACE'S scroll behaviour
(content running up under a fixed bar) while pointing at the site, where the
pane was working as built: content clipped at the panel's top edge, 8px
below the header's line. Every capture of the site, in headless Chrome and in
his own Chrome mid-scroll, showed exactly that; the one frame that did not
was never reproduced, and the investigation was closed by the
misunderstanding being found, not by a cause. What he wanted became the
reversal under § The shell, content running under the bar, and seen live it
was reversed again: the gap came back, and content stopping at the panel's
edge is the accepted consequence. (His words: "I was
describing this chat's scroll behaviour while pointing at my site, and chased
a clip bug that was the panel working as built.")

So: **when a sample disagrees with a conclusion, classify every member of it.
Inspecting one explains one.** If the sample is too large to look at, write
the classifier (what makes a frame "torn" and what makes it "the bug") and
count each class. And two more things that came out of the same incident:
layout measurements (bounding boxes, hit-tests, scroll offsets) report where
boxes ARE, not where pixels are painted, so they cannot see a painting bug at
all; and a still capture taken after a scroll settles cannot see anything
that happens only while it moves.

**Two project sections, WORK and VIBE CODING**, sharing one `ProjectSection`
component. They are the same thing with different contents; a second copy of
the markup would be a second place for the active treatment, the thumbnail
rules and the truncation to drift.

**VIBE CODING renders only when it has rows.** A heading above nothing is
worse than no section, so emptying `lib/vibe-projects.ts` removes the section
rather than leaving its heading. That guard is in `sidebar.tsx` and is
unrelated to the environment. When this was written the entries were
dev-gated, so in production the section was absent; the gate came off on 24
August, when the case study was finished (`53c3eee`), and the section ships.
It replaced a single nav row that swapped
the pane to a Side of Desk grid; once the rail lists the projects, that pane
was redundant the way the project grid would be if WORK listed everything, and
it was deleted rather than left orphaned.

**VIBE CODING IS EMPTY SINCE 24 NOVEMBER — temporary curation.** The Ideas
Dashboard moved from `vibeProjects` (the rail's list) to `offRailVibeProjects`
in `lib/vibe-projects.ts`: unlisted, not removed. Its chat triggers, Edwin's
proudest answer, the model's reference document, the résumé bullet and every
gate still reach it, and it carries section `"off-rail"` in the project index
so the model's "Currently discussing" line and the mobile top bar still name
it. The section disappeared through the guard above — the rail was not taught
to skip anything. **It comes back by adding an entry to `vibeProjects`**; the
heading returns with it. Edwin is building vibe projects to put there.

**A row with no artwork draws an empty frame**, not a borrowed screenshot from
another project. The rail is where the site asserts what a project looks like.

### The rail's spacing is optical, not box gaps

**An audit measuring margins in the rail will find zeros everywhere and
conclude the relatedness ladder is not applied. It is applied — to padding.**

Exactly one thing in `.rail-scroll` has a margin — `.rail-docs`, 8px on top,
half of the split described under "The document group is divided by a rule".
Everything else sits flush, so every visible gap is the sum of two facing
paddings plus the slack left by centring content optically inside a taller box:

- a 40px thumbnail exactly fills a 56px row's 40px content box, so between
  two rows there is **0** slack
- a section header's text sits inside its own 24px line box, which is the
  slack between a header and the rows around it

So the distance between two painted things is `paddingA + paddingB + slack`.
When this was written the thumbnails were 32 and the headers carried a 16px
icon, which left 4px of slack above and below each thumbnail and 1px around
each header icon. The thumbnail became 40 on 24 August, sized to the label
block beside it (`bebe347`), and the header icons are gone.

**That means the optical distances cannot generally be ladder rungs.** Making
them rungs would require the two facing paddings to sum to `rung − slack` — at
the old 8px row slack, 8 for a 16px gap and 27 for a 32px gap — and 27 is not
reachable from two rungs. The constraint is real, not a shortcut: with flush
boxes and optically centred content, you can put the ladder on the paddings or
on the gaps, but not both. **The paddings are the rungs**; the gaps are those
plus a fixed, known offset. Since the 40px thumbnail took the row slack to
zero, row → row happens to be a rung (16, `between`) by construction; the
header distances still carry their text's offset and are not.

What matters is that the ORDER is right, and it was not. Symmetric `8 / 8`
header padding produced the first column below; the asymmetric padding fixed it
in the second; the third is the rail measured on 20 October at 1440×900 —
thumbnail edge to thumbnail edge, and header text box to thumbnail:

| | before | after | today | from |
|---|---|---|---|---|
| row → row | 24 | **24** | 16 | row padding `8` + `8` |
| header → its first row | 21 | **29** | 28 | header `between` + row `8` |
| section → section | 21 | **45** | 43 | row `8` + header `group` |

The numbers moved with the thumbnail; the order did not, and the order is the
claim.

A section boundary was **tighter** than the gap between two rows inside a
section, and identical to the gap between a header and the row it labels — so
nothing marked where one section ended. The header's padding is now asymmetric:
`group` above to separate sections, `between` below to bind the header to the
rows it labels. Applied identically to both sections; the difference in how
WORK and VIBE CODING read is the seven-rows-to-one difference, not spacing.

### Known consequence: the rail now scrolls at 1440×900

**SUPERSEDED, 24 November, and the void that replaced it is ACCEPTED.** With
the documents in the header and VIBE CODING empty, the rail is WORK's seven
rows and the pinned contact footer (the mark left for the header on 25
November) — and it no longer scrolls at any desktop size measured. What it has
instead is empty space between the last project row and the footer:
**304px at 1440×900, 204 at 1280×800, 104 at 1440×700**, re-measured with the
gap under the header restored (25 November). While the gap was removed and the
rail started at the line, it was 312 / 212 / 112; it is 304 / 204 / 104 again
now that the rail starts 56 down. It was 280 / 180 / 80 on 24 November, before
the 88px brand row left the rail. Ruled fine, not overlooked: the VIBE CODING
section returns into that space when its new entries are ready (a section
costs 128, below), and the footer stays pinned exactly where it is — the mail
and LinkedIn icons do not move. Do not close the gap by unpinning the footer:
it would then sit at a different height on every screen and jump 128px when
the section returns.

What follows is the history of when the rail overflowed.

Measured before the second section: `.rail-scroll` was **673 / 673 — exactly
full, zero headroom**. It already scrolled at 1440×700 (−159) and 380×820
(−66).

Four changes pushed it past. Adding the section and removing the nav row it
replaced netted **+7px** — 680 against a 673 viewport. Fixing the inverted
spacing hierarchy above cost **+64px** more (32px per header × 2), taking it to
738. Widening the document icons to 32px cost **+42** (three rows, 42 → 56
each) and the document group's hairline **+1**, taking it to **781, or 108px
past the fold**. At 380 it was 215px past.

**Measured on 20 October**, on the dev server: 769 against a 752 viewport at
1440×900, **17px past the fold**; 217 past at 1440×700; 110 past in the
380×820 sheet. Document rows are 48 and headers 72 today.

**The wordmark took 2px back.** The brand row was 80 — a 32px sparkle plus 24
and 24 of padding, a number around a mark rather than a designed value — and
was 78 with "Edwin" at 20 on its own rung's 30px leading: 15px past the fold
at 1440×900 and 215 at 1440×700.

**The mark gave it back, then took 8 (21 October).** At 32 the row was 80
again — 17px past the fold at 1440×900, 217 at 1440×700. The rail mark went
to 40 the same day for legibility at 1×, and the row is **88**: measured on a
production build, **25px past the fold** at 1440×900 and 225 at 1440×700.

**Each further project costs 56px**, the row height, and each further *section*
costs 128 — its header at 72 plus one row. (It was 98, with the header at 66.)
Contact stays reachable at any height: `.rail-scroll` is `overflow-y: auto` and
the contact footer sits outside it, pinned.

**With VIBE CODING empty (24 November), the rail fits at 1440×900 again**:
measured on a production build, **0px past the fold** at 1440×900 and at
1440×1000, and **97 at 1440×700** — the recorded 225 less exactly the 128 a
section costs, which is the arithmetic above confirmed rather than assumed.
This is a temporary state, not a reversal of what follows: the section comes
back with new entries, and the first one returns the rail to the 25 / 225
above, plus 56 per further row.

This is accepted, not an oversight. It is mechanically fine — `.rail-scroll` is
`overflow-y: auto` and the CONTACT footer sits outside it, pinned, so contact
stays reachable at any height. But the rail has moved from "everything visible
at once on a common laptop" to "scrolls", and it will not move back. If that
becomes a problem the answer is fewer sections or shorter rows, not removing
the scroll.

### One column, and two label edges

Measured on 20 October at 1440×900. Labels land on **two** left edges:

| | mark | label x |
|---|---|---|
| WORK, VIBE CODING | none — the header text itself starts at 22 | **22** |
| every project row | 40px thumbnail, 22–62 | **70** |
| every document row | 24px glyph, 22–46, in a 40px column | **70** |

Every project and document row reserves the same 40px column from x=22 and
puts its label `within` (8px) of the column's edge. That is the alignment, and
it comes from the column rather than the mark — **Touch targets**, above, says
the same thing from the row side. The contact links are icon-only and have no
label edge.

**This section used to say "one icon-to-label gap": every mark `within` its
word, on three edges** — headers at 46 behind a 16px icon, project and
document rows at 62 behind a 32px mark, CONTACT at 40 behind an 8px square. It
was written on 17 August (`b5366ec`). Two days later the document glyph went
to 24 inside its 32px column (`c3ec8ef`). On 24 August the thumbnails went to
40 and took the document column with them (`bebe347`), whose alignment table
already shows the headings with no icon, their ink at 22. The CONTACT block
has since become the icon-only footer.

**The argument it made applies today. The call it points at was deferred three
times and is now CLOSED: the glyph stays 24, reviewed 24 November** (the
record is the next section). The 17 August change existed to remove a 24px gap: the document
rows had a `margin-right` that padded a 16px icon out to a 32px column to buy
the shared label edge, which "bought alignment by breaking the gap ladder on
the only three rows in the rail that had one, and 24 is not a rung." Widening
the icon to 32 got both, because the column *was* the icon. Today the column
is 40 and the document glyph is 24 inside it, so from glyph to label is
**24px** again, while the thumbnail rows sit at 8.

`bebe347` saw this and wrote it down in its commit message rather than here:
"THE GLYPHS STAY 24 while their column grows … A 24px mark beside a 32px
picture and a 24px mark beside a 40px one are not the same relationship, and
the doc group reads lighter than it did … Not taken here because it is a
second variable and this commit is about alignment." It was not taken for
three months. It was recorded here on 20 October so it would be an open call in
the document rather than only in git history, and it is closed below.

### The document glyph stays 24 — reviewed 24 November

*Since later the same day, the document rows exist only in the mobile sheet —
the documents are text links in the desktop header — so this decision governs
the sheet. Its measurements were taken on the desktop rail; the gap and stroke
reasoning carries over, the rail-overflow figures do not.*

**Decided, not deferred.** Four sizes were rendered on a production build at
1440×900, changing only the glyph and its stroke; the stroke was re-picked for
each by `lib/icons.ts`'s rule above 16 — hold the painted line at 1.5px, so
stroke = 1.5 × 24 / size.

| glyph | stroke | glyph → label, box | glyph → label, ink | on the ladder? | doc row | rail past fold, 1440×900 / ×700 |
|---|---|---|---|---|---|---|
| **24** (kept) | 1.5 | 24 | 25–28 | no | 48 | 25 / 225 |
| 28 | 1.286 | 20 | 21–25 | no | 52 | 37 / 237 |
| **32** (recommended) | 1.125 | 16 — `between` | 18–21 | yes | 56 — same as project rows | 49 / 249 |
| 40 | 0.9 | 8 — `within`, the thumbnails' gap | 10–15 | yes | 64 | 73 / 273 |

The rail-overflow column was measured with VIBE CODING present. It was emptied
the same day, so each figure is now up to 128px lower — only 24 was
re-measured (0 at 1440×900, 97 at 1440×700). The differences between sizes —
12, 24 and 48px — do not depend on the section, and they are what the
decision rests on.

The ink gap is wider than the box gap because Lucide draws inset inside its own
square; a thumbnail fills its square, so the project rows' 8 is 8 either way.
The 24 row reproduces the 25 / 225 this document already records under **Known
consequence**, which is what makes the other three rows comparable.

**Weight.** No size makes the document group heavier than the project rows.
Summed ink per row: a document row is 282 at 24, 303 at 28, 318 at 32 and 351
at 40, against 651–888 for a project row (the thumbnail alone averages 453). At
32 the glyph's ink is about equal to its own label's; at 40 the glyph outweighs
the word beside it and starts to read as an illustration rather than a mark.

**The brand mark at 40 removed `bebe347`'s defence of 24.** That commit kept 24
on the ground that "the glyph is a drawn mark whose size is a separate
aesthetic call" from the pictures in the column. Since 21 October the column
also holds a drawn mark at 40 — the brand, at x=22, 40×40 — so the rail has
already decided a drawn mark in this column can be the column's size, and the
document glyphs are the only thing in it below 40. It strengthens the case for
a larger glyph; it does not argue for 40 itself, because the brand sits at the
top of the rail and these rows at the bottom, and the eye compares them with
the thumbnail directly above, not with the brand.

**32 WAS THE RECOMMENDATION AND WAS NOT TAKEN.** The case for it: the gap lands
on a rung (16) instead of the off-ladder 24, every rail row becomes 56, and the
glyph sits level with its label. What it would not have done: match the
thumbnails' 8 (only 40 does), and it costs the rail 24px. It is also off the
icon ramp (12 / 16 / 20 / 24) and no icon rule produces it — the half-target
rule chases its own tail, because the row grows with the glyph (a 56 row asks
for 28) — so it would need a stated exception, the way the brand mark has one.
28 was weaker on every count: no rung, little visible change, 12px of rail. 40
reaches 8 but outweighs its labels and costs 48px.

**If this is reopened, start from 32, not from scratch.** Taking it means: the
glyph token, a stroke constant at 1.125 beside `ICON_STROKE_RAIL`, this
section's icon-rule table and the **Icons** exception list, and a line here
saying it was taken. The measurements above stand until the rail changes.

The alternative rejected then was leaving the document icons at 16 with labels
at 46, because document labels were mono caps identical to WORK and VIBE
CODING, and at 46 they would have been indistinguishable from section headers.
The type has since diverged — headers are `.type-rail-section` at 16, document
labels `.type-action` at 12 — so that reason is weaker than it was.

Document icons carried `strokeWidth={1.25}`, picked by eye at 32: at 2 a
document mark out-weighed the section header above it, 1 went spindly, 1.5
still out-weighed the header. It stayed 1.25 when the glyph went to 24, where
it painted 1.25px. That constant, `DOC_ICON_STROKE`, was retired with the
icon ramp on 28 August (`0de263b`); the rail's 24px glyphs take
`ICON_STROKE_RAIL` (1.5), which paints 1.5px — the ink the stroke rule under
**Icons** holds above 16.

### The document group is divided by a rule

*Mobile sheet only, since 24 November (see the top of **The rail**).*

CASE STUDY / RESUME / ABOUT is the one group in the rail with no header, and it
cannot easily have one — DOCUMENTS is accurate for the first two and wrong for
ABOUT, and MORE is filler. A header that is approximately true is worse than
none.

Measured, the break above the group was **39px optical against a 43px section
boundary** — the same break, to the eye. So the group read as a section whose
label was missing, and an unlabelled section attaches itself to the nearest
labelled one above it: VIBE CODING appeared to contain four things.

**A 1px hairline, not more space.** Widening the gap would have made it read
*more* like a section boundary, not less; space can only say "further apart",
never "different sort of thing". The 16px that was one block of `.rail-docs`
padding is split 8 above / 8 below so the rule sits *between* the two groups
rather than clinging to one — measured 18px above, 21px below, the 3px from the
doc row's icon being taller than its label ink.

The rule costs 1px of rail height. Widening the document icons cost 42 more
(three rows, 42 → 56 each), which is where the numbers in **Known
consequence** above came from. Document rows are 48 today; the 18 / 21 split
around the rule was measured with 56px rows and has not been re-measured.

## The front door

The hero is a **band sized to the viewport**, not a centred block. `.hero-band`
takes `min-height: 100%` of `.pane-front`'s content box, anchors the headline,
input and chips within itself at `--hero-anchor` (below — it centred them when
this paragraph was first written), and the three sampler cards follow **after** it
— so they start below the fold and are cut by the viewport edge rather than
tucked inside it. There is something to scroll toward.

**The hero is ANCHORED, not centred, and that is the whole point.** While it
centred inside the band, the band's height and the headline's position were the
same number — so shrinking the band to raise the sampler raised the headline
with it, and the two could not be tuned separately. Worse, the space below the
chips was then a *remainder*: whatever the band had left over, 161px at
1440×900. That is why it was never on the relatedness ladder. Nobody set it.

`--hero-anchor` is where the headline sits, measured from the top of the
viewport. **It is `calc(25dvh - var(--header-h) - var(--space-within))`: the
offset compensates for the header AND the gap below it**, which put the pane
56 down. The gap term was removed with the gap in 48489cb and restored with it
(§ The shell). Re-measured: headline 225, input 373, first chip 439, the page
scrolling 70 (62 before the pane lost 8 at the bottom). It was first
`calc(25dvh - var(--header-h))` on 24 November, for the documents header, which put the band 48px down,
so the headline stays at 225 at 1440×900. If the header ever goes, the
subtraction goes with it, or the headline sits 48px high with nothing to say
why. Re-measured with the header in place: headline 225, input 373, sampler
605, the page scrolling 62 — every figure below unchanged, because the band is
shortened by exactly the height the pane lost. (Until 24 November it was plain
`25dvh`.) It resolves to 225px at 1440×900, exactly where centring put it,
so the hero did not move when the gap below it changed — verified element by
element: headline 225, input 353, chips 419, before and after.

Measured on 20 October at 1440×900: headline **225**, input **373**, chips
**439**. The anchor has not moved; the input and chips sit 20px lower because
the display headline is two lines of 58 (116px) where the 32/48 one it replaced
was two lines of 48 (96px).

It scales rather than pinning to a fixed 225 because a fixed anchor pushes the
hero off a short viewport: at 500px tall it would start a 316px hero at 225.
(It was 290 when this was written.)
**Below 900px it is overridden to `--space-80`**, because the anchor is
measured from the viewport and the pane no longer starts there — the 77px top
bar is above it, so `25dvh` landed the headline 116px lower than it used to.

**The band also owns the top inset rather than the scroller.** `.pane-front`
has no top padding. The band paints the glow, so while that inset lived on the
scroller the glow started 64px late and left a strip of flat background across
the top of the pane — it read as a dark band above the wash. Measured before
the fix: `rgb(19,19,19)` down to y=56, `rgb(25,30,21)` from y=64. After:
`rgb(25,30,21)` from y=0.

**Chips to sampler is `section` (64)** — the last gap on the front door that
used to be emergent. The ladder now runs the whole height of the page:
chip to chip 8, chips to input 16, headline to input 32, chips to sampler 64.

`--hero-peek` is gone. It sized the band to leave a fixed reveal of the sampler
below the fold, which only worked while the band's bottom edge decided where
the cards sat. With the gap explicit, the cards follow the chips and the band's
height decides nothing — the token had stopped doing its job before it was
removed.

**The fold behaviour is viewport-dependent, and that is the decision — not a
bug to fix later.** At 1440×900 the cards sit fully visible at y=605 and the
page scrolls 62px; they do not bleed past the viewport edge. At 1440×500 they
are cut by the edge with 362px of scroll. Measured on 20 October; this read 579
/ 36 / 336 when it was written.

The two cannot both hold. The hero content is 316px tall, so in a 900px
viewport a ladder-scale gap beneath it cannot also push a 293px card
off-screen. An earlier version got the bleed by making the gap a remainder —
193px of leftover from centring — which is precisely the emergent value this
section exists to eliminate. **The ladder won, deliberately.** Do not
reintroduce a computed gap to recover the bleed on tall screens: that trades a
chosen value for an accident, and the accident is what made the hero move
whenever anything below it changed.

### The glow has its own height

`--hero-glow-height` is **512px**, on `.hero-band::before` rather than as a
background on the band.

It was a band background, which meant the ellipse was sized from the band's
box — so the wash grew and shrank with whatever the hero content happened to
be. Adding a chip row would have resized it silently. Same fault as the gap,
and it was already visible: the glow faded out at y=445, 359 and 423 at
1440×900, 1440×500 and 380×820, purely because the band was a different height
at each. Nobody chose any of those.

512px reproduces the 1440×900 appearance it had when the band was 515 tall.
Measured after decoupling, the wash now fades at **450 / 443 / 443** — the same
at every viewport, which is the point.

`isolation: isolate` on the band is load-bearing. The pseudo-element needs
`z-index: -1`, because an absolutely positioned pseudo paints *above* static
siblings and would otherwise sit over the headline. But without a stacking
context, `-1` puts it behind `.shell`'s opaque background and the glow
disappears entirely — which it did on the first attempt, silently: no error,
just a flat page.

`min-height`, not `height`: on a short viewport the content is taller than the
band and the band grows rather than clipping. `.pane-front` scrolls either way,
so the cards are always reachable — verified down to 1440×500.

**The hero input scrolls with the hero; it is not pinned.** `position: static`,
and at 1440×500 it travels from y=192 to y=−51, fully leaving the viewport. At
taller viewports it moves the full scroll range and simply runs out of page.

**The glow does not reach the sampler.** It fades out by y=480 — 64% of a
515px band — and the cards start at 579. The
brightest pixel behind a card is `rgb(19,19,19)`, flat ground. So the cards'
`backdrop-filter` stays inert, exactly as it is on a flat background
elsewhere: it is not doing visible work there and the cards look unchanged.

**The sampler must stay outside the band.** Inside it, it was centred along
with the headline and sat in the middle of the viewport — which is the opposite
of the intent, and looked correct enough to miss.

**Type:** headline at the `display` step, `.type-display`, `50 / 58` at weight
**400** — the top of the ladder, and the one step under the bounded leading
exception. It has been there since the 1.25 ladder gave the front door its own
rung (`4bf4b18`, 27 August).

Before that it was the `h2` step, `32 / 48` at weight 400, reached with a
Tailwind `font-normal` utility stepping the class's weight — which is what
`@layer components` is for — and before that `52 / 60` at weight 800.
`.type-display` is 400 itself, so the utility is gone.

**Spacing — the ladder has to be legible**, tightest to loosest:

| | | |
|---|---|---|
| chip to chip | `within` | 8 |
| chips to input | `between` | 16 |
| headline to input | `group` | 32 |

Each step doubles, so a visitor can see that the chips belong to each other
more than they belong to the input, and to the input more than the headline
does. Two earlier arrangements broke this: chips at `within` from the input —
the same distance as from each other — flattened the top two rungs into one;
and headline at `section` (64) pushed the headline out of the group entirely.
A ladder only reads as a ladder when the rungs differ.

**Contrast over the glow**, measured on rendered pixels rather than computed
from the token — the glow is a gradient, so the value under each element
differs. **This table describes the wash while it was ON.** With it off, every
element sits on the flat `#131313` ground and the numbers below are history
that the next person to switch it back on will need:

| | background there | ratio |
|---|---|---|
| headline `#e8e8e8` | `rgb(30,35,27)` | **12.7:1** |
| placeholder `#a0a0a0` | `rgb(34,38,30)` at 1440, `rgb(38,47,32)` at 380 | **5.89 / 5.32** |
| chip text `#a0a0a0` | `rgb(23,26,21)` | **6.6:1** |

**The placeholder was the binding constraint and it broke.** At `0.13` it read
5.47; at `0.20` it read **4.30 at 380px**, under the floor. It moved to
`--bureau-text-secondary`, which read 5.32 there. That was the one string the
alpha rise cost — a single line in one commit — and it is recorded here rather
than in a commit message because anyone raising the alpha again needs to know
the ceiling was already reached once.

**It is back to `--bureau-text-muted` now the wash is off.** Measured against
what it actually sits on, which is the input's `layer-1` fill over the ground
at `rgb(28,28,28)` — not the pane background:

| | on the input fill | on the old wash |
|---|---|---|
| muted `#8f8f8f` | **5.27:1** | 3.74:1 ✗ |
| secondary `#a0a0a0` | 6.52:1 | 4.63:1 |

Muted clears the 4.5 floor with 0.77 to spare. It was muted by design, moved
under duress, and the duress is gone. **If the wash comes back, this string
moves to secondary again** — that is the first thing to check, not the last.

**Measure the placeholder with the placeholder text BLANKED.** Sampling the
field with the glyphs present averages the glyph colour into the background and
returns a number that is wrong in both directions — it read 3.52 before I
noticed, which is neither the real contrast nor a real failure.

## Photography

**The work is the colour.** Project screenshots render at full saturation,
unfiltered, everywhere they appear — rail thumbnails, sampler previews, chat
images, deck slides, the lightbox.

They used to carry `grayscale(.15)` so they would "sit inside the achromatic
system". That was backwards: it spent effort suppressing the only chromatic
material the page actually owns, in service of a rule about the chrome. The
chrome can stay near-neutral without the content having to apologise for
being in colour. 37 real project images — 32 across the seven Work projects
and 5 from the vibe project — are the strongest asset here, and desaturating
them was a self-inflicted loss. (This said "32 real screenshots", the Work
projects' count when it was written; the vibe project's 5 arrived on 19
August.)

No hover-reveal either. A filter that lifts on hover implies the resting
state is a preview of the real thing; there is no reason for the resting
state to be worse.

### Replacing an image in place

**Give the new file a new name. Do not overwrite the old one.**

A `next dev` server that has been running since before the swap can go on
serving the OLD bytes for the same URL, and it will do it convincingly:
`.next/cache/images` can be deleted and report empty, `curl` of the raw path
can return the new bytes with a matching checksum, every width of
`/_next/image?url=…&w=…` can return the new dimensions, and a browser with
DevTools "Disable cache" on can still paint the old picture. Every layer you
can inspect agrees, and the screen still disagrees.

That happened here, and it cost four exchanges. The tell is worth writing
down: **when someone says the image is wrong and the file is right, believe
the screen.** The failure is between the file and the paint, and it is not
reachable by checking the file harder. Two specific traps:

- **Checking dimensions is not checking the picture.** A ratio, a byte count
  and a checksum can all be correct while the wrong image is on screen. Open
  the pixels and say what is in them. If the old file has been overwritten,
  recover it — `git show <commit>~1:path > /tmp/old.webp` — and open that too,
  because "what the old one looked like" is what makes a report recognisable
  to the person looking at it.
- **A URL that has never been requested cannot be stale.** Renaming defeats
  every cache in the chain at once — server, optimiser, browser, and any proxy
  between them — without needing to work out which one is holding on. It is
  faster than diagnosing and it cannot half-work.

Restart the dev server after any asset swap regardless. It is free, and this
one had been up for two days.

**The image cache is at `.next/dev/cache/images`, not `.next/cache/images`.**
Deleting the second one succeeds silently, reports nothing, and clears nothing
— it is not where this version of Next keeps optimized images. That cost a long
diagnosis: the same bytes served crisp under a fresh URL and soft under the
real one, reproducibly, which reads like an impossible encoder bug rather than
a cache. It is a cache. Check the entry count before and after clearing, and if
it was already zero, you are deleting the wrong directory.

### Screenshots are lossless

**Ship interface screenshots as lossless WebP and let `next/image` do the only
lossy pass.** It re-encodes everything to WebP at q75 regardless of input, so a
lossy intermediate means the second pass compresses the first pass's artefacts:
small text, thin rules and flat colour are the worst case for that, and it is
visible as softness and colour fringing on type. The tell is fine
high-frequency detail — a background dot-grid disappearing is the first thing
to go.

Measured on the same image at the same output width and quality: a q82 WebP
intermediate produced 51,427 bytes of served data where a lossless one produced
56,256, and the difference is legibility, not file size. `cwebp -lossless` at
source resolution costs roughly half what the PNG does and is pixel-identical.

Do not pre-resize below 3840 either: that is `next/image`'s largest device
size, so it can never request more, and anything smaller throws away detail the
lightbox can use.

#### The exception: Meridian's five JPEGs, permanently

`public/framer/retail-banking/image-1.jpg` through `image-5.jpg` are
progressive JPEGs at roughly q90, 3840×2160, exported from Framer and in the
repo since 25 July (`84347a7`). **They stay JPEG, and this is a permanent
exception, not a to-do.**

The rule exists to keep a lossy step out of the chain between the source and
`next/image`. For these five, that step already happened at export, and the
lossless originals are not available: Meridian was 2019–2020, two employers
ago, and the source files did not leave with Edwin. Re-exporting is the only
change that would improve them, and it cannot be done.

Converting them would satisfy the rule's letter and nothing else. A lossless
WebP of a JPEG preserves the JPEG's artefacts pixel for pixel, so `next/image`
decodes the same pixels and serves the same q75 output; the only difference
is the repo. Measured on two of them: 197 KB → 469 KB and 347 KB → 571 KB.

The eight re-encoded on 24 August (`07836b1`) had lossless sources to encode
from, which is why the rule could be applied to them and not to these.
Recorded 24 November; until then the five sat outside the rule with no
sentence saying so.

Two fixed aspect ratios, set by the actual asset dimensions rather than a
layout choice — do not crop assets to a third ratio:

- **Card / preview imagery** (`previewImage`, used by the rail thumbnails and
  the front door's sampler; it was written for the project grid, which is
  gone) — **1:1**. All 8 source previews are square: the seven Work
  projects' (2048×2048, one at 2160×2160) and the vibe project's (2160×2160).
- **In-case-study detail imagery** (`images[]`) — **16:9**. All 29 source
  detail images are 3840×2160: 25 across the Work projects and 4 from the vibe
  project.

*These counts read "7" and "25" — correct for the seven Work projects, which
were the whole set when they were written (25 July, `cbb0da4`). The vibe
project's images landed on 19 August and the counts never took them in. They
were never wrong; they described a set that grew. Both ratios held for the
new images, which is the claim that matters.*

## Do

- Keep all color and radius values as `var()` references to the tokens
  above — never a hardcoded hex, `rgb()`, or `hsl()` literal in a component.
- Set type with a `.type-*` class, always. Pick the role, not the size.
- Choose a spacing **level** by asking how related the two things are.
  Reach for a raw step only for element dimensions.
- Use mono (`type-section` / `type-label` / `type-attribute` / `type-value`) for
  anything that is system chrome (nav, tags, indices, badges, captions) and
  Archivo for anything a human reads as prose.
- Reserve the accent-filled/inverted treatment for "this is live / on."
- Keep the accent structural. If a new use would paint an area rather than
  mark an edge or a state, it belongs in value and form instead.

## Don't

- Don't introduce a **second** hue. The palette has one, and adding another
   costs it its meaning. If something needs to stand out, reach for weight,
   size, underline, or the outline→filled inversion.
- Don't spread the accent onto a surface, a large area, or a gradient. It
  marks structure — an edge, a caret, a state — and stops being a signal the
  moment it becomes a background.
- Don't set `font-family`, `font-weight`, `font-size`, `line-height`, or
  `letter-spacing` inline. Add a `.type-*` class, or a new one if no role
  fits.
- Don't add a font size outside the ramp — six rungs plus the off-ladder
  14/21 control step — and don't set a line-height that isn't 1.5× its size,
  except within the bounded exception: 40px and above, never tighter than
  1.15×. (This line said "the six steps" and "1.5×" with no exception; both
  were written before the control step returned and the display step arrived.)
- Don't use a spacing value that isn't a multiple of 4. If a level feels
  wrong, the grouping is probably wrong.
- Don't add a new border-radius value. Pick one of the four steps —
  `media` 8, `card` 12, `btn` 8, `chip` pill.
- Don't duplicate a token's value directly in a component; reference the
  variable.
- Don't regenerate a component's structure to apply this system — restyle
  the existing markup in place.

## Known judgment calls (from the handoff bundle)

1. **The old blue accent had no achromatic equivalent** — emphasis moved to
   value + form. Partly superseded: an accent exists again, at `#0496ff`
   since 25 November, scoped to structural marks. It was lime `#7fdd3c`
   before that, chosen against the screenshot corpus; the blue was taken by
   judgment over that measurement (§ Accent). Value + form still carry most
   of the emphasis. (This line said the accent was `#7fdd3c` until 19
   December, three weeks after it changed.)
2. **Hero emphasis phrase** — *historical as written.* The handoff's phrase
   was "AI products and workflows": blue, then a thin `border-strong`
   underline, on the reasoning that it should read as emphasis, not a link.
   The underlined phrase left with the input-first hero (`d3f4cea`, 10
   August). From 28 August the headline was "I'm Edwin, AI designer &
   builder making useful products and workflows.", its emphasis the aurora
   across "designer & builder" (`095a987`) — one span because it was one
   claim: the ampersand bound a unit, and highlighting half of it would have
   emphasised the ordinary half. **Since 25 November** the headline is "I'm
   Edwin, product builder making useful tools and workflows.", and the aurora
   moved to "product builder" — the same job, on the new role claim. "AI"
   left the line deliberately; the AI positioning lives in the site's form
   (PRODUCT.md § Positioning), not in this sentence. It is the one chromatic
   gesture in the system, argued under **Two chromatic colours arrived** and
   at `.aurora-word` in `app/globals.css`. The underline's argument still holds
   for any emphasis that is not chromatic: it must not read as a link.
3. **Status badges (In Progress / Live) used to both read as blue** — they
   became outline and filled/inverted, then were deleted outright with the
   Side of Desk pane. No status badge exists now.
4. **Photography under a neutral palette** — originally `grayscale(.15)`.
   Reversed: the screenshots now run unfiltered and are the page's colour.
5. **Empty/welcome-state copy** — reuses the verbatim hero subtitle; no
   separate welcome copy exists in the source content.

## Non-goals for this pass

Content, copy, links, and metadata are unchanged — this is an identity
layer only. Placeholder content that already existed in the codebase before
this migration (e.g. the "Sample prototype one/two" placeholders in
`side-of-desk.tsx`) is left verbatim; fixing it is a separate, tracked piece
of work.

*That piece of work closed by deletion:* the Side of Desk pane, its
placeholder cards and `side-of-desk.tsx` are gone (see **Chips** and **The
rail**), so the example this paragraph names no longer exists.
