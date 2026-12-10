import { describe, expect, it } from 'vitest'
import { createModuleRegistry } from '../../../core/module-registry/registry'
import { createPlayback } from '../../../core/simulation/playback'
import { validateScenario } from '../../../core/simulation/scenario'
import { inboundCall } from '../data/inbound-call'
import { topology } from '../data/topology'
import { ciscoUcce } from '..'

describe('inbound call scenario', () => {
  it('registers the scenario with valid object, route and reference IDs', () => {
    const registry = createModuleRegistry()
    expect(validateScenario(inboundCall, topology)).toEqual([])
    registry.register(ciscoUcce)
    expect(registry.get('cisco-ucce')?.callScenario).toBe(inboundCall)
  })

  it('rejects an invalid route before publishing a module', () => {
    const callScenario = {
      ...inboundCall,
      routes: inboundCall.routes.filter(route => route.id !== 'ingress-phone'),
    }
    expect(() => createModuleRegistry().register({ ...ciscoUcce, callScenario }))
      .toThrow('Scenario step "connected" has an unknown route')
  })

  it('keeps IVR and agent audio on distinct RTP routes without routing nodes', () => {
    const ivr = inboundCall.steps.find(step => step.id === 'ivr-media')!
    const agent = inboundCall.steps.at(-1)!
    const mediaHops = [ivr, agent].map(step => {
      const transmission = step.transmissions[0]
      const route = inboundCall.routes.find(item => item.id === transmission.routeId)!
      return [route.channel, route.from, route.to, transmission.direction]
    })
    expect(mediaHops).toEqual([
      ['rtp', 'ingress', 'ivr', 'both'],
      ['rtp', 'ingress', 'agent-phone', 'both'],
    ])
  })

  it('reverses the routing edges for a destination-label response', () => {
    const request = inboundCall.steps.find(step => step.id === 'route-request')!
    const response = inboundCall.steps.find(step => step.id === 'agent-label')!
    expect(response.transmissions.map(item => item.routeId)).toEqual(request.transmissions.map(item => item.routeId).reverse())
    expect(response.transmissions.every(item => item.direction === 'reverse')).toBe(true)
  })
})

describe('deterministic call playback', () => {
  const playback = createPlayback(inboundCall.steps.length)

  it('plays, advances, stops in place and ignores ticks while stopped', () => {
    const first = playback.apply(playback.initialState(), { type: 'play' })
    const second = playback.apply(first, { type: 'tick' })
    expect(second).toEqual({ index: 1, playing: true })
    const stopped = playback.apply(second, { type: 'pause' })
    expect(stopped).toEqual({ index: 1, playing: false })
    expect(playback.apply(stopped, { type: 'tick' })).toBe(stopped)
  })

  it('bounds manual navigation and restarts immediately when requested', () => {
    const playing = { index: 4, playing: true }
    expect(playback.apply(playing, { type: 'previous' })).toEqual({ index: 3, playing: false })
    expect(playback.apply(playing, { type: 'next' })).toEqual({ index: 5, playing: false })
    expect(playback.apply(playing, { type: 'seek', index: 99 })).toEqual({ index: 8, playing: false })
    expect(playback.apply(playback.initialState(), { type: 'previous' })).toEqual(playback.initialState())
    expect(playback.apply(playing, { type: 'restart' })).toEqual(playback.initialState())
  })

  it('stops at the final step and can replay from the beginning', () => {
    const final = playback.apply({ index: 7, playing: true }, { type: 'tick' })
    expect(final).toEqual({ index: 8, playing: false })
    expect(playback.apply(final, { type: 'next' })).toEqual(final)
    expect(playback.apply(final, { type: 'play' })).toEqual({ index: 0, playing: true })
  })
})
