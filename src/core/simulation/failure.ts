import { validateDiagnosticPractice, type DiagnosticPractice } from './diagnostics'
import { validateScenario, type CallScenario, type FlowTransmission } from './scenario'
import type { TopologyDefinition } from '../topology/types'

export const failurePhases = ['incoming', 'ivr', 'connected'] as const
export type FailurePhase = typeof failurePhases[number]

export interface LocalizedText {
  readonly en: string
  readonly th: string
}

export interface FailureImpact {
  readonly status: 'continues' | 'failover' | 'conditional'
  readonly detail: LocalizedText
  readonly removeRoutes?: readonly string[]
  readonly addRoutes?: readonly FlowTransmission[]
  readonly uncertainRoutes?: readonly string[]
}

export const failureStages = ['before', 'down', 'failover', 'recovery'] as const
export type FailureStage = typeof failureStages[number]

export interface FailureCheckpoint {
  readonly summary: LocalizedText
  readonly callImpacts: Readonly<Record<FailurePhase, LocalizedText>>
  readonly nodeCaptions?: Readonly<Record<string, string>>
}

export interface FailureTimeline extends Readonly<Record<FailureStage, FailureCheckpoint>> {
  readonly recoveryPath: 'normal' | 'takeover'
}

export interface FailureCase {
  readonly id: string
  readonly title: string
  readonly downNode: string
  readonly referenceId: string
  readonly symptom: LocalizedText
  readonly assumption: LocalizedText
  readonly normalRoutes?: readonly FlowTransmission[]
  readonly impacts: Readonly<Record<FailurePhase, FailureImpact>>
  readonly timeline: FailureTimeline
  readonly checks: readonly { id: string; label: LocalizedText; finding: LocalizedText }[]
}

export interface FailureLabDefinition {
  readonly diagram: CallScenario
  readonly baselineSteps: Readonly<Record<FailurePhase, string>>
  readonly cases: readonly [FailureCase, ...FailureCase[]]
  readonly practice: DiagnosticPractice
}

function createSnapshot(lab: FailureLabDefinition, fault: FailureCase, phase: FailurePhase, path: 'normal' | 'blocked' | 'takeover') {
  const baseline = lab.diagram.steps.find(step => step.id === lab.baselineSteps[phase])!
  const normal = [...baseline.transmissions, ...fault.normalRoutes ?? []]
  if (path === 'normal') return { transmissions: normal, downNode: undefined, uncertainRoutes: [] as readonly string[] }

  const impact = fault.impacts[phase]
  const blockedRouteIds = new Set(lab.diagram.routes
    .filter(route => route.from === fault.downNode || route.to === fault.downNode)
    .map(route => route.id))
  const withoutRoutes = new Set([...blockedRouteIds, ...impact.removeRoutes ?? [], ...impact.uncertainRoutes ?? []])
  return {
    transmissions: [...normal.filter(transmission => !withoutRoutes.has(transmission.routeId)), ...(path === 'takeover' ? impact.addRoutes ?? [] : [])],
    downNode: fault.downNode,
    uncertainRoutes: impact.uncertainRoutes ?? [],
  }
}

export function failureSnapshot(lab: FailureLabDefinition, fault: FailureCase, phase: FailurePhase, faultActive: boolean) {
  return createSnapshot(lab, fault, phase, faultActive ? 'takeover' : 'normal')
}

export function failureStageSnapshot(lab: FailureLabDefinition, fault: FailureCase, phase: FailurePhase, stage: FailureStage) {
  const path = stage === 'before' ? 'normal'
    : stage === 'down' ? 'blocked'
    : stage === 'failover' ? 'takeover'
    : fault.timeline.recoveryPath
  const snapshot = createSnapshot(lab, fault, phase, path)
  return {
    ...snapshot,
    downNode: stage === 'recovery' ? undefined : snapshot.downNode,
    recoveredNode: stage === 'recovery' ? fault.downNode : undefined,
    nodeCaptions: fault.timeline[stage].nodeCaptions,
  }
}

export function validateFailureLab(lab: FailureLabDefinition, topology: TopologyDefinition): string[] {
  const errors = validateScenario(lab.diagram, topology)
  const nodes = new Set(lab.diagram.nodes.map(node => node.id))
  const routes = new Map(lab.diagram.routes.map(route => [route.id, route]))
  const references = new Set(topology.references.map(reference => reference.id))
  const failureIds = new Set(lab.cases.map(fault => fault.id))
  if (failureIds.size !== lab.cases.length) errors.push('Duplicate failure case')
  errors.push(...validateDiagnosticPractice(lab.practice, failureIds, references))

  for (const phase of failurePhases) {
    if (!lab.diagram.steps.some(step => step.id === lab.baselineSteps[phase])) errors.push(`Missing failure baseline for "${phase}"`)
  }
  if (errors.length) return errors

  for (const fault of lab.cases) {
    if (!nodes.has(fault.downNode) || !references.has(fault.referenceId)) errors.push(`Invalid failure target or reference in "${fault.id}"`)
    if (fault.checks.length === 0 || new Set(fault.checks.map(check => check.id)).size !== fault.checks.length) {
      errors.push(`Invalid diagnostic checks in "${fault.id}"`)
    }

    for (const stage of failureStages) {
      const checkpoint = fault.timeline[stage]
      if (!checkpoint || Object.keys(checkpoint.nodeCaptions ?? {}).some(id => !nodes.has(id))) {
        errors.push(`Invalid timeline checkpoint "${stage}" in "${fault.id}"`)
      }
    }

    for (const phase of failurePhases) {
      const impact = fault.impacts[phase]
      const configuredRoutes = [
        ...fault.normalRoutes?.map(item => item.routeId) ?? [],
        ...impact.addRoutes?.map(item => item.routeId) ?? [],
        ...impact.removeRoutes ?? [],
        ...impact.uncertainRoutes ?? [],
      ]
      if (configuredRoutes.some(id => !routes.has(id))) errors.push(`Unknown route in "${fault.id}" during "${phase}"`)

      const snapshot = failureSnapshot(lab, fault, phase, true)
      const activeIds = snapshot.transmissions.map(item => item.routeId)
      if (new Set(activeIds).size !== activeIds.length ||
        activeIds.some(id => routes.get(id)?.from === fault.downNode || routes.get(id)?.to === fault.downNode)) {
        errors.push(`Invalid active routes in "${fault.id}" during "${phase}"`)
      }
    }
  }
  return errors
}
