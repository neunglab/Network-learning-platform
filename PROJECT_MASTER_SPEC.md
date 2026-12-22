# PROJECT MASTER SPECIFICATION

# Interactive Network Knowledge Transfer Platform

**Version:** 1.1\
**Initial Module:** Cisco UCCE\
**Current Phase:** Frontend-Only Prototype\
**Implemented Scope:** Milestones 1–3 and the Milestone 4 Routing, Switching and Data Center labs\
**Development Environment:** macOS

---

# 1. Project Vision

Build a professional, modular, interactive web-based Knowledge Transfer and Technical Learning Platform for Network Engineers and Technical Support Engineers.

The platform should transform complex networking technologies, system architectures, communication flows, and troubleshooting concepts into interactive visual learning experiences.

The primary objectives are:

- Help junior engineers understand complex technologies.
- Visualize logical and physical system architectures.
- Explain communication between devices and application components.
- Demonstrate normal system behavior.
- Demonstrate failure scenarios and redundancy behavior.
- Improve troubleshooting and technical escalation capabilities.
- Reduce dependency on individual senior engineers.
- Provide a foundation for continuous technical knowledge sharing.
- Create a maintainable and extensible educational software platform.

This project is an educational architecture and technology simulator, not a production network emulator.

The platform does not need to reproduce real Cisco operating systems, application binaries, or complete CLI functionality.

Focus on understanding concepts, architecture, communication, behavior, and troubleshooting.

---

# 2. Project Principles

Follow these principles throughout the project:

- Visual Learning First.
- Architecture Before Implementation.
- Modular Design.
- Separation of Concerns.
- Technology Accuracy.
- Maintainability.
- Extensibility.
- Reusable Components.
- Progressive Complexity.
- Minimal Dependencies.
- Documentation Driven Development.

The platform should explain technologies through interactive diagrams, animations, state changes, and clear technical explanations.

Do not create unnecessary complexity.

Do not attempt to build a full network emulator such as GNS3, EVE-NG, or Cisco Packet Tracer.

---

# 3. Project Independence and Educational Scope

This project must be developed as an independent educational platform.

Use only:

- Generic reference architectures.
- Publicly available technical information.
- Independently created diagrams.
- Independently written educational explanations.
- Fictional topology examples.
- Publicly documented technology behavior.

Do not include:

- Real customer information.
- Customer network diagrams.
- Customer IP addresses.
- Customer hostnames.
- Production configurations.
- Internal company documents.
- Production logs.
- Credentials.
- Confidential information.
- Proprietary software or copied source code.

Create original diagrams and educational content based on publicly documented technical concepts.

Use official Cisco documentation as the preferred technical reference.

Clearly distinguish documented behavior from simplified educational assumptions.

---

# 4. Technology Stack

Use the following technology stack:

## Frontend

- React
- TypeScript
- Vite
- HTML5
- CSS
- SVG

## Data Definitions

- TypeScript interfaces
- Typed data objects
- JSON where appropriate

## Testing

- Vitest or another suitable lightweight testing framework.
- Use additional testing tools only when justified.

## Future Backend — Do Not Implement Yet

- Node.js
- TypeScript
- REST API
- Authentication
- Database if required
- Docker deployment

The initial application must run locally on macOS using a modern web browser.

The Phase 1 application must not require:

- Backend server
- Database
- Cloud services
- External APIs
- User authentication
- Paid services

Use local data and local processing.

Enable TypeScript strict mode.

Use stable, compatible dependencies and document the selected versions.

---

# 5. Development Roadmap

The platform will be developed incrementally.

## Phase 1 — Frontend-Only Educational Prototype

### Milestone 1 — Platform and Cisco UCCE Architecture

- Platform foundation.
- Application layout.
- Module registration architecture.
- Cisco UCCE module.
- Component Overview.
- Logical View.
- Deployment View.
- Physical View.
- Cross-view component highlighting.
- Side A / Side B architecture.
- Component information panel.
- Basic communication relationship visualization.
- Technical reference documentation.

### Milestone 2 — Cisco UCCE Call Flow

