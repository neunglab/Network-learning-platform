export type Lesson = 'overview' | 'vpc' | 'vss' | 'hsrp' | 'vxlan'
export type View = 'logical' | 'physical'
export type NodeId = 'source' | 'a' | 'b' | 's1' | 's2' | 'access' | 'destination' | 'local-host' | 'local-leaf' | 'bgw-a' | 'bgw-b'
export type LinkId = 'source-a' | 'source-b' | 'a-destination' | 'b-destination' | 'peer' | 'keepalive' |
  'source-access' | 'access-a' | 'access-b' | 'a-s1' | 'a-s2' | 'b-s1' | 'b-s2' |
  'local-access' | 'local-fabric' | 'fabric-bgw-a' | 'dci' | 'bgw-b-fabric'
type Node = { id: NodeId; title: string; detail: string; x: number; y: number }
type Link = { id: LinkId; from: NodeId; to: NodeId; label?: string; control?: boolean; offset?: number }
export type Diagram = {
  nodes: readonly Node[]
  links: readonly Link[]
  width?: number
  zones?: readonly { label: string; x: number; width: number }[]
}

export const width = 680
export const height = 340

export function fabric(view: View, overview = false): Diagram {
  const physical = view === 'physical'
  return {
    nodes: [
      { id: 'source', title: 'Host A', detail: physical ? 'NIC 1 / Rack A' : 'VLAN 10', x: 68, y: 259 },
      { id: 'a', title: 'Leaf A', detail: physical ? 'N9K-A / ToR' : overview ? 'Access edge' : 'VTEP 192.0.2.11', x: 222, y: 259 },
      { id: 's1', title: 'Spine 1', detail: physical ? 'Fabric / Rack C' : overview ? 'IP fabric' : 'IP transit / EVPN RR', x: 221, y: 72 },
      { id: 's2', title: 'Spine 2', detail: physical ? 'Fabric / Rack D' : 'IP transit', x: 459, y: 72 },
      { id: 'b', title: 'Leaf B', detail: physical ? 'N9K-B / ToR' : overview ? 'Access edge' : 'VTEP 192.0.2.22', x: 458, y: 259 },
      { id: 'destination', title: 'Host B', detail: physical ? 'NIC 1 / Rack B' : 'VLAN 10', x: 612, y: 259 },
    ],
    links: [
      { id: 'source-a', from: 'source', to: 'a', label: physical ? 'Ethernet' : 'Access' },
      { id: 'b-destination', from: 'b', to: 'destination', label: physical ? 'Ethernet' : 'Access' },
      { id: 'a-s1', from: 'a', to: 's1', label: physical ? 'Eth1/49' : 'L3' },
      { id: 'a-s2', from: 'a', to: 's2', label: physical ? 'Eth1/50' : 'L3' },
      { id: 'b-s1', from: 'b', to: 's1', label: physical ? 'Eth1/49' : 'L3' },
      { id: 'b-s2', from: 'b', to: 's2', label: physical ? 'Eth1/50' : 'L3' },
    ],
  }
}

