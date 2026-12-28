# GT Prasanth Arvind — Portfolio

Personal portfolio of **GT Prasanth Arvind**, Structural Design Engineer (Coimbatore, Tamil Nadu, India).
Structural analysis and design of multi-storey RCC buildings — ETABS, SAFE, IS codes — with BIM coordination.

**Live site:** <https://gtprasantharvind.github.io/Portfolio/>

## Contents

| Path | What it is |
|---|---|
| `index.html` | The full one-page portfolio — hero, profile, structural analysis & design (AK Consultant towers, key numbers, projects handled), drawing sheets, BIM coordination (Blue Sky Tower), experience, contact. CSS and JS are inline in this file, except the two quote drawings. |
| `assets/` | Renders, drawing sheets, ETABS captures, cutaways. `og.jpg` is the link-preview image (1200×630). |
| `assets/voice/*.mp3` | Six welcome greetings, started by the **Voice** button on the welcome page (**Mute** shows the same welcome in silence) — Good morning / afternoon / evening, each as "welcome" (first visit, or back after 6+ hours) or "welcome again" (back within 6 hours). After the greeting comes one line about the animated city; the three "welcome" clips end with a tip to use a laptop or desktop, heard on phones and tablets only. The home page then opens in silence. Google AI Studio (Gemini TTS, voice Algieba, refined-British style prompt), with an original start-up chime and light "AI system" finish. Word timings for the on-screen sync live in `index.html` (`TIMES`). |
| `assets/quote-site.js` | The building site behind the Fazlur Khan quote: a short time-lapse that slows to real time, drawn as plain SVG. Used by the "quote drawings" block in `index.html`; built only when the visitor comes near it, paused off screen, a still picture when motion is reduced. |
| `assets/quote-arch.js` | The finished building behind the Mies van der Rohe quote: the last storey, the glass, the crew leaving, then days and nights in its street, with one engineer who can be clicked. Visitors who come back get another day, picked at random and never the same twice in a row: the plain one, a rainy one, a misty morning or a windy one (`?day=rain`, `?day=mist`, `?day=wind` or `?day=first` in the address shows one of them on purpose). From 31 December to 2 January everybody sees New Year instead, a street party on the closed road (`?day=newyear`); special days and their dates are in the list `SPECIAL` in `index.html`. Drawn as plain SVG, driven by the same block in `index.html`. |
| `assets/quote-pongal.js` | The same scene with the four days of Pongal (Bhogi, Thai Pongal, Mattu Pongal, Kaanum Pongal). Loaded only on those days, in place of `quote-arch.js`; `?day=bhogi`, `?day=pongal`, `?day=mattu`, `?day=kaanum` show them on purpose. The date of Bhogi for each year is in the list `BHOGI` in `index.html`. |
| `assets/quote-canvas.js` | Paints the two quote scenes on a canvas instead of SVG, for Safari and iPhones, where moving SVG is slow. The scenes themselves are unchanged. For now it runs only with `?test=safari` in the address, which also shows a small counter of pictures per second (`?fps` shows the counter alone). |
| `assets/fonts/` | Space Grotesk, Lora and JetBrains Mono (SIL Open Font License), served by the site itself. |
| `assets/vendor/` | Self-hosted three.js r128 and GSAP 3.15.0 + ScrollTrigger — pinned, no third-party CDN at runtime. |
| `GT_Prasanth_Arvind_CV.pdf` | Downloadable CV (linked from the hero and the contact block). Built automatically — see below. |
| `GT_Prasanth_Arvind_Portfolio.pdf` | Long-form portfolio PDF (15 pages, structural work first). Built automatically — see below. |
| `_pdf-src/` | Sources for both PDFs: `cv/build_cv.js` (Word CV → PDF via LibreOffice), `portfolio/portfolio.template.html` (→ PDF via Chromium), `experience.js` (the live experience figures), `build.sh`. Not published on the site (Jekyll skips `_` folders). |
| `.github/workflows/refresh-pdfs.yml` | Daily job that rebuilds both PDFs when the experience figures change. |

## Stack

Plain static HTML/CSS/JS — no build step, no dependencies to install.

- **three.js r128** — the particle tower in the hero
- **GSAP 3.15 + ScrollTrigger** — scroll-driven reveals, the pinned word-reveal, the sideways gallery
- **Google Fonts** — Space Grotesk, Lora, JetBrains Mono (the only remaining external request)

## Live experience figures in the PDFs

The website works out the experience figures from today's date (AK Consultant from 1 Nov 2024, plus 12 months at GRJ Builders).
The PDFs follow the same rule: every day at 00:11 India time the **Refresh CV and portfolio PDFs** action compares today's figures
with `_pdf-src/figures.json`. When they differ — on the 1st of each month — it rebuilds both PDFs and commits them, so the
downloads always match the site. Editing anything in `_pdf-src/` also triggers a rebuild, and it can be run by hand from the Actions tab.

To change the CV or portfolio text, edit `_pdf-src/cv/build_cv.js` or `_pdf-src/portfolio/portfolio.template.html` — not the PDFs.
If the experience rule ever changes, change it in both `index.html` and `_pdf-src/experience.js`.

## Running locally

Open `index.html` directly, or serve the folder so relative paths behave exactly as they will in production:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploying

GitHub Pages, from the repository root: **Settings → Pages → Deploy from a branch → `main` / `(root)`**.
No build step and no Jekyll processing is needed. The site is served from <https://gtprasantharvind.github.io/Portfolio/>.

## Editing notes

- **Content lives in the markup**, not in a data file — experience rows are in the `#xp` section of `index.html`.
- **Everything is in one stylesheet** at the top of `index.html`. Mobile rules are grouped under the `MOBILE / TOUCH` banner near the end — desktop layout and mobile layout are deliberately kept separate there.
- **Breakpoint is 820px.** Below it: the top bar becomes a scrim-backed row, the chapter counter is hidden, the BIM model views become a swipeable strip, and GSAP's pinned scenes are torn down (handled by `gsap.matchMedia`, so rotating the device switches modes cleanly).
- **If a graceful-degradation check is needed**, block the vendor scripts — the page adds a `no-fx` class and renders fully static rather than blank.

## Licence

Code is free to learn from. Project imagery, drawings and CV content are © GT Prasanth Arvind — please don't reuse them.
