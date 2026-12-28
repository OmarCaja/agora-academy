---
name: Ágora Academy
description: One ink on squared paper, or chalk on slate. The marks a student makes on paper are the interface.
colors:
  paper: "#f4f4f4"
  paper-shade: "#e8e8e8"
  paper-raised: "#fdfdfd"
  squares: "#e2e2e2"
  ink: "#1f1f1f"
  ink-muted: "#5a5a5a"
  slate: "#161616"
  slate-shade: "#202020"
  slate-raised: "#262626"
  chalk: "#f2f2f2"
  chalk-muted: "#a8a8a8"
typography:
  display:
    fontFamily: "Gabarito Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.7rem, 1.7rem + 4.4vw, 5.25rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Gabarito Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.3rem, 1.8rem + 2.4vw, 3.75rem)"
    fontWeight: 700
    lineHeight: 1.02
  title:
    fontFamily: "Gabarito Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 1.45rem + 1.1vw, 2.4rem)"
    fontWeight: 700
    lineHeight: 1.12
  body:
    fontFamily: "Atkinson Hyperlegible Next Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  control: "8px"
---

# Design System: Ágora Academy

Tokens and shared classes live in `src/styles/global.css`, which is the source of truth for values.

## The idea

Maths is done on two surfaces: the squared notebook and the blackboard. They are the two themes, each in a single ink: near-black on light grey paper, near-white on slate. There is no other hue. The one exception is the concept map, where colour tells blocks of topics apart. Every token has a counterpart in the other theme.

It is a sober notebook, not a cartoon one: no drawn pencils, spirals, tape, handwriting fonts or torn edges. The audience includes sixteen-year-olds.

## What each mark means

With one ink, fill, line and weight do the work. Each mark has a job.

| Mark | Token | Means |
|---|---|---|
| Solid ink, or an underline | `--accent` | You can press it: buttons, links |
| Grey highlighter | `--marker` | Definitions, and "you are here" (nav, contents, open course) |
| Ink frame | `--accent` border | The formula of a theorem: the result to remember |
| Squares | `--grid` | The plane of the interactive figures, never behind reading text |

## Type

- **Gabarito** for headings, buttons and navigation.
- **Atkinson Hyperlegible Next** for everything that is read. It keeps 1, l, I, 0 and O apart (the zero is slashed), which matters next to formulas.
- KaTeX is the third voice and is left alone.
- Sentence case everywhere: no capitals for titles or labels. `.meta-label` is small and muted, not uppercase.

## Layout

- One shell of 1200px. Document pages (`.doc`) put the search and contents in a sticky 264px column from 1000px; on phones the contents fold into one row.
- The kind of a theory card (Definición, Teorema...) goes after its title, small and muted, on the web and in the books. The text uses the full column: no empty margin on its left.
- Lists are ruled rows on the page, not cards. A box is only for a control, a formula, the map and the figure's readout.
- `--radius` (8px) is for controls and those boxes. No shadows or gradients. Frosted glass (`--glass`, `--glass-raised`, `--glass-blur`) is only for the two things that float over the page: the bar and the search dialog, whose corners are 16px.
- Nothing scrolls sideways at 320px except long formulas, inside their own box.

## Motion

Motion is the marks being made. It has six jobs and nothing else moves:

- **The entrance** (only one on the site): the tangent of the hero rolls along the curve, drawing it and leaving a trace at every step. After that the point glides to wherever the reader takes it.
- **The highlighter** is drawn from left to right (`.stroke`) when something becomes current: the section in the bar and the contents, an open course, and the card a search result or the map leads to.
- **Page changes:** the old page leaves in 0.12s and the new one settles in. The bar stays still. If the clicked link holds the title of the page it opens, the text travels to that heading (`scripts/animations.js`).
- **Figures:** in the theory cards (`MathFigure.astro`) the marks glide to where the reader puts the slider or drags the point. They never move on their own.
- **Opening:** `<details>` unfold (solutions too), the phone menu comes down from under the bar, the map panel rises, the search dialog settles in. Closing is as quick or quicker.
- **Pressing:** buttons give a little under the finger.

The theme changes in one even crossfade of the whole page. Two durations: `--transition` (0.18s, hover and colour) and `--transition-slow` (0.32s, things that open or travel), both with `--ease`. No scroll reveals, hover lifts, loops or bounces. `prefers-reduced-motion` removes all of it, and what a browser can't animate simply happens at once.

## Rules

- No new hues in the interface. If something needs to stand out, use the marks above.
- Reuse `.btn`, `.field`, `.link`, `.marker` and the list components before writing a style.
- Touch targets are 44px or close to it, and focus is always visible.
- No em-dashes or en-dashes in visible strings, no arrows after link text, no eyebrows above headings.
- Do not invent photos, prices, staff, testimonials, results or fixed opening hours.
- Printing is a real use: print styles force ink on paper, hide the navigation and never split a formula or graph across sheets.
- Graph PNGs and the PDFs stay in black ink. In the dark theme, graphs keep a white sheet.