- Call Flow Animation.
- Communication Flow Animation.
- Timeline controls.
- Simulation state engine.
- Signaling, routing control, and media visualization.

### Milestone 3 — Cisco UCCE Failure Simulation

- Failure Simulation.
- Dependency impact analysis.
- High availability scenarios.
- Recovery scenarios.
- Troubleshooting guidance.

### Milestone 4 — Additional Technology Modules

- Implemented initial module under Enterprise Networking: Routing & Route Policy with Static Routing and OSPF on a shared IPv4 topology.
- Compare Route Learning and Packet Path step by step, and compare normal state with one selected link down.
- Routing & Route Policy also implements an EIGRP DUAL lesson, selected Cisco BGP best-path comparisons, redistribution with route-map filtering between OSPF/EIGRP and BGP/OSPF, and longest-prefix and return-path troubleshooting.
- Switching & VLANs uses three switches and three PCs to illustrate Access Ports, 802.1Q trunks, an allowed-VLAN failure, and the SVI forwarding path between VLANs 10 and 20.
- BGP Failover models eBGP and iBGP session loss on a four-router topology with physical links still up. Route Learning and Packet Path share a timeline from healthy state through failover and recovery.
- Data Center Networking teaches leaf–spine topology, Nexus 9000 vPC, Catalyst VSS, HSRP, and VXLAN/EVPN with Logical and Physical diagrams and step-by-step traffic. VXLAN/EVPN separates route learning from forwarding in Single Site and compares local and cross-site traffic across the Border Gateways in Multi-Site. The Nexus vPC simulator covers construction, initialization, sample forwarding and guided diagnosis of keepalive, VLAN consistency and peer-link outages.
- Additional networking technology modules.
- Cross-module comparisons.
- Learning Mode.
- Support Mode.
- Knowledge assessments.

## Phase 2 — Future Full-Stack Platform

- Backend API.
- Server-side simulation engine.
- Authentication.
- Authorization.
- User management.
- Learning progress.
- Content management.
- Database.
- Docker deployment.
- Optional backend cloud hosting.

The implemented UCCE lessons cover one nine-step inbound call with Logical and Physical Mapping, six single-service failure timelines with call-phase impact, and symptom-led troubleshooting with simulated tool results. Routing & Route Policy, Switching & VLANs, and Data Center Networking are the authorized Milestone 4 modules.

Static frontend publishing via GitHub Pages is authorized, with a workflow that tests and builds the application before publishing. A client-side shared-password screen with a remembered browser login and logout is authorized as a convenience gate.

Do not implement future milestones without explicit authorization.

---

# 6. Technology Categories

Design the platform to support independently developed technology modules.

## Enterprise Networking

### Layer 2 Switching

- Ethernet Switching
- MAC Address Learning
- Frame Forwarding
- VLAN
- Access Port
- Trunk Port
- STP
- RSTP
- EtherChannel
- LACP
- Port Security

### Layer 3 Routing

- Inter-VLAN Routing
- Static Routing
- OSPF
- BGP
- Route Redistribution
- Routing Table
- Route Selection

### High Availability

- HSRP
- VRRP
- Catalyst StackWise
- Virtual Switching System (VSS)
- Nexus vPC
- Technology Comparison

### Campus Networking

- Cisco Catalyst architecture
- Catalyst 6500 Series
- Catalyst 4500 Series
- Supervisor redundancy
- Chassis components
- Campus redundancy concepts

### Data Center Networking

- Cisco Nexus 7000
- Cisco Nexus 9000
- vPC
- VDC
- Fabric Modules
- Supervisor Modules
- Line Cards
- Leaf-Spine Architecture
- VXLAN
- Cisco ACI

### WAN and Branch Networking

- Cisco ASR
- DMVPN
- Hub and Spoke
- Branch Communication
- WAN Redundancy

### Network Security

- Cisco ASA
- ACL
- NAT
- Firewall Communication Flow

## Collaboration and Contact Center

- Cisco UCCE
- Cisco CUCM
- Cisco CVP
- Cisco Finesse
- Cisco CUIC
- Contact Center Architecture
- Call Flow
- High Availability

