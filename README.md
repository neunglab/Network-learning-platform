# Network Atlas

Network Atlas is a local technical learning platform for network engineers and technical support engineers. Network Atlas explores Cisco Unified Contact Center Enterprise through interactive diagrams, a component catalogue, a step-by-step Call Flow lesson, and single-service failure exercises.

## Run on macOS

Use a standalone Node.js 22.13 or newer and pnpm 11.25.0. A standard Node.js installation includes npm. Install pnpm if needed.

```sh
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local application](http://127.0.0.1:5173). Initial dependency installation uses the npm registry. The running application uses local assets and data. Cisco reference links open the public source documentation when chosen.

The application opens on the Logical View with Router A selected. Use **Dashboard** to browse available modules and **Component Overview** to search for specific components. Select or focus a diagram object and press Enter or Space to inspect it. Switch views to trace its placement. Use the zoom controls or drag the canvas to pan. With the canvas focused, use the arrow keys, plus, minus, and Home. Use **Enter fullscreen** beside Reset to fit the diagram to the screen. You can keep switching architecture views, selecting components and using zoom. Press Escape or choose **Exit fullscreen** to return with your selection intact. Escape clears diagram selection in the regular view.

Open **Call Flow** beside the three architecture tabs to follow a nine-step example from external SIP ingress through IVR to an agent phone. Use **Play**, **Stop**, **Previous**, **Next**, or **Restart**, or choose a step directly. Stop holds the current step. The separate SIP signaling, routing control and RTP audio paths are explained alongside the diagram. Use **Enter fullscreen** at the top of Call Flow to expand the diagram and current step together. Escape returns to the regular layout at the current step, with playback continuing if it was running. The same font size preference applies in normal and fullscreen layouts.

The **English / ไทย** selector sits beside the theme control. Thai mode uses Thai explanations in Component Overview, Component details, and Call Flow while keeping system names and diagrams in their original technical terminology. The selected language is saved in the browser.

On desktop, use the sidebar button at the upper left to hide or restore the navigation and expand the workspace. The **Font size** selector beside the language selector applies Small, Medium, or Large across the app, including diagram labels. In fullscreen, the selector appears beside the view tabs. The browser remembers the font size and desktop sidebar preferences.

Open **Call Flow Mapping** to inspect the same nine steps by traffic type and follow application participants to their VM and Host. Open either architecture view to highlight that step’s mapped objects. Scenario-only participants are explicitly marked where physical placement is unavailable.

Open **Failure Simulation** to select one service failure and compare **Normal** and **Fault** for incoming routing, IVR or queuing, and an established agent call. Switch to **Timeline** to play four checkpoints from Before failure to Recovery with all three call impacts shown together. In **Troubleshoot from symptoms**, choose a symptom and an inspection tool to reveal a simulated result and suggested follow-up. Cases include failed CUIC reports, denied Agent Config changes, and a missing Finesse gadget. Correct answers or explicit reveals unlock Timeline for service-down incidents. See the [UCCE reference architecture](docs/UCCE_REFERENCE_ARCHITECTURE.md) for the assumed behavior.

## Checks and production build

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

The production build is written to `dist/`. Vite preview serves it locally. Development and preview servers serve static frontend assets on loopback by default.

Pinned versions are React and React DOM 19.3.1, TypeScript 5.9.3, Vite 8.4.2, Vite React plugin 6.3.1, and Vitest 5.1.2. The package manifest also pins the React type packages. HTML, CSS and inline SVG supply the interface and diagrams.

## Repository layout

```text
.
├── AGENTS.md, CHANGELOG.md, PROJECT_MASTER_SPEC.md, README.md
├── index.html, package.json, pnpm-lock.yaml, tsconfig.json, vite.config.ts
├── docs/
└── src/
    ├── main.tsx
    ├── app/                        Application shell and component inspector
    ├── core/
    │   ├── data-access/             Module loading interface and local adapter
    │   ├── module-registry/         Validated module registration
    │   ├── simulation/             Scenario definitions and playback state
    │   ├── topology/               React-free models, validation and selection
    │   └── visualization/          Architecture and call-flow SVG renderers
    ├── modules/cisco-ucce/
    │   ├── content/                 Component explanations
    │   ├── data/                    Reference topology and inbound call scenario
    │   ├── references/              Cisco source catalogue
    │   ├── views/                   Diagram geometry
    │   └── tests/                   Topology, selection and registry tests
    └── shared/                      Shared styles and icons
```

## Project documentation

- [Architecture](docs/ARCHITECTURE.md) and [module development](docs/MODULE_DEVELOPMENT_GUIDE.md)
- [Topology data model](docs/TOPOLOGY_DATA_MODEL.md) and [UCCE reference architecture](docs/UCCE_REFERENCE_ARCHITECTURE.md)
- [Technical references](docs/TECHNICAL_REFERENCES.md) and [known limitations](docs/KNOWN_LIMITATIONS.md)
- [Testing guide](docs/TESTING_GUIDE.md) and [development roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Simulation and Call Flow design](docs/SIMULATION_ENGINE_DESIGN.md) and [future backend plan](docs/FUTURE_BACKEND_PLAN.md)

## Educational scope

The module uses Cisco Unified CCE 12.6(2) and the 2000 Agent Reference Design as its teaching reference. Host assignments and selected endpoint paths are simplified. The About page contains the educational disclaimer and technical references.
