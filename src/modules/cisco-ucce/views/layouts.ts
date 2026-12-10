import type { ArchitectureView, DiagramConnection, DiagramNode, Point } from '../../../core/topology/types'
import { sides, type SideKey } from '../data/topology'

const width = 920
const height = 554
const cardWidth = 156

function mirrorX(x: number, width = 0) {
  return 920 - x - width
}

const zones: ArchitectureView['zones'] = [
  { id: 'side-a', x: 24, y: 22, width: 402, height: 438, tone: 'A', label: 'Side A', caption: 'FAULT DOMAIN A' },
  { id: 'side-b', x: 494, y: 22, width: 402, height: 438, tone: 'B', label: 'Side B', caption: 'FAULT DOMAIN B' },
]

function node(objectId: string, x: number, y: number, label?: string, caption?: string, side: SideKey = 'a'): DiagramNode {
  return { objectId, x: side === 'a' ? x : mirrorX(x, cardWidth), y, width: cardWidth, height: 49, label, caption }
}

function route(linkId: string, coordinates: readonly (readonly [number, number])[], side: SideKey = 'a'): DiagramConnection {
  const points: Point[] = coordinates.map(([x, y]) => ({ x: side === 'a' ? x : mirrorX(x), y }))
  return { linkId, points }
}

const endpoints = [
  node('ingress', 48, 483, 'SIP Ingress', 'Voice edge'),
  node('agent', 48, 483, 'Agent Desktop', 'Browser endpoint', 'b'),
]

const logicalNodes = sides.flatMap(side => [
  node(`logger-${side}`, 48, 70, 'Logger', 'Config & history', side),
  node(`router-${side}`, 246, 70, 'Router', 'Routing control', side),
  node(`cvp-${side}`, 48, 152, 'Unified CVP', 'IVR & call treatment', side),
  node(`pg-${side}`, 246, 152, 'Peripheral GW', 'Peripheral interface', side),
  node(`finesse-${side}`, 48, 234, 'Finesse', 'Agent desktop', side),
  node(`cucm-${side}`, 246, 234, 'Unified CM', 'Call processing', side),
  node(`aw-${side}`, 48, 316, 'AW', 'Administration', side),
  node(`hds-${side}`, 246, 316, 'HDS', 'Historical data', side),
  node(`cuic-${side}`, 246, 398, 'CUIC', 'Reporting interface', side),
])

const logicalConnections = sides.flatMap(side => [
  route(`route-log-${side}`, [[246, 94], [204, 94]], side),
  route(`route-pg-${side}`, [[324, 119], [324, 152]], side),
  route(`pg-cvp-${side}`, [[246, 175], [204, 175]], side),
  route(`pg-cucm-${side}`, [[324, 201], [324, 234]], side),
  route(`pg-finesse-${side}`, [[246, 163], [233, 163], [233, 248], [204, 248]], side),
  route(`cvp-cucm-${side}`, [[204, 187], [222, 187], [222, 266], [246, 266]], side),
  route(`logger-aw-${side}`, [[48, 98], [42, 98], [42, 329], [48, 329]], side),
  route(`logger-hds-${side}`, [[204, 106], [214, 106], [214, 339], [246, 339]], side),
  route(`finesse-aw-${side}`, [[126, 283], [126, 316]], side),
  route(`hds-cuic-${side}`, [[324, 365], [324, 398]], side),
])

const logical: ArchitectureView = {
  id: 'logical', name: 'Logical View', description: 'Application roles and communication relationships',
  width, height, zones, nodes: [...logicalNodes, ...endpoints],
  connections: [
    ...logicalConnections,
    route('router-sync', [[402, 94], [518, 94]]),
    route('pg-sync', [[402, 176], [518, 176]]),
    route('ingress-cvp', [[48, 507], [33, 507], [33, 176], [48, 176]]),
    route('agent-finesse', [[872, 507], [887, 507], [887, 257], [872, 257]]),
  ],
  annotations: [{ x: 460, y: 83, text: 'PRIVATE' }, { x: 460, y: 165, text: 'PRIVATE' }, { x: 460, y: 509, text: 'EXTERNAL ENDPOINTS' }],
}

