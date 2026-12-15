---
name: report
description: Report results back to the user as an HTML page that sits in the T3 Code thread like part of the app (html_render), or as a standalone file outside T3. Use whenever the result is more than a few sentences of chat — investigation or debugging findings, benchmark and performance results, test or audit results, comparisons between options, status of a multi-step task, research summaries, a review of a branch — or when the user asks for a report, write-up, summary page, or "show me the results".
---

# Report

One self-contained HTML page, designed for this particular result. A two-sentence answer stays in chat.

## Where it goes

- **Inside T3 Code** (`html_preview` / `html_render` exist): write `~/reports/YYYY-MM-DD-<slug>.html`, run `html_preview` at width 728 and again at 390, fix what you see, then `html_render` with `path`, a short `title`, and `height` = the 728 `contentHeight`. Any console `error` or `missingImages` entry is a defect, even when the screenshot looks fine. The chat reply adds only what the page doesn't say.
- **Elsewhere**: write the same file, run `render.sh <file.html>`, read the PNGs, fix, re-render. Hand back the path and a 2–3 line summary.

## Files

- `template.html`: T3's theme fallbacks and base sheet, an empty `<main>`, and the `data-height` line `render.sh` needs (keep it as the last script). No component CSS: write the CSS this page needs. Always start from it and never drop the `:where(:root)` fallback blocks: inside T3 the injected theme overrides them, but when the file is opened directly in a browser they are the only thing that defines the colors. Without them the page renders as black text on white with invisible bars.
- `line-chart.js`: optional `lineChart(el, opts)` helper with direct end labels and a hover readout. Paste it into a `<script>` only when a line chart is the right form.
- `tooltip.js`: `tip(el, html)` attaches a themed hover/tap tooltip to any element (a bar row, an SVG circle, a table cell). Paste it into a `<script>` for every chart that isn't a `lineChart()`.
- `examples/metrics.html` (line chart, SVG dumbbell chart, code excerpt) and `examples/explainer.html` (prose, SVG sequence diagram, two options side by side): pages of different shapes. Look at them for the level of restraint and how hand-written SVG uses the theme, not for a layout to copy.

## The frame's contract

From T3's `html_render`. Breaking these makes the page look pasted in.

