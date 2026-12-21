import { describe, expect, it } from 'vitest'
import { bgpExample, bgpScenarios, evaluateBgp } from './bgp'
import { advertisedPrefixes, directions, lookupExample, redistribute, runRouteMap } from './policy'
import { eigrpFailureLesson, snapshot } from './simulation'

describe('EIGRP lesson', () => {
  it('uses a feasible successor when R1 loses its successor', () => {
    const state = eigrpFailureLesson('r1-r2', 'ready')
    expect(state.event).toBe('backup')
    expect(state.paths).toContainEqual(expect.objectContaining({ neighbor: 'R3', feasible: true, successor: false }))
    expect(snapshot('eigrp', 'r1-r2').trace.hops.map(hop => hop.router)).toEqual(['R1', 'R3', 'R4'])
  })

  it('shows Query/Reply when the pre-fault backup fails the feasibility condition', () => {
    const state = eigrpFailureLesson('r1-r2', 'query')
    expect(state.event).toBe('query')
    expect(state.paths.find(path => path.neighbor === 'R3')?.rd).toBeGreaterThanOrEqual(state.fd)
    expect(snapshot('eigrp', 'r1-r2', 'query').trace.result).toBe('delivered')
    expect(eigrpFailureLesson('r1-r3', 'query').event).toBe('stable')
  })
})

describe('Cisco BGP best-path lessons', () => {
  it.each([
    ['local-pref', 'Local Preference', 'B'],
    ['as-path', 'AS_PATH', 'A'],
    ['next-hop', 'Next Hop', 'B'],
    ['weight', 'Weight', 'B'],
    ['origin', 'Origin', 'B'],
    ['med', 'MED', 'B'],
    ['med-skip', 'IGP Cost', 'A'],
    ['session', 'eBGP / iBGP', 'B'],
    ['igp', 'IGP Cost', 'B'],
  ] as const)('%s terminates at %s', (scenario, rule, winner) => {
    const state = evaluateBgp(bgpExample(scenario, true))
    expect(state.winner?.id).toBe(winner)
    expect(state.decidingRule).toBe(rule)
  })

  it('skips MED across different neighboring ASes and excludes unreachable next hops', () => {
    expect(evaluateBgp(bgpExample('med-skip', true)).steps).toContainEqual(expect.objectContaining({ rule: 'MED', result: 'skipped' }))
    const inaccessible = bgpScenarios[0].baseline.map(path => ({ ...path, reachable: false }))
    expect(evaluateBgp(inaccessible).winner).toBeUndefined()
  })
})

describe('Redistribution and forwarding', () => {
  it.each(directions)('exports only the selected prefix for %s', direction => {
    const [allowed, denied] = advertisedPrefixes
    expect(redistribute(direction, 'selective', allowed, true)).toMatchObject({ accepted: true })
    expect(redistribute(direction, 'selective', denied, true)).toMatchObject({ accepted: false })
    expect(redistribute(direction, 'all', denied, true)).toMatchObject({ accepted: true })
    expect(redistribute(direction, 'deny', allowed, true)).toMatchObject({ accepted: false, rule: { sequence: 10 } })
  })

  it('orders route-map sequences and blocks the return tag only when the guard is enabled', () => {
    const route = advertisedPrefixes[0]
    expect(runRouteMap([{ sequence: 20, action: 'permit' }, { sequence: 5, action: 'deny', tag: 100 }],
      { ...route, tag: 100 })).toMatchObject({ accepted: false, rule: { sequence: 5 } })
    expect(redistribute('OSPF → EIGRP', 'selective', route, true).returned?.accepted).toBe(false)
    expect(redistribute('OSPF → EIGRP', 'selective', route, false).returned?.accepted).toBe(true)
  })

  it('uses the longest matching prefix and detects a missing return route separately', () => {
    expect(lookupExample('203.0.113.10', false).forward[0]).toMatchObject({ prefix: '203.0.113.0/25', nextHop: 'R2' })
    expect(lookupExample('203.0.113.140', true).forward[0]?.prefix).toBe('203.0.113.0/24')
    expect(lookupExample('198.51.100.10', true).forward[0]?.prefix).toBe('0.0.0.0/0')
    expect(lookupExample('203.0.113.10', false).reverse).toEqual([])
  })
})
