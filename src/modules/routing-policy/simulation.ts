import { connectedLink, destinationRouter, links, routers, source, staticRoutes, stubCost } from './network'
import type { LinkId, Router, RoutingMode } from './network'

export type Route =
  | { kind: 'connected' }
  | { kind: 'static'; nextHop: Router; distance: number }
  | { kind: 'ospf'; nextHop: Router; cost: number }
  | { kind: 'eigrp'; nextHop: Router; metric: number }

type Hop = { router: Router; route?: Route; link?: LinkId }
type Trace = { hops: Hop[]; result: 'delivered' | 'no-route' | 'loop' }

export function isAdjacent(from: Router, to: Router, down: LinkId | null) {
  const link = connectedLink(from, to)
  return !!link && link.id !== down
}

// Symmetric link costs and the lab's fixed bandwidth allow a reverse
// shortest-distance calculation for converged OSPF costs and EIGRP delays.
function distancesToDestination(down: LinkId | null, linkCost: (link: typeof links[number]) => number) {
  const distances: Record<Router, number> = { R1: Infinity, R2: Infinity, R3: Infinity, R4: stubCost }
  const pending = new Set(routers)
  while (pending.size) {
    const router = [...pending].reduce((nearest, candidate) =>
      distances[candidate] < distances[nearest] ? candidate : nearest)
    pending.delete(router)
    for (const neighbor of pending) {
      const link = connectedLink(router, neighbor)
      if (link && link.id !== down) {
        distances[neighbor] = Math.min(distances[neighbor], distances[router] + linkCost(link))
      }
    }
  }

  return distances
}

export type EigrpProfile = 'ready' | 'query'

export function eigrpDelay(link: typeof links[number], profile: EigrpProfile) {
  return profile === 'query' && link.id === 'r3-r4' ? 28 : link.cost
}

// Classic metric with K1 and K3 and a fixed 100 Mbps minimum bandwidth.
const eigrpMetric = (delay: number) => (100 + delay) * 256

function calculateDynamicRoutes(mode: 'ospf' | 'eigrp', down: LinkId | null, profile: EigrpProfile) {
  const linkCost = (link: typeof links[number]) => mode === 'ospf' ? link.cost : eigrpDelay(link, profile)
  const distances = distancesToDestination(down, linkCost)
  const table = new Map<Router, Route>([[destinationRouter, { kind: 'connected' }]])
  for (const router of routers) {
    if (router === destinationRouter || !Number.isFinite(distances[router])) continue
    const nextHop = routers.find(neighbor => {
      const link = connectedLink(router, neighbor)
      return link && link.id !== down && distances[neighbor] + linkCost(link) === distances[router]
    })
    if (nextHop) table.set(router, mode === 'ospf'
      ? { kind: 'ospf', nextHop, cost: distances[router] }
      : { kind: 'eigrp', nextHop, metric: eigrpMetric(distances[router]) })
  }
  return table
}

export function eigrpFailureLesson(down: LinkId | null, profile: EigrpProfile) {
  const cost = (link: typeof links[number]) => eigrpDelay(link, profile)
  const previous = distancesToDestination(null, cost)
  const fd = eigrpMetric(previous[source])
  const paths = links.filter(link => link.from === source).map(link => {
    const rd = eigrpMetric(previous[link.to])
    const metric = eigrpMetric(previous[link.to] + cost(link))
    return { neighbor: link.to, rd, metric, successor: metric === fd, feasible: rd < fd }
  })
  const losesSuccessor = down === 'r1-r2' || down === 'r2-r4'
  return { fd, paths, event: !losesSuccessor ? 'stable' : paths.some(path => !path.successor && path.feasible) ? 'backup' : 'query' } as const
}

export function calculateRoutes(mode: RoutingMode, down: LinkId | null, profile: EigrpProfile = 'ready') {
  if (mode !== 'static') return calculateDynamicRoutes(mode, down, profile)
  const table = new Map<Router, Route>([[destinationRouter, { kind: 'connected' }]])
  for (const router of routers) {
    const best = staticRoutes[router].filter(route => isAdjacent(router, route.nextHop, down))
      .sort((a, b) => a.distance - b.distance)[0]
    if (best) table.set(router, { kind: 'static', ...best })
  }
  return table
}

export function tracePacket(table: ReadonlyMap<Router, Route>): Trace {
  const hops: Hop[] = []
  const visited = new Set<Router>()
  let router = source
  while (!visited.has(router)) {
    visited.add(router)
    const route = table.get(router)
    if (!route) return { hops: [...hops, { router }], result: 'no-route' }
    if (route.kind === 'connected') return { hops: [...hops, { router, route }], result: 'delivered' }
    hops.push({ router, route, link: connectedLink(router, route.nextHop)?.id })
    router = route.nextHop
  }
  return { hops: [...hops, { router }], result: 'loop' }
}

export function snapshot(mode: RoutingMode, down: LinkId | null, profile: EigrpProfile = 'ready') {
  const table = calculateRoutes(mode, down, profile)
  return { table, trace: tracePacket(table), activeLinks: links.filter(link => link.id !== down) }
}
