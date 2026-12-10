import type { CommunicationLink, TopologyDefinition, TopologyObject } from '../../../core/topology/types'
import { components } from '../content/components'
import { references } from '../references/cisco'

export const sides = ['a', 'b'] as const
export type SideKey = typeof sides[number]

const placements = [
  { key: 'rogger', title: 'Rogger', os: 'Windows Server guest', roles: ['router', 'logger'] },
  { key: 'pg', title: 'PG server', os: 'Windows Server guest', roles: ['pg'] },
  { key: 'cvp', title: 'CVP Call Server', os: 'Windows Server guest', roles: ['cvp'] },
  { key: 'cucm', title: 'Unified CM', os: 'Unified CM appliance', roles: ['cucm'] },
  { key: 'finesse', title: 'Finesse server', os: 'Finesse appliance', roles: ['finesse'] },
  { key: 'data-server', title: 'AW-HDS-DDS', os: 'Windows Server guest', roles: ['aw', 'hds'] },
  { key: 'cuic', title: 'CUIC / Live Data / IdS', os: 'CUIC appliance', roles: ['cuic'] },
] as const

const objects: TopologyObject[] = [
  { id: 'ingress', component: 'ingress', kind: 'endpoint', side: 'shared', name: 'SIP Ingress' },
  { id: 'agent', component: 'agent', kind: 'endpoint', side: 'shared', name: 'Agent Desktop' },
  { id: 'visible-network', component: 'visible-net', kind: 'network', side: 'shared', name: 'Visible Network' },
  { id: 'private-network', component: 'private-net', kind: 'network', side: 'shared', name: 'Private Network' },
]

for (const side of sides) {
  const sideLabel = side === 'a' ? 'A' : 'B'
  const host = `host-${side}`
  objects.push({
    id: host, component: 'host', kind: 'host', side: sideLabel,
    name: `Virtualization Host ${sideLabel}`, detail: 'Fictional physical server',
  })

  for (const { key, title, roles, os } of placements) {
    const vm = `vm-${key}-${side}`
    const deployment = `dep-${key}-${side}`
    const roleNames = {
      cucm: 'Subscriber', finesse: side === 'a' ? 'Publisher' : 'Subscriber',
      cuic: side === 'a' ? 'Publisher' : 'Subscriber',
    }
    const detail = roleNames[key as keyof typeof roleNames]
    objects.push(
      { id: vm, component: 'vm', kind: 'vm', side: sideLabel, parentId: host, name: `${title} VM · ${sideLabel}`,
        detail: key === 'data-server' ? 'AW, HDS and DDS' : roles.map(id => components.find(component => component.id === id)?.name).join(' + ') },
      { id: deployment, component: key, kind: 'deployment', side: sideLabel, parentId: vm, name: `${title} · ${sideLabel}`, detail: detail ? `${os} · ${detail}` : os },
    )
    for (const role of roles) {
      const component = components.find(entry => entry.id === role)!
      objects.push({
        id: `${role}-${side}`, component: role, kind: 'logical', side: sideLabel, parentId: deployment,
        name: `${component.name} · ${sideLabel}`, detail,
      })
    }
  }
}

const links: CommunicationLink[] = []

for (const side of sides) {
  const local = (
    key: string, from: string, to: string, category: CommunicationLink['category'],
    description: string, reference: string, options: Pick<CommunicationLink, 'protocol' | 'network'> = {},
  ) => links.push({ id: `${key}-${side}`, from: `${from}-${side}`, to: `${to}-${side}`, category, description, reference, ...options })

  local('route-log', 'router', 'logger', 'Application signaling', 'The Router supplies data to its corresponding Logger. The link represents an application relationship within the Rogger guest.', 'overview')
  local('route-pg', 'router', 'pg', 'Routing control', 'The central controller and PG exchange routing requests, destination labels and peripheral state. This is one representative same-side relationship.', 'availability', { network: 'Public / visible' })
  local('pg-cvp', 'pg', 'cvp', 'Routing control', 'The VRU PG exchanges routing and treatment instructions with the Unified CVP Call Server.', 'topology')
  local('pg-cucm', 'pg', 'cucm', 'Application signaling', 'The Agent PG integrates with Unified CM through CTI Manager to observe and control agent telephony.', 'topology', { protocol: 'JTAPI interface' })
  local('pg-finesse', 'pg', 'finesse', 'Agent communication', 'Finesse uses the Agent PG’s CTI Server for agent state and call events.', 'overview')
  local('cvp-cucm', 'cvp', 'cucm', 'Application signaling', 'CVP and Unified CM take part in the SIP call-control path. Optional SIP routing elements are collapsed in this view.', 'topology', { protocol: 'SIP' })
  local('logger-aw', 'logger', 'aw', 'Management', 'The Logger distributes configuration and real-time data to the Administration & Data Server through the Message Delivery Subsystem.', 'overview')
  local('logger-hds', 'logger', 'hds', 'Data replication', 'The Logger replicates historical reporting records to the associated HDS.', 'overview')
  local('finesse-aw', 'finesse', 'aw', 'Management', 'Finesse uses the AW database for authentication data. Only one local relationship per side is drawn.', 'overview')
  local('hds-cuic', 'hds', 'cuic', 'Reporting', 'CUIC runs historical reports against the configured historical data source. This link represents the local HDS example.', 'overview')

  for (const [segment, name, purpose] of [
    ['visible', 'Public / visible', 'Example host uplink to the enterprise network used by ordinary service traffic.'],
    ['private', 'Private', 'Example core uplink for private synchronization; the segment is used by relevant Unified CCE workloads.'],
  ] as const) {
    links.push({ id: `host-${segment}-${side}`, from: `host-${side}`, to: `${segment}-network`, category: 'Network connectivity', description: purpose, network: name, reference: 'availability', example: true })
  }
}

links.push(
  { id: 'router-sync', from: 'router-a', to: 'router-b', category: 'Private synchronization', network: 'Private', description: 'Duplexed Routers synchronize messaging across a private path for coordinated routing and recovery.', reference: 'availability' },
  { id: 'pg-sync', from: 'pg-a', to: 'pg-b', category: 'Private synchronization', network: 'Private', description: 'Duplexed PGs use private connectivity to coordinate peripheral processing and standby behavior.', reference: 'availability' },
  { id: 'ingress-cvp', from: 'ingress', to: 'cvp-a', category: 'Application signaling', description: 'The example ingress device signals an incoming call toward the local CVP Call Server. Intermediate SIP routing may be present.', reference: 'topology', protocol: 'SIP' },
  { id: 'agent-finesse', from: 'agent', to: 'finesse-b', category: 'Agent communication', description: 'The agent browser connects to a Finesse node for session and desktop actions. One side is drawn as a representative connection.', reference: 'availability' },
  { id: 'ingress-visible', from: 'ingress', to: 'visible-network', category: 'Network connectivity', network: 'Public / visible', description: 'This represents the voice edge’s enterprise-facing network attachment.', reference: 'topology', example: true },
  { id: 'agent-visible', from: 'agent', to: 'visible-network', category: 'Network connectivity', network: 'Public / visible', description: 'The browser endpoint reaches the Finesse service through the enterprise network.', reference: 'availability', example: true },
)

export const topology: TopologyDefinition = { objects, components, links, references }
