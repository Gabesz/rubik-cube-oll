# OLL Trainer PWA

Progressive Web App for learning and drilling 3×3 OLL (Orientation of the Last Layer) algorithms. The app ships as a Vue 3 + Vite project with Bootstrap 5 styling and an offline-enabled service worker via `vite-plugin-pwa`.  
Demo: [https://vps.elisnails.hu/oll/](https://vps.elisnails.hu/oll/)

## Features

- Filterable list of all OLL cases (by case type or learned state). Offcanvas filter panel accessible via a floating button (bottom-left) when filters are off-screen.
- Sort toggle: “Default” or “Short algs” (shortest standard algorithms first). Filter and sort choices persist in `localStorage`.
- Case cards show SVG diagrams, setup moves, and a single editable “Alg” value (defaults to the standard). Your edits are saved in `localStorage`.
- One-click “Mark as learned” tracking; data persists between sessions.
- Training mode surfaces random learned cases only, supports quick re-rolls, and exits with `Esc` on desktop.
- Responsive design tuned for mobile, tablet, and desktop; optional hover-only dimming effects for large screens.
- Installable PWA with offline caching for algorithms and SVG assets.
- “Reset Progress” clears learned items; “Reset algs” (with badge count) restores all edited algs to defaults after confirmation.

## Getting Started

```bash
cd oll-pwa
npm install
# Development server
npm run dev
```

The dev server runs at `http://localhost:5173`. Vite automatically reloads on file changes. During development the service worker registers immediately; if you prefer to skip PWA caching in dev, remove or guard the `registerSW({ immediate: true })` call in `src/main.js`.

### Production Build

```bash
npm run build
npm run preview   # optional local preview after build
```

The build output lives in `oll-pwa/dist/`. Copy that directory to your hosting provider (see deployment notes below).

## Project Structure

- `src/App.vue` – main layout, filters, and training-mode orchestration.
- `src/components/AlgorithmCard.vue` – algorithm card with learned toggle and a unified editable “Alg” field.
- `src/components/TrainingPanel.vue` – focused training presentation.
- `src/composables/useLearned.js` – shared `localStorage` helpers for learned IDs and custom algorithms.
- `src/data/algorithms.js` – fetches `algorithms.json`, derives image URLs, and provides external detail links.
- `public/algorithms.json` – source data (name, type, setup, standard algorithm) consumed at runtime.
- `public/svg/` – SVG assets for each OLL case (Oll-1.svg … Oll-57.svg).
- `src/assets/main.css` – global styling overrides and responsive tweaks.
- `vite.config.js` – Vite + PWA configuration, including `base: '/oll/'` for subdirectory hosting.

## UI Notes

- Filters and sorting are duplicated in the offcanvas panel for mobile/scrolling; open it via the floating filter button at the bottom-left.
- The Standard Algorithm is emphasized in training; in cards, the editable “Alg” text is bold when displayed.
- Filter (type vs learned) is mutually exclusive by design; sort and filter selections are restored on reload.
- “Reset algs” shows a badge with the number of cases that have edited algs.

## Deployment Notes

- The app is configured for the subpath `https://vps.elisnails.hu/oll/`; ensure the production bundle is uploaded to that folder and served with the same base path.
- When updating production builds, browsers may retain cached assets via the service worker. Users can pull fresh assets by reloading twice, clearing site data, or (on desktop) running `navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => r.unregister()));` in DevTools prior to refreshing.
- If you replace or add algorithm data, drop the updated `algorithms.json` and SVGs into `public/` and rebuild.

## Customization Tips

- Algorithm metadata lives in `public/algorithms.json`. To change categories or add cases, edit the JSON file and match SVG filenames (`Oll-<n>.svg`). The fetch helper derives IDs from the `name` field.
- Styling changes can go in `src/assets/main.css`. Bootstrap classes are available globally.
- Training-mode behavior is centralized in `App.vue` (`startTraining`, `nextTraining`, `stopTraining`); extend these helpers to adjust selection logic or add spaced repetition rules.

## License

No explicit license is provided. Adapt the code within the constraints of the project owner’s requirements.

