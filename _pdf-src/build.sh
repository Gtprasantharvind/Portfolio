#!/usr/bin/env bash
# Rebuilds GT_Prasanth_Arvind_CV.pdf and GT_Prasanth_Arvind_Portfolio.pdf (in the repo root)
# with today's experience figures. Needs: node + npm install here, LibreOffice, Python with
# playwright (chromium), pikepdf and pillow. Set BUILD_DATE=YYYY-MM-DD to test another day.
set -euo pipefail
cd "$(dirname "$0")"
ROOT=..
TMP=$(mktemp -d)

node experience.js > "$TMP/figures.json"
echo "Figures: $(node -e "const f=require('$TMP/figures.json');console.log(f.totalLong+' total, '+f.akLong+' structural design')")"

# CV: Word file -> PDF (Calibri is matched by the metric-identical Carlito font)
node cv/build_cv.js "$TMP/GT_Prasanth_Arvind_CV.docx"
soffice --headless --convert-to pdf --outdir "$TMP" "$TMP/GT_Prasanth_Arvind_CV.docx" >/dev/null
cp "$TMP/GT_Prasanth_Arvind_CV.pdf" "$ROOT/GT_Prasanth_Arvind_CV.pdf"

# Portfolio: HTML -> PDF in Chromium, then large images recompressed (~13 MB -> ~5.5 MB)
python3 portfolio/render.py "$TMP/figures.json" "$TMP/portfolio_full.pdf"
python3 portfolio/shrink.py "$TMP/portfolio_full.pdf" "$ROOT/GT_Prasanth_Arvind_Portfolio.pdf"

# record what the PDFs were built with
node -e "const f=require('$TMP/figures.json');require('fs').writeFileSync('figures.json',JSON.stringify({total:f.total,ak:f.ak,totalLong:f.totalLong,akLong:f.akLong,built:f.date},null,2)+'\n')"
rm -rf "$TMP"
echo "Done."
