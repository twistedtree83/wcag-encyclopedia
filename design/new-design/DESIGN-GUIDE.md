# WCAG Encyclopedia design guide: Swatch

This is the reference for building the new WCAG Encyclopedia design. It covers every token, component, page and rule, with a screenshot of each.

- **Working mockup:** `design/mockups/swatch/`. Open `index.html` through the mockups preview server at `http://localhost:4321/swatch/index.html`. Add `?tweaks` to open the tweak bar.
- **Source of truth for values:** the `:root` block at the top of `design/mockups/swatch/swatch.css`. If this guide and that file ever disagree, the file wins.
- **Screenshots:** `design/new-design/screenshots/`, in three folders: `pages`, `components` and `states`. Every page is captured in dark and light themes, at desktop width (1440px) and phone width (390px).

> **Do NOT include the tweak bar in the build.** The Tweaks button, its panel, `tweak.js` and the "tweak bar" styles at the end of `swatch.css` are a design tool for choosing values in the mockup. They are not part of the website. Take the token values from the `:root` block, and leave the tweak bar behind. See [section 13](#13-the-tweak-bar).

![Home page, dark theme](screenshots/pages/home-dark-desktop.png)

---

## Contents

1. [What the design is](#1-what-the-design-is)
2. [Rules the design never breaks](#2-rules-the-design-never-breaks)
3. [Colour](#3-colour)
4. [Typography](#4-typography)
5. [Layout and spacing](#5-layout-and-spacing)
6. [Shape, borders and depth](#6-shape-borders-and-depth)
7. [Motion](#7-motion)
8. [Components](#8-components)
9. [Pages](#9-pages)
10. [States](#10-states)
11. [Writing](#11-writing)
12. [Accessibility checklist for the build](#12-accessibility-checklist-for-the-build)
13. [The tweak bar](#13-the-tweak-bar)
14. [Token reference](#14-token-reference)
15. [Style switches (data attributes)](#15-style-switches-data-attributes)
16. [Hand-off notes](#16-hand-off-notes)
17. [Screenshot index](#17-screenshot-index)

---

## 1. What the design is

The site explains every Level A and AA success criterion of WCAG 2.2: 55 criteria, each in plain language, each shown broken and then fixed.

The Swatch direction is built around colour. The default page is a warm charcoal with three soft pastels: sky, sun and rose. The headline feature is the **colour check**, which shows two chosen colours used in a realistic layout, done well and done badly, with a live verdict against every contrast rule.

Character in one line: **friendly, confident, plainly useful**. Large rounded type, soft colour, generous space, and nothing decorative that gets in the way of reading.

The design has two themes:

| | Dark (default) | Light |
|---|---|---|
| Page | Charcoal `#2A2B2D` | Warm paper `#F4F3EF` |
| Panels | Near-black `#1A1C1C` | White |
| Text | Off-white `#F3F3F0` | Near-black `#1A1C1C` |
| Accents | Pastels used as fills, sky also as text | Pastels used as fills, dark teal `#1F5E7A` as text |

![Home page, light theme](screenshots/pages/home-light-desktop.png)

---

## 2. Rules the design never breaks

This is a site about accessibility, so its own design has to pass. These rules come before taste.

1. **Text contrast of 4.5 : 1 or more,** everywhere, in both themes. Large text (24px, or 18.66px bold) may go to 3 : 1, but the design does not rely on that.
2. **Control and graphic contrast of 3 : 1 or more.** Field borders, chip borders, focus rings, icons and the principle shapes must reach 3 : 1 against what is next to them (criterion 1.4.11).
3. **Colour never carries meaning alone.** Each principle has a colour and a shape. Pass and fail always show an icon (✓ or ✗) and a word. Links in body text are underlined.
4. **Focus is always visible.** A 3px outline in the focus colour, 3px offset, on every interactive element.
5. **Targets are at least 44 by 44px.** Chips, buttons, nav links, checkboxes with their labels, and the swap button all meet this.
6. **Broken examples cannot hurt anyone.**
   - Failing sample text is drawn with a CSS pseudo-element and hidden from assistive technology with `aria-hidden`.
   - Its badge describes it in words, for example "Badly · 2.05 : 1".
   - A screen reader hears the description, never the unreadable text.
7. **Nothing moves if you've asked it not to.** All transitions stop under `prefers-reduced-motion`, and the tweak bar's motion switch can turn hover movement off.
8. **Pages reflow to 390px without sideways scrolling.** Grids collapse to one column.
9. **One h1 per page, headings in order, landmarks on every page:** skip link, header, nav, main and footer.
10. **Live changes are announced.** The colour check's verdict, result counts in the index and the tweak bar's status line use polite live regions. Updates are delayed slightly so a screen reader isn't flooded while someone drags a picker.

Every page passes an automated axe scan against WCAG 2.0, 2.1 and 2.2 at Levels A and AA, plus axe's best-practice rules, in both themes at both widths. axe does not measure border contrast, so rule 2 is checked by the tweak bar's audit and by the table in [section 3](#3-colour).

---

## 3. Colour

### 3.1 Surfaces and text

| Token | Role | Dark | Light |
|---|---|---|---|
| `--bg` | Page background | `#2A2B2D` | `#F4F3EF` |
| `--deep` | Panels: colour check, filters, demo lab, stages | `#1A1C1C` | `#FFFFFF` |
| `--raise` | Raised surfaces, hover backgrounds | `#323336` | `#FFFFFF` |
| `--card-bg` | Cards (defaults to `--raise`) | `#323336` | `#FFFFFF` |
| `--ink` | Main text | `#F3F3F0` | `#1A1C1C` |
| `--ink-2` | Secondary text: ledes, captions, meta | `#C3C3BE` | `#4A4B4F` |
| `--line` | Dividers and decorative card edges (not controls) | `#4A4B4F` | `#D6D4CE` |
| `--line-2` | Borders of controls: fields, chips, outline buttons | `#8A8B90` | `#7A7A7E` |
| `--focus` | Focus ring | `#F8D17D` (sun) | `#1A1C1C` |
| `--exhibit` | Background of the Demo of the week exhibit | `#121313` | `#121313` |

### 3.2 Accents

| Token | Name | Value | Used for |
|---|---|---|---|
| `--a1` | Sky | `#9CCADE` | Perceivable, links and accent text (dark), "Fixed" labels, pass text (dark) |
| `--a2` | Sun | `#F8D17D` | Operable, primary buttons, "New in 2.2" tags, focus ring (dark), sliders |
| `--a3` | Rose | `#FFB3A9` | Understandable, "Broken" labels, error text (dark) |
| `--a4` | White / stone | `#FFFFFF` dark, `#E4E2DC` light | Robust |
| `--on-a` | Ink on accents | `#1A1C1C` | All text and shapes on pastel fills |
| `--a-ink` | Dark accent | `#1F5E7A` | Accent text, links and pass text in the light theme |
| `--err-text` | Error and fail text | `--a3` dark, `#A83226` light | "Fails when:", ✗ Fails |
| `--ok-text` | Pass text | `--a1` dark, `--a-ink` light | ✓ Passes |

Pastels are **fills**, never text, in the light theme. On white or paper they fall to about 1.5–2 : 1. In the dark theme sky and rose are bright enough to be used as text.

Four palettes are available in the tweak bar. Karma is the default.

| Palette | Accent 1 | Accent 2 | Accent 3 | Dark accent |
|---|---|---|---|---|
| Karma | `#9CCADE` | `#F8D17D` | `#FFB3A9` | `#1F5E7A` |
| Citrus | `#A8DDB5` | `#F6E27A` | `#FFB37A` | `#2F6B3A` |
| Mineral | `#B9C4E6` | `#E8C9A0` | `#A9C7B9` | `#34477E` |
| Berry | `#F2A7C3` | `#FFD59E` | `#A6D8E8` | `#8E2A55` |

### 3.3 Principle colours and shapes

Each principle has a colour **and** a shape, so the grouping survives greyscale and colour blindness. Use them together everywhere a principle is marked: index cards, filters, facts tables. The home page's principle cards pair the colour with the principle's number, set large, instead of the shape.

| Principle | Colour | Shape | Criteria |
|---|---|---|---|
| 1 Perceivable | Sky `--a1` | Square | 20 |
| 2 Operable | Sun `--a2` | Circle | 20 |
| 3 Understandable | Rose `--a3` | Triangle | 13 |
| 4 Robust | White/stone `--a4` | Diamond (a square rotated 45°) | 2 |

### 3.4 Measured contrast (default design)

| Pair | Needs | Dark | Light |
|---|---|---|---|
| Main text on page | 4.5 | 12.7 | 15.4 |
| Secondary text on page | 4.5 | 8.0 | 7.8 |
| Secondary text on panels | 4.5 | 9.7 | 8.7 |
| Secondary text on cards | 4.5 | 7.1 | 8.7 |
| Accent text on page | 4.5 | 8.0 | 6.4 |
| Error text on page | 4.5 | 8.3 | 6.0 |
| Error text on cards | 4.5 | 7.4 | 6.7 |
| Ink on sky / sun / rose | 4.5 | 9.7 / 11.7 / 10.0 | same |
| Ink on Robust card | 4.5 | 17.1 | 13.2 |
| Pledge panel text | 4.5 | 15.4 | 15.4 |
| Control borders on page | 3 | 4.2 | 3.8 |
| Control borders on panels | 3 | 5.0 | 4.3 |
| Control borders on cards | 3 | 3.7 | 4.3 |
| Focus ring on page | 3 | 9.7 | 15.4 |
| Focus ring on panels | 3 | 11.7 | 17.1 |
| Slider thumb and filled track (ink) on panels | 3 | 15.4 | 17.1 |
| Marker edge on cards | 3 | 3.7 | 4.3 |
| Marker edge on page | 3 | 4.2 | 3.8 |
| Marker edge on the filter panel | 3 | 5.0 | 4.3 |
| Marker edge on a pressed chip | 3 | 3.1 | 4.0 |
| Marker edge on the pledge panel | 3 | 3.1 | 4.0 |

The tightest pairs are the marker edge on a pressed chip and on the pledge panel in the dark theme, at 3.05 : 1. Don't darken `--line-2` (which `--mk-edge` aliases) or lighten `--chip-on-bg`, `--pledge-bg` or `--card-bg` without re-checking them. `--line-2` was `#6A6B70` in an earlier version, which failed at 2.4–2.7 : 1.

---

## 4. Typography

### 4.1 Fonts

| Role | Font | Weights loaded | Token |
|---|---|---|---|
| Headings, numbers, card titles, logo | **Figtree** | 400, 500, 600, 700, 800 | `--fh` |
| Body, labels, controls | **Onest** | 400, 500, 600, 700 | `--fb` |

The build self-hosts both (latin subset, `font-display: swap`; `docs/CONVENTIONS.md`). Figtree is a geometric sans with friendly rounded shapes and a strong heavy weight. Onest is a clear, open text face with generous spacing that reads well at small sizes.

The mockup also loads Gabarito, Golos Text, Bricolage Grotesque, Familjen Grotesk, Fraunces, Instrument Sans and Atkinson Hyperlegible so the tweak bar can switch between them. **The real build loads only Figtree and Onest.**

### 4.2 Scale

| Token | Used for | Value | Notes |
|---|---|---|---|
| `--h1` | Home headline | 96px | `max(48px, min(96px, 9vw))`, so it shrinks on narrow screens and never goes below half size |
| `--h1-sub` | Headline on other pages | 84px | `max(44px, min(84px, 7.5vw))` |
| `--h2` | Section headings | 64px | `max(36px, min(64px, 6vw))` |
| `--h3` | Card titles | 22px | Principle cards use 1.55×, rule cards 1.2× |
| `--num` | Big numbers: ratios, stats | 64px | Hero stats and the colour check score use 0.7× |
| `--lede` | Intro paragraphs | 20px | |
| `--body` | Body text | 18px | |
| `--small` | Meta, captions, chips, footer | 15px | Never below 13px anywhere |
| `--eye` | Eyebrow above headlines | 16px | |
| `--ts` | Multiplier on every size | 1 | Scales the whole system |

| Token | Value | Applies to |
|---|---|---|
| `--hw` | 800 | Display: h1, h2, big numbers, principle titles |
| `--hw2` | 700 | Titles: cards, h3, pager, pledge items |
| `--bw` | 400 | Body |
| `--btn-w` | 500 | Buttons |
| `--lh` | 1.6 | Body line height |
| `--hlh` | 1 | Heading line height (h1 0.98) |
| `--hls` | −0.02em | Heading letter spacing (h1 −0.025em) |

### 4.3 Type rules

- Line length is capped: ledes at 52ch, section intros at 56ch, criterion explanations at 54ch.
- Sentence case everywhere. The only capitals are on the "Broken" and "Fixed" stage labels, set at 14px with 0.04em tracking.
- The accent word in a headline (*everyone.*, *Will people read it?*) is in `--accent-text`, not italic.
- Numbers in ratios are always written `4.5 : 1`, with spaces, in big displays and inside sentences alike.

---

## 5. Layout and spacing

| Token | Value | What it controls |
|---|---|---|
| `--maxw` | 1240px | Content width |
| `--gut` | 56px | Side margins on desktop (20px under 900px) |
| `--sp` | 100px | Space above each section (×0.72 under 900px) |
| `--gap` | 18px | Gap between cards in every grid |
| `--pad` | 28px | Padding inside cards |

**Grids**

| Component | Desktop | Under 1100px | Under 900px |
|---|---|---|---|
| Home hero | Text 6 / colour check 5 | Stacked | Stacked |
| Done badly, done well | 3 columns | 2 | 1 |
| Principle cards | 4 | 2 | 1 |
| Index cards | 3 | 2 | 1 |
| Contrast rules, New in 2.2 | 3 | 2 (news) | 1 |
| Demo of the week | Info 5 / lab 7 | Stacked | Stacked |
| Criterion head | Text 7 / facts 4 | Stacked | Stacked |
| Broken and fixed | 2 | 2 | 1 |
| Footer | 2 / 1 / 1 / 1 | | Brand full width, then 2 columns |

**Breakpoints:** 1100px (four- and three-up grids drop to two) and 900px (phone layout).

**Section header pattern (`.bh`):** an h2 with a one-sentence intro, and an optional secondary button aligned to the bottom right. The button wraps underneath on narrow screens.

---

## 6. Shape, borders and depth

| Token | Value | Used on |
|---|---|---|
| `--rad` | 28px | Cards, panels, stages, principle cards. Tiles use 0.5×, preview 0.65×, index cards 0.8×, pledge 1.25× |
| `--rad-sm` | 12px | Fields, result boxes, the fix suggestion |
| `--rad-btn` | 999px | Buttons, nav pills (fully round) |
| `--rad-chip` | 999px | Chips, tags, stage labels |
| `--rad-badge` | 6px | Level badges (A, AA) |
| `--bwid` | 1.5px | Card, field and divider borders. Focus ring is always 3px |

**Depth:** flat by default. Cards are separated by surface colour, not shadow. The tweak bar offers a soft shadow (`0 12px 32px` at 16% black) and a hard offset (`6px 6px 0` in ink).

**Card style:** filled (default, `--card-bg`) or outlined (transparent with a `--line` border). In the light theme, cards always get a `--line` border, because white on paper is too subtle on its own.

---

## 7. Motion

| Token | Value | Behaviour |
|---|---|---|
| `--speed` | 0.15s | Hover and press |
| `--speed-state` | 0.3s | State changes in labs and stages, such as a verdict flip |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.3, 1)` | The easing for `--speed-state`: fast start, gentle stop |
| `--lift` | 4px | Buttons and index cards rise by this on hover; principle cards by 1.5× |

Motion only ever shows a change the reader caused, and never carries meaning on its own:

- **Only opacity, transform and colour animate.** Never width, height, position or layout. (One older transition predates this rule: the colour preview's greyscale filter.)
- **Hover and press use `--speed`.** Buttons return to rest when pressed.
- **State changes use `--speed-state` with `--ease-out`.** A lab or stage changing because the reader changed something.
- **A verdict flip settles.** The verdict line changes colour and its text scales from 0.94 back to 1 (`.settle`, keyframes `lab-settle`). No shake, no bounce, no overshoot. The first render never animates.
- **Every animated change ends in a readable state and a text verdict**, so missing the animation loses nothing.
- **Banned:** scroll-triggered entrances, parallax, page transitions, loops, and anything that runs without the reader causing it.
- The colour preview fades to greyscale over 0.2s when that option is checked.
- New work never transitions `filter`: the vision filter on labs and stages switches instantly.
- **`prefers-reduced-motion: reduce` and `data-motion="off"` make every change instant**: no transitions, no animations, no smooth scrolling. `data-motion="off"` also sets the lift to 0.

---

## 8. Components

Each component lists its tokens and behaviour. All screenshots are in `screenshots/components/`, in a `-dark` and a `-light` version.

### 8.1 Header and navigation

![Header](screenshots/components/header-nav-dark.png)

- Logo: three accent dots (sky, sun, rose) plus "WCAG Encyclopedia" in Figtree 700 at 20px.
- Nav links: Home, All criteria, Colour check, Blog, About. 17px Onest 500, 10px × 16px padding, 44px or more tall.
- Current page: `aria-current="page"`, shown as an ink pill (`--nav-on-bg` / `--nav-on-fg`). Two alternatives are available: an underline in the sun colour, and plain bold underlined text.
- Theme toggle: a small secondary button with a ☾ glyph and `aria-pressed`, labelled "Dark theme". It ends the row on wide screens.
- At 900px and below the header is two rows: the logo with the toggle beside it, then the links on one row (16px, 10px × 4px padding, at least 44px wide, no gaps; screens narrower than about 390px wrap them). The toggle shows "Dark" with " theme" kept for screen readers, so its name still holds its visible word. The header renders a toggle in each place and CSS shows one, so Tab meets it where it is drawn.
- Every page starts with a "Skip to content" link, styled like a primary button when focused.

### 8.2 Buttons

![Buttons](screenshots/components/buttons-dark.png)

| Variant | Class | Look |
|---|---|---|
| Primary | `.btn.p` | Sun fill, ink text. One per screen at most |
| Secondary | `.btn.o` | Transparent, 2px `--line-2` border, ink text |
| Small | `.btn.sm` | 44px tall, 18px padding, 15px text. Used in cards |

- Height `--btn-h` 55px, side padding `--btn-px` 24px, weight 500, fully round.
- Label: a verb and an object ("Browse all 55 criteria", "Try it in the colour check"). An arrow (→) may follow and is `aria-hidden`.
- Hover lifts by `--lift`; press returns to rest.

### 8.3 Home hero

![Hero](screenshots/components/hero-dark.png)

- Eyebrow "Web accessibility, explained".
- h1 "Build websites *everyone* can use".
- Lede: two sentences, what web accessibility is (its first use linked to the glossary) and what the site does. The WHO figure and what WCAG is sit in the "What is WCAG?" intro below, so on a 390x844 phone "Start here" is on the first screen.
- At 900px and below the hero's top padding drops to 8px above and inside the text block.
- Primary button "Start here", secondary button "Browse all 55 criteria".
- No colour check and no stats row: the first screen explains, and nothing on it measures (§9.1). The screenshot shows the earlier hero.
- No decorative lines. The dashed loop lines that sat behind it crossed the lede once the colour check left, so they were removed (§8.16).

### 8.4 Colour check (the signature component)

![Colour check](screenshots/components/colour-check-card-dark.png)

![Colour check, wide version on its own page](screenshots/components/colour-check-wide-dark.png)

Anatomy, top to bottom:

1. **Title and one-line instruction.** After "Try it in the colour check" on a pair card (§8.5), a link under the instruction leads back to that card: "← Back to “Pale grey on white”".
2. **Inputs:**
   - "Text colour" and "Background", each a fieldset with a legend, a native colour picker and a hex text field.
   - The hex field accepts 3- or 6-digit codes, with or without `#`.
   - A partly typed code is ignored until it is valid, and restored when the field loses focus. The field never sets `aria-invalid`.
   - Under each field a visible hint in `--ink-2`, "Hex code, 3 or 6 digits, such as #1A1C1C", says what it takes before the reader gets it wrong. The field names the hint as its description (`aria-describedby`). "such as #1A1C1C" never breaks, so where the field is narrow (1440, two fields side by side) the hint wraps before "such as" and the example is never on a line of its own. A note about a dropped part-typed code sits under the hint.
   - The native picker fills the frame's full height, so all of the cell that looks like the control is the control.
   - A round **swap** button between them has the label "Swap text and background colours".
   - **Focus:** the picker and the hex field each draw their own 3px `--focus` ring, inset inside the shared frame so the frame does not clip it. There is no ring on the frame round both, so a keyboard user can tell which of the two has focus. The ring sits on the frame's `--bg` (3 : 1 or more in both themes, in the token audit as "focus ring on the page"); on the picker a band of `--bg` separates it from the swatch, whatever colour the swatch is.
3. **Preview:** drawn entirely in the two chosen colours, so you see the pair in use and not as a swatch. It contains:
   - a 26px heading ("Opening hours")
   - a body sentence with an underlined link
   - an outlined button and an outlined field, both bordered in the text colour, which tests the 3 : 1 rule
   - small print at 14px

   The preview has a faint inner edge so a white background still reads as a box on a white card.

   A small "Preview" caption sits at its top left, in `--ink` on a `--bg` pill whatever the pair is, so a reader does not try to press the sample button or type in the sample field. The samples keep their styling and stay inert (plain elements, not controls).

   On Home the check leaves out what the ratio means (the scale and "Why the thresholds differ"): the fade lab just above it already shows it. The Colour check page and the criterion pages keep it.
4. **Score:** the ratio in Figtree 800, truncated (not rounded) to two decimals, so 4.499 shows as 4.49 and never falsely passes.
5. **Results:** four boxes, each with an icon, "Passes" or "Fails", the rule and the threshold:
   - Body text AA, 4.5 : 1 (1.4.3)
   - Large text AA, 3 : 1 (1.4.3)
   - Enhanced text AAA, 7 : 1 (1.4.6)
   - Borders, icons and controls AA, 3 : 1 (1.4.11)
6. **Fix suggestion:** appears when body text fails, and says what it passes for: "Closest text colour that passes for body text: #767676, 4.54 : 1".
   - It finds the closest colour of the same hue that reaches 4.5 : 1 by mixing towards black and towards white, and keeps the smaller change.
   - A button applies it, for example "Use #767676". The row goes once the pair passes, so pressing it moves focus to the text colour's hex field.
7. **Preview in greyscale** checkbox.
8. **Live verdict** for screen readers, announced half a second after the last change: "2.84 to 1. Fails for body text, large text, enhanced text, and borders, icons and controls." Swap names itself first ("Colours swapped. 11.74 to 1. …"), and is spoken again on a second press although the words are the same. Reset is announced by the lab shell, as in every lab: "Lab reset. 1.4.3 passes for body text." The starting pair and a pair loaded from the URL are not announced.
9. **Verdict line** under the lab names the threshold it judged: "1.4.3 fails for body text" on Home, the Colour check page, 1.4.3 (and unscoped on 1.4.1, which has no ratio of its own); "1.4.11 fails for borders, icons and controls" on 1.4.11. So a pair between 3 : 1 and 4.5 : 1 fails body text beside a tile that says large text passes, and the two do not contradict each other.

On the Colour check page the card is wide: inputs and results on the left, a large preview on the right. Quick-start chips above it load common pairs ("Ink on paper", "Grey on white", and so on). Each chip shows two overlapping dots.

### 8.5 Done badly, done well

![Pair card](screenshots/components/pair-card-dark.png)

![All six pairs](screenshots/components/pairs-grid-dark.png)

- Each card has a title naming the mistake, two tiles side by side (**badly** on the left, **well** on the right), one sentence of advice, and a "Try it in the colour check" button that loads the bad pair and moves focus to the text-colour field.
- The check then shows one link back to the card the pair came from (a later card replaces it). It brings the card into view and puts focus on that card's "Try it in the colour check", where the reader left.
- Each tile has a sample word ("Opening hours") in the pair's colours and a dark badge: "✗ Badly · 2.05 : 1" or "✓ Well · 6.48 : 1". A tile too narrow for the longest badge (a container query at 140px, as on a 390px phone) puts every ratio on a second line under the word and drops the dot, so the badly and well badges always take the same number of lines.
- The badly tile's sample text is a pseudo-element hidden from assistive technology. The badge carries the meaning and includes the hex codes for screen readers.
- The six pairs:

  | Pair | Badly | Well |
  |---|---|---|
  | Pale grey on white | `#B5B5B5` on `#FFFFFF` | `#5E5E5E` on `#FFFFFF` |
  | White on yellow | `#FFFFFF` on `#F8D17D` | `#1A1C1C` on `#F8D17D` |
  | Pastel link on white | `#9CCADE` on `#FFFFFF` | `#1F5E7A` on `#FFFFFF` |
  | Red on green | `#D0312D` on `#3A9A3A` | `#FFFFFF` on `#245A24` |
  | Muted text in dark mode | `#5A5B5F` on `#2A2B2D` | `#C3C3BE` on `#2A2B2D` |
  | Soft red error message | `#FF8A80` on `#FFFFFF` | `#A83226` on `#FFFFFF` |

### 8.6 Principle cards

![Principle cards](screenshots/components/principle-cards-dark.png)

- Four cards in the principle colours. Each is marked by its number, set large (1.5× `--num`) in ink in place of a shape, then the name (h3, 1.55× card-title size), a one-line idea, and an underlined count link ("20 criteria").
- The whole card is one link to the filtered index (`criteria.html?p=1` and so on).
- Minimum height `--pc-h` 340px (×0.68 on phones).
- The Robust card is white, so it gets a `--line` inner edge.
- A plain alternative (`data-princ="mono"`) shows the cards in the card colour with the numbers in ink.

### 8.7 Filters and chips

![Filters](screenshots/components/filters-dark.png)

- A panel in `--deep` holding:
  - a search field (labelled "Search criteria", hint "Try "focus", "1.4" or "captions"")
  - principle chips: All plus four, each with its shape marker
  - level chips: All, A, AA and "New in 2.2"
- Chips are toggle buttons with `aria-pressed`, at least 44px tall and fully round. Selected chips are ink-filled.
- Search matches the number, name, plain explanation and "fails when" text.
- A results line below ("Showing 6 of 55 criteria.") is a polite live region. The cards follow each keystroke, but the line waits 500 ms after the last change (the lab shell's delay), so typing a word is announced once. Home's idle line is the exception and is set at once.
- If nothing matches, a dashed box repeats the search and suggests what to try ("Nothing matches “zzzz”. Try a number such as 2.4, or a shorter word.") and holds the clear button, filled (`btn p`) so it stands apart from the outlined "Browse all 55 criteria" below. The message mentions filters only when a chip is set, and the button names only what is set: "Clear search", "Clear filters" or "Clear search and filters". It resets the search and every chip, brings the results back and moves focus to that panel's search field. While the count is 0 the results line also carries the hint, as screen-reader text, so the live region says what to try.
- The destination is named "All criteria" everywhere: the main nav, the breadcrumb, the footer, Home's section heading. Buttons to it say "Browse all 55 criteria".

### 8.8 Index cards

![Index cards](screenshots/components/index-cards-dark.png)

- The whole card is a link to the criterion page.
- Top row: shape marker, number, an optional "New in 2.2" tag, and the level badge on the right.
- Every shape marker has a 1.5px `--mk-edge` edge (`--line-2`), except on the "New in 2.2" cards, where the marker sits on its principle's own fill and is drawn in `--on-a` with no edge. The sky, sun and rose fills are under 3 : 1 on a white card, so the edge is what draws the shape; it is in the token audit at 3 : 1 on every surface a marker sits on. The triangle's edge is a triangular ring laid over its fill, since its clip-path would cut an inset edge off the slanted sides.
- Then the name (h3, 22px Figtree 700) and, at the bottom, "**Fails when:** …" with the label in `--err-text`. This line can be hidden with `data-failline="off"`.
- The principle name is in the link for screen readers but not shown, because the marker shows it.

### 8.9 Level badges and tags

- **A:** outline badge, `--ink-2` border, 12px Onest 700, 6px corners.
- **AA:** solid ink badge, which can be set to outline. "Level" is in the accessible name but hidden visually.
- **New in 2.2:** a sun pill.
- **Stage labels:** "✗ Broken" in rose and "✓ Fixed" in sky, as capitals.

### 8.10 Demo of the week

![Demo lab](screenshots/components/demo-lab-dark.png)

- On Home, the criterion sits above the lab, not beside it: on wide screens its meta and name on the left and the plain explanation on the right, stacked below 1100px. Side by side, its few lines left a tall empty column next to the lab.
- Below it, full width: a lab panel with:
  - an exhibit on `--exhibit` (sample heading and paragraph). The sample heading, "Opening hours", is drawn as a heading but is a paragraph, as in the colour check's preview, so a sample that fails on purpose is not among the page's headings.
  - a labelled "Fade the text" slider, described for screen readers. The label holds only the name; the value ("18% faded") is shown beside it, hidden from assistive technology, and reaches it through the slider's value text alone, so the name does not change as it moves. The thumb and filled track take `--ink` as their accent colour (3 : 1 or more on the panel in both themes, in the token audit).
  - the live ratio
  - a scale bar on a log scale with ticks at 3, 4.5, 7 and 21
  - "Why the thresholds differ", a disclosure whose summary has a chevron: it points right when closed and turns down when open
  - three pass/fail boxes
- Moving the slider really does fade the exhibit text. That is the lesson, and it's under the user's control.

### 8.11 Three contrast criteria: the threshold cards

![Contrast rules](screenshots/components/contrast-rules-dark.png)

![Learn cards](screenshots/components/learn-cards-dark.png)

One section on the colour check page, headed "Three contrast criteria": the 1 : 1 to 21 : 1 scale in its intro, which says the three criteria set four thresholds, then one card per criterion, in this order: Body text 4.5 : 1 (1.4.3, with large text's 3 : 1 in its sentence), Enhanced text 7 : 1 (1.4.6), Borders, icons and controls 3 : 1 (1.4.11). Each has its criterion and level, the ratio at `--num`, a bar showing the ratio out of 21, and a sentence or two.

A threshold has one name everywhere: body text, large text, enhanced text, and borders, icons and controls. The names live in the thresholds table the labs share (`src/labs/shared/thresholds.ts`), and the result tiles, these cards and every spoken result read them from it. Ratios are written with spaces, "4.5 : 1", in all copy. The bars are decorative and the numbers carry the meaning. The earlier separate "what the numbers mean" cards (second screenshot) repeated them and are gone.

### 8.12 New in 2.2

![New in 2.2](screenshots/components/new-in-2-2-dark.png)

Six link cards, each in its own criterion's principle colour (sky, sun, rose or white, as the principle cards), with that principle's marker in ink (`--on-a`) above the number, so the principle is never carried by hue alone. The link names the principle for screen readers after the number. Each has the number in Figtree 800 at 30px, the name, and "Level X." followed by "Fails when:" and the fail caption, as on an index card. Ink on each accent is in the token contrast audit (§3.4).

### 8.13 Pledge panel

![Pledge](screenshots/components/pledge-dark.png)

- An inverted panel: light in the dark theme, dark in the light theme.
- The heading "This site meets the criteria it explains.", a paragraph, and four commitments, each marked with the same neutral tick in the panel's ink (the principle shapes mean a principle, and these carry none):
  - checked on every release
  - keyboard first
  - fail examples are labelled
  - motion is optional

### 8.14 Criterion page parts

![Criterion head](screenshots/components/criterion-head-dark.png)

![Broken and fixed](screenshots/components/broken-fixed-dark.png)

![Pager](screenshots/components/pager-dark.png)

- **Breadcrumb:** Home / All criteria / *current*, in a labelled nav, with the current item marked `aria-current="page"`.
- **Head:**
  - meta line: marker, number, principle, level and an optional New tag
  - h1 with the criterion name
  - the plain explanation at lede size
- **Facts card:** principle, guideline, level, "In WCAG since" (2.0, 2.1 or 2.2) and number.
- **Broken, then fixed:** two stages. Each has a label, the criterion's fail or pass caption as a large quote, and a note marking where the live demo mounts. Rose and sky inner edges in dark; neutral edges in light.
- **Try it with your own colours:** the colour check, shown only on contrast-related criteria (1.4.1, 1.4.3, 1.4.11).
- **See also:** two or three index cards the record names, each saying why to read that criterion next in place of its "fails when" line.
- **Pager:** previous and next criteria in number order.

### 8.15 Footer

![Footer](screenshots/components/footer-dark.png)

Logo and a one-line description, then three link columns: Principles, Tools (Colour check, All criteria, New in 2.2, Glossary, Blog) and About. The columns sit in a navigation landmark labelled "Footer". 15px text in `--ink-2`, links underline on hover, and the top border is `--line`.

### 8.16 Dashed loop lines

Removed. Home's hero was the last place they were drawn, and there they crossed the lede. The `--loop` colour went with them. Any later decoration must not cross text: Home's e2e checks that no decorative line overlaps text at 390, 1440 and 1920.

---

## 9. Pages

### 9.1 Home (`index.html`)

Sections, in order:

Written for the newcomer (ADR 0008): the first screen explains, and nothing on it measures.

1. Hero: eyebrow "Web accessibility, explained", h1 "Build websites everyone can use", a two-sentence lede that says what web accessibility is and what the site does, and buttons to Start here and All criteria. No colour check.
2. What is WCAG?: an intro with the WHO figure (about one in six people worldwide) linked to its fact sheet and what WCAG is, then four cards. What a success criterion is; Levels A, AA and AAA; why AA is the usual target; why laws point to WCAG.
3. Start here: the learning path's six criteria in path order, each with a line on what it teaches. The step number has a fixed width (3em, tabular figures), so the titles beside it share a left edge. Under the line, in `--small` 600 `--ink-2` tabular figures, the step's reading time ("4 min"; screen readers hear "About 4 minutes to read."), worked out at build time from the words of the criterion's record (`readingMinutes`, 200 words a minute, rounded up). Beside it, once this browser has opened that step's page, "✓ Read" in 700 `--ink` (heard as "You have read this step."): a tick and a word, never colour alone. The list of steps read lives in localStorage only (`src/site/pathProgress.ts`), so the server writes every card unread and the mark lands after hydration in a slot of fixed height, so no card moves.
4. Four principles: each card says who the principle helps.
5. Try it: fade the text
6. Done badly, done well, with the colour check above the pairs it loads
7. All criteria: the filter panel, then "Browse all 55 criteria". No index cards until the reader types a search or presses a chip; until then the results line reads "Search, or pick a principle or level, to list criteria.", so the empty space is explained and a clear back to it is announced. Then every match shows, with the "Showing N of 55 criteria." line. The state stays on the page (not in the URL), and "Browse all" always opens the unfiltered All criteria page.
8. New in 2.2
9. The pledge

Every count comes from the corpus. The three contrast thresholds are on the colour check page (§9.2). The screenshots below show the earlier order.

| Dark | Light | Phone |
|---|---|---|
| ![](screenshots/pages/home-dark-desktop.png) | ![](screenshots/pages/home-light-desktop.png) | ![](screenshots/pages/home-dark-phone.png) |

### 9.2 Colour check (`contrast.html`)

Sections, in order:

1. Page head with eyebrow, h1 "Colour check. *Will people read it?*", a lede that says what contrast and a contrast ratio are and which criteria set the minimum, and the preset chips
2. The wide colour check
3. Done badly, done well
4. Three contrast criteria: the scale, then one card per criterion, 1.4.3, 1.4.6 (AAA, not in the index) and 1.4.11, each with its threshold's ratio (§8.11)
5. What a ratio can't tell you: thin fonts, text over images, states, and colour as the only signal

URL parameters `?fg=` and `?bg=` preload a pair.

| Dark | Light | Phone |
|---|---|---|
| ![](screenshots/pages/colour-check-dark-desktop.png) | ![](screenshots/pages/colour-check-light-desktop.png) | ![](screenshots/pages/colour-check-dark-phone.png) |

### 9.3 All criteria (`criteria.html`)

- Page head with eyebrow "Search and filter", h1 "All 55 criteria" and a lede that says what WCAG, a success criterion and a level are before the cards, plus a "How they split by principle" chart on the right with a line on what a principle is and a marker, name, count and bar for each principle.
- Then the full filterable index.
- URL parameters: `?p=1` to `?p=4` for a principle, `?q=` for a search, and `?new` for criteria new in 2.2.

| Dark | Light | Phone |
|---|---|---|
| ![](screenshots/pages/all-criteria-dark-desktop.png) | ![](screenshots/pages/all-criteria-light-desktop.png) | ![](screenshots/pages/all-criteria-dark-phone.png) |

### 9.4 Criterion (`criterion.html?c=1.4.3`)

The page parts are listed in [8.14](#814-criterion-page-parts). Screenshots show 1.4.3, which includes the colour check, and 2.4.11, which is new in 2.2 and has no colour check.

| 1.4.3 dark | 1.4.3 light | 2.4.11 dark | Phone |
|---|---|---|---|
| ![](screenshots/pages/criterion-1-4-3-dark-desktop.png) | ![](screenshots/pages/criterion-1-4-3-light-desktop.png) | ![](screenshots/pages/criterion-2-4-11-dark-desktop.png) | ![](screenshots/pages/criterion-1-4-3-dark-phone.png) |

---

## 10. States

| State | Screenshot |
|---|---|
| Colour check failing, with fix suggestion | ![](screenshots/states/colour-check-failing-with-fix.png) |
| Preview in greyscale | ![](screenshots/states/colour-check-greyscale.png) |
| Focus ring on the logo link | ![](screenshots/states/focus-ring-nav.png) |
| Focus ring on the primary button | ![](screenshots/states/focus-ring-button.png) |
| Index filtered to Operable | ![](screenshots/states/index-filtered-operable.png) |
| Index with no results | ![](screenshots/states/index-no-results.png) |
| Demo of the week faded until it fails | ![](screenshots/states/demo-lab-failing.png) |

---

## 11. Writing

- **Plain language.** Explain each criterion in a sentence a non-specialist understands. Say what goes wrong ("Fails when:") before the rule.
- **British spelling:** colour, recognise, centre.
- **Sentence case** for headings, buttons and labels.
- **Buttons are a verb and an object:** "Browse all 55 criteria", "Open the full colour check", "Use #767676".
- **Numbers carry their unit:** "4.5 : 1", "24px", "55 criteria".
- **Never rely on position or colour in instructions.** Write "the Text colour field", not "the box on the left".
- **Broken examples are described, not just shown.** Every failing exhibit has a text description of what is wrong.
- **Name it the first time.** The first time a page uses a term or a number, say what it means there ("4.5 : 1, the contrast body text needs"), not on a later page. Every interactive part says what to do with it and what its result means.
- Criterion names, numbers, plain explanations and fail and pass captions come from the corpus generated from `src/criteria/*.tsx`. Don't retype them into components.

---

## 12. Accessibility checklist for the build

Check each item on every new page or component:

- [ ] Skip link to `#main`; landmarks for header, nav (labelled "Main"), main and footer; one h1; headings in order.
- [ ] All text meets 4.5 : 1 and controls meet 3 : 1 in **both** themes. Run the tweak bar audit, or the table in 3.4.
- [ ] Focus visible on every interactive element (3px `--focus` outline, 3px offset). Nothing removes outlines without replacing them.
- [ ] Targets at least 44 × 44px.
- [ ] Toggle buttons use `aria-pressed`. Expanding controls use `aria-expanded` and `aria-controls`.
- [ ] Results, verdicts and status messages update a polite live region and don't steal focus.
- [ ] Colour inputs have visible labels (a fieldset legend) and accessible names for both the picker and the hex field.
- [ ] Failing examples are `aria-hidden` and have a text equivalent.
- [ ] Decorative SVGs are `aria-hidden`. Meaningful SVGs have a title or label.
- [ ] Works at 390px wide with no sideways scrolling, and at 200% and 400% zoom.
- [ ] Reduced motion stops every transition.
- [ ] axe scan with WCAG 2.0, 2.1 and 2.2 A and AA plus best-practice rules shows 0 violations. The repository's deploy is already gated on this.

---

## 13. The tweak bar

> **Do NOT include the tweak bar in the build.** It exists only in the mockup, for choosing values. Do not ship:
> - the Tweaks button or panel
> - `tweak.js`
> - the `.tw-*` styles
> - the `swatch-tweaks-v2` storage
> - the `?tweaks` URL parameter
>
> The build gets the chosen values through **Copy CSS** or the `:root` block in `swatch.css`, and nothing else from this section.

The tweak bar is a design tool built into the mockup. Open it with the **Tweaks** button at the bottom right, or add `?tweaks` to any page URL.

![Tweak bar](screenshots/states/tweak-bar-open.png)

**Groups:**
- Theme and palette
- Page colours
- Accent colours
- Headings
- Body text
- Layout and spacing
- Corners and borders
- Buttons
- Navigation
- Cards and panels
- Principle cards
- Filters, chips and badges
- Colour check and demos
- Pledge panel and footer
- Motion

Each group has its own reset button.

**Pick element:** choose it, then click anything on the page. The panel opens that element's group. A label follows the pointer naming the element. Press Escape to stop.

![Pick element](screenshots/states/tweak-bar-pick-element.png)

**Does it still pass?** checks 18 colour pairings against the contrast rules live, including control borders on page, panels and cards, and counts any problems.

![Contrast audit](screenshots/states/tweak-bar-contrast-audit.png)

**Export:**
- **Copy CSS** gives a `:root{…}` block of all token values, plus the style switches to set on `<html>`. Paste it over the `:root` block in `swatch.css`, or into the build's token file.
- **Copy settings** and **Paste settings** move a set of tweaks between browsers, or into a chat.
- **Reset all** returns to the design in this guide.

Settings are saved in the browser (`localStorage`, key `swatch-tweaks-v2`) and carry across pages.

![Headings group](screenshots/states/tweak-bar-headings-group.png)

---

## 14. Token reference

Default (dark) values. Light-theme overrides are in [section 3](#3-colour).

| Group | Token | Default |
|---|---|---|
| Colour | `--bg` `--deep` `--raise` | `#2A2B2D` `#1A1C1C` `#323336` |
| | `--ink` `--ink-2` | `#F3F3F0` `#C3C3BE` |
| | `--line` `--line-2` | `#4A4B4F` `#8A8B90` |
| | `--a1` `--a2` `--a3` `--a4` | `#9CCADE` `#F8D17D` `#FFB3A9` `#FFFFFF` |
| | `--a-ink` `--on-a` | `#1F5E7A` `#1A1C1C` |
| | `--accent-text` `--err-text` `--ok-text` `--focus` | `var(--a1)` `var(--a3)` `var(--a1)` `var(--a2)` |
| | `--exhibit` `--pledge-bg` `--pledge-fg` `--foot-bg` | `#121313` `#F3F3F0` `#1A1C1C` `transparent` |
| Type | `--fh` `--fb` | `"Figtree"` `"Onest"` |
| | `--hw` `--hw2` `--bw` `--ts` | `800` `700` `400` `1` |
| | `--h1` `--h1-sub` `--h2` `--h3` `--num` | `96px` `84px` `64px` `22px` `64px` |
| | `--lede` `--body` `--small` `--eye` | `20px` `18px` `15px` `16px` |
| | `--lh` `--hlh` `--hls` | `1.6` `1` `-.02em` |
| Layout | `--maxw` `--gut` `--sp` | `1240px` `56px` `100px` |
| | `--gap` `--pad` | `18px` `28px` |
| Shape | `--rad` `--rad-sm` `--rad-btn` `--rad-chip` `--rad-badge` | `28px` `12px` `999px` `999px` `6px` |
| | `--bwid` | `1.5px` |
| Buttons | `--btn-h` `--btn-px` `--btn-w` | `55px` `24px` `500` |
| | `--btn-bg` `--btn-fg` `--btn2-line` | `var(--a2)` `var(--on-a)` `var(--line-2)` |
| Navigation | `--nav-on-bg` `--nav-on-fg` `--nav-gap` | `var(--ink)` `var(--bg)` `6px` |
| Cards | `--card-bg` `--lift` `--pc-h` `--prev-pad` | `var(--raise)` `4px` `340px` `24px` |
| Markers | `--mk-edge` | `var(--line-2)` |
| Chips and badges | `--chip-on-bg` `--chip-on-fg` `--badge-bg` `--badge-fg` | `var(--ink)` `var(--bg)` `var(--ink)` `var(--bg)` |
| Motion | `--speed` | `.15s` |

---

## 15. Style switches (data attributes)

Set on `<html>`. The defaults are listed first.

| Attribute | Values | Effect |
|---|---|---|
| `data-theme` | `dark`, `light` | Swaps the colour set |
| `data-nav` | `pill`, `underline`, `plain` | How the current nav item is marked |
| `data-cards` | `filled`, `outline` | Card surfaces |
| `data-shadow` | `none`, `soft`, `hard` | Shadow on cards and panels |
| `data-hero` | `split`, `stacked` | Home hero layout |
| `data-motion` | `on`, `off` | Hover movement and transitions |
| `data-eyebrow` | `normal`, `caps` | Eyebrow in sentence case or spaced capitals |
| `data-badges` | `solid`, `outline` | Level AA badge |
| `data-princ` | `colour`, `mono` | Principle cards in accent colours or plain |
| `data-failline` | `on`, `off` | "Fails when" line on index cards |

---

## 16. Hand-off notes

**Files in the mockup (`design/mockups/swatch/`)**

| File | What it is |
|---|---|
| `swatch.css` | Every token and component style. The tweak bar's own styles are at the end, marked "never tweaked". |
| `site.js` | Shared code: colour maths (relative luminance, ratio, nearest passing colour), data loading, header and footer, the colour check, the pairs and the index. |
| `tweak.js` | The tweak bar. **Do not include in the build.** |
| `index.html`, `contrast.html`, `criteria.html`, `criterion.html` | The four page templates. |
| `../corpus.js` | Criterion data generated from `src/criteria/*.tsx`, as `[number, name, level, plain, failCaption, passCaption]`. |

**For the real build**

- **Do NOT include the tweak bar.** Leave out:
  - `tweak.js`
  - the `.tw-*` rules at the end of `swatch.css`, under "tweak bar (fixed design, never tweaked)"
  - the `tweak.js` script tag on each page
  - the Tweaks button
- Load only Figtree (400–800) and Onest (400–700).
- Keep the colour maths exactly as written in `site.js`:
  - WCAG relative luminance with the 0.03928 threshold
  - ratios truncated, not rounded
  - nearest pass found by mixing towards black and towards white
- The colour check's verdict announcement is delayed by 500ms on purpose. Don't remove the delay.
- The theme should follow `prefers-color-scheme` on first visit, then remember the user's choice. The mockup defaults to dark.
- The "Broken" and "Fixed" stages on criterion pages are where the existing demo components from `src/criteria/` mount.

**Placeholders and gaps**

- The About, Accessibility statement and Source code links don't go anywhere yet.
- There is no search results page. Search filters the index in place.
- There is no theme toggle outside the tweak bar. The build needs a visible, labelled one.
- Text over images is not used anywhere. If photography is added, it needs a solid backing behind any text.

---

## 17. Screenshot index

All paths are relative to `design/new-design/screenshots/`.

**pages/:** each page in `dark` and `light`, at `desktop` (1440px) and `phone` (390px), named `<page>-<theme>-<width>.png`:
- `home`
- `colour-check`
- `all-criteria`
- `criterion-1-4-3`
- `criterion-2-4-11`

**components/:** each in `-dark.png` and `-light.png`:
- `header-nav`
- `hero`
- `buttons`
- `colour-check-card`
- `colour-check-wide`
- `preset-chips`
- `pair-card`
- `pairs-grid`
- `principle-cards`
- `filters`
- `index-cards`
- `demo-lab`
- `contrast-rules`
- `learn-cards`
- `new-in-2-2`
- `pledge`
- `criterion-head`
- `broken-fixed`
- `pager`
- `criteria-head`
- `footer`

**states/:**
- `colour-check-failing-with-fix`
- `colour-check-greyscale`
- `focus-ring-nav`
- `focus-ring-button`
- `index-filtered-operable`
- `index-no-results`
- `demo-lab-failing`
- `tweak-bar-open`
- `tweak-bar-pick-element`
- `tweak-bar-headings-group`
- `tweak-bar-contrast-audit`