## Network Access Security

- Cisco ISE
- RADIUS
- Authentication
- Authorization
- 802.1X
- MAB
- Policy Services
- Distributed Deployment

These categories define the future direction of the platform.

Routing & Route Policy, Switching & VLANs, and Data Center Networking belong under Enterprise Networking.

---

# 7. Application Architecture

Design the application using clear architectural boundaries.

## 7.1 Platform Core

Responsible for:

- Application layout.
- Main navigation.
- Technology category management.
- Module registration.
- Shared UI components.
- Application settings.
- Theme management.
- Common application interfaces.

Platform Core must not contain UCCE-specific technical logic.

## 7.2 Technology Modules

Each technology module must be independently maintainable.

Each module should contain its own:

- Module metadata.
- Topology definitions.
- Component definitions.
- Learning content.
- Architecture views.
- Technical references.
- Future simulation rules.
- Future scenarios.
- Tests.

Adding a new module should require minimal changes to Platform Core.

## 7.3 Topology Engine

Responsible for:

- Topology nodes.
- Logical components.
- Deployment objects.
- Physical infrastructure.
- Communication relationships.
- Dependency relationships.
- Component mappings.
- Topology validation.

The topology data model must be independent of React and SVG rendering.

## 7.4 Visualization Engine

Responsible for:

- SVG rendering.
- Network diagram components.
- Connection lines.
- Component selection.
- Status visualization.
- Cross-view highlighting.
- Pan and zoom.
- Diagram legends.
- Future animation rendering.

The Visualization Engine must not determine technical simulation behavior.

## 7.5 Simulation Engine

Reserve a clear architectural boundary for the future Simulation Engine.

Future responsibilities include:

- Simulation state.
- Event processing.
- State transitions.
- Component health.
- Communication events.
- Failure events.
- Dependency impact.
- Recovery behavior.
- Timeline management.
- Reset and replay.

Simulation logic must be independent of React, browser-specific APIs, and visual rendering where practical.

Do not implement a complete Simulation Engine during Milestone 1.

Define only the interfaces and architectural boundaries needed for future integration.

## 7.6 Data Access Layer

Provide a simple abstraction for loading:

- Module metadata.
- Topology definitions.
- Component descriptions.
- Learning content.
- Technical references.

Use local implementations during Phase 1.

Design interfaces so that a future backend API can replace local data access without requiring a complete UI rewrite.

Avoid unnecessary abstraction or overengineering.

---

# 8. Suggested Project Structure

Use the following structure as a starting point.

Adjust only when there is a clear architectural reason.

