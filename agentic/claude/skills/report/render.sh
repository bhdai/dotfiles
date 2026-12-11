#!/usr/bin/env bash
# Usage: render.sh path/to/report.html
# Writes report-dark.png and report-light.png next to the HTML at 2x, full page height.
# Width 744 is T3 Code's 728px reply column plus its 8px gutter on each side. Headless Chrome will
# not size a window below about 500px, so phone layouts can't be checked here (html_preview can).
# The page must set data-height on <html> (the template does) because --screenshot only captures
# the window, so height is measured in a first pass.
set -euo pipefail

html=$(realpath "$1")
width=744
base=${html%.html}
chrome=$(command -v google-chrome-stable || command -v google-chrome || command -v chromium || command -v chromium-browser) \
  || { echo "render.sh: no Chrome or Chromium on PATH" >&2; exit 1; }

for theme in dark light; do
  url="file://$html#$theme"
  height=$("$chrome" --headless=new --disable-gpu --window-size="$width",900 --dump-dom "$url" 2>/dev/null \
    | grep -o 'data-height="[0-9]*"' | grep -o '[0-9]*' || true)
  [ -n "$height" ] || { echo "render.sh: page did not set data-height on <html>" >&2; exit 1; }
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 \
    --window-size="$width","$height" --screenshot="$base-$theme.png" "$url" 2>/dev/null
  echo "$base-$theme.png"
done
