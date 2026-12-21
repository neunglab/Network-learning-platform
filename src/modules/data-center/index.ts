import type { ModuleDefinition } from '../../core/module-registry/registry'
import { fabric, height, width } from './topology'

export const multiSiteReference = 'https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/105x/configuration/vxlan/cisco-nexus-9000-series-nx-os-vxlan-configuration-guide-release-105x/m_configuring_multisite_93x.html'

export const references = [
  { id: 'nexus-vpc', name: 'vPC', title: 'Cisco · NX-OS 10.6 vPC',
    url: 'https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/interfaces/cisco-nexus-9000-series-nx-os-interfaces-configuration-guide-106x/m_configuring_vpcs_9x.html',
    description: 'vPC peer roles, peer link, keepalive, member behavior and troubleshooting.' },
  { id: 'catalyst-vss', name: 'VSS', title: 'Cisco · Catalyst VSS Design',
    url: 'https://www.cisco.com/c/en/us/td/docs/solutions/Enterprise/Campus/VSS30dg/campusVSS_DG.pdf#page=18',
    description: 'Shared control plane, multi-chassis EtherChannel and distributed forwarding.' },
  { id: 'gateway-hsrp', name: 'HSRP', title: 'Cisco · Nexus 9000 HSRP',
    url: 'https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/104x/unicast-routing-configuration/cisco-nexus-9000-series-nx-os-unicast-routing-configuration-guide/m_configuring_hsrp.html',
    description: 'Default gateway VIP and HSRP redundancy.' },
  { id: 'nexus-vxlan', name: 'VXLAN/EVPN', title: 'Cisco · NX-OS 10.6 VXLAN',
    url: 'https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/vxlan/cisco-nexus-9000-series-nx-os-vxlan-configuration-guide-release-106x.pdf',
    description: 'VXLAN overlay, VTEPs, route targets and BGP EVPN route types.' },
  { id: 'nexus-multisite', name: 'Multi-Site', title: 'Cisco · VXLAN EVPN Multi-Site',
    url: multiSiteReference, description: 'Site-local fabrics, border gateways and inter-site VXLAN forwarding.' },
] as const

const layout = fabric('physical', true)
const point = new Map(layout.nodes.map(node => [node.id, node]))

export const dataCenter: ModuleDefinition = {
  metadata: {
    id: 'data-center-networking', name: 'Data Center Networking', fullName: 'Data Center Networking', category: 'Enterprise Networking',
    description: 'Explore a leaf–spine fabric, Nexus 9000 vPC, VSS, HSRP, and VXLAN/EVPN with step-by-step traffic diagrams.',
    release: 'NX-OS / Catalyst', referenceDesign: 'Fabric & High Availability Labs', workspace: 'data-center-lab',
  },
  topology: {
    references,
    objects: layout.nodes.map(node => ({
      id: node.id, name: node.title, detail: node.detail, component: node.id === 'source' || node.id === 'destination' ? 'host' : 'fabric-switch',
      kind: node.id === 'source' || node.id === 'destination' ? 'endpoint' : 'network', side: 'shared',
    })),
    components: [{
      id: 'fabric-switch', name: 'Fabric Switch', fullName: 'Leaf or Spine Switch', role: 'Switching and routing within the fabric',
      icon: 'network', accent: 'violet', description: 'Leaf switches attach hosts. Spine switches provide redundant Layer 3 fabric transit.',
      responsibilities: ['Connect hosts at the leaf', 'Provide routed transit at the spine'], deployment: 'Two leaf and two spine devices.',
      redundancy: 'Each leaf is linked to both spines.', troubleshooting: 'Check uplink and underlay reachability before troubleshooting the overlay.',
      references: ['nexus-vxlan'],
    }, {
      id: 'host', name: 'Host', fullName: 'Data Center Workload', role: 'Traffic endpoint', icon: 'server', accent: 'blue',
      description: 'A workload sends and receives Ethernet frames through its attached leaf.',
      responsibilities: ['Send and receive traffic'], deployment: 'One host per leaf in the fabric example.',
      redundancy: 'A separate vPC lesson shows redundant host-facing links.',
      troubleshooting: 'Check the access VLAN and its VNI mapping on the connected leaf.', references: ['nexus-vpc', 'nexus-vxlan'],
    }],
    links: layout.links.map(link => ({
      id: link.id, from: link.from, to: link.to, category: 'Network connectivity', reference: 'nexus-vxlan',
      description: 'Fictional data center fabric link', example: true,
    })),
  },
  views: (['logical', 'physical'] as const).map(id => ({
    id, name: id === 'logical' ? 'Logical View' : 'Physical View', description: 'Leaf–spine fabric overview', width, height,
    zones: [],
    nodes: fabric(id, true).nodes.map(node => ({ objectId: node.id, x: node.x - 62, y: node.y - 26, width: 124, height: 52, caption: node.detail })),
    connections: layout.links.map(link => ({ linkId: link.id, points: [point.get(link.from)!, point.get(link.to)!] })),
  })),
  defaultView: 'logical',
  defaultSelection: null,
  notes: [],
}
