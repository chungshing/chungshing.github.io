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

## Edit content

- Portfolio: `src/data/` and the bio in `src/pages/Home/Home.jsx`
- Thoughtworks switches from Incoming to Present on 1 January 2027 at midnight in Singapore. Run `npm test` to check the date boundary and tenure.
- /life: `src/pages/Life/content.js`

## Deploy

Pushes to `main` deploy to GitHub Pages via GitHub Actions.
