# Simulation and Call Flow design

The generic `SimulationContract<State, Event>` defines a deterministic initial state and a pure transition function. The current Call Flow engine keeps a step index and a playback flag. A browser timer dispatches ticks while playback is active. The player clears the pending tick when stopped, stepped manually, reset or unmounted. Playback stops on the last step.

The UCCE module owns its scenario and separate scenario diagram. Each step supplies a title, explanation, caller experience, source reference and active transmissions. Transmissions refer to typed SIP, routing control or RTP routes and specify their direction. The initial scenario reuses topology IDs for plotted components where those roles exist in the architecture graph. The carrier, Voice Browser and SIP phone are scenario-only participants. The module registry validates scenario references before exposing the module.

The SVG renderer draws the active transmissions, direction arrows and optional playback motion. It uses the current scenario snapshot and honors reduced-motion preferences. Restart returns the lesson to step one and stops playback. Opening another tab stops and unmounts the lesson. The three architecture diagrams keep their existing selection behavior.

Playback is deterministic for any selected Call Flow scenario. The initial scenario describes selected teaching events. It contains no packet timing or production behavior simulation.

## Failure Simulation

A failure lab defines one baseline step per call phase and a set of single-service faults. Each fault supplies the down node, authored impact, optional path changes and simulated diagnostic checks. The shared snapshot function filters paths through the failed service, applies only the configured alternates, and marks uncertain legs separately from active paths. Registry validation checks node, route, phase and reference IDs. The base Call Flow and the failure lab use the same diagram renderer.

The lab supports the Normal/Fault comparison and four playable checkpoints. Before failure uses the baseline. Service Down blocks traffic through the failed service before any alternate path is active. Failover applies the documented and modelled alternate paths. Recovery uses the case’s defined routing behavior and marks the recovered service. Checkpoints show new call, IVR/queued call, and connected call impact together. The player reuses the Call Flow timer and reducer, and its cadence illustrates order rather than production timing. Practice chooses a hidden case and reveals individual observations on request. A correct diagnosis or explicit reveal unlocks Timeline and the path comparison. All scenarios and observations run locally.

Diagnostic practice also supports symptom cases without a failed service. A module provides the tool references and the inspection cue, simulated result and suggested next step for each observation. The learner controls when observations appear. An incident can link to one service-down scenario to open its timeline after reveal. Reports, Agent Config and Finesse Layout cases instead explain the diagnosed configuration, access or data-source problem. Tools display prewritten results and do not connect to Cisco systems.
