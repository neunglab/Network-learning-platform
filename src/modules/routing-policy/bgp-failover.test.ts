import { describe, expect, it } from 'vitest'
import { bgpFailoverPhases, bgpFailoverSnapshot, bgpFaults } from './bgp-failover'

describe('BGP four-router failover', () => {
  it.each(bgpFaults)('keeps the physical links up and isolates $protocol on $label', ({ id }) => {
    for (const phase of bgpFailoverPhases) {
      const state = bgpFailoverSnapshot(id, phase)
      expect(state.sessions.every(link => link.linkUp)).toBe(true)
      expect(state.sessions.filter(link => !link.established).map(link => link.id))
        .toEqual(phase === 'session-down' || phase === 'failover' ? [id] : [])
    }
  })

  it('shows external route loss and the iBGP withdrawal on the working session', () => {
    const state = bgpFailoverSnapshot('r2-r4', 'session-down')
    expect(state.edgeR2HasRoute).toBe(false)
    expect(state.withdrawal).toBe('r1-r2')
    expect(state.candidates.map(route => route.edge)).toEqual(['R2', 'R3'])
    expect(state.packet).toEqual(['R1', 'R2'])
    expect(state.delivered).toBe(false)
  })

  it('loses only the R1 candidate when the iBGP session fails', () => {
    const state = bgpFailoverSnapshot('r1-r2', 'session-down')
    expect(state.edgeR2HasRoute).toBe(true)
    expect(state.withdrawal).toBeUndefined()
    expect(state.candidates.map(route => route.edge)).toEqual(['R3'])
    expect(state.best).toBe('R3')
    expect(state.nextHop).toBe('R2')
    expect(state.packet).toEqual(['R1', 'R2', 'R4'])
  })

  it.each(bgpFaults)('fails over and waits for readvertisement after $label reconnects', ({ id }) => {
    expect(bgpFailoverSnapshot(id, 'before').packet).toEqual(['R1', 'R2', 'R4'])
    for (const phase of ['failover', 'session-restored'] as const) {
      const state = bgpFailoverSnapshot(id, phase)
      expect(state.packet).toEqual(['R1', 'R3', 'R4'])
      expect(state.best).toBe('R3')
    }
    expect(bgpFailoverSnapshot(id, 'recovery').packet).toEqual(['R1', 'R2', 'R4'])
  })

  it('does not move traffic when R3 is already preferred', () => {
    for (const phase of bgpFailoverPhases) {
      expect(bgpFailoverSnapshot('r2-r4', phase, 'R3').packet).toEqual(['R1', 'R3', 'R4'])
    }
  })
})
