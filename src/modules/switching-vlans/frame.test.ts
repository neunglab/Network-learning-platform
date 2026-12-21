import { describe, expect, it } from 'vitest'
import { createModuleRegistry } from '../../core/module-registry/registry'
import { framePath, traceFrame } from './frame'
import { switchingVlans } from './index'

describe('Switching & VLANs', () => {
  it('registers a three-switch and three-PC module under Enterprise Networking', () => {
    const registry = createModuleRegistry()
    registry.register(switchingVlans)
    expect(registry.list()).toMatchObject([{ id: 'switching-vlans', category: 'Enterprise Networking' }])
    expect(switchingVlans.topology.objects).toHaveLength(6)
  })

  it('classifies untagged access traffic, tags both trunks and delivers through the destination access port', () => {
    const result = traceFrame('trunk', true, true)
    expect(result.steps.map(step => step.event)).toEqual(['access-in', 'tag', 'tag', 'access-out'])
    expect(result.steps.every(step => step.vlan === 10)).toBe(true)
    expect(framePath(result)).toBe('PC-A → SW1 → SW2 → SW3 → PC-B')
    expect(result.delivered).toBe(true)
  })

  it('drops VLAN 10 at the SW2 egress when removed from the allowed list', () => {
    const result = traceFrame('trunk', false, true)
    expect(result.steps.at(-1)).toMatchObject({ event: 'blocked-trunk', node: 'sw2', link: 'sw2-sw3', vlan: 10 })
    expect(framePath(result)).toBe('PC-A → SW1 → SW2')
    expect(result.delivered).toBe(false)
  })

  it('routes into VLAN 20 before the filtered trunk, so PC-C remains reachable', () => {
    const result = traceFrame('inter-vlan', false, true)
    expect(result.steps.map(step => step.vlan)).toEqual([10, 10, 20, 20, 20])
    expect(result.steps[2]).toMatchObject({ event: 'route', node: 'sw2' })
    expect(framePath(result)).toBe('PC-A → SW1 → SW2 → SW3 → PC-C')
    expect(result.delivered).toBe(true)
  })

  it('stops an off-subnet transfer without a gateway and keeps same-VLAN forwarding independent', () => {
    expect(traceFrame('inter-vlan', true, false).steps).toEqual([{ event: 'no-gateway', node: 'pc-a', vlan: 10 }])
    expect(traceFrame('trunk', true, false).delivered).toBe(true)
  })
})
