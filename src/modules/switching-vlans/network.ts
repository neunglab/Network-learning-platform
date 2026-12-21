export const nodes = [
  { id: 'pc-a', name: 'PC-A', x: 90, y: 63, kind: 'endpoint', port: 'Gi1/0/1', vlan: 10, ip: '192.0.2.10' },
  { id: 'pc-b', name: 'PC-B', x: 490, y: 63, kind: 'endpoint', port: 'Gi1/0/1', vlan: 10, ip: '192.0.2.20' },
  { id: 'pc-c', name: 'PC-C', x: 490, y: 261, kind: 'endpoint', port: 'Gi1/0/2', vlan: 20, ip: '198.51.100.20' },
  { id: 'sw1', name: 'SW1', x: 90, y: 162, kind: 'network' },
  { id: 'sw2', name: 'SW2', x: 290, y: 162, kind: 'network' },
  { id: 'sw3', name: 'SW3', x: 490, y: 162, kind: 'network' },
] as const
export type NodeId = typeof nodes[number]['id']

export const links = [
  { id: 'pc-a-sw1', from: 'pc-a', to: 'sw1', mode: 'access', vlan: 10 },
  { id: 'sw1-sw2', from: 'sw1', to: 'sw2', mode: 'trunk' },
  { id: 'sw2-sw3', from: 'sw2', to: 'sw3', mode: 'trunk' },
  { id: 'sw3-pc-b', from: 'sw3', to: 'pc-b', mode: 'access', vlan: 10 },
  { id: 'sw3-pc-c', from: 'sw3', to: 'pc-c', mode: 'access', vlan: 20 },
] as const
export type LinkId = typeof links[number]['id']
export type Vlan = 10 | 20

export const nodeById = Object.fromEntries(nodes.map(node => [node.id, node])) as {
  [Node in typeof nodes[number] as Node['id']]: Node
}
export const gateways = { 10: '192.0.2.1', 20: '198.51.100.1' } as const
