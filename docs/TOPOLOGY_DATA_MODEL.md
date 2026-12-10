# Topology data model

The React-free types live in `src/core/topology/types.ts`. A module defines component descriptions, topology objects, communication links and references. Architecture views consume those IDs and define zones, labels and coordinates.

| Model | Purpose |
| --- | --- |
| Component definition | Reusable function, responsibilities, deployment, redundancy, troubleshooting and references |
| Topology object | Selectable role instance, deployment instance, VM, host, endpoint or network segment |
| Parent relationship | Ownership and placement dependency between layers |
| Communication link | Two endpoint IDs, category, purpose, source and optional verified interface or protocol |
| Architecture view | View identity, dimensions, positioned objects, zone shapes and authored link routes |
| Technical reference | Stable reference ID, public URL and explanation of its coverage |

The placement chain is **logical application role → deployment instance and guest OS → VM → physical host**. Endpoints and network segments sit outside that chain. In the UCCE module, Router A and Logger A share the Rogger A deployment, and the Rogger VM maps to Host A. The deployment view includes the same logical role IDs as selectable tags. Each guest OS is shown on its deployment boundary, with its VM selectable in the physical layer.

Selection includes the exact object, its ancestors, its descendants and the communication links incident to the exact object or its descendants. A peer can project onto its placement in another view. Selecting one role keeps sibling roles distinct unless they have their own communication relationship with that role. The exact selection remains in the inspector across view changes.

The registry validates unique, well-formed IDs, reference resolution, allowed parent kinds, consistent sides, connectivity layers, geometry, and default selection. Validation runs before the local repository exposes a module. Parent types advance through fixed layers, so a cycle requires an invalid kind relationship.

## Call Flow Mapping

A Call Flow participant can refer to an existing topology object by ID. Mapping follows that object's ancestors for its deployment, VM, and host, with separately classified external endpoints and scenario-only participants. A flow route can refer to an existing architecture link. Validation requires that link's endpoints and communication category to agree with the flow route. Physical highlighting reuses the mapped VMs, hosts and modeled endpoints. It does not infer packet routes or physical links. The Call Flow step supplies transmission order, direction and protocol category.
