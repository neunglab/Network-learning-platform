import type { ModuleDefinition } from '../../core/module-registry/registry'
import { links, mapPoints, routers } from './network'

const references = [
  { id: 'rfc-2328', title: 'RFC 2328 · OSPF Version 2', url: 'https://www.rfc-editor.org/rfc/rfc2328', description: 'Link-state advertisements, the area database and shortest-path calculation.' },
  { id: 'cisco-eigrp', title: 'Cisco · EIGRP Configuration Guide', url: 'https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/iproute_eigrp/configuration/xe-16-6/ire-xe-16-6-book.html', description: 'Classic metric, DUAL and feasible successors.' },
  { id: 'rfc-4271', title: 'RFC 4271 · BGP-4', url: 'https://www.rfc-editor.org/rfc/rfc4271.html', description: 'Peer closure, route withdrawal and the BGP decision process.' },
  { id: 'cisco-bgp', title: 'Cisco · BGP Best Path Selection', url: 'https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/13753-25.html', description: 'Eligibility, attributes and the Cisco comparison order.' },
  { id: 'cisco-route-maps', title: 'Cisco · Route Maps and Redistribution', url: 'https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/49111-route-map-bestp.html', description: 'Route-map evaluation, filtering, seed metrics and route tags.' },
  { id: 'cisco-distance', title: 'Cisco · Understand Administrative Distance', url: 'https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/15986-admin-distance.html', description: 'Cisco administrative distance defaults and floating static routes.' },
]

const objects = routers.map(name => ({ id: name.toLowerCase(), name, component: 'ip-router', kind: 'network', side: 'shared' } as const))

export const routingPolicy: ModuleDefinition = {
  metadata: {
    id: 'routing-policy', name: 'Routing & Route Policy', fullName: 'Routing & Route Policy',
    category: 'Enterprise Networking', description: 'Explore Static Routing, OSPF, EIGRP, BGP and route policy with step-by-step packet tracing.',
    release: 'IPv4', referenceDesign: 'Routing & Redistribution Labs', workspace: 'routing-lab',
  },
  topology: {
    references,
    objects,
    components: [{
      id: 'ip-router', name: 'Router', fullName: 'IPv4 Router', role: 'Route selection and packet forwarding',
      icon: 'route', accent: 'violet', description: 'A router selects a route to a destination network and forwards packets to the corresponding next hop.',
      responsibilities: ['Maintain a routing table', 'Forward packets by destination IP'],
      deployment: 'Four routers connected by point-to-point links.',
      redundancy: 'Two paths connect R1 and R4.',
      troubleshooting: 'Check the route to the destination and the reachability of its next hop.',
      references: references.map(reference => reference.id),
    }],
    links: links.map(link => ({
      id: link.id, from: link.from.toLowerCase(), to: link.to.toLowerCase(), category: 'Network connectivity',
      description: 'Point-to-point IPv4 link.', reference: 'rfc-2328', example: true,
    })),
  },
  views: [{
    id: 'logical', name: 'Routing Topology', description: 'Four-router IPv4 lab', width: 640, height: 280, zones: [],
    nodes: routers.map(router => ({
      objectId: router.toLowerCase(), x: mapPoints[router].x - 42, y: mapPoints[router].y - 22, width: 84, height: 44,
    })),
    connections: links.map(link => ({ linkId: link.id, points: [mapPoints[link.from], mapPoints[link.to]] })),
  }],
  defaultView: 'logical',
  defaultSelection: null,
  notes: [],
}
