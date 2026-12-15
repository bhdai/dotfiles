/* lineChart(el, o): line chart with direct end labels and a hover/touch readout. Paste into a <script>
   after the element exists. It injects its own CSS once, so the page needs no chart styles.
   o: { x: labels[], yMax, yTicks[], unit?, fmt?, height?, notes?: [{x: index, y: value, text}],
        series: [{ name, color, values[], dashed? }] }
   The viewBox uses the element's real pixel width so text renders at CSS size, and the chart redraws
   on resize because T3's frame changes width between desktop and phone. End labels are pushed apart
   so they never overlap. The page must read fully without hover, since it also gets screenshotted. */
function lineChart(el, o) {
  if (!document.getElementById("line-chart-css")) {
    const css = document.createElement("style");
    css.id = "line-chart-css";
    css.textContent = `
.lc { position: relative; }
.lc svg { display: block; width: 100%; overflow: visible; touch-action: pan-y; }
.lc text { font-family: var(--font-sans); font-size: 11px; fill: var(--muted-foreground); }
.lc .end { font-family: var(--font-mono); font-size: 11.5px; font-weight: 600; }
.lc .cursor, .lc .hot { visibility: hidden; pointer-events: none; }
.lc.hover .cursor, .lc.hover .hot { visibility: visible; }
.lc .tip { position: absolute; pointer-events: none; display: none; background: var(--popover); color: var(--popover-foreground);
  border: 1px solid var(--border); border-radius: calc(var(--radius) - 4px); padding: 6px 10px; font-size: 12px; white-space: nowrap; }
.lc.hover .tip { display: grid; grid-template-columns: 8px auto auto; gap: 2px 8px; align-items: center; }
.lc .tip b { grid-column: 1 / -1; font-weight: 600; }
.lc .tip .num { font-family: var(--font-mono); font-variant-numeric: tabular-nums; text-align: right; margin-left: 8px; }
.lc .tip i { width: 8px; height: 8px; border-radius: 2px; }`;
    document.head.append(css);
  }
  el.classList.add("lc");
  const draw = () => {
    const W = el.clientWidth, H = o.height || 200, L = 40, R = 56, T = 8, B = 22;
    const n = o.x.length;
    const xp = (i) => L + ((W - L - R) * i) / (n - 1);
    const yp = (v) => T + (H - T - B) * (1 - v / o.yMax);
    const fmt = o.fmt || ((v) => v.toLocaleString("en-US"));
    let s = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img">`;
    for (const t of o.yTicks) {
      s += `<line x1="${L}" x2="${W - R}" y1="${yp(t)}" y2="${yp(t)}" style="stroke:var(--border)"/>`;
      s += `<text x="${L - 8}" y="${yp(t) + 4}" text-anchor="end">${fmt(t)}</text>`;
    }
    o.x.forEach((lab, i) => { s += `<text x="${xp(i)}" y="${H - 4}" text-anchor="middle">${lab}</text>`; });
    s += `<line class="cursor" x1="0" x2="0" y1="${T}" y2="${H - B}" style="stroke:var(--muted-foreground);stroke-dasharray:2 3"/>`;
    for (const se of o.series) {
      const pts = se.values.map((v, i) => `${xp(i)},${yp(v)}`).join(" ");
      s += `<polyline points="${pts}" style="fill:none;stroke:${se.color};stroke-width:1.75;stroke-linejoin:round${se.dashed ? ";stroke-dasharray:4 3" : ""}"/>`;
      s += `<circle cx="${xp(n - 1)}" cy="${yp(se.values[n - 1])}" r="3" style="fill:${se.color}"/>`;
    }
    for (const nt of o.notes || []) s += `<text x="${xp(nt.x)}" y="${yp(nt.y)}" text-anchor="middle">${nt.text}</text>`;
    const ends = o.series.map((se) => ({ se, y: yp(se.values[n - 1]) + 4 })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 13);
    for (const e of ends) s += `<text class="end" x="${xp(n - 1) + 8}" y="${e.y}" style="fill:${e.se.color}">${fmt(e.se.values[n - 1])}${o.unit || ""}</text>`;
    for (const se of o.series) s += `<circle class="hot" r="4.5" style="fill:${se.color};stroke:var(--background);stroke-width:2"/>`;
    el.innerHTML = s + `</svg><div class="tip"></div>`;

    const svg = el.querySelector("svg"), cursor = el.querySelector(".cursor"), tip = el.querySelector(".tip");
    const hots = el.querySelectorAll(".hot");
    const show = (ev) => {
      const box = svg.getBoundingClientRect();
      const i = Math.max(0, Math.min(n - 1, Math.round(((ev.clientX - box.left - L) / (W - L - R)) * (n - 1))));
      cursor.setAttribute("x1", xp(i)); cursor.setAttribute("x2", xp(i));
      o.series.forEach((se, k) => { hots[k].setAttribute("cx", xp(i)); hots[k].setAttribute("cy", yp(se.values[i])); });
      tip.innerHTML = `<b>${o.x[i]}</b>` + [...o.series].sort((a, b) => b.values[i] - a.values[i])
        .map((se) => `<i style="background:${se.color}"></i><span>${se.name}</span><span class="num">${fmt(se.values[i])}${o.unit || ""}</span>`).join("");
      el.classList.add("hover");
      const right = xp(i) + 14, left = xp(i) - 14 - tip.offsetWidth;
      tip.style.left = (right + tip.offsetWidth <= W ? right : Math.max(0, left)) + "px";
      tip.style.top = Math.max(0, Math.min(H - B - tip.offsetHeight, ev.clientY - box.top - tip.offsetHeight / 2)) + "px";
    };
    svg.onpointermove = show;
    svg.onpointerdown = show;
    svg.onpointerleave = () => el.classList.remove("hover");
  };
  draw();
  let w = el.clientWidth;
  new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; draw(); } }).observe(el);
}