function group(id: string, x: number, y: number, label: string, caption: string, roles: readonly string[], side: SideKey): DiagramNode[] {
  const groupWidth = 174
  const start = side === 'a' ? x : mirrorX(x, groupWidth)
  const roleWidth = (groupWidth - 20 - (roles.length - 1) * 6) / roles.length
  return [
    { objectId: `dep-${id}-${side}`, x: start, y, width: groupWidth, height: 80, label, caption, variant: 'boundary' },
    ...roles.map((role, index): DiagramNode => ({
      objectId: `${role}-${side}`, x: start + 10 + index * (roleWidth + 6), y: y + 49,
      width: roleWidth, height: 22, variant: 'compact',
      label: { router: 'Router', logger: 'Logger', pg: 'Agent / VRU / MR PG', cvp: 'CVP Call Server', cucm: 'Subscriber', finesse: side === 'a' ? 'Publisher' : 'Subscriber', aw: 'AW', hds: 'HDS', cuic: side === 'a' ? 'Publisher' : 'Subscriber' }[role],
    })),
  ]
}

const deployment: ArchitectureView = {
  id: 'deployment', name: 'Deployment View', description: 'Guest operating systems and the application roles they host',
  width, height, zones, nodes: [
    ...sides.flatMap(side => [
      ...group('rogger', 44, 67, 'Rogger', 'Windows guest OS', ['router', 'logger'], side),
      ...group('pg', 232, 67, 'PG server', 'Windows guest OS', ['pg'], side),
      ...group('cvp', 44, 161, 'Unified CVP', 'Windows guest OS', ['cvp'], side),
      ...group('cucm', 232, 161, 'Unified CM', 'Unified CM appliance', ['cucm'], side),
      ...group('finesse', 44, 255, 'Finesse', 'Finesse appliance', ['finesse'], side),
      ...group('data-server', 232, 255, 'AW-HDS-DDS', 'Windows guest OS', ['aw', 'hds'], side),
      ...group('cuic', 44, 349, 'CUIC + Live Data', 'CUIC appliance · IdS', ['cuic'], side),
    ]),
    ...endpoints,
  ],
  connections: [
    route('pg-sync', [[406, 106], [514, 106]]),
    route('router-sync', [[130, 67], [130, 58], [790, 58], [790, 67]]),
    ...sides.map(side => route(`route-pg-${side}`, [[218, 106], [232, 106]], side)),
  ],
  annotations: [{ x: 460, y: 97, text: 'PRIVATE' }, { x: 460, y: 509, text: 'EXTERNAL ENDPOINTS' }],
}

function hostBoundary(side: SideKey): DiagramNode {
  return {
    objectId: `host-${side}`, x: side === 'a' ? 42 : 510, y: 68, width: 368, height: 342,
    label: `Virtualization Host ${side.toUpperCase()}`, caption: 'Fictional physical server', variant: 'boundary',
  }
}

const physical: ArchitectureView = {
  id: 'physical', name: 'Physical View', description: 'Example physical hosts, their virtual machines and network connectivity',
  width, height,
  zones: zones.map(zone => ({ ...zone, height: 404 })),
  nodes: [
    ...sides.flatMap(side => [
      hostBoundary(side),
      node(`vm-rogger-${side}`, 56, 128, 'Rogger VM', 'Router + Logger', side),
      node(`vm-pg-${side}`, 236, 128, 'PG VM', 'Agent / VRU / MR', side),
      node(`vm-cvp-${side}`, 56, 193, 'CVP VM', 'Call Server', side),
      node(`vm-cucm-${side}`, 236, 193, 'Unified CM VM', 'Subscriber', side),
      node(`vm-finesse-${side}`, 56, 258, 'Finesse VM', side === 'a' ? 'Publisher' : 'Subscriber', side),
      node(`vm-data-server-${side}`, 236, 258, 'AW-HDS-DDS', 'AW, HDS and DDS', side),
      node(`vm-cuic-${side}`, 56, 323, 'CUIC VM', 'Live Data & IdS', side),
    ]),
    ...endpoints,
    node('visible-network', 382, 483, 'Visible Network', 'Public / enterprise'),
    node('private-network', 382, 427, 'Private Network', 'Inter-side sync'),
  ],
  connections: [
    route('host-visible-a', [[226, 410], [226, 450], [360, 450], [360, 492], [382, 492]]),
    route('host-visible-b', [[694, 410], [694, 450], [560, 450], [560, 492], [538, 492]]),
    route('host-private-a', [[324, 410], [324, 436], [382, 436]]),
    route('host-private-b', [[596, 410], [596, 436], [538, 436]]),
    route('ingress-visible', [[204, 508], [382, 508]]),
    route('agent-visible', [[716, 508], [538, 508]]),
  ],
}
export const views = [logical, deployment, physical] as const
