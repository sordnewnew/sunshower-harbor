# Sunshower Harbor · 天気雨の港

An interactive, **100% procedurally generated 3D miniature fishing harbor** rendered in `Three.js` with custom `GLSL` shaders — zero external 3D models (`.glb`/`.obj`), zero CDN dependencies, and zero build step.

> **Live Interactive Demo** *(enable GitHub Pages on `main` / `/ (root)`)*:
> `https://sordnewnew.github.io/sunshower-harbor/`

## Controls

- **Left-drag / 1-finger drag**: Orbit camera
- **Scroll / 2-finger pinch**: Zoom
- **Right-drag / 2-finger drag**: Pan

## Technical Highlights

- **Pure Code Procedural Geometry**: Every structure — L-shaped pier, three fishing boats with cabins + dinghy, see-through harbor warehouse, tiled coastal house, red-and-white lighthouse, seawall, tetrapods, seabed, fish school, vending machine, instrument cases, and clear umbrella — is constructed procedurally in native ES Modules.
- **Static Batching Optimization (`src/kit.js`)**: Static geometries are merged by material to minimize draw calls while keeping boats, mooring lines, rain streaks, ripples, seagulls, seaweed, fish, windsock, and flags independently animated.
- **Custom GLSL Water & Weather Cycles (`src/environment.js`)**: Posterized color-block water reflections via custom shaders, subtle sunshower rain streaks, a rainbow fade-in cycle (`~59s`), and lighthouse beacon flash cycle (`~81s`).
- **Self-Contained Static Deployment**: Vendored `Three.js r170` lives in `vendor/` — runs directly on GitHub Pages or any static HTTP server with zero `npm install`.

## Local Preview

Requires Node.js 18+ (or any static HTTP server such as `python -m http.server`):

```bash
node server.mjs
# Open http://localhost:4173
```

## Module Structure

```text
sunshower-harbor/
├── index.html           # Entry HTML + importmap
├── server.mjs           # Zero-dependency Node static dev server
├── src/
│   ├── main.js          # Renderer, camera, lighting & animation loop
│   ├── kit.js           # Procedural geometry primitives & material batching
│   ├── shore.js         # Pier, seawall, props & seabed details
│   ├── boats.js         # Fishing boats, cabins & dinghy
│   ├── architecture.js  # Harbor warehouse, coastal house & lighthouse
│   └── environment.js   # Custom GLSL water, rain, ripples, rainbow & wildlife
└── vendor/              # Bundled Three.js r170 + MIT license
```

## License

Project code under MIT License. `Three.js r170` is licensed under the MIT License (see [`vendor/THREE-LICENSE.txt`](./vendor/THREE-LICENSE.txt)).
