import { describe, expect, it } from 'vitest'
import { validateScenario } from '../../../core/simulation/scenario'
import { highlightCallStep, mapCallStep } from '../../../core/topology/call-flow-mapping'
import { createGraph } from '../../../core/topology/graph'
import { inboundCall } from '../data/inbound-call'
import { topology } from '../data/topology'
import { views } from '../views/layouts'

const graph = createGraph(topology)
const mappingAt = (index: number) => mapCallStep(inboundCall, inboundCall.steps[index]!, graph)

describe('Cisco UCCE call step mapping', () => {
  it('maps every transmission in the nine steps and retains direction and traffic category', () => {
    const traffic = inboundCall.steps.map((step, index) => {
      const mapping = mappingAt(index)
      expect(mapping.traffic).toHaveLength(step.transmissions.length)
      return mapping.traffic.map(item => item.route.channel)
    })
    expect(traffic).toEqual([['sip'], ['sip'], ['routing', 'routing'], ['routing', 'routing'], ['sip'], ['rtp'], ['routing', 'routing'], ['sip', 'sip'], ['rtp']])
    expect(mappingAt(3).traffic.map(({ from, to }) => [from.node.id, to.node.id]))
      .toEqual([['router', 'pg'], ['pg', 'cvp']])
    expect(mappingAt(8).traffic[0]?.transmission.direction).toBe('both')
  })

  it('projects routing to its exact logical components, VMs and host', () => {
    const routing = mappingAt(2)
    const logical = highlightCallStep(routing, views[0])
    expect([...logical.objectIds]).toEqual(['cvp-a', 'pg-a', 'router-a'])
    expect([...logical.linkIds]).toEqual(['pg-cvp-a', 'route-pg-a'])
    const physical = highlightCallStep(routing, views[2])
    expect([...physical.objectIds]).toEqual(['vm-cvp-a', 'host-a', 'vm-pg-a', 'vm-rogger-a'])
    expect([...physical.linkIds]).toEqual([])
  })

  it('distinguishes the modeled gateway from scenario-only audio participants', () => {
    const [gateway, phone] = mappingAt(8).participants
    expect(gateway?.external?.id).toBe('ingress')
    expect(gateway?.vm).toBeUndefined()
    expect(phone?.logical).toBeUndefined()
    expect(phone?.host).toBeUndefined()
    expect(mappingAt(5).participants.find(item => item.node.id === 'ivr')?.vm).toBeUndefined()
    const physical = highlightCallStep(mappingAt(8), views[2])
    expect([...physical.objectIds]).toEqual(['ingress'])
    expect([...physical.linkIds]).toEqual([])
  })

  it('rejects architecture links that disagree with flow endpoints or traffic type', () => {
    const changed = inboundCall.routes.map(route => route.id === 'cvp-pg'
      ? { ...route, architectureLinkId: 'route-log-a' }
      : route)
    expect(validateScenario({ ...inboundCall, routes: changed }, topology))
      .toContain('Scenario route "cvp-pg" has an invalid architecture link')
    expect(validateScenario(inboundCall, topology)).toEqual([])
  })
})
