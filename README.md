# Orbita

[**Launch Orbita**](https://kidistzewdu.github.io/orbita/) · [Watch the 30-second demo](https://kidistzewdu.github.io/orbita/demo/) · [Take the guided flight](https://kidistzewdu.github.io/orbita/#flight/earth/tour) · [Open Earth Atlas](https://kidistzewdu.github.io/orbita/#atlas/Addis%20Ababa)

[![Watch the Orbita walkthrough, featuring Earth, Mars and Saturn](public/demo/preview.jpg)](https://kidistzewdu.github.io/orbita/demo/)

Orbita is a browser-based 3D tour of the eight planets. It uses Three.js, GLSL shaders and Web Audio, with Vite for development and packaging. Planet textures, fonts and render previews are local. Earth Atlas can also request online map data. No API keys or accounts are needed.

## Try a flight

1. [Rotate Saturn](https://kidistzewdu.github.io/orbita/#saturn). Drag to change the angle of the rings and scroll or pinch to zoom.
2. [Dive through Mars](https://kidistzewdu.github.io/orbita/#flight/mars/core). Select **Center** to pause halfway through the imagined interior, then **Exit** to reach the other side.
3. [Visit Addis Ababa](https://kidistzewdu.github.io/orbita/#atlas/Addis%20Ababa). Select **Fly here** and toggle **Map** to compare the street layout with the 3D view.

Flight needs WebGL 2. If your device cannot run the flight simulator, try the [planet gallery](https://kidistzewdu.github.io/orbita/#earth) or [download the captioned MP4](https://kidistzewdu.github.io/orbita/demo/orbita.mp4).

## Run the site

Use Node.js 22.12 or newer. This project was tested with Node.js 24.

```sh
npm ci
npm run dev
```

Open the address Vite prints. The default view is Earth. The fragment routes `#jupiter`, `#saturn/details` and `#system` are examples of direct links.

Run `npm run build` to generate the static site in `dist/`. Run `npm run preview` to check that build locally. The build uses relative asset paths and works at a site root or under a project directory. The static demo page and video live in `public/demo/` and are copied into `dist/demo/` during the build. GitHub Pages serves the root of the `gh-pages` branch.

## Offline edition

Download [Orbita.html from the v1.0.0 release](https://github.com/KidistZewdu/orbita/releases/download/v1.0.0/Orbita.html) and open the saved file in a browser. This standalone edition includes the planet textures, relief and selected city samples. Live map coverage and external searches still require internet access.

## Earth Atlas

Open **Earth Atlas** or `#atlas`, or press **M** in flight. Drag the globe to rotate, scroll or use **+** and **−** to zoom, then click to pin a location. You can also browse continents, cities and landmarks, or search by name or decimal latitude and longitude. Try `48.85837, 2.29448` for the Eiffel Tower.

Country flights show the arrival city in advance and start over the capital or largest available settlement. On inhabited continents the initial flight targets a representative city. Choose a specific city or pin coordinates to override this. Direct links like `#atlas/Algeria`, `#atlas/DZ` and `#atlas/Algiers` preselect an arrival.

Select **Fly here**. Use **W A S D** to move, drag to steer, **E** to climb, **Q** to descend and **C** to switch cameras. Press **X** to dive through Earth toward the opposite point on the globe. The next area loads as you approach the edge of the current map. Flight pauses at the boundary if matching data is unavailable. Press **M** to choose another location.

A north-up street map follows your flight. Click **Map** or press **V** for the expanded view. Drag or use **W A S D** to move your position there. Pinch, scroll, or use **+** and **−** to zoom. **V**, **Escape** or **3D flight** returns to the scene at your new location. **L** toggles labels. On the 3D view the mouse wheel controls height and flying forward follows the terrain.

The built-in index searches over 172,000 places locally. Only **Search OpenStreetMap** sends your query to Photon. Online flights request nearby OpenFreeMap street and building data and Mapzen elevation tiles on AWS. The map may request tiles for the visible area from OpenStreetMap Standard outside vector map coverage. The offline edition includes global relief, landmark models and 44 sample tiles covering parts of thirteen cities.

Coverage varies. Building heights may be estimated and landmarks are artistic models. Regional views exaggerate elevation and can miss narrow waterways and small islands. The global grid averages about 4.9 km per cell at the equator. Open **Map data** for credits.

## Explore

- Drag a globe to rotate it, or use W, A, S and D.
- Scroll or pinch on the globe to zoom. The + and − keys also work.
- Choose a thumbnail or use the left and right arrow keys to change planets.
- Double-click the globe or press 0 to reset it.
- Open Solar System for the orbit diagram. Select any planet to return to its full view.
- Sound starts off. The waveform button enables a synthesized ambient soundtrack. The fullscreen button appears in supporting browsers.

The site respects reduced motion. Browsers without WebGL 2 display pre-rendered stills. The diagram, lighting, rotation speeds and relative sizes are illustrative.

## Edit the experience

| File | Purpose |
| --- | --- |
| `src/planets.js` | Planet descriptions, facts, camera orientations and accents |
| `src/globe.js` | Planet materials, atmosphere, day and night lighting, and rings |
| `src/viewer.js` | Pointer, touch and keyboard interaction with the globe |
| `src/sky.js` and `src/sound.js` | Stars, parallax and generated audio |
| `src/main.js` and `index.html` | Navigation and panel content |
| `src/style.css` | Typography, layout and responsive styling |
| `src/system.js` and `src/system.css` | Orbit diagram and planetary selection |
| `src/atlas.js`, `src/atlasglobe.js`, `src/places.js` and `src/borders.js` | Atlas browser, globe, local search and country outlines |
| `src/livechart.js`, `src/chartdata.js`, `src/chartlabels.js`, `src/maplabels.js` and `src/mapart.js` | North-up moving map, label placement, street art and map controls |
| `src/earthdata.js`, `src/relief.js` and `src/localworld.js` | Map requests, offline elevations and local flight scenes |
| `src/streetmap.js`, `src/citymesh.js` and `src/landmarks.js` | Streets, buildings and landmark models |
| `public/views/` | Rendered thumbnails and fallback images |

## Sources

Planetary facts are rounded from [NASA's planetary overview](https://science.nasa.gov/solar-system/planets/) and its planet fact pages. [Solar System Scope](https://www.solarsystemscope.com/textures/) supplies the planet, Sun and sky maps under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The Earth and sky maps were resized and re-encoded. The site adds its own lighting and color treatment.

Earth Atlas uses [OpenFreeMap, OpenStreetMap and Mapzen](public/atlas/maps.txt), [additional city samples](public/atlas/extra.txt), [GeoNames and Google Public Data](public/atlas/places.txt), [Natural Earth boundaries](public/atlas/borders.txt) and [NOAA ETOPO relief](public/atlas/relief.txt). Keep the attribution files in `public/atlas/` and `public/textures/` with redistributed assets. Third-party software and font licenses are in `public/licenses/`.

## Flight mode

Choose **Start flight** on a planet or open `#flight` for departure from Earth. Select a planet, moon or station in the 3D scene to start a flight. The Destinations menu also includes places outside the current field of view. Select **Orbit** for a nearby view, **Explore** for terrain and cloud flight, or **Dive through** for a crossing through the center. **Dive through all 8 planets** starts a guided flight from your current planet and visits each planet in turn.

| Control | Action |
| --- | --- |
| W A S D | Fly forward, strafe or reverse |
| Drag or arrow keys | Change direction |
| E and Q | Ascend and descend |
| Shift while moving | Boost |
| Space | Brake |
| F | Choose an automatic route |
| M | Open Earth Atlas |
| C | Toggle the ship camera |
| H | Hide or show the interface |
| G | Enter the planet or return to orbit |
| X | Dive through the planet from orbit, terrain or clouds |
| R | Fly to Earth orbit |
| ? | Open the controls guide |

Moving or steering during a flight returns control to you. On a touch device drag the sky to steer and use the thumbstick to move.

Flight requires WebGL 2. The solar system uses a compressed layout with fixed positions. This is an artistic flight experience, with a fictional station and decorative asteroid belt. Use `npm test` for the route and control checks.

The navigation model is in `src/navigation.js`. The rendering and spacecraft are in `src/universe.js`, `src/starship.js` and `src/station.js`. The flight interface is in `src/flight.js` and `src/flight.css`.

## Fly through the planets

Open `#flight/venus` to start in orbit, `#flight/venus/surface` to explore the volcanic landscape, or `#flight/venus/core` to start the dive. Open `#flight/venus/tour` for the eight-planet tour starting at Venus. You can replace `venus` in these links with any of the eight planet names in lowercase. The older `#flight/surface` and `#flight/core` shortcuts still start at Earth.

- From orbit, fly toward the planet, select **Enter**, or press **G**. Mercury, Venus, Earth and Mars have terrain. Jupiter, Saturn, Uranus and Neptune have clouds instead of a solid landing surface.
- Earth has three fictional starting regions. Use **F** to pick Pacific Islands, Alpine Valley or Red Canyon. Use **M** to visit mapped locations.
- Press **X** to dive. You can also hold **Q** or fly steeply downward from the local scene. Press **G** or fly high enough to return to orbit.
- During a crossing, use A/D and E/Q or drag to move sideways and vertically. Hold W to speed up or S to reverse. Space pauses and resumes. Drag the timeline or select **Center** to stop at the midpoint. **Entry** goes back to your starting point and **Exit** takes you to the other side.
- In the tour bar, use the speed button to switch between 1×, 2× and 4×, skip ahead with the next button, or select the close button to end the tour and take control.

Outside Earth Atlas, the landscapes, skies and planetary interiors are fictional 3D environments. The local regions have boundaries. The tunnel and its materials are artistic interpretations. Each crossing reports depth in kilometres from the surface or cloud tops. The center depths use rounded mean radii. Layer boundaries are illustrative and travel time is compressed. The Sun, Moon and orbital station are viewing destinations only.

| File | Purpose |
| --- | --- |
| `src/expedition.js` and `src/expedition.css` | Descent, local flight, the crossing and return to orbit |
| `src/terrain.js`, `src/atmosphere.js` and `src/scenery.js` | Procedural terrain, weather, water, vegetation and scenery |
| `src/rocky.js` and `src/giants.js` | Crater fields, volcanoes, mesas, cloud seas, storms and auroras |
| `src/geology.js` and `src/interior.js` | Depth model, layered rock and metal shaders, crystals and particle effects |
