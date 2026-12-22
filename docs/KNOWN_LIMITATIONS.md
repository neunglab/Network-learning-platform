# Known limitations

- The UCCE topology covers selected 12.6(2) relationships from the 2000 Agent Reference Design. PG internals, platform support services, additional public or backup links and the full Unified CM cluster are summarized or omitted.
- Physical and network geometry is fictional. It provides no hardware sizing, addressing, cabinet layout, cabling or production deployment validation.
- The three architecture views show static relationships. Call Flow presents one example sequence with a SIP trunk, a Voice Browser and a registered SIP agent phone. The IVR application, SIP proxies, further media arrangements, queue branches and failure outcomes are outside the illustrated sequence.
- Layouts are authored per view. Use zoom and pan for detail on narrow screens. New components and connections require layout review in each relevant view.
- Theme, language, font size and desktop sidebar preferences persist in the current browser across reloads. Architecture selection stays in memory while navigating within the app. Returning to Call Flow starts the lesson at step one.
- Cisco reference links require internet access when opened. The app and diagrams use local data.
- Call Flow is a deterministic sequence of educational steps. Protocol emulation, multi-service failure simulation, backend services, server-side authentication and production integrations remain outside this implementation.

- Thai localization covers learning copy and related controls in Component Overview, Component details, and Call Flow. Core navigation, diagram labels and official Cisco reference titles use their original English terms.

- The failure lab uses isolated service outages, explicit HA assumptions, and authored checkpoints with illustrative playback timing. It does not model clock-based failover timing, disabled backup peers, full VM/site outages or actual production observations. For VRU PG Failover, the alternate RTP path is configuration-dependent and the original IVR leg is marked conditional.

- The IPv4 routing labs use deterministic teaching topologies. EIGRP shows converged routing with fixed bandwidth and illustrates DUAL reactions. BGP compares received routes under selected Cisco defaults. Redistribution uses installed example prefixes and fixed policies, testing export and route feedback eligibility without simulating a full routing loop.

- BGP Failover illustrates ordered learning and forwarding checkpoints with Graceful Restart disabled and no fallback default route. Temporary forwarding outcomes demonstrate one possible update order and do not predict convergence time or packet loss on particular devices.

- Switching & VLANs traces a one-way known-unicast path using assumed MAC and ARP entries when a path is available. The simulation focuses on access classification, 802.1Q forwarding and SVI routing. It omits native-VLAN behavior, flooding, MAC learning and spanning tree.

- Data Center Networking uses fictional topologies and representative failover checkpoints. It omits actual convergence timing, packet loss measurement, VXLAN BUM or unknown-unicast flooding, and combined failures.

- VXLAN EVPN Multi-Site uses a single DCI path and one Border Gateway per site. DCI loss assumes healthy local fabrics, no alternate inter-site connectivity, and converged EVPN route withdrawal. The trace is for known unicast only.

- The vPC build exercise uses fixed configuration checkpoints and illustrative known-unicast hashes. Troubleshooting output is abbreviated and simulated. The keepalive case is an initial bring-up failure, and the per-VLAN consistency example uses a non-MST lab.

- The static password screen uses browser-side verification and a saved login marker. Both can be inspected or bypassed by a technically knowledgeable visitor. It requires HTTPS or localhost for Web Crypto verification. Public repository files and assets remain directly accessible.
