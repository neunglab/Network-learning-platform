# Application architecture

Milestone 1 is a local browser application. React owns navigation, theme, language preference and selection. Technology modules provide content, topology and authored diagram geometry through a local repository. The topology engine validates data and derives mappings without React. The SVG renderer consumes geometry and derived selection state.

```mermaid
flowchart LR
  App["React application"] --> Repository["Module repository interface"]
  Repository --> Registry["Local registry"]
  Registry --> Module["Cisco UCCE data and layouts"]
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
