import type { DiagramBox, IconName, Point, TopologyDefinition } from '../topology/types'

export const flowChannels = ['sip', 'routing', 'rtp', 'cti', 'reporting'] as const
export type FlowChannel = typeof flowChannels[number]

export interface FlowNode extends DiagramBox {
  readonly id: string
  readonly title: string
  readonly caption: string
  readonly icon: IconName
  readonly objectId?: string
}

export interface FlowRoute {
  readonly id: string
  readonly from: string
  readonly to: string
  readonly channel: FlowChannel
  readonly architectureLinkId?: string
  readonly points: readonly Point[]
}

export interface FlowTransmission {
  readonly routeId: string
  readonly label: string
  readonly direction?: 'reverse' | 'both'
}

export interface FlowStep {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly callerExperience: string
  readonly referenceId: string
  readonly transmissions: readonly [FlowTransmission, ...FlowTransmission[]]
}

export interface CallScenario {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly scope: string
  readonly width: number
  readonly height: number
  readonly nodes: readonly FlowNode[]
  readonly routes: readonly FlowRoute[]
  readonly steps: readonly [FlowStep, ...FlowStep[]]
}

export function validateScenario(scenario: CallScenario, topology: TopologyDefinition): string[] {
  const errors: string[] = []
  const nodes = new Map(scenario.nodes.map(node => [node.id, node]))
  const routeIds = new Set(scenario.routes.map(route => route.id))
  const stepIds = new Set(scenario.steps.map(step => step.id))
  const topologyLinks = new Map(topology.links.map(link => [link.id, link]))
  const objectIds = new Set(topology.objects.map(object => object.id))
  const referenceIds = new Set(topology.references.map(reference => reference.id))

  if (nodes.size !== scenario.nodes.length) errors.push('Duplicate scenario node')
  if (routeIds.size !== scenario.routes.length) errors.push('Duplicate scenario route')
  if (stepIds.size !== scenario.steps.length) errors.push('Duplicate scenario step')
  if (scenario.steps.length === 0) errors.push('Scenario requires at least one step')
  for (const node of scenario.nodes) {
    if (node.objectId && !objectIds.has(node.objectId)) errors.push(`Scenario node "${node.id}" has an unknown topology object`)
  }
  for (const route of scenario.routes) {
    if (!nodes.has(route.from) || !nodes.has(route.to) || route.from === route.to || route.points.length < 2) {
      errors.push(`Scenario route "${route.id}" is invalid`)
    }
    if (route.architectureLinkId) {
      const link = topologyLinks.get(route.architectureLinkId)
      const from = nodes.get(route.from)?.objectId
      const to = nodes.get(route.to)?.objectId
      const sameEndpoints = link && ((link.from === from && link.to === to) || (link.from === to && link.to === from))
      const compatible = route.channel === 'sip'
        ? link?.category === 'Application signaling' && link.protocol === 'SIP'
        : route.channel === 'routing' && link?.category === 'Routing control'
      if (!sameEndpoints || !compatible) errors.push(`Scenario route "${route.id}" has an invalid architecture link`)
    }
  }
  for (const step of scenario.steps) {
    if (!referenceIds.has(step.referenceId)) errors.push(`Scenario step "${step.id}" has an unknown reference`)
    if (step.transmissions.length === 0) errors.push(`Scenario step "${step.id}" requires a transmission`)
    const usedRoutes = new Set<string>()
    for (const transmission of step.transmissions) {
      if (!routeIds.has(transmission.routeId)) errors.push(`Scenario step "${step.id}" has an unknown route`)
      if (usedRoutes.has(transmission.routeId)) errors.push(`Scenario step "${step.id}" repeats a route`)
      usedRoutes.add(transmission.routeId)
    }
  }
  return errors
}
