# ATLAS — Virtual Science Facility

A browser-based interactive science-lab prototype for GitHub Pages.

## Publish on GitHub Pages
1. Create a **new public repository**.
2. Upload `index.html`, `css/`, and `js/` while keeping the folder structure.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
5. Save and wait for the Pages deployment.

## Run locally
Open `index.html` through a local web server (ES modules and import maps may not work from `file://`). GitHub Pages serves it correctly.

## Notes
- The 3D room uses Three.js from jsDelivr; an internet connection is needed.
- Google Fonts are optional; system fallbacks are provided.
- Simulations are educational conceptual models, not laboratory equipment, medical advice, or engineering design tools.
- The prototype is intentionally dependency-light: no build step, npm install, API key, or paid service.
