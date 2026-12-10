import { describe, expect, it } from 'vitest'
import { failurePhases, failureStages, failureSnapshot, failureStageSnapshot, validateFailureLab } from '../../../core/simulation/failure'
import { createModuleRegistry } from '../../../core/module-registry/registry'
import { ciscoUcce } from '..'
import { ucceFailureLab as lab } from '../data/failure-cases'
import { topology } from '../data/topology'

const getFault = (id: string) => lab.cases.find(fault => fault.id === id)!

describe('UCCE single-service failures', () => {
  it('validates the six named service cases before module registration', () => {
    expect(validateFailureLab(lab, topology)).toEqual([])
    expect(lab.cases.map(fault => fault.id)).toEqual(['agent-pg-a', 'vru-pg-a', 'router-a', 'logger-a', 'hds-a', 'cuic-a'])
    expect(() => createModuleRegistry().register(ciscoUcce)).not.toThrow()
  })

  it('produces a single down target and never shows traffic active through it', () => {
    for (const fault of lab.cases) {
      for (const phase of failurePhases) {
        const normal = failureSnapshot(lab, fault, phase, false)
        const failed = failureSnapshot(lab, fault, phase, true)
        expect(normal.downNode).toBeUndefined()
        expect(failed.downNode).toBe(fault.downNode)
        for (const transmission of failed.transmissions) {
          const route = lab.diagram.routes.find(route => route.id === transmission.routeId)!
          expect([route.from, route.to]).not.toContain(fault.downNode)
        }
      }
    }
  })

  it('moves Agent PG CTI and Router routing independently of established RTP', () => {
    const agent = failureSnapshot(lab, getFault('agent-pg-a'), 'connected', true).transmissions.map(item => item.routeId)
    expect(agent).toEqual(['ingress-phone', 'agent-pg-b-cucm', 'finesse-cti-b'])
    const router = failureSnapshot(lab, getFault('router-a'), 'incoming', true).transmissions.map(item => item.routeId)
    expect(router).toEqual(['carrier-ingress', 'ingress-cvp', 'cvp-pg', 'pg-a-router-b'])
    expect(failureSnapshot(lab, getFault('router-a'), 'connected', true).transmissions.map(item => item.routeId))
      .toEqual(['ingress-phone'])
  })

  it('differentiates new VRU routing from conditional media during IVR', () => {
    const fault = getFault('vru-pg-a')
    expect(failureSnapshot(lab, fault, 'incoming', true).transmissions.map(item => item.routeId))
      .toEqual(['carrier-ingress', 'ingress-cvp', 'cvp-vru-b', 'vru-b-router-a'])
    const ivr = failureSnapshot(lab, fault, 'ivr', true)
    expect(ivr.transmissions).toEqual([])
    expect(ivr.uncertainRoutes).toEqual(['ingress-ivr'])
  })

  it('leaves signaling, route control and RTP unchanged for reporting faults', () => {
    for (const id of ['logger-a', 'hds-a', 'cuic-a']) {
      for (const phase of failurePhases) {
        const activeCallRoutes = (faultActive: boolean) => failureSnapshot(lab, getFault(id), phase, faultActive).transmissions
          .map(item => lab.diagram.routes.find(route => route.id === item.routeId)!)
          .filter(route => route.channel !== 'reporting')
        expect(activeCallRoutes(true)).toEqual(activeCallRoutes(false))
      }
    }
  })

  it('rejects an alternate route through the failed service', () => {
    const [first, ...rest] = lab.cases
    const changed = {
      ...first,
      impacts: {
        ...first.impacts,
        incoming: { ...first.impacts.incoming, addRoutes: [{ routeId: 'finesse-cti-a', label: 'Invalid alternate' }] },
      },
    }
    expect(validateFailureLab({ ...lab, cases: [changed, ...rest] }, topology))
      .toContain('Invalid active routes in "agent-pg-a" during "incoming"')
  })
})

describe('failure timeline checkpoints', () => {
  it('shows one failed service only while down or in failover and no active route through it', () => {
    for (const fault of lab.cases) {
      for (const phase of failurePhases) {
        for (const stage of failureStages) {
          const snapshot = failureStageSnapshot(lab, fault, phase, stage)
          expect(snapshot.downNode).toBe(stage === 'down' || stage === 'failover' ? fault.downNode : undefined)
          expect(snapshot.recoveredNode).toBe(stage === 'recovery' ? fault.downNode : undefined)
          expect(fault.timeline[stage].callImpacts[phase].en.length).toBeGreaterThan(0)
          expect(fault.timeline[stage].callImpacts[phase].th.length).toBeGreaterThan(0)
          for (const transmission of snapshot.transmissions) {
            const route = lab.diagram.routes.find(item => item.id === transmission.routeId)!
            expect([route.from, route.to]).not.toContain(snapshot.downNode)
          }
        }
      }
    }
  })

  it('delays the standby Agent PG routing until takeover and keeps it after A returns', () => {
    const fault = getFault('agent-pg-a')
    const stages = failureStages.map(stage => failureStageSnapshot(lab, fault, 'connected', stage).transmissions.map(item => item.routeId))
    expect(stages).toEqual([
      ['ingress-phone', 'agent-pg-a-cucm', 'finesse-cti-a'],
      ['ingress-phone'],
      ['ingress-phone', 'agent-pg-b-cucm', 'finesse-cti-b'],
      ['ingress-phone', 'agent-pg-b-cucm', 'finesse-cti-b'],
    ])
  })

  it('keeps VRU calls conditional while waiting for or recovering from takeover', () => {
    const fault = getFault('vru-pg-a')
    const down = failureStageSnapshot(lab, fault, 'incoming', 'down')
    const recovery = failureStageSnapshot(lab, fault, 'incoming', 'recovery')
    expect(down.transmissions.map(item => item.routeId)).toEqual(['carrier-ingress', 'ingress-cvp'])
    expect(recovery.transmissions.map(item => item.routeId)).toContain('cvp-vru-b')
    expect(failureStageSnapshot(lab, fault, 'ivr', 'recovery').uncertainRoutes).toEqual(['ingress-ivr'])
  })

  it('resumes Logger replication during recovery without moving the active RTP path', () => {
    const fault = getFault('logger-a')
    const routes = (stage: 'down' | 'recovery') => failureStageSnapshot(lab, fault, 'connected', stage).transmissions.map(item => item.routeId)
    expect(routes('down')).toEqual(['ingress-phone', 'hds-a-cuic-a'])
    expect(routes('recovery')).toEqual(['ingress-phone', 'logger-hds-a', 'hds-a-cuic-a'])
  })
})