```text
network-learning-platform/
├── src/
│   ├── app/
│   │   ├── layout/
│   │   ├── navigation/
│   │   └── providers/
│   ├── core/
│   │   ├── topology/
│   │   ├── visualization/
│   │   ├── simulation/
│   │   ├── data-access/
│   │   └── module-registry/
│   ├── modules/
│   │   └── cisco-ucce/
│   │       ├── components/
│   │       ├── data/
│   │       ├── models/
│   │       ├── views/
│   │       ├── content/
│   │       ├── references/
│   │       └── tests/
│   ├── shared/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── utilities/
│   │   └── styles/
│   ├── assets/
│   └── main.tsx
├── public/
├── tests/
├── docs/
├── AGENTS.md
├── README.md
├── PROJECT_MASTER_SPEC.md
├── CHANGELOG.md
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Do not create unnecessary empty directories or placeholder implementations.

Document important deviations from this structure.

---

# 9. Cisco UCCE Module — Milestone 1

Create the first fully functional learning module for Cisco Unified Contact Center Enterprise.

The initial module must focus on helping engineers understand:

- What Cisco UCCE is.
- What its major components do.
- How logical components relate to deployment objects.
- How deployment objects relate to physical infrastructure.
- Why redundant Side A and Side B architectures exist.
- How major components communicate at a high level.

Use a generic Cisco UCCE reference deployment.

Select and document an appropriate reference release and deployment model.

Do not mix architectural behavior from different releases without clearly explaining the differences.

---

# 10. Cisco UCCE Component Overview

Include the following components where applicable to the selected reference architecture:

- Router
- Logger
- Rogger
- Peripheral Gateway (PG)
- Cisco Unified CVP
- Cisco Unified CM (CUCM)
- Cisco Finesse
- Cisco Unified Intelligence Center (CUIC)
- Administration Workstation (AW)
- Historical Data Server (HDS)
- Agent Desktop
- Voice Gateway or SIP ingress
- Physical virtualization host

For each component, provide:

- Component name.
- Full product or component name.
- Primary function.
- Major responsibilities.
- Related components.
- High-level communication relationships.
- Deployment model.
- Redundancy considerations.
- Basic troubleshooting considerations.
- Official technical references where available.

Every major component must be selectable.

When selected, display relevant information in a dedicated information panel.

Keep explanations clear and appropriate for junior technical support engineers.

Do not invent Cisco-specific behavior.

---

# 11. Architecture Views

Implement three interactive architecture views using the same underlying topology data model.

## 11.1 Logical View

Show individual application components and logical relationships.

For example:

- Router as an independent logical component.
- Logger as an independent logical component.
- Peripheral Gateway as a logical component.
- CUCM, CVP, Finesse, CUIC, and AW/HDS with their documented relationships.

The Logical View must help users understand application functionality without requiring knowledge of physical servers.

Show communication lines only when supported by the selected reference architecture.

Provide a legend explaining connection types.

## 11.2 Deployment View

Show how logical components are deployed into operating-system instances, servers, or virtual machines.

Example:

Rogger Side A:

- Router Side A
- Logger Side A

Rogger Side B:

- Router Side B
- Logger Side B

Explain that Rogger is a combined deployment of Router and Logger functions.

Do not present Rogger as an additional independent application component.

Show component grouping and deployment boundaries clearly.

Distinguish:

- Logical application component.
- Application instance.
- Operating-system instance.
- Virtual machine.

## 11.3 Physical View

Show a simplified generic physical infrastructure.

Include:

- Physical servers.
- Virtualization hosts.
- Virtual machines.
- Hosted application components.
- Relevant network connectivity.

Make it possible to understand which logical components depend on which physical infrastructure.

Use fictional physical host assignments.

Clearly label these assignments as educational examples, not mandatory Cisco deployment requirements.

Do not imply that every Cisco UCCE installation uses the same physical server architecture.

---

# 12. Cross-View Component Mapping

This is a critical requirement.

All architecture views must use a single shared topology data model.

Selecting an object must allow users to identify related objects across the three architecture views.

Example:

Select Router Side A in Logical View.

The application should identify:

- Router Side A.
- Rogger Side A.
- Associated VM.
- Associated physical virtualization host.

Select a physical host in Physical View.

The application should identify:

- Hosted VMs.
- Hosted deployment objects.
- Associated logical application components.

Requirements:

- Preserve selection when switching views.
- Highlight matching objects.
- Highlight parent and child relationships where appropriate.
- Display the selected object's details.
- Avoid duplicated or inconsistent topology definitions.

Use stable unique identifiers for all objects.

Validate mappings and relationships.

---

# 13. Side A and Side B Architecture

Create a clear educational representation of redundant Cisco UCCE architecture.

Show:

- Side A.
- Side B.
- Relevant components in each side.
- Documented inter-side relationships.
- Public network concepts.
- Private network concepts.
- Component redundancy relationships.
- High-level synchronization concepts.

Use visually distinct areas for Side A and Side B.

Allow users to select components and inspect related communication paths.

Explain why redundant sides exist.

Do not assume:

- All components operate active-active.
- All components have identical failover behavior.
- All components require the same redundancy mechanisms.
- All deployments use identical physical or virtual infrastructure.

Base explanations on the selected Cisco reference architecture.

Clearly document deployment-specific assumptions.

---

# 14. Communication Relationship Visualization

Implement basic interactive communication highlighting during Milestone 1.

When a user selects a component:

- Highlight directly related components.
- Highlight relevant connection lines.
- Reduce the visual prominence of unrelated components.
- Display the purpose of each relationship.
- Display the communication category where known.
- Display protocol information only when verified.
- Distinguish logical communication from physical network connectivity.

Possible communication categories include:

- Routing control.
- Application signaling.
- Database replication.
- Component synchronization.
- Agent communication.
- Reporting.
- Management.
- Media.

Animated inbound call flow is covered in Milestone 2.

Do not display unsupported or invented protocol details.

---

# 15. Call Flow Animation

The implemented inbound lesson follows nine steps from SIP ingress through IVR to an Agent. Call Flow Mapping traces each step to its Logical and Physical participants.

The lesson covers:

- Incoming customer call.
- CVP communication.
- CUCM communication.
- UCCE routing decisions.
- Peripheral Gateway interactions.
- Agent selection.
- Agent notification.
- Call connection.

The visualization distinguishes:

- Call signaling.
- Routing control.
- Media flow.
- Application communication.

The playback controls include:

- Play.
- Stop at the current step.
- Next step.
- Previous step.
- Restart.
- Direct step selection.

Adjustable playback speed remains future scope.

Each step must include a technical explanation.

Call-flow behavior must reflect a documented and explicitly identified reference scenario.

Do not imply that voice media necessarily passes through Router, Logger, or other control-plane components.

---

# 16. Failure Simulation

The implemented lab covers single failures of Router A, Logger A, Agent PG A, VRU PG A, HDS A and CUIC A. The timeline compares the healthy state, the outage, failover and recovery for new, IVR or queued, and connected calls. The symptom-led practice also covers report failures, Agent Config changes and missing Finesse gadgets.

Future scenarios may include:

- Rogger VM failure.
- CVP failure.
- CUCM failure.
- Physical host failure.
- Network connectivity failure.
- Side A failure.
- Side B failure.

Future simulations should demonstrate:

- Initial healthy state.
- Triggered failure event.
- Affected components.
- Dependency impact.
- Expected service impact.
- Redundancy behavior.
- Recovery behavior.
- Troubleshooting considerations.

Future simulation rules must be deterministic and testable.

The animation must visualize Simulation Engine output rather than independently inventing results.

Do not claim that educational simulation results guarantee actual production behavior.

---

# 17. Future Learning Mode and Support Mode

Design the platform so these modes can be introduced later.

## Learning Mode

Focus on:

- Architecture.
- Technology explanations.
- Component relationships.
- Interactive diagrams.
- Communication animations.
- Failure scenarios.
- Knowledge assessments.

## Support Mode

Focus on:

- Component functions.
- Typical symptoms.
- Initial troubleshooting.
- Read-only diagnostic guidance.
- Information collection.
- Cisco TAC escalation preparation.
- Operational limitations.

Do not implement complete Learning Mode and Support Mode separation during Milestone 1.

The current component information panel may include basic educational troubleshooting information.

---

# 18. UI and UX Design

Create a modern, professional technical learning application.

The interface must prioritize readability and technical understanding.

## Design Requirements

- Enterprise-style application.
- Clean and consistent design.
- Responsive layout.
- Desktop-first design.
- Tablet compatibility.
- Readable typography.
- Clear component labels.
- Consistent iconography.
- Light and dark theme support.
- Minimal visual clutter.
- Accessible color contrast.

Do not rely on color alone to communicate status or selection.

Use text, borders, icons, or other visual indicators where appropriate.

## Suggested Application Layout

### Header

- Platform name.
- Current technology module.
- Theme selector.
- About or project information.

### Left Sidebar

- Dashboard.
- Collaboration and Contact Center.
- Cisco UCCE.
- Component Overview.
- Architecture Views.

Future modules may be introduced later through module registration.

Do not create misleading navigation for unimplemented features.

### Main Workspace

- Interactive SVG diagram.
- Architecture view selector.
- Side A / Side B layout.
- Component selection.
- Communication relationship highlighting.
- Diagram legend.
- Zoom and reset controls.

### Right Information Panel

Display:

- Selected component name.
- Component description.
- Primary responsibilities.
- Logical relationships.
- Deployment mapping.
- Physical mapping.
- Technical references.
- Basic troubleshooting considerations.

The topology diagram must remain the main visual focus.

Avoid unnecessary visual effects.

---

# 19. SVG Visualization Requirements

Use SVG for architecture diagrams.

Create reusable visual components for:

- Network devices.
- Application components.
- Physical hosts.
- Virtual machines.
- Component groups.
- Connection lines.
- Network boundaries.
- Labels.
- Selection indicators.
- Legends.

Requirements:

- Clean connection routing.
- Readable labels.
- Consistent spacing.
- Avoid overlapping components.
- Avoid unnecessary crossing lines.
- Support pan and zoom.
- Support reset to default view.
- Support component selection.
- Support relationship highlighting.
- Maintain readability during resizing.

Store diagram layout information separately from technical topology relationships where practical.

Do not embed technology behavior directly inside SVG rendering components.

Prefer original generic visual elements rather than copying proprietary product diagrams or icons.

---

# 20. Data Model Requirements

Create a typed and extensible data model.

Consider interfaces such as:

- ModuleDefinition
- ComponentDefinition
- LogicalComponent
- DeploymentInstance
- VirtualMachine
- PhysicalHost
- CommunicationLink
- DependencyRelationship
- ArchitectureView
- TopologyDefinition
- TechnicalReference

The model should support:

- Stable object identifiers.
- Component categories.
- Side A / Side B identification.
- Parent-child relationships.
- Logical-to-deployment mapping.
- Deployment-to-physical mapping.
- Communication relationships.
- Dependency relationships.
- Educational descriptions.
- Technical references.
- Future component states.
- Future scenario definitions.

Keep technical relationships separate from visual positioning.

Validate:

- Duplicate identifiers.
- Missing references.
- Invalid relationships.
- Invalid component mappings.
- Inconsistent parent-child relationships.

Use the simplest architecture that satisfies current requirements while allowing future expansion.

---

# 21. Future Backend Integration

Phase 1 is frontend-only.

However, the project must be designed so that future sensitive simulation logic and application data can be moved to a backend.

Future architecture:

```text
Browser
   |
