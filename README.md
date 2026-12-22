# Network Atlas

Network Atlas is a local technical learning platform for network engineers and technical support engineers. Network Atlas explores Cisco Unified Contact Center Enterprise through interactive diagrams, a component catalogue, a step-by-step Call Flow lesson, and single-service failure exercises. The Routing & Route Policy module covers IPv4 Static Routing, OSPF, EIGRP, BGP, redistribution and Route Lookup. Switching & VLANs covers access ports, 802.1Q and routing between VLANs.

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

## Routing & Route Policy

From the Dashboard or the **Enterprise Networking** sidebar group, open **Routing & Route Policy**. Choose **Static Routing** or **OSPF** on the shared four-router topology. **Route Learning** explains how the route to `203.0.113.0/24` is installed. **Packet Path** highlights each forwarding hop toward `203.0.113.10`.

Choose a link to disable and compare the all-up baseline with the result. With **R1–R2** down, Static Routing selects the floating route via R3. With **R2–R4** down, R1 still sends the static packet to R2, where it drops. OSPF recalculates and forwards via R3. The lab uses a single OSPF area, symmetric costs and converged snapshots.

- **EIGRP** uses the same four routers. Select a backup scenario and disable R1–R2 to compare feasible successor activation with a DUAL Query/Reply illustration. Inspect the pre-failure RD and FD values and follow the converged Packet Path.
- **BGP Best Path** compares two received paths for one prefix. Select an attribute scenario and toggle the change. Walk the applicable Cisco comparison rules, including the same-neighbor-AS MED condition. Add a same-prefix static route to see how the installed route can differ from the BGP best path.
- **BGP Failover** is inside **BGP Best Path**. Use the four-router topology to interrupt R2–R4 (eBGP) or R1–R2 (iBGP) while all physical links remain up. Step from the healthy state through failover and recovery. Switch between Route Learning and Packet Path at the same checkpoint, inspect where the route was lost, and compare the R2 and R3 paths. R2 is preferred by default and either edge can be given Local Preference 200.
- **Redistribution & Route-map** supports both directions for OSPF/EIGRP and BGP/OSPF. Trace two prefixes through Prefix-list matching, first-match Route-map decisions and destination route attributes. For OSPF → EIGRP, toggle the return tag filter at a second boundary and inspect the reverse export decision.
- **Route Lookup** compares a /25, /24 and default route, then lets you remove the destination-side return route and follow the request and reply separately.

## Switching & VLANs

Open **Enterprise Networking → Switching & VLANs** in the sidebar or use the Dashboard. In **Access & Trunk 802.1Q**, play the Frame Path from PC-A to PC-B in VLAN 10. The three-switch topology shows untagged access traffic and tagged trunk traffic. Turn off **Allow VLAN 10 on the SW2–SW3 trunk** to see SW2 drop VLAN 10 at its egress while the link still carries VLAN 20. Compare the paths in **Before / After**.

Use **Inter-VLAN Routing** to send traffic from PC-A in VLAN 10 to PC-C in VLAN 20. SW2 uses its two SVIs as the default gateways and creates a new Ethernet frame after routing the IP packet. Disable the SW2 gateways to see the off-subnet transfer stop at PC-A. The lesson assumes known MAC/ARP information when the path is available and traces one direction.

## Data Center Networking

Open **Enterprise Networking → Data Center Networking**. Switch between **Logical View** and **Physical View** at the same Traffic Flow step.

- **Data Center Overview** follows traffic across a two-leaf, two-spine fabric.
- **Nexus 9000 & vPC** compares a host member failure, a Nexus peer failure, and a peer-link failure with keepalive intact. **Build & Troubleshooting** walks through peer configuration, initialization and VLAN 10/20 forwarding. In practice, inspect simulated NX-OS output from either peer for unreachable keepalive at bring-up, a VLAN 10 mismatch, or Peer-Link Down with keepalive up. A correct answer or reveal unlocks the corresponding traffic trace.
- **VSS** illustrates an active chassis failure with a shared control plane and MEC. **HSRP** shows an active gateway failure while the host keeps its virtual gateway IP.
- **VXLAN/EVPN** traces EVPN Type 2 MAC/IP learning, Route Target import, VLAN-to-VNI mapping, VXLAN encapsulation, routed transit and decapsulation. Compare the healthy path via Spine 1 with an underlay failure that uses Spine 2, or choose a Route Target mismatch to see the missing remote entry. In **Single Site**, switch between **EVPN Route Learning** and **VXLAN Traffic Flow** on the same topology. In **Multi-Site**, follow local or cross-site traffic and compare both paths with **DCI Up** and **DCI Down**. The example uses a single DCI between two Border Gateways and shows the converged result after a failure.

## Checks and production build

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

The production build is written to `dist/`. Vite preview serves it locally. Development and preview servers serve static frontend assets on loopback by default.

Pinned versions are React and React DOM 19.3.1, TypeScript 5.9.3, Vite 8.4.2, Vite React plugin 6.3.1, and Vitest 5.1.2. The package manifest also pins the React type packages. HTML, CSS and inline SVG supply the interface and diagrams.

## Static password screen

Network Atlas opens with a shared-password form. A successful login is remembered in the current browser until **Logout** is selected. Logging out returns the app to the password screen and clears the saved login. The screen supports English and Thai.

The verifier is derived using PBKDF2 through Web Crypto. Use HTTPS or localhost for password verification. The public frontend and its saved login marker are accessible to browser inspection, so this feature is a convenience gate for educational content. The public GitHub repository and static assets remain accessible.

## Deploy to GitHub Pages

The repository includes a GitHub Actions workflow in `.github/workflows/deploy-pages.yml`. It installs the locked dependencies, runs the tests, builds the website and publishes `dist/` when `main` is pushed or the workflow is run manually.

1. Commit and upload the project to the GitHub repository.
2. Open **Settings → Pages** for the repository. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Open **Actions → Deploy Network Atlas to GitHub Pages** and use **Run workflow** on `main` for the first deployment if needed.
4. Open the website URL displayed by the successful deployment. For this repository, the default URL is `https://neunglab.github.io/Network-learning-platform/`.

GitHub Free supports Pages from a public repository. Pages from private repositories require an eligible paid plan, and published Pages content is generally publicly accessible. Review the learning material before making it publicly available.

The relative Vite base (`./`) supports the repository subdirectory and other static hosts, including a NAS web server. The finished website runs entirely in the browser using static assets. It requires no local development server, backend or database.

See the [GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Repository layout

```text
.
├── AGENTS.md, CHANGELOG.md, PROJECT_MASTER_SPEC.md, README.md
├── index.html, package.json, pnpm-lock.yaml, tsconfig.json, vite.config.ts
├── .github/workflows/deploy-pages.yml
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
    ├── modules/routing-policy/      IPv4 routing lab, topology and simulation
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
