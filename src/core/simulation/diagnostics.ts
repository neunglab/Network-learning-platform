import type { LocalizedText } from './failure'

export interface DiagnosticTool {
  readonly id: string
  readonly name: string
  readonly referenceId: string
}

export interface DiagnosticProbe {
  readonly toolId: string
  readonly lookFor: LocalizedText
  readonly result: LocalizedText
  readonly next: LocalizedText
}

export interface DiagnosticIncident {
  readonly id: string
  readonly title: LocalizedText
  readonly symptom: LocalizedText
  readonly probes: readonly DiagnosticProbe[]
  readonly choices: readonly { id: string; label: LocalizedText }[]
  readonly answerId: string
  readonly explanation: LocalizedText
  readonly failureId?: string
}

export interface DiagnosticPractice {
  readonly tools: readonly DiagnosticTool[]
  readonly incidents: readonly [DiagnosticIncident, ...DiagnosticIncident[]]
}

export function validateDiagnosticPractice(practice: DiagnosticPractice, failureIds: ReadonlySet<string>, references: ReadonlySet<string>): string[] {
  const errors: string[] = []
  const tools = new Set(practice.tools.map(tool => tool.id))
  const incidents = new Set(practice.incidents.map(incident => incident.id))

  if (tools.size !== practice.tools.length) errors.push('Duplicate diagnostic tool')
  if (incidents.size !== practice.incidents.length || incidents.size === 0) errors.push('Invalid diagnostic incident IDs')
  for (const tool of practice.tools) {
    if (!references.has(tool.referenceId)) errors.push(`Unknown reference for diagnostic tool "${tool.id}"`)
  }
  for (const incident of practice.incidents) {
    const choices = new Set(incident.choices.map(choice => choice.id))
    const toolIds = new Set(incident.probes.map(probe => probe.toolId))
    if (choices.size < 2 || choices.size !== incident.choices.length || !choices.has(incident.answerId)) {
      errors.push(`Invalid diagnosis choices in "${incident.id}"`)
    }
    if (toolIds.size === 0 || toolIds.size !== incident.probes.length || [...toolIds].some(id => !tools.has(id))) {
      errors.push(`Invalid diagnostic tools in "${incident.id}"`)
    }
    if (incident.failureId && !failureIds.has(incident.failureId)) errors.push(`Unknown failure for incident "${incident.id}"`)
  }
  return errors
}
