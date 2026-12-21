export const directions = ['OSPF → EIGRP', 'EIGRP → OSPF', 'BGP → OSPF', 'OSPF → BGP'] as const
export type Direction = typeof directions[number]
export type PolicyMode = 'selective' | 'all' | 'deny'
export const advertisedPrefixes = [
  { prefix: '203.0.113.0/25', ip: '203.0.113.10' },
  { prefix: '203.0.113.128/25', ip: '203.0.113.140' },
] as const
export type Advertisement = typeof advertisedPrefixes[number]

type Attributes = { metric: string; tag?: number; origin?: string }
type Rule = { sequence: number; action: 'permit' | 'deny'; prefix?: string; tag?: number; set?: Attributes }

export function runRouteMap(rules: readonly Rule[], route: { prefix: string; tag?: number }) {
  const checks: { rule: Rule; matched: boolean }[] = []
  for (const rule of [...rules].sort((a, b) => a.sequence - b.sequence)) {
    const matched = (rule.prefix === undefined || rule.prefix === route.prefix) &&
      (rule.tag === undefined || rule.tag === route.tag)
    checks.push({ rule, matched })
    if (matched) return { checks, accepted: rule.action === 'permit', rule, attributes: rule.set }
  }
  return { checks, accepted: false }
}

export function redistribute(direction: Direction, mode: PolicyMode, route: Advertisement, guard: boolean) {
  const attributes: Attributes = direction === 'OSPF → EIGRP'
    ? { metric: '100000 100 255 1 1500', tag: 100 }
    : direction.endsWith('OSPF') ? { metric: 'E2 · 20', tag: 100 } : { metric: 'MED 0', origin: 'Incomplete' }
  const mask = mode === 'all' ? undefined : advertisedPrefixes[0].prefix
  const rules: Rule[] = mode === 'deny' ? [{ sequence: 10, action: 'deny' }]
    : [{ sequence: 10, action: 'permit', prefix: mask, set: attributes }]
  const result = runRouteMap(rules, route)
  // Isolate the reverse policy decision at a second OSPF/EIGRP boundary.
  const returned = result.accepted && direction === 'OSPF → EIGRP'
    ? runRouteMap(guard
      ? [{ sequence: 5, action: 'deny', tag: 100 }, { sequence: 20, action: 'permit' }]
      : [{ sequence: 20, action: 'permit' }], { ...route, tag: result.attributes?.tag })
    : undefined
  return { ...result, returned }
}

type LookupRoute = { prefix: string; nextHop: string; distance: number }
const forwardRoutes: readonly LookupRoute[] = [
  { prefix: '0.0.0.0/0', nextHop: 'R3', distance: 1 },
  { prefix: '203.0.113.0/24', nextHop: 'R3', distance: 1 },
  { prefix: '203.0.113.0/25', nextHop: 'R2', distance: 110 },
]
const returnRoutes: readonly LookupRoute[] = [{ prefix: '192.0.2.0/24', nextHop: 'R1', distance: 1 }]
export const clientIp = '192.0.2.10'

function ipv4Number(address: string) {
  return address.split('.').reduce((value, octet) => value * 256 + Number(octet), 0)
}

export function lookupRoute(ip: string, routes: readonly LookupRoute[]) {
  const address = ipv4Number(ip)
  return routes.flatMap(route => {
    const [network, mask] = route.prefix.split('/')
    const length = Number(mask)
    const block = 2 ** (32 - length)
    return network && Math.floor(address / block) === Math.floor(ipv4Number(network) / block) ? [{ route, length }] : []
  }).sort((a, b) => b.length - a.length).map(({ route }) => route)
}

export function lookupExample(ip: string, returnEnabled: boolean) {
  return { forward: lookupRoute(ip, forwardRoutes), reverse: lookupRoute(clientIp, returnEnabled ? returnRoutes : []) }
}
