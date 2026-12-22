# Application architecture

Network Atlas is a local browser application. React owns navigation, theme, language preference and selection. Technology modules provide content, topology and authored diagram geometry through a local repository. The topology engine validates data and derives mappings without React. The SVG renderer consumes geometry and derived selection state.

```mermaid
flowchart LR
  App["React application"] --> Repository["Module repository interface"]
  Repository --> Registry["Local registry"]
  Registry --> Module["Cisco UCCE data and layouts"]
  Registry --> Routing["Routing & Route Policy lab"]
  Registry --> Switching["Switching & VLANs lab"]
  Registry --> DataCenter["Data Center Networking lab"]
  Registry --> Validation["Topology validation"]
  App --> Selection["Topology selection"]
  App --> SVG["Shared SVG renderer"]
  Selection --> SVG
```

## Decision record

Accepted for Milestone 1 on 2026-12-10. A single typed graph is the source of component identity, placement and communication. Each view supplies its own coordinates and sources its objects from that graph. This preserves selection across views and allows new modules to use the same renderer. Authored geometry gives predictable label placement and link routing. New views require explicit coordinates and validation. A React-free simulation contract reserves the future integration point.

The shared app shell sits in `src/app`. Reusable SVG, graph, registration and repository code sit in `src/core`. Module-specific content, references, layouts and tests sit in `src/modules/cisco-ucce`. Shared iconography and styling sit in `src/shared`. A compact folder structure keeps related files together while the project has a single module.

## Call Flow

The application mounts the generic Call Flow player when a registered module supplies a scenario. The deterministic playback reducer and scenario types live in `src/core/simulation/`. The player holds playback state and handles the timer, and the SVG renderer draws the active routes. UCCE-specific steps and flow geometry live in the UCCE module. These data remain independent of the architecture view geometry.

The locale preference is stored in the browser alongside the theme. Modules can provide Thai educational copy keyed by component, connection, and scenario step IDs. English copy remains the fallback. Changing language updates displayed copy without changing topology identities or playback state.

The shell owns font size and desktop sidebar visibility. A shared text scale applies to HTML controls and a constrained diagram text scale keeps labels within the authored SVG geometry. Both preferences persist in browser storage. Fullscreen uses the same font size control state inside the architecture workspace.

## Routing lab

The Routing & Route Policy module runs a React-free model of the shared IPv4 topology. It resolves directly attached static next hops or computes converged OSPF and EIGRP paths before tracing a packet through the installed routes. The lab renders the same calculated state in Route Learning, Packet Path and the before/after comparison.

React-free BGP and route policy models supply the comparison rules, Route-map decision and selected forwarding result. BGP path selection and installation in the routing table are distinct, and IPv4 lookup applies longest-prefix matching to the installed table.

## Switching lab

Switching & VLANs registers a three-switch topology with VLAN 10 and 20. Its deterministic Frame Path model applies an allowed list at the SW2 trunk egress and can model a routing boundary at the two SW2 SVIs. The diagram, playback controls and before/after results use the same trace.

## Data Center Networking

The data center module maps each playback checkpoint to the same link and device identifiers in the logical and physical diagram. Its local model describes sample data-plane and control-plane paths and failure states. VXLAN traffic is illustrated across a routed fabric with a designated EVPN route reflector.

Single Site shares one diagram for the separate EVPN advertisement and VXLAN data traces. The Multi-Site topology represents two site-local fabrics, two Border Gateways and a single interconnect. Its state model compares converged intra-site and inter-site traffic.

The Nexus vPC operations model derives build checkpoints, peer command results and known-unicast sample paths for the troubleshooting exercises. The UI reveals the fault diagram after an answer or explicit reveal.

## Static access screen

The application shell mounts after a shared-password check succeeds. The access screen uses Web Crypto and keeps a versioned login marker in browser storage. Logout clears the marker and unmounts the application shell. The static hosting model exposes the frontend assets and does not enforce server-side access control.
