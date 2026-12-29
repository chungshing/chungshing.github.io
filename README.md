# Portfolio Website

Personal portfolio built with React, styled as a lo-fi café notebook.

- **`/`** – the portfolio
- **`/life`** – _Outside the Screen_: travel photos, music and coffee

Live: [chungshing.github.io](https://chungshing.github.io/)

## Stack

React 18 · Vite · CSS · lucide-react · piixpal

## Run locally

```bash
npm ci
npm run dev
```

## Quality checks

Use Node.js 22.13+ on the 22.x line, or Node.js 24.

- `npm run check` runs ESLint, checks formatting, runs tests and builds both pages. Deployment runs the same checks.
- `npm run format` applies Prettier to the source and JavaScript config files.
- `npm run preview` serves the last production build locally.

Before deploying, check both routes on desktop and mobile. Open the video and screenshot viewer with the keyboard, use the arrow keys in the gallery, and press Escape to return to the trigger.

At 1366 × 768, check that all four interests fit beside the notebook. At 390px wide, select Connect, resize to 320px, then select Journey. Check that the page fits without sideways scrolling and the dates remain readable. On mobile, open Life, expand and collapse My dream trips, and confirm the footer follows the content. The café desk link at the top should return to the portfolio.

Tab once to reveal “Skip to notebook”. Press Enter to focus the notebook, or Tab again to reach section navigation. Check 320px with increased text spacing. The hero types its two phrases once and stays still with reduced motion.

## Responsive images

The build preloads the same candidates used by the Home illustration and first Life polaroid. Keep the paths in `src/data/images.js` in sync with `public/`. When replacing artwork, export centered WebP crops from the original at 240, 480 and 680px wide (5:4) for the coder, or 216, 320 and 640px wide for the polaroids (4:5 portraits and square pizza). The full-size Life viewer still uses the originals in `portfolio-assets/life/`.

## Edit content

- Portfolio: `src/data/` and the bio in `src/pages/Home/Home.jsx`
- Thoughtworks switches from Incoming to Present on 1 January 2027 at midnight in Singapore. Run `npm test` to check the date boundary and tenure.
- /life: `src/pages/Life/content.js`

## Deploy

Pushes to `main` deploy to GitHub Pages via GitHub Actions.
