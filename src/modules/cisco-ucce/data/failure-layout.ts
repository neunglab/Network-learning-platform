import type { CallScenario, FlowNode, FlowRoute } from '../../../core/simulation/scenario'
import { inboundCall } from './inbound-call'

const extraNodes: readonly FlowNode[] = [
  { id: 'router-b', title: 'UCCE Router-B', caption: 'Redundant Router', icon: 'route', x: 530, y: 20, width: 140, height: 61, objectId: 'router-b' },
  { id: 'vru-pg-b', title: 'VRU PG-B', caption: 'Standby VRU PG', icon: 'gateway', x: 530, y: 105, width: 140, height: 61, objectId: 'pg-b' },
  { id: 'agent-pg-a', title: 'Agent PG-A', caption: 'CTI Server · Side A', icon: 'gateway', x: 530, y: 345, width: 140, height: 61, objectId: 'pg-a' },
  { id: 'agent-pg-b', title: 'Agent PG-B', caption: 'CTI Server · Side B', icon: 'gateway', x: 700, y: 345, width: 140, height: 61, objectId: 'pg-b' },
  { id: 'logger-a', title: 'Logger-A', caption: 'Historical source', icon: 'database', x: 20, y: 465, width: 140, height: 61, objectId: 'logger-a' },
  { id: 'hds-a', title: 'HDS-A', caption: 'Historical database', icon: 'database', x: 190, y: 465, width: 140, height: 61, objectId: 'hds-a' },
  { id: 'cuic-a', title: 'CUIC-A', caption: 'Reporting service', icon: 'chart', x: 360, y: 465, width: 140, height: 61, objectId: 'cuic-a' },
  { id: 'cuic-b', title: 'CUIC-B', caption: 'Peer reporting node', icon: 'chart', x: 530, y: 465, width: 140, height: 61, objectId: 'cuic-b' },
  { id: 'finesse', title: 'Finesse', caption: 'Agent desktop service', icon: 'headset', x: 700, y: 465, width: 140, height: 61, objectId: 'finesse-a' },
]

function path(id: string, channel: FlowRoute['channel'], from: string, to: string, coordinates: readonly (readonly [number, number])[]): FlowRoute {
  return { id, channel, from, to, points: coordinates.map(([x, y]) => ({ x, y })) }
}

const extraRoutes = [
  path('pg-a-router-b', 'routing', 'pg', 'router-b', [[500, 120], [515, 120], [515, 50], [530, 50]]),
  path('cvp-vru-b', 'routing', 'cvp', 'vru-pg-b', [[480, 190], [480, 182], [600, 182], [600, 166]]),
  path('vru-b-router-a', 'routing', 'vru-pg-b', 'router', [[530, 148], [508, 148], [508, 66], [500, 66]]),
  path('agent-pg-a-cucm', 'cti', 'agent-pg-a', 'cucm', [[585, 345], [585, 251]]),
  path('agent-pg-b-cucm', 'cti', 'agent-pg-b', 'cucm', [[740, 345], [740, 312], [623, 312], [623, 251]]),
  path('finesse-cti-a', 'cti', 'finesse', 'agent-pg-a', [[700, 479], [655, 479], [655, 406]]),
  path('finesse-cti-b', 'cti', 'finesse', 'agent-pg-b', [[772, 465], [772, 406]]),
  path('logger-hds-a', 'reporting', 'logger-a', 'hds-a', [[160, 496], [190, 496]]),
  path('hds-a-cuic-a', 'reporting', 'hds-a', 'cuic-a', [[330, 496], [360, 496]]),
  path('hds-a-cuic-b', 'reporting', 'hds-a', 'cuic-b', [[260, 526], [260, 544], [600, 544], [600, 526]]),
]

export const failureDiagram: CallScenario = {
  ...inboundCall,
  id: 'ucce-failure-comparison',
  height: 562,
  nodes: [
    ...inboundCall.nodes.map(node => node.id === 'router' ? { ...node, title: 'UCCE Router-A' }
      : node.id === 'pg' ? { ...node, title: 'VRU PG-A' } : node),
    ...extraNodes,
  ],
  routes: [...inboundCall.routes, ...extraRoutes],
  steps: [
    {
      id: 'failure-incoming', title: 'SIP arrival and route request',
      description: 'The gateway signals CVP, which requests routing through the VRU PG.',
      callerExperience: 'The caller is waiting for the service to respond.',
      referenceId: 'overview',
      transmissions: [
        { routeId: 'carrier-ingress', label: 'Inbound SIP INVITE' },
        { routeId: 'ingress-cvp', label: 'SIP INVITE to the Call Server' },
        { routeId: 'cvp-pg', label: 'Route request' },
        { routeId: 'pg-router', label: 'Request the routing script' },
      ],
    },
    ...inboundCall.steps,
  ],
}
