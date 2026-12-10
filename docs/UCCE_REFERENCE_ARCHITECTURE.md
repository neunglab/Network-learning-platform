# Cisco UCCE reference architecture

Network Atlas uses Cisco Unified Contact Center Enterprise **Release 12.6(2)** and its **2000 Agent Reference Design**. This is a reference for component roles and high-level relationships. The app illustrates a subset using original diagrams.

## Roles and placement

| View | What it shows |
| --- | --- |
| Logical | Separate Router and Logger roles on each side, aggregated PG roles, a CVP Call Server, a Unified CM subscriber, Finesse, AW, HDS and CUIC. SIP ingress and the agent browser are external endpoints. |
| Deployment | Rogger groups the Router and Logger into one guest per side. A PG guest groups Agent, VRU and MR roles. An AW-HDS-DDS guest groups administration and historical roles. The CUIC appliance includes Live Data and Identity Service. |
| Physical | Two fictional virtualization hosts, the modeled application VMs and their role summaries. Separate private and visible network segments represent the example host uplinks. |

Rogger is Cisco’s name for a combined Router and Logger VM. The Administration & Data Server has its own VM. The two Unified CM subscribers represent the call-processing tier of one cluster. The publisher, additional cluster nodes and several supporting services are omitted. Finesse and CUIC are shown as publisher and subscriber pairs. DDS, Live Data and Identity Service are represented in their group labels or placement descriptions. [Cisco reference designs](https://www.cisco.com/c/en/us/td/docs/voice_ip_comm/cust_contact/contact_center/icm_enterprise/icm_enterprise_12_6_2/design/guide/ucce_b_ucce_soldg-for-unified-cce-1262/rcct_b_ucce_soldg-for-unified-cce-1261_chapter_010.html), [Cisco solutions overview](https://www.cisco.com/c/en/us/td/docs/voice_ip_comm/cust_contact/contact_center/icm_enterprise/icm_enterprise_12_6_2/design/guide/ucce_b_ucce_soldg-for-unified-cce-1262/rcct_b_ucce_soldg-for-unified-cce-1261_chapter_011.html)

## Side A and Side B

Cisco’s duplexed Routers process inputs in lockstep. Each Logger receives messages from its local Router, and Logger recovery synchronization occurs through the Routers. Duplexed PGs synchronize across private connectivity. Agent PG peripheral processing has active and hot-standby behavior. Unified CM clustering and Finesse client recovery have their own rules. The public or visible network carries application connectivity, including between PGs and the controller. The independent private network carries synchronization and fault-detection traffic. [Cisco solutions overview](https://www.cisco.com/c/en/us/td/docs/voice_ip_comm/cust_contact/contact_center/icm_enterprise/icm_enterprise_12_6_2/design/guide/ucce_b_ucce_soldg-for-unified-cce-1262/rcct_b_ucce_soldg-for-unified-cce-1261_chapter_011.html), [Cisco high availability and network design](https://www.cisco.com/c/en/us/td/docs/voice_ip_comm/cust_contact/contact_center/icm_enterprise/icm_enterprise_12_6_2/design/guide/ucce_b_ucce_soldg-for-unified-cce-1262/rcct_b_ucce_soldg-for-unified-cce-1261_chapter_0110.html)

## Educational assumptions

- One fictional physical host represents each failure domain. The placement is a teaching aid. Use Cisco hardware, virtualization, sizing and network requirements when designing an actual deployment.
- The model shows representative same-side application links and selected inter-side synchronization links. Cross-side public paths, alternate endpoint paths and intermediate SIP routing are collapsed or omitted.
- SIP and the JTAPI interface are called out where documented. Graph edges describe high-level communication relationships without enumerating ports, message sequences or media paths.
- The physical view treats an uplink as conceptual connectivity. It shows neither per-VM interfaces nor cabling and includes no deployment sizing, switch topology, IP addresses or customer data.

See [Cisco’s detailed 2000 Agent topology and design considerations](https://www.cisco.com/c/en/us/td/docs/voice_ip_comm/cust_contact/contact_center/icm_enterprise/icm_enterprise_12_6_2/design/guide/ucce_b_ucce_soldg-for-unified-cce-1262/rcct_b_ucce_soldg-for-unified-cce-1261_chapter_0101.html) and the [source index](TECHNICAL_REFERENCES.md).

## Inbound Call Flow lesson

The Call Flow tab uses one Comprehensive call flow through an external SIP trunk, ingress gateway, Unified CVP, VRU PG and the Unified CCE Router. It follows Send to VRU, IVR setup and prompt playback, agent selection, and call delivery through Unified CM. The educational example assumes an agent is available after IVR treatment. SIP Proxy and the VXML application exchange are omitted from the diagram. It shows RTP between ingress and the Voice Browser during IVR, then between ingress and the registered SIP phone after answer. [Cisco solutions overview](https://www.cisco.com/c/en/us/td/docs/voice_ip_comm/cust_contact/contact_center/icm_enterprise/icm_enterprise_12_6_2/design/guide/ucce_b_ucce_soldg-for-unified-cce-1262/rcct_b_ucce_soldg-for-unified-cce-1261_chapter_011.html), [Unified CVP call flow models](https://www.cisco.com/c/en/us/td/docs/voice_ip_comm/cust_contact/contact_center/customer_voice_portal/12-6-2/configuration/guide/ccvp_b_1262-configuration-guide-for-cisco-unified-customer-voice-portal.pdf#page=44)

## Single-service failure exercises

The lab covers Agent PG-A, VRU PG-A, Router-A, Logger-A, HDS-A, and CUIC-A one at a time. A healthy backup is an explicit scenario assumption where relevant. Router and PG cases distinguish control-path recovery from established RTP. HDS and CUIC isolate reporting access from call handling, while Logger covers interrupted historical replication. CUIC-B uses its own reachable URL in the example. HDS data-source failover depends on configuration and the connection error. VRU PG survivability depends on the gateway’s fallback destination. [Cisco high availability and network design](https://www.cisco.com/c/en/us/td/docs/voice_ip_comm/cust_contact/contact_center/icm_enterprise/icm_enterprise_12_6_2/design/guide/ucce_b_ucce_soldg-for-unified-cce-1262/rcct_b_ucce_soldg-for-unified-cce-1261_chapter_0110.html)

The two PG exercises represent separate service roles within the PG VM. Router-A represents a Router process outage, and Logger-A represents a Logger process outage. HDS-A and CUIC-A represent only the named service. The exercises use educational evidence and example observations.
