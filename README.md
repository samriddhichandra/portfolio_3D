# Samriddhi Chandra — 3D Portfolio Room

An interactive, isometric portfolio built with React, Vite, Three.js, React Three Fiber, and Drei. Explore a procedural Korean-inspired room, browse projects and experience, meet the animated puppy and mini robots, and scrub the room through the day.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, or serve the build locally with `npm run preview`.

## Explore

- Click the opening prompt to start the room's lo-fi soundtrack, or enter quietly. The TV shelf speakers toggle playback.
- Drag to orbit and scroll or pinch to zoom. Use the Overview, Desk, and Sofa camera presets for quick views.
- Click the pink rings to open portfolio sections. Click the puppy to pet her and the little robots to get a reaction.
- Use the bottom time bar to change the lighting and room activity.

## Project structure

- `src/RoomScene.jsx` — room geometry, furniture, lighting, audio, gallery art, and camera
- `src/InteractiveItems.jsx` — hotspots and puppy interaction
- `src/Avatar.jsx` — animated avatar
- `src/HudOverlay.jsx` — portfolio panels and time controls
- `src/portfolioData.js` — portfolio content
- `src/assets/` — local soundtrack and resume PDF