Frontend UI
   |
Data Access / Simulation Interface
   |
REST API
   |
Backend Services
   |
Simulation Engine / Data Storage
```

During Phase 1:

```text
Browser
   |
Frontend UI
   |
Data Access Interface
   |
Local Topology and Learning Data
```

Do not introduce an actual backend during Milestone 1.

Server-side authentication, databases, Docker and backend cloud deployment remain future scope. Static frontend publishing via GitHub Pages is authorized.

Do not assume that client-side JavaScript or TypeScript logic is protected from browser inspection.

Document which components may later be moved to a backend.

---

# 22. Disclaimer

Include an About page or an accessible Disclaimer section.

Use the following educational disclaimer, subject to factual review:

## Disclaimer

This project is an independently developed educational platform intended for learning, technical visualization, and demonstration purposes.

All diagrams, architectures, and simulations are independently created educational examples based on generic reference architectures and publicly available technical information.

The platform does not include confidential customer information, production network configurations, or internal company documentation.

The platform is not affiliated with or officially endorsed by Cisco.

Cisco and related product names are trademarks of their respective owners.

Educational diagrams and simulations may simplify actual technology behavior and must not be used as a substitute for official documentation, validated production procedures, or professional technical judgment.

---

# 23. Documentation Requirements

Create and maintain the following documentation.

## Root Documentation

- README.md
- AGENTS.md
- PROJECT_MASTER_SPEC.md
- CHANGELOG.md

## Technical Documentation

Inside the `docs/` directory:

- ARCHITECTURE.md
- MODULE_DEVELOPMENT_GUIDE.md
- TOPOLOGY_DATA_MODEL.md
- UCCE_REFERENCE_ARCHITECTURE.md
- SIMULATION_ENGINE_DESIGN.md
- FUTURE_BACKEND_PLAN.md
- TECHNICAL_REFERENCES.md
- DEVELOPMENT_ROADMAP.md
- TESTING_GUIDE.md
- KNOWN_LIMITATIONS.md

Documentation must describe:

- Project purpose.
- Current architecture.
- Folder structure.
- Technology decisions.
- Module boundaries.
- Data model.
- Architecture view mappings.
- Visualization design.
- Future simulation interfaces.
- Development workflow.
- Testing procedures.
- Technical assumptions.
- Known limitations.
- Future milestones.
- Official technical references.

Distinguish between:

- Implemented features.
- Partially implemented features.
- Planned features.
- Unsupported features.

Do not describe planned functionality as completed.

---

# 24. Permanent Project Instructions

Create an AGENTS.md file containing permanent development instructions for future Codex sessions.

Include the following rules:

1. Read PROJECT_MASTER_SPEC.md before making architectural changes.
2. Review existing documentation before implementing new features.
3. Preserve module boundaries.
4. Keep technical logic separate from UI.
5. Do not introduce unnecessary dependencies.
6. Preserve existing user changes.
7. Do not modify unrelated modules unnecessarily.
8. Validate technical behavior against reliable documentation.
9. Clearly document assumptions and limitations.
10. Run relevant tests after implementation.
11. Update relevant documentation whenever implementation changes.
12. Update CHANGELOG.md when functionality changes.
13. Do not implement future milestones without authorization.
14. Do not commit or push changes unless explicitly requested.
15. Do not introduce confidential customer or company information.

Whenever a feature is added, removed, modified, or its behavior changes, review all relevant documentation and update it to remain consistent with the actual implementation.

Documentation synchronization is part of the definition of done.

---

# 25. Engineering Quality Requirements

Follow these engineering standards:

- TypeScript strict mode.
- Clear naming conventions.
- Reusable components.
- Small, maintainable functions.
- Clear module boundaries.
- Separation of technical logic and presentation.
- Minimal dependency usage.
- No unnecessary global state.
- No duplicated topology definitions.
- No hardcoded technical relationships inside UI components.
- Graceful error handling.
- Responsive design.
- Basic accessibility.
- Consistent styling.
- Testable data models.
- Validated component mappings.

Avoid premature optimization.

Avoid building a complicated framework before actual requirements justify it.

Prefer maintainability and clarity.

---

# 26. Testing Requirements

Implement tests appropriate for Milestone 1.

At minimum, validate:

- Topology object identifiers.
- Component mappings.
- Logical-to-deployment relationships.
- Deployment-to-physical relationships.
- Communication link references.
- Component selection.
- Cross-view selection consistency.
- Invalid topology reference handling.
- Module registration.

Run:

- TypeScript type checking.
- Available unit tests.
- Linting if configured.
- Production build.

Verify that:

- The application starts locally.
- The dashboard renders.
- Cisco UCCE module loads.
- Logical View works.
- Deployment View works.
- Physical View works.
- Component details display correctly.
- Cross-view highlighting works.
- Communication highlighting works.
- Pan and zoom work.
- Theme switching works.
- No customer-specific information is included.

Do not claim tests passed unless they were actually executed successfully.

---

# 27. Authorized Implementation Scope

## Milestone 1 — Foundation Scope

The foundation includes:

- React + TypeScript + Vite foundation.
- Application shell.
- Main navigation.
- Technology module registration.
- Cisco UCCE module.
- Shared topology data model.
- Component Overview.
- Logical View.
- Deployment View.
- Physical View.
- Cross-view component highlighting.
- Side A / Side B visualization.
- Basic communication relationship highlighting.
- Component information panel.
- SVG pan and zoom.
- Light and dark themes.
- Disclaimer.
- Documentation.
- Validation and tests.

## Explicitly Out of Scope

Do not implement:

- A complete generic simulation engine.
- Additional technology modules beyond the authorized Milestone 4 labs.
- Backend services.
- Database.
- Server-side authentication.
- User management.
- Learning progress tracking.
- Backend cloud deployment.
- Docker deployment.
- Production network integrations.
- SSH connectivity.
- Real Cisco protocol emulation.
- Actual Cisco UCCE integrations.

These are future milestones.

Future requirements in this specification are architectural guidance only and do not authorize their implementation.

---

# 28. Implementation Workflow

Execute the work incrementally.

## Step 1 — Inspect Workspace

- Inspect existing project files.
- Determine whether the workspace is empty.
- Preserve existing user files and changes.
- Identify existing dependencies or project configuration.
- Do not delete or overwrite unrelated files.

## Step 2 — Architecture and Planning

- Establish the implementation plan.
- Define architecture boundaries.
- Define topology data models.
- Select the Cisco UCCE reference deployment.
- Identify technical assumptions.
- Document architectural decisions.

Proceed directly to implementation after planning.

Do not wait for additional approval.

## Step 3 — Project Foundation

- Initialize React + TypeScript + Vite if required.
- Configure TypeScript.
- Establish application layout.
- Establish shared UI components.
- Implement module registration.
- Establish project documentation.

## Step 4 — Cisco UCCE Data Model

- Create component definitions.
- Create logical topology.
- Create deployment definitions.
- Create generic physical infrastructure.
- Establish object mappings.
- Validate all references.

## Step 5 — Architecture Visualization

Implement:

- Logical View.
- Deployment View.
- Physical View.
- Side A / Side B representation.
- Interactive SVG rendering.
- Cross-view highlighting.

## Step 6 — Component Information

Implement:

- Component selection.
- Component description.
- Relationship highlighting.
- Deployment mapping.
- Physical mapping.
- Technical references.

## Step 7 — UI Refinement

Improve:

- Diagram readability.
- Layout consistency.
- Component spacing.
- Responsive behavior.
- Theme support.
- Pan and zoom.
- Visual accessibility.

## Step 8 — Validation

- Install required dependencies.
- Run type checking.
- Run available tests.
- Run linting if configured.
- Run the production build.
- Resolve errors introduced by the implementation.
- Verify Milestone 1 functionality.

## Step 9 — Documentation Synchronization

- Update documentation.
- Record actual implementation.
- Record assumptions.
- Record technical references.
- Record known limitations.
- Update the development roadmap.
- Update CHANGELOG.md.

---

# 29. Definition of Done

Milestone 1 is complete when:

- The application runs locally on macOS.
- The browser-based platform is functional.
- Cisco UCCE is available as the first technology module.
- All three architecture views are functional.
- Logical, deployment, and physical mappings are consistent.
- Components can be selected.
- Component information is displayed.
- Communication relationships can be highlighted.
- Side A and Side B are clearly represented.
- The diagram supports pan and zoom.
- The application has a consistent professional appearance.
- Technical assumptions are documented.
- Required documentation is synchronized.
- Available tests and production build have been executed.
- Known limitations are documented.
- No unauthorized future features have been implemented.

---

# 30. Completion Report

After implementation, provide a concise engineering report containing:

1. Implemented features.
2. Architecture overview.
3. Final project folder structure.
4. Important technical decisions.
5. Cisco reference architecture and release used.
6. Assumptions made during implementation.
7. Commands to install dependencies.
8. Commands to run the application locally.
9. Test results.
10. Type-check results.
11. Production build results.
12. Known limitations.
13. Files created or modified.
14. Recommended scope for Milestone 2.

Clearly identify any requirements that could not be completed.

Do not claim production readiness.

---

# 31. Execution Authorization

The approved frontend scope includes the Cisco UCCE architecture, inbound Call Flow and Mapping, Failure Simulation and troubleshooting practice, and the Routing & Route Policy, Switching & VLANs, and Data Center Networking lessons described in Milestone 4.

Do not stop after presenting an architecture proposal.

Do not wait for additional approval unless a genuine blocking issue prevents safe implementation.

Make reasonable, conservative, and documented technical decisions when necessary.

Prioritize a working, maintainable educational application over unnecessary architectural complexity.

Save this specification as PROJECT_MASTER_SPEC.md.

Create AGENTS.md to preserve permanent project development instructions.

Validate the implementation and synchronize documentation before completion.