export function redundancy(lesson: 'vpc' | 'vss' | 'hsrp', view: View): Diagram {
  const hsrp = lesson === 'hsrp'
  const physical = view === 'physical'
  const title = lesson === 'vpc' ? 'N9K' : lesson === 'vss' ? 'Catalyst' : 'Gateway'
  const aDetail = lesson === 'vpc' ? 'vPC Primary' : lesson === 'vss' ? 'VSS chassis 1' : 'SVI .2'
  const bDetail = lesson === 'vpc' ? 'vPC Secondary' : lesson === 'vss' ? 'VSS chassis 2' : 'SVI .3'
  return {
    nodes: [
      { id: 'source', title: lesson === 'vss' ? 'Access SW' : 'Host A', detail: physical ? 'Rack 01' : hsrp ? 'Gateway VIP .1' : lesson === 'vss' ? 'MEC bundle' : 'LACP bond', x: 68, y: 170 },
      ...(hsrp ? [{ id: 'access' as const, title: 'Access SW', detail: physical ? 'Rack 01' : 'Shared VLAN 10', x: 229, y: 170 }] : []),
      { id: 'a', title: title + '-A', detail: physical ? 'Rack 02' : aDetail, x: hsrp ? 397 : 338, y: 82 },
      { id: 'b', title: title + '-B', detail: physical ? 'Rack 03' : bDetail, x: hsrp ? 397 : 338, y: 258 },
      { id: 'destination', title: 'Destination', detail: physical ? 'Upstream' : hsrp ? 'Other subnet' : 'Reachable via A/B', x: 612, y: 170 },
    ],
    links: [
      ...(hsrp ? [
        { id: 'source-access', from: 'source', to: 'access', label: 'VLAN 10' },
        { id: 'access-a', from: 'access', to: 'a' },
        { id: 'access-b', from: 'access', to: 'b' },
      ] as const : [
        { id: 'source-a', from: 'source', to: 'a', label: physical ? 'Link A' : lesson === 'vpc' ? 'Po10 · A' : 'MEC · A' },
        { id: 'source-b', from: 'source', to: 'b', label: physical ? 'Link B' : lesson === 'vpc' ? 'Po10 · B' : 'MEC · B' },
      ] as const),
      { id: 'a-destination', from: 'a', to: 'destination' },
      { id: 'b-destination', from: 'b', to: 'destination' },
      ...(lesson === 'vpc' ? [
        { id: 'peer', from: 'a', to: 'b', label: 'Peer-Link', offset: -20 },
        { id: 'keepalive', from: 'a', to: 'b', label: 'Keepalive', control: true, offset: 20 },
      ] as const : lesson === 'vss' ? [{ id: 'peer', from: 'a', to: 'b', label: 'VSL' } as const] : []),
    ],
  }
}


export function multiSiteFabric(view: View): Diagram {
  const physical = view === 'physical'
  return {
    width: 1000,
    zones: [{ label: 'Site A', x: 8, width: 446 }, { label: 'Site B', x: 546, width: 446 }],
    nodes: [
      { id: 'source', title: 'Host A1', detail: physical ? 'NIC / Rack A1' : 'VLAN 10', x: 76, y: 96 },
      { id: 'a', title: 'Leaf A1', detail: physical ? 'ToR / Rack A1' : 'VTEP A1', x: 210, y: 96 },
      { id: 'local-host', title: 'Host A2', detail: physical ? 'NIC / Rack A2' : 'VLAN 10', x: 76, y: 258 },
      { id: 'local-leaf', title: 'Leaf A2', detail: physical ? 'ToR / Rack A2' : 'VTEP A2', x: 210, y: 258 },
      { id: 's1', title: 'Fabric A', detail: physical ? 'Site A spines' : 'Site A underlay', x: 257, y: 177 },
      { id: 'bgw-a', title: 'BGW A', detail: physical ? 'Site A border' : 'Border Gateway', x: 389, y: 177 },
      { id: 'bgw-b', title: 'BGW B', detail: physical ? 'Site B border' : 'Border Gateway', x: 611, y: 177 },
      { id: 's2', title: 'Fabric B', detail: physical ? 'Site B spines' : 'Site B underlay', x: 744, y: 177 },
      { id: 'b', title: 'Leaf B1', detail: physical ? 'ToR / Rack B1' : 'VTEP B1', x: 799, y: 96 },
      { id: 'destination', title: 'Host B1', detail: physical ? 'NIC / Rack B1' : 'VLAN 10', x: 932, y: 96 },
    ],
    links: [
      { id: 'source-a', from: 'source', to: 'a' },
      { id: 'a-s1', from: 'a', to: 's1' },
      { id: 'local-fabric', from: 's1', to: 'local-leaf' },
      { id: 'local-access', from: 'local-leaf', to: 'local-host' },
      { id: 'fabric-bgw-a', from: 's1', to: 'bgw-a' },
      { id: 'dci', from: 'bgw-a', to: 'bgw-b', label: 'DCI' },
      { id: 'bgw-b-fabric', from: 'bgw-b', to: 's2' },
      { id: 'b-s2', from: 'b', to: 's2' },
      { id: 'b-destination', from: 'b', to: 'destination' },
    ],
  }
}
