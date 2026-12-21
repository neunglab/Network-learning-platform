# Development roadmap

| Scope | Status | Deliverable |
| --- | --- | --- |
| Phase 1, Milestone 1 | Implemented | Local application, Cisco UCCE component catalogue, three synchronized architecture views, reference material, validation and tests |
| Phase 1, Milestone 2 | Initial scope implemented | One inbound SIP and IVR scenario, deterministic playback and distinct signaling, routing and media paths |
| Phase 1, Milestone 3 | Initial scope implemented | Six isolated service failures, three call phases, visual traffic comparisons, four-checkpoint playback and tool-guided troubleshooting for service and configuration symptoms |
| Phase 1, Milestone 4 | Initial modules implemented | Routing & Route Policy with Static Routing, OSPF, EIGRP, Cisco BGP Best Path and session failover, redistribution and Route-map filtering, and Route Lookup. Switching & VLANs with 802.1Q, trunk filtering and SVI-based inter-VLAN routing. Data Center Networking with leaf–spine, N9K vPC, VSS, HSRP and VXLAN/EVPN |
| Static GitHub Pages hosting | Workflow prepared | Automated tests, production build and deployment from the repository once Pages is enabled |
| Phase 2 | Planned | API, server-side simulation, identity, administration, persistence and deployment |
| Production device integration and protocol emulation | Unsupported | Educational architecture and behavior remain the scope |

Additional technology modules, support modes and assessments remain planned.

## Additional Milestone 2 scope

Additional call scenarios, including an explicit waiting-queue branch, adjustable playback speed and a general communication-flow catalogue remain planned. The initial lesson follows one normal call through IVR to an available agent.

Additional VM and site outages, simultaneous faults, measured failover timing and production diagnostics remain outside the initial failure lab.
