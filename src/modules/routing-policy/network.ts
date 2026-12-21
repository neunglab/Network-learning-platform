export const routers = ['R1', 'R2', 'R3', 'R4'] as const
export type Router = typeof routers[number]
export type RoutingMode = 'static' | 'ospf' | 'eigrp'

export const source: Router = 'R1'
export const destinationRouter: Router = 'R4'
export const prefix = '203.0.113.0/24'
export const destinationIp = '203.0.113.10'
export const stubCost = 1

export const links = [
  { id: 'r1-r2', from: 'R1', to: 'R2', cost: 10 },
  { id: 'r2-r4', from: 'R2', to: 'R4', cost: 10 },
  { id: 'r1-r3', from: 'R1', to: 'R3', cost: 15 },
  { id: 'r3-r4', from: 'R3', to: 'R4', cost: 15 },
] as const
export type LinkId = typeof links[number]['id']

export const mapPoints = {
  R1: { x: 64, y: 140 },
  R2: { x: 242, y: 53 },
  R3: { x: 242, y: 227 },
  R4: { x: 420, y: 140 },
  lan: { x: 562, y: 140 },
}

export const linkName = ({ from, to }: typeof links[number]) => from + '–' + to

export const staticRoutes: Record<Router, readonly { nextHop: Router; distance: number }[]> = {
  R1: [{ nextHop: 'R2', distance: 1 }, { nextHop: 'R3', distance: 200 }],
  R2: [{ nextHop: 'R4', distance: 1 }],
  R3: [{ nextHop: 'R4', distance: 1 }],
  R4: [],
}

export function connectedLink(from: Router, to: Router) {
  return links.find(link => (link.from === from && link.to === to) || (link.to === from && link.from === to))
}
