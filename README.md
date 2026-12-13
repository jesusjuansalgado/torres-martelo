# Torres de Martelo — Castelo de Vimianzo en 3D

An interactive 3D model of the Castle of Vimianzo (Torres de Martelo, A Coruña) that runs in the browser, on a phone or a laptop.

- **Paseo / Walk-through**: a guided first-person walk with narration (Galician, Spanish or English).
- **Explorar / Explore**: walk freely with W A S D or the arrow keys, or with the on-screen joystick on a phone.
- **Historia**, an **Información** page, views of the courtyard, the keep and the entrance, and the orthophoto on the ground.

## Viewing it

Open `index.html` from a web server (not straight from the disk, because the page loads `paseo.json` and its textures).
With GitHub Pages switched on (Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`), the model is served at
https://jesusjuansalgado.github.io/torres-martelo/

The page loads three.js r128 and Google Fonts from public CDNs.

## Files

| File | What it is |
|---|---|
| `index.html` | the page: interface, rendering, guided walk, free exploration, texts in gl/es/en |
| `castle.js` | the model, built in code from the cadastral footprints and heights |
| `paseo.json` | the route of the guided walk |
| `*.jpg`, `pajaros_cc0.mp3` | textures, orthophoto and birdsong (see the credits below) |

## Credits and licences

- Footprints © Dirección General del Catastro.
- PNOA orthophoto, PNOA-LiDAR and MDT courtesy of © Instituto Geográfico Nacional (CC BY 4.0).
- Reference photos and textures: Wikimedia Commons (Luis Miguel Bugallo Sánchez, Jl FilpoC, Wolffoxylady; CC BY-SA 4.0). The stone comes from a photo of the tower (Jl FilpoC); the tiles and cobbles from a panorama of the courtyard (Wolffoxylady).
- Texts and history: Wikipedia (es), Wikipedia (gl), Turismo de Galicia.
- Birdsong: "Early summer, czech wood outside the camp, early morning ambiance" by J.Zazvurek (Freesound 353311, CC0). Footsteps and wind are generated in the browser.
