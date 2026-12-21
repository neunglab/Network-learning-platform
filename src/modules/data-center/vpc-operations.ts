import type { LinkId } from './topology'

export const buildSteps = ['domain', 'keepalive', 'peer-link', 'member', 'discover', 'consistency', 'lacp', 'ingress', 'forward'] as const
export type BuildStep = typeof buildSteps[number]
export const faults = ['keepalive', 'vlan', 'peer-link'] as const
export type Fault = typeof faults[number]
export type Peer = 'A' | 'B'
export type Vlan = 10 | 20

export const commands = {
  brief: 'show vpc brief',
  keepalive: 'show vpc peer-keepalive',
  consistency: 'show vpc consistency-parameters vpc 10',
  bundle: 'show port-channel summary',
} as const
export type Command = keyof typeof commands

export function buildSnapshot(step: BuildStep) {
  const index = buildSteps.indexOf(step)
  return {
    keepalive: index >= 1,
    peerLink: index >= 4,
    adjacency: index >= 4,
    consistency: index >= 5,
    hostBundle: index >= 6,
  }
}

export function faultSnapshot(fault: Fault, peer: Peer) {
  return {
    keepalive: fault !== 'keepalive',
    peerLink: fault === 'vlan',
    hostBundle: fault !== 'keepalive' && (fault !== 'peer-link' || peer === 'A'),
    vlans: fault === 'vlan' ? '20' : fault === 'keepalive' || (fault === 'peer-link' && peer === 'B') ? '—' : '10,20',
  }
}

export function checkOutput(fault: Fault, peer: Peer, command: Command): readonly string[] {
  const state = faultSnapshot(fault, peer)
  const alive = state.keepalive ? 'peer is alive' : 'Peer is not reachable'
  switch (command) {
    case 'brief':
      return [
        'vPC domain id: 10',
        'Peer status: ' + (state.peerLink ? 'peer adjacency formed ok' : 'peer adjacency not formed'),
        'vPC keep-alive status: ' + alive,
        'Peer-link Po100: ' + (state.peerLink ? 'up' : 'down'),
        'vPC 10 Po10: ' + (state.hostBundle ? 'up' : 'down') + ' | Active VLANs: ' + state.vlans,
      ]
    case 'keepalive':
      return ['vPC keep-alive status: ' + alive, 'Keep-alive vrf: VPC-KA',
        'Last receive: ' + (state.keepalive ? 'heartbeat received' : 'no heartbeat received')]
    case 'consistency':
      if (!state.peerLink) return ['Peer comparison unavailable: vPC peer adjacency is down']
      return ['vPC 10 consistency', 'Parameter           Local       Peer',
        'Allowed VLANs       ' + (fault === 'vlan' && peer === 'B' ? '20          10,20' : '10,20       20'),
        'Inconsistent VLANs: 10']
    case 'bundle':
      return ['Po100  Peer-Link       ' + (state.peerLink ? 'up' : 'down'),
        'Po10   Server LACP     ' + (state.hostBundle ? 'up / bundled' : fault === 'peer-link' ? 'suspended' : 'not forwarding')]
  }
}

export const decisiveCheck: Record<Fault, Command> = { keepalive: 'keepalive', vlan: 'consistency', 'peer-link': 'brief' }

export function sampleFlow(vlan: Vlan, fault?: Fault): { path: readonly LinkId[]; result: 'delivered' | 'blocked' | 'waiting'; edge?: Peer } {
  if (fault === 'keepalive') return { path: [], result: 'waiting' }
  if (fault === 'vlan' && vlan === 10) return { path: [], result: 'blocked' }
  // Representative hashes. A suspended member is excluded before selecting an egress.
  const edge = vlan === 10 && fault !== 'peer-link' ? 'B' : 'A'
  return { path: edge === 'B' ? ['source-b', 'b-destination'] : ['source-a', 'a-destination'], result: 'delivered', edge }
}
