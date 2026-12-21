import { describe, expect, it } from 'vitest'
import { createModuleRegistry } from '../../core/module-registry/registry'
import { dataCenter } from './index'
import { lessonIds, multiSiteTrace, scenarios, singleSiteTimeline, timeline } from './model'
import { fabric, multiSiteFabric, redundancy } from './topology'

describe('Data Center Networking', () => {
  it('registers both diagrams and resolves every stage link in both views', () => {
    const registry = createModuleRegistry()
    registry.register(dataCenter)
    for (const lesson of lessonIds) {
      for (const view of ['logical', 'physical'] as const) {
        const diagram = lesson === 'overview' || lesson === 'vxlan' ? fabric(view) : redundancy(lesson, view)
        const ids = new Set(diagram.links.map(link => link.id))
        for (const scenario of scenarios[lesson]) {
          for (const stage of timeline(lesson, scenario)) {
            const active = stage.flows.map(flow => flow.link)
            for (const id of [...active, ...stage.down ?? [], ...stage.suspended ?? []]) expect(ids.has(id)).toBe(true)
            for (const id of active) expect(stage.down ?? []).not.toContain(id)
          }
        }
      }
    }
  })

  it('suspends secondary vPC membership when only the peer link fails', () => {
    const failover = timeline('vpc', 'peer-link').find(stage => stage.event === 'switch')
    expect(failover).toMatchObject({ down: ['peer'], suspended: ['source-b'], selected: 'A' })
    expect(timeline('vpc', 'member').find(stage => stage.event === 'switch')).toMatchObject({ down: ['source-a'], selected: 'B' })
  })

  it('uses the alternate underlay only after route learning and preserves the same VTEP endpoints', () => {
    const outage = timeline('vxlan', 'underlay')
    expect(outage[0]?.plane).toBe('control')
    expect(outage.find(stage => stage.event === 'transit')).toMatchObject({
      selected: 'Spine 2', flows: [{ link: 'a-s2' }, { link: 'b-s2', reverse: true }],
    })
    expect(outage.at(-1)?.flows).toEqual(timeline('vxlan', 'normal').at(-1)?.flows)
  })

  it('ends the known-unicast walkthrough before encapsulation on Route Target mismatch', () => {
    const failed = timeline('vxlan', 'route-target')
    expect(failed.map(stage => stage.event)).toEqual(['learn', 'no-import'])
    expect(failed.every(stage => stage.plane === 'control')).toBe(true)
  })
})


describe('VXLAN EVPN site labs', () => {
  it('shows separate EVPN and VXLAN steps without losing the Route Target failure', () => {
    expect(singleSiteTimeline('normal', 'control').map(step => step.event)).toEqual(['learn', 'resolve'])
    expect(singleSiteTimeline('normal', 'data').map(step => step.event)).toEqual(['encap', 'transit', 'decap'])
    expect(singleSiteTimeline('route-target', 'control').at(-1)?.event).toBe('no-import')
    expect(singleSiteTimeline('route-target', 'data').map(step => step.event)).toEqual(['no-encap'])
  })

  it('keeps local traffic working but loses the cross-site route when the only DCI is down', () => {
    const local = multiSiteTrace('local', false)
    const cross = multiSiteTrace('cross', false)
    expect(local.delivered).toBe(true)
    expect(local.stages.flatMap(stage => stage.flows).some(flow => flow.link === 'dci')).toBe(false)
    expect(cross.delivered).toBe(false)
    expect(cross.stages.map(stage => stage.event)).toEqual(['site-withdraw', 'site-drop'])
    expect(cross.stages.at(-1)?.focus).toBe('a')
    expect(multiSiteTrace('cross', true).stages.find(stage => stage.event === 'dci-transit')?.flows).toEqual([{ link: 'dci' }])
  })

  it('renders both Border Gateways and all traced links in both views', () => {
    for (const view of ['logical', 'physical'] as const) {
      const diagram = multiSiteFabric(view)
      expect(diagram.links.find(link => link.id === 'dci')).toMatchObject({ from: 'bgw-a', to: 'bgw-b' })
      const links = new Set(diagram.links.map(link => link.id))
      for (const flow of ['local', 'cross'] as const) {
        for (const up of [true, false]) {
          for (const stage of multiSiteTrace(flow, up).stages) {
            expect([...stage.flows.map(step => step.link), ...stage.down ?? []].every(id => links.has(id))).toBe(true)
            expect(up || stage.flows.every(step => step.link !== 'dci')).toBe(true)
          }
        }
      }
    }
  })
})
