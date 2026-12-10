# Future backend plan

The current deployment is a static frontend. `ModuleRepository` is the asynchronous client boundary. It currently resolves metadata and definitions from a validated in-memory registry.

A future backend can supply those definitions through a REST adapter implementing the same interface. Validate remote payloads at the API boundary before rendering and version the topology format before independently deploying adapters and clients. The browser can keep the renderer, camera and navigation. Content authoring, identity, access policy, persistence and sensitive simulation rules can move behind the API when authorized.

Browser code and bundled data are inspectable. Any future access control and sensitive processing must be enforced by the backend. The planned platform may use Node.js, TypeScript, a database and a Docker deployment when those requirements are authorized.
