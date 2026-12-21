import type { ModuleDefinition } from '../../core/module-registry/registry'
import { links, nodeById, nodes } from './network'

const trunkReference = {
  id: 'cisco-trunk',
  title: 'Cisco · Configure VLAN Trunking',
  url: 'https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/vlan/vlan-configuration-guide/configure-vlan-trunks.html',
  description: '802.1Q tagging, native VLAN and allowed VLAN lists.',
}
const routingReference = {
  id: 'cisco-inter-vlan',
  title: 'Cisco · Configure Inter-VLAN Routing with Catalyst Switches',
  url: 'https://www.cisco.com/c/en/us/support/docs/lan-switching/inter-vlan-routing/41260-189.html',
  description: 'Layer 3 switch interfaces, gateway addresses and inter-VLAN forwarding.',
}

export const switchingVlans: ModuleDefinition = {
  metadata: {
    id: 'switching-vlans', name: 'Switching & VLANs', fullName: 'Switching & VLANs',
    category: 'Enterprise Networking', description: 'Follow frames across access ports and 802.1Q trunks, then see how a gateway routes between VLANs.',
    release: '802.1Q', referenceDesign: 'VLAN & Trunk Lab', workspace: 'switching-lab',
  },
  topology: {
    references: [trunkReference, routingReference],
    objects: nodes.map(node => ({
      id: node.id, name: node.name, kind: node.kind, side: 'shared',
      component: node.kind === 'endpoint' ? 'workstation' : 'ethernet-switch',
    })),
    components: [{
      id: 'ethernet-switch', name: 'Switch', fullName: 'Ethernet Switch', role: 'VLAN-aware Ethernet forwarding',
      icon: 'network', accent: 'violet', description: 'A switch classifies frames into a VLAN and forwards them to eligible ports in that VLAN.',
      responsibilities: ['Classify untagged access frames', 'Carry allowed VLANs over trunks'],
      deployment: 'SW1, SW2 and SW3 are connected in a line. SW2 can also provide Layer 3 forwarding in the SVI example.',
      redundancy: 'The lab uses one trunk path between switches.',
      troubleshooting: 'Check the access VLAN, trunk port mode and allowed VLAN list at each hop.',
      references: [trunkReference.id, routingReference.id],
    }, {
      id: 'workstation', name: 'PC', fullName: 'Ethernet Workstation', role: 'VLAN endpoint',
      icon: 'desktop', accent: 'blue', description: 'A PC sends untagged frames over its access link and uses a gateway for remote subnets.',
      responsibilities: ['Send and receive Ethernet frames', 'Send off-subnet traffic to the default gateway'],
      deployment: 'Each PC uses one switch access port.',
      redundancy: 'The lab uses single-interface workstations.',
      troubleshooting: 'Check the access VLAN, subnet mask and default gateway.',
      references: [routingReference.id],
    }],
    links: links.map(link => ({
      id: link.id, from: link.from, to: link.to, category: 'Network connectivity',
      description: link.mode === 'access' ? 'Untagged access link for VLAN ' + link.vlan : '802.1Q trunk link',
      reference: trunkReference.id, example: true,
    })),
  },
  views: [{
    id: 'logical', name: 'Switching Topology', description: 'Three switches and three workstations', width: 580, height: 318, zones: [],
    nodes: nodes.map(node => ({ objectId: node.id, x: node.x - 53, y: node.y - 26, width: 106, height: 52 })),
    connections: links.map(link => ({ linkId: link.id, points: [nodeById[link.from], nodeById[link.to]] })),
  }],
  defaultView: 'logical',
  defaultSelection: null,
  notes: [],
}
