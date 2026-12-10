import { describe, expect, it } from 'vitest'
import { validateDiagnosticPractice } from '../../../core/simulation/diagnostics'
import { ucceFailureLab as lab } from '../data/failure-cases'
import { topology } from '../data/topology'

const faultIds = new Set(lab.cases.map(fault => fault.id))
const references = new Set(topology.references.map(reference => reference.id))

describe('tool-guided UCCE practice', () => {
  it('offers nine valid and independently selectable symptom cases', () => {
    expect(lab.practice.incidents).toHaveLength(9)
    expect(validateDiagnosticPractice(lab.practice, faultIds, references)).toEqual([])
    expect(lab.practice.incidents.filter(incident => incident.failureId).map(incident => incident.failureId))
      .toEqual(lab.cases.map(fault => fault.id))
  })

  it('uses different evidence to distinguish reports, agent config, and layout issues', () => {
    const [reports, agentConfig, gadget] = lab.practice.incidents
    expect(reports.answerId).toBe('historical-auth')
    expect(reports.probes.find(probe => probe.toolId === 'data-source')?.result.en).toContain('Login failed')
    expect(reports.probes.find(probe => probe.toolId === 'service')?.result.en).toContain('Running')
    expect(agentConfig?.answerId).toBe('ucceconfig')
    expect(agentConfig?.probes.find(probe => probe.toolId === 'computer-management')?.result.en).toContain('UcceConfig')
    expect(gadget?.answerId).toBe('team-layout')
    expect(gadget?.probes.find(probe => probe.toolId === 'desktop-layout')?.result.en).toContain('Override System Default')
    expect([reports, agentConfig, gadget].every(incident => incident?.failureId === undefined)).toBe(true)
  })

  it('rejects disconnected tool and diagnosis IDs', () => {
    const [first, ...rest] = lab.practice.incidents
    const changed = {
      ...first,
      answerId: 'wrong-id',
      probes: [{ ...first.probes[0]!, toolId: 'unknown-tool' }],
    }
    expect(validateDiagnosticPractice({ ...lab.practice, incidents: [changed, ...rest] }, faultIds, references))
      .toEqual(['Invalid diagnosis choices in "reports-not-running"', 'Invalid diagnostic tools in "reports-not-running"'])
  })
})
