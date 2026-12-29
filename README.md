# Yash Nimse — The Climb

A React + Vite portfolio built around a side-scrolling mountain trail. The hiker, terrain, day cycle, and campfire use Canvas 2D. React renders the controls, checkpoint panels and project viewer. GSAP handles transitions.

## Run locally

Install Node.js 22.12+ or Node.js 24 with npm. Open a terminal in the extracted folder that contains package.json.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Serve the site over HTTP or HTTPS. Opening index.html directly from a file manager can prevent JavaScript modules and canvas textures from loading.

## Build and preview

```sh
npm test
npm run build
npm run preview
```

The included dist folder contains a production build. Upload its contents to a static web host, or import this project into Vercel or Netlify using the Vite preset. Use npm run build for the build command and dist for the output directory. Rebuild after changing the source. No backend, API keys or environment variables are required.

## Controls

- Start Climb, then use the checkpoint buttons, arrow keys, wheel, or swipes.
- Open Trail Map or press M to jump to a stop. Escape closes a dialog.
- Swipe horizontally over a project or use the project arrows to browse all six.
- Sound is opt-in. The ambience shifts from forest birds to a fire near the summit.
- The app respects the operating system’s reduced motion setting.

## Editing guide

| File | What to edit |
| --- | --- |
| src/content.js | Project text, URLs, journey milestones, social links, email, heights and times |
| src/components/Checkpoint.jsx | About text, introduction, statistics, gallery and contact panel |
| src/components/TrailDialog.jsx | Toolkit, project detail and map dialogs |
| src/game/landscape.js | Terrain, animated hiker, lighting, birds and camp |
| src/game/logo.js | Hand-drawn pixel letters in the title |
| src/game/route.js | Walking duration, easing and clock calculations |
| src/useClimb.js | Input handling, animation loop and audio |
| src/style.css | Pixel UI, colors, typography and responsive layouts |
| public/art | Day and night backgrounds, trees, terrain, tent and two ambient tracks |
| public/assets | Website screenshots |
| src/fonts | Local font files and license notices |

The five checkpoint positions match the scenery and the panels in Checkpoint.jsx. If adding more checkpoints, update their scene positions and controls together.
