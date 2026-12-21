import { bgpExample, evaluateBgp } from './bgp'
import { links } from './network'
import type { LinkId, Router } from './network'

export const bgpFaults = [
  { id: 'r2-r4', label: 'R2–R4', protocol: 'eBGP' },
  { id: 'r1-r2', label: 'R1–R2', protocol: 'iBGP' },
] as const

export const bgpFailoverPhases = ['before', 'session-down', 'failover', 'session-restored', 'recovery'] as const
export type BgpFault = typeof bgpFaults[number]['id']
export type BgpFailoverPhase = typeof bgpFailoverPhases[number]
export type BgpEdge = 'R2' | 'R3'

const edgeForPath = { A: 'R2', B: 'R3' } as const

export function bgpFailoverSnapshot(fault: BgpFault, phase: BgpFailoverPhase, preferred: BgpEdge = 'R2') {
  const allSessionRoutes = phase === 'before' || phase === 'recovery'
  const down = phase === 'session-down' || phase === 'failover'
  const externalFault = fault === 'r2-r4'
  const edgeR2HasRoute = !externalFault || allSessionRoutes
  const r1LearnsR2 = allSessionRoutes || (externalFault && phase === 'session-down')

  const routes = bgpExample('local-pref', false).map(path => ({
    ...path,
    session: 'iBGP' as const,
    asPath: [64520],
    localPref: edgeForPath[path.id] === preferred ? 200 : 100,
  }))
  const compareRoutes = (includeR2: boolean) => evaluateBgp(routes.filter(path => includeR2 || path.id === 'B')).winner
  const selected = compareRoutes(r1LearnsR2)
  // This checkpoint illustrates a packet during the update, with the old
  // forwarding entry still present at R1. Later checkpoints use the new entry.
  const installed = phase === 'session-down' ? compareRoutes(true) : selected
  const nextHop = installed && edgeForPath[installed.id]
  const packet: Router[] = ['R1']
  if (nextHop) {
    packet.push(nextHop)
    if (nextHop === 'R3' || edgeR2HasRoute) packet.push('R4')
  }

  const learningLinks: readonly LinkId[] = allSessionRoutes ? ['r2-r4', 'r1-r2', 'r3-r4', 'r1-r3']
    : phase === 'failover' ? ['r3-r4', 'r1-r3']
      : phase === 'session-restored' ? [fault] : []
  return {
    sessions: links.map(link => ({ ...link, linkUp: true, established: !(down && link.id === fault) })),
    edgeR2HasRoute,
    candidates: routes.filter(path => r1LearnsR2 || path.id === 'B').map(path => ({
      edge: edgeForPath[path.id], localPref: path.localPref,
    })),
    best: selected && edgeForPath[selected.id],
    nextHop,
    packet,
    delivered: packet.includes('R4'),
    learningLinks,
    withdrawal: phase === 'session-down' && externalFault ? 'r1-r2' as const : undefined,
  }
}
