---
name: report
description: Report results back to the user as a dense HTML page styled like T3 Code's inline visual replies, shown right in the thread when running inside T3 Code (html_render) and as a standalone file otherwise. Use whenever the result is more than a few sentences of chat — investigation or debugging findings, benchmark and performance results, test or audit results, comparisons between options, status of a multi-step task, research summaries, a review of a branch — or when the user asks for a report, write-up, summary page, or "show me the results".
---

# Report

One self-contained HTML page that reads like an engineer's dashboard, not a generated web page. It is built on T3 Code's own theme variables, so inside T3 it takes on the reader's live theme (light, dark, custom palettes, their fonts) and sits in the thread like part of the app. Outside T3 the same file falls back to T3's default palette.

A two-sentence answer stays in chat. Use a page when the result has numbers, a comparison, several findings, or evidence the user will want to scan.

## Where it goes

- **Inside T3 Code** (the `html_preview` and `html_render` tools exist): the page appears inline in the thread, above your reply. Write it to `~/reports/YYYY-MM-DD-<slug>.html`, check it with `html_preview` (`path`, default width 728; again with `width: 390` for phones), fix what you see, then publish with `html_render` (`path`, a short `title`, `height` = the `contentHeight` from the 728 preview). Your chat reply then adds only what the page doesn't say: don't announce or summarize the page.
  - **Publish only a clean preview.** Besides the screenshot, `html_preview` returns `consoleMessages` and `missingImages`. Any `error` message or any missing image is a defect: fix it and preview again. A script error usually means a chart silently didn't draw, even when the screenshot looks plausible.
- **Anywhere else**: write the same file, run `render.sh <file.html>`, read the dark PNG (and the light one if you touched colors), fix, re-render. Hand back the path and a 2–3 line summary.

## Files

- `template.html`: the starting point for every report. Theme fallbacks, base styles, every component's CSS, and the `lineChart()` helper, with an empty `<main>`. Copy it, write `<main>` for this content, and put chart calls after `lineChart()` but before the `data-height` line, which must run last because `render.sh` reads it.
- `example.html`: one finished report (a latency regression) built from the template. Open it only to see how a component's markup looks. Don't copy its arrangement: it fits a regression investigation, not every report. Its `<style>` and scripts are a copy of the template's, so a change to one belongs in both.
- `render.sh <file.html>`: dark and light PNGs at 2x and T3's desktop column width (744px with gutter), via headless Chrome.

## Rules the frame imposes

These come from T3's `html_render` contract. Breaking them is what makes a page look pasted-in instead of native.

