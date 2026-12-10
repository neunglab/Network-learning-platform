# Module development guide

A technology module owns its technical definitions and source references. The app shell, topology engine and renderer work with shared interfaces. The UCCE module is the example under `src/modules/cisco-ucce/`.

1. Read the [master specification](../PROJECT_MASTER_SPEC.md), check the authorized milestone and choose a documented reference release.
2. Write original component explanations and register public references with stable IDs. Identify educational simplifications at the object, link or module level.
3. Define selectable objects, parent mappings and communications in module data. Reuse a single object ID wherever the same entity appears.
4. Create view layouts separately. Draw only meaningful relationships for each view and keep diagram labels legible at tablet widths.
5. Expose a `ModuleDefinition` with metadata, topology, views and valid defaults. Register it at the composition root in `src/main.tsx` when the module is authorized.
6. Add module-specific validation and selection tests, check the renderer in a browser, and update related documentation and the changelog.

Use the asynchronous module repository to discover or load modules. Keep product-specific rendering decisions in layout data and reusable visual behavior in the visualization layer. Use the component catalogue and inspector to display descriptions and references.
