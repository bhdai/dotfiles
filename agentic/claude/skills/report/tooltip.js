/* tip(el, html): show a themed tooltip while the pointer is over el, or after a tap on touch screens.
   Paste into a <script> before the code that calls it. It injects its own CSS and one shared
   tooltip element. html may be a string or a function returning one, so the content can be built
   lazily from the hovered datum. Uses pointer events rather than mouse events so taps work on
   phones, and keeps the tooltip inside the frame, because T3's inline frame is only as wide as the reply column.
   Attach it to the element that contains everything drawn for one datum (an SVG <g> or a row <div>),
   not to a background rect beneath other shapes: the dots and lines on top receive the pointer and
   the rect underneath never sees it. */
function tip(el, html) {
  let box = document.getElementById("tip");
  if (!box) {
    const css = document.createElement("style");
    css.textContent = `#tip { position: fixed; z-index: 9; pointer-events: none; display: none; max-width: 280px;
  background: var(--popover); color: var(--popover-foreground); border: 1px solid var(--border);
  border-radius: calc(var(--radius) - 4px); padding: 6px 10px; font-size: 12px; line-height: 1.45; }
#tip b { font-weight: 600; }
#tip .num { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }`;
    document.head.append(css);
    box = document.createElement("div");
    box.id = "tip";
    document.body.append(box);
    document.addEventListener("pointerdown", (e) => { if (!e.target.closest("[data-tip]")) box.style.display = "none"; });
  }
  el.dataset.tip = "";
  const show = (e) => {
    box.innerHTML = typeof html === "function" ? html() : html;
    box.style.display = "block";
    const x = Math.min(e.clientX + 14, innerWidth - box.offsetWidth - 8);
    const y = e.clientY + 14 + box.offsetHeight > innerHeight ? e.clientY - box.offsetHeight - 10 : e.clientY + 14;
    box.style.left = Math.max(8, x) + "px";
    box.style.top = Math.max(8, y) + "px";
  };
  el.addEventListener("pointermove", show);
  el.addEventListener("pointerdown", show);
  el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") box.style.display = "none"; });
}
