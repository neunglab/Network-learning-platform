import { describe, expect, it } from 'vitest'
import { createModuleRegistry } from '../../core/module-registry/registry'
import { routingPolicy } from './index'
import { links } from './network'
import { snapshot } from './simulation'

describe('Routing & Route Policy', () => {
  it('registers under Enterprise Networking', () => {
    const registry = createModuleRegistry()
    registry.register(routingPolicy)
    expect(registry.list()).toMatchObject([{ id: 'routing-policy', category: 'Enterprise Networking' }])
  })

  it('uses the same primary path with different route-selection criteria', () => {
    const normalStatic = snapshot('static', null)
    const normalOspf = snapshot('ospf', null)
    expect(normalStatic.table.get('R1')).toEqual({ kind: 'static', nextHop: 'R2', distance: 1 })
    expect(normalOspf.table.get('R1')).toEqual({ kind: 'ospf', nextHop: 'R2', cost: 21 })
    for (const state of [normalStatic, normalOspf]) {
      expect(state.trace.result).toBe('delivered')
      expect(state.trace.hops.map(hop => hop.router)).toEqual(['R1', 'R2', 'R4'])
    }
  })

  it('uses the floating static route when the primary next hop is disconnected', () => {
    const state = snapshot('static', 'r1-r2')
    expect(state.table.get('R1')).toEqual({ kind: 'static', nextHop: 'R3', distance: 200 })
    expect(state.trace.result).toBe('delivered')
    expect(state.trace.hops.map(hop => hop.router)).toEqual(['R1', 'R3', 'R4'])
  })

  it('drops at R2 with a downstream failure while OSPF reconverges via R3', () => {
    const fault = snapshot('static', 'r2-r4')
    expect(fault.table.get('R1')).toMatchObject({ nextHop: 'R2' })
    expect(fault.table.has('R2')).toBe(false)
    expect(fault.trace.result).toBe('no-route')
    expect(fault.trace.hops.map(hop => hop.router)).toEqual(['R1', 'R2'])
    const ospf = snapshot('ospf', 'r2-r4')
    expect(ospf.table.get('R1')).toEqual({ kind: 'ospf', nextHop: 'R3', cost: 31 })
    expect(ospf.table.get('R2')).toEqual({ kind: 'ospf', nextHop: 'R1', cost: 41 })
    expect(ospf.trace.hops.map(hop => hop.router)).toEqual(['R1', 'R3', 'R4'])
    expect(ospf.trace.result).toBe('delivered')
  })

  it.each(links)('keeps the OSPF destination reachable with $id down', ({ id }) => {
    const state = snapshot('ospf', id)
    expect(state.trace.result).toBe('delivered')
    expect(state.trace.hops.map(hop => hop.link)).not.toContain(id)
  })
})
