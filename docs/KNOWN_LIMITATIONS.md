# Known limitations

- The UCCE topology covers selected 12.6(2) relationships from the 2000 Agent Reference Design. PG internals, platform support services, additional public or backup links and the full Unified CM cluster are summarized or omitted.
- Physical and network geometry is fictional. It provides no hardware sizing, addressing, cabinet layout, cabling or production deployment validation.
- The three architecture views show static relationships. Call Flow presents one example sequence with a SIP trunk, a Voice Browser and a registered SIP agent phone. The IVR application, SIP proxies, further media arrangements, queue branches and failure outcomes are outside the illustrated sequence.
- Layouts are authored per view. Use zoom and pan for detail on narrow screens. New components and connections require layout review in each relevant view.
- Theme, language, font size and desktop sidebar preferences persist in the current browser across reloads. Architecture selection stays in memory while navigating within the app. Returning to Call Flow starts the lesson at step one.
- Cisco reference links require internet access when opened. The app and diagrams use local data.
- Call Flow is a deterministic sequence of educational steps. Protocol emulation, additional modules, multi-service failure simulation, backend services, authentication and production integrations remain outside this implementation.

- Thai localization covers learning copy and related controls in Component Overview, Component details, and Call Flow. Core navigation, diagram labels and official Cisco reference titles use their original English terms.

- The failure lab uses isolated service outages, explicit HA assumptions, and authored checkpoints with illustrative playback timing. It does not model clock-based failover timing, disabled backup peers, full VM/site outages or actual production observations. For VRU PG Failover, the alternate RTP path is configuration-dependent and the original IVR leg is marked conditional.
