# Samriddhi Chandra — Interactive 3D Portfolio

An interactive portfolio presented as an isometric room. Built with React, Vite, Three.js, React Three Fiber, and Drei.

## Requirements

- Node.js 18 or newer
- npm

## Get started

```bash
npm install
npm run dev
```

Vite prints a local URL when the development server is ready. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Explore the room

- Choose whether to start the lo-fi soundtrack when the welcome prompt appears. The TV speakers control playback afterward.
- Drag to orbit the camera; scroll or pinch to zoom. Use the Overview, Desk, and Sofa buttons to jump to camera views.
- Select the pink ring markers to open portfolio sections. The room includes projects, skills, experience, a CV, and an animated puppy and robots.
- Use the time bar to scrub the lighting through the day or press Play to let time advance. Now resets the room to the current local time.

## Source layout

- `src/App.jsx` — app state and top-level layout
- `src/RoomCanvas.jsx` — WebGL canvas setup and rendering scale
- `src/RoomScene.jsx` — room geometry, lighting, camera, and soundtrack
- `src/InteractiveItems.jsx` — hotspots and puppy interactions
- `src/Avatar.jsx` — animated avatar
- `src/HudOverlay.jsx` — HUD, time controls, and portfolio panels
- `src/portfolioData.js` — portfolio text and project data
- `src/styles.css` — HUD, modal, and responsive styles
- `src/assets/` — soundtrack and resume PDF

## Deployment

The project can be deployed to Vercel. `vercel.json` routes application paths to `index.html` and gives built assets immutable cache headers. Build command: `npm run build`; output directory: `dist`.