- No background, border, card, or padding on `html`, `body`, or `main`. T3 supplies an 8px gutter and the thread background.
- Fluid widths for a 728px column that shrinks to about 360px on phones. Keep `main`'s 728px cap; give wide tables their own horizontal scroll.
- Height comes from content: no `vh`, no `height: 100%` on html/body. Charts get fixed pixel heights.
- Colors only from T3's theme variables, or `color-mix` of them: `--foreground --muted-foreground --background --card --border --code-background --primary --secondary --accent-surface --popover --input --ring --success --destructive --warning --info` (most have `-foreground`, some `-surface`), `--chart-1…6`, `--radius`, `--font-sans`, `--font-mono`. Never redefine them outside the template's `:where(:root)` fallback.
- Inline `<style>` and `<script>`, no web fonts.
- Images: `<img src="/abs/path.png" alt="what it shows">`, not wrapped in a link (clicking opens T3's gallery). Max 10 MB each, 25 MB total. Without Full access, embed as `data:` URIs.

## Design

Lead with the answer, then the visuals, text and tables that back it up. When the question has a verdict (which option to pick, what caused it, whether it is safe), open with at most three stat tiles: an 11px uppercase key, a 20–22px value, and one line of reason. If the page opens with a wall of text or a table where a picture would answer faster, redesign it. Two reports on different subjects should look different.

Edit the page down to the one question it answers. A section stays only if it changes what the reader decides. Keep a chart to about 15 bars or dots and put the long tail behind a toggle. Keep a table to 5 data columns at 728px, because more makes the headers wrap and the cells cramped.

Choose the picture from the question the data answers, not from what is quickest to build:

- Part of a whole (disk, budget, time spent): one stacked bar or a treemap, not a list of bars.
- Ranking: horizontal bars, sorted.
- Change over time: line.
- Before vs. after across several items: dumbbell or slope chart.
- Distribution or spread across runs: strip plot or histogram, not just an average.
- Two metrics that trade off (cost vs. score, size vs. speed): scatter.
- Sequence, flow, or structure: a diagram (timeline, sequence, boxes and arrows).
- Exact values someone will look up: a table, usually alongside the picture.

Draw charts and diagrams as inline SVG or plain HTML that uses the theme variables, so they follow the reader's theme. A ranking made of `<div>` rows is fine: a grid of label | track | value, bars 10–12px tall with a rounded end, the value right-aligned in mono, and a small muted sub-label after the name when there is one (harness, version, source). When the axis can't start at zero (Elo, scores bunched near the top), use dots on a thin stem instead of bars, and say where the axis starts. Reach for a library (D3, Vega-Lite) from a CDN only when hand-written SVG can't reasonably do the job, as with maps, force graphs, or sankeys. Then pin the version, read colors from the CSS variables with `getComputedStyle`, and check the preview with the network loaded. A CDN page breaks when the URL dies and costs every remote or mobile reader a download, and canvas libraries don't follow theme changes on their own.

- **Title is the outcome**, not the topic, in about 12 words or fewer: "Checkout p95 regression — pool timeout, fixed", not "Performance Analysis". The numbers behind it belong in the tiles and sections, not the title. 16px, weight 600.
- **A tight type scale**: 16 for the title, 15 for section headings, 13–14 for body and chart labels, 12 for subtitles and notes, 11 for annotations such as a source under a table cell. Stat values 20–22px. Small uppercase labels (11px, slight letter-spacing) are fine for stat-tile keys and table group headers, nowhere else.
- **Hierarchy from weight and spacing**, not boxes. Separate sections with space or a hairline `--border`. Use a `--card` box only for something that has its own surface: a chart, a code excerpt, a side-by-side option.
- **Mono for code**: paths, commands, identifiers, hashes, and numeric table columns (`tabular-nums`). Numbers inside sentences stay in the sans font.
- **Color is data.** With six or fewer entities, give each its own `--chart-n`. With more, color by a grouping the reader cares about (vendor, lab, category, safe vs. risky), using at most 4 groups and folding the rest into one "Other" group. Show one legend, and keep that mapping in every chart on the page. A long list of bars in a single color wastes the one channel that could carry a second dimension. Baseline neutral; `--success/--destructive/--warning` only for judgments. Headings and prose stay uncolored.
- **Tables carry structure.** Group rows under small uppercase group headers, bold the best value in each row, put the source as an 11px muted line of a few words under the row label ("OpenAI launch table"), and use "—" for missing values. Caveats about a row go in a tooltip or the notes section, not under the label.
- **Make charts interactive.** The page is live inside T3 and in a browser, so every chart gets a hover/tap readout: each bar, dot, row, or line point shows its exact value plus the detail that didn't fit on the chart (confidence interval, run count, cost, date, source, the files behind a total). Use `tooltip.js` or `lineChart()`'s built-in readout, and say in the subtitle what hovering shows. Add more when it helps the reader answer their own follow-up question: a legend that toggles a group, a sortable table header, tabs that switch the metric a chart shows. Controls use `--primary` for the selected state and `--secondary` for the rest. Interaction adds detail, never essentials: the page must read fully without it, because it also gets screenshotted.
- **Flat.** No gradients, glows, icons, emoji, numbered section markers, or animation. A 2px ring in `--background` around a dot is fine; decorative shadows are not.
- **Muted text is for secondary information**, used sparingly. If more of the page is grey than foreground, cut.
- **Every number has context**: unit, baseline → result, sample size. "758 → 214 ms (−72%)", not "much faster".

## Writing

Apply `unslop` to every string. Use literal headings that name the content; no "Summary", "Key Insights", "Next Steps" filler. Say plainly when something is unverified rather than leaving it out.

Numbers come from pages you actually read, primary sources first: the vendor's own post, the leaderboard itself. When a leaderboard fetch comes back with an empty table because it renders client-side, load it in a browser instead of taking an aggregator's copy. Label any second-hand figure with where it came from.