- **No page chrome.** Leave `html`, `body`, and `main` with no background, border, outer card, banner, or side padding. The page sits on the thread background; T3 adds an 8px gutter. The template's `:where(html)` rule only fills in for standalone files.
- **Width is the reply column**: 728px on desktop, about 360px on phones. Use fluid widths; the template collapses `.cols` and `.grid` below 560px with a container query. `main` is capped at 728px and centered, so the page keeps that width in a full browser window or T3's fullscreen view. Keep the cap even for wide tables; give the table its own horizontal scroll instead.
- **Height comes from content.** No `vh` units, no `height: 100%` on html or body (T3 rejects or loops on them). Give charts fixed pixel heights.
- **Theme variables, never fixed colors.** Only the names T3 injects. For data and text: `--background --foreground --card --border --muted-foreground --code-background --success(-foreground) --destructive(-foreground,-surface) --warning(-foreground,-surface) --info(-foreground) --chart-1…6 --radius --font-sans --font-mono`. For controls (tabs, toggles, buttons, a filter input): `--primary(-foreground)` for the selected or main action, `--secondary(-foreground)` for the rest, `--accent-surface(-foreground)` for hover, `--input` for field borders, `--popover(-foreground)` for floating panels and tooltips, `--ring` for focus (the template's base rule already draws it). Anything else (`--track`, `--base`, `--rest`, surfaces) is derived from those with `color-mix`, as in the template. Don't redefine the T3 names outside the `:where(:root)` fallback block, or the reader's theme stops applying.
- **Self-contained.** Inline `<style>` and `<script>`, no web fonts, no CDN chart library unless the chart truly needs one.

## Images

Screenshots are often the best evidence for UI work: before/after pairs, a collage of states, a broken render next to the fix.

- **Reference local files by absolute path** in `<img src="/abs/path.png">`. T3 inlines them at publish, so the report stays intact if the files later move. This only works in threads with Full access; otherwise `html_render` refuses and you embed each image as a `data:` URI instead (`base64 -w0 file.png`). Standalone files need `file://` paths or `data:` URIs.
- **Limits**: 10 MB per image, 25 MB for the whole page after inlining. Resize or crop big screenshots first.
- **Clicking an image opens T3's image viewer**, with every image on the page as a gallery. Don't wrap images in links or buttons, which turns that off. Give each image an `alt` that names what it shows: the viewer uses it as the caption.
- **Layout**: a fixed-height grid (`display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))`) with `object-fit: cover` for collages; two equal columns for a before/after pair, labeled above each image, collapsing to one column on phones. Images get `calc(var(--radius) - 4px)` corners and a 1px `--border`, nothing else.

## Workflow

1. **Decide what the reader must leave with.** Title is the outcome, not the topic: "Checkout p95 regression — root cause and fix", not "Performance Analysis". If you can't state the outcome yet, the work isn't finished.
2. **Lay it out for how the reader will use it**: compare side by side, follow a sequence, check a verdict, scan a list. The components below are a vocabulary, not a checklist. Build new ones in the same style when nothing fits (a spec sheet with one column per option, a timeline, a diff, a matrix). Use a chart only when comparing magnitudes is the point.
3. **Use real values**, never placeholders or rounded guesses. Bar widths are `value / scale_max * 100%` with one stated scale per panel.
4. **Check it** (`html_preview` or `render.sh`): overlapping labels, wrapped numbers, empty space, bars that don't match their numbers, the phone layout. Fix and check again.
5. **Hand back** as described in "Where it goes".

## Components the Template Has

| Content | Component | Class |
|---|---|---|
| What, where, which revision, which data | Title, then a mono meta line under it | `.head` |
| 2–4 numbers that answer the question | Stat tiles: uppercase label, 22px value, mono detail | `.grid > .card.kpi` |
| Before vs. after, A vs. B | Paired bars: neutral baseline over colored result, delta pill, mono values, footnote with spread | `.cmp` |
| A value over time or across steps | Line chart, direct end labels, event notes, hover readout, redraws on resize | `lineChart()` |
| Usage against a limit, part of a whole | Meter: filled part plus neutral remainder | `.meter` |
| Several metrics with a change each | Key-value rows: muted label, mono `a → b`, pill | `.kv` |
| Findings, causes, risks, options | Railed items: 3px rail in the item's color, title, mono result right, muted body | `.item` |
| More than ~6 rows of numbers | Table: text left, mono numbers right, hairline rows | `table.data` |
| Proof from code, logs, config | Evidence block: path header, excerpt, key line highlighted | `.evidence` |
| How it was checked | Footer outside the cards: method, then checks in mono | `.foot` |

Two reports on different subjects should usually look different. What stays the same is the style.

## Color is data

- Each entity (endpoint, option, model, device) gets one series color, `--chart-1` to `--chart-6`, and keeps it in every chart, rail, and legend on the page. `--chart-1` is the reader's accent color, so give it the main subject.
- The baseline or "before" is always neutral (`--base`), never a hue.
- `--success`, `--destructive`, `--warning` (and their `-foreground` for text) are for judgments only: deltas, pills, severity rails, KPI values. Green means better in the direction that matters; a latency drop is green.
- `--chart-3` is amber and reads as `--warning`. Skip it as a series when the page also uses warning.
- No other colors. No brand color, no colored headings.

## What makes it not look AI-generated

- **Flat.** No gradients, glows, shadows, blur, or glass. Cards are `--card` on the thread background with a 1px `--border`.
- **No icons, no emoji.** A legend swatch is an 8px square. A status is a word in a pill.
- **No hero.** Title 16px, section titles 14px, body 13–14px; the largest text is a 22px stat value. Nothing is centered.
- **Theme fonts only**: `--font-sans` for words, `--font-mono` for every number, unit, hash, path, command, and identifier, with `tabular-nums`.
- **Dense.** 12px gaps between cards, 16px card padding. Remove a section that looks empty rather than padding it.
- **Radius**: `var(--radius)` on cards, `calc(var(--radius) - 4px)` on inner boxes, 2px on bars, full only on pills.
- **Inline code is just monospace**, no tinted chip.
- **Direct labels.** Final value at each line end, events named where they happen, scale in the panel header. Hover readouts are welcome inside T3 (the page is interactive there), but the page must read fully without them, because it also gets screenshotted.
- **Literal headings in Title Case**: "Before vs. After — p95 by Endpoint". Never "Key Insights", "Summary", "Overview", or "Next Steps" as filler.
- **A subtitle states the method** under each section title: runs, data, what the bars show.
- **Every number has context**: unit, baseline → result, spread or sample size. "758 → 214 ms (−72%)", not "significantly faster". Minus sign (−) and arrow (→), in mono.
- **No decorative structure.** No 01/02/03 markers, callout boxes, or three-equal-cards rows unless there really are three equal things. Uppercase only on stat labels.
- **No animation.** T3 forbids continuously repainting effects; hover changes are fine, transitions and loops are not.

## Writing

Apply the `unslop` skill to every string on the page. Name things by what they are in the codebase or domain, with paths and identifiers in mono. When something is unresolved or unverified, say so in a muted line or a `warn` pill. Don't leave it out, and don't present it as a finding.
