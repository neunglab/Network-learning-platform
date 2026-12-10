import type { CallScenario, FlowNode, FlowStep } from '../simulation/scenario'
import type { TopologyGraph } from './graph'
import type { ArchitectureView, TopologyObject } from './types'

export interface DiagramHighlight {
  readonly objectIds: ReadonlySet<string>
  readonly linkIds: ReadonlySet<string>
}

function locate(node: FlowNode, graph: TopologyGraph) {
  const logical = node.objectId ? graph.objects.get(node.objectId) : undefined
  const parents = logical ? graph.ancestors(logical.id).map(id => graph.getObject(id)) : []
  const placement = logical ? [logical, ...parents] : []
  const deployment = placement.find(object => object.kind === 'deployment')
  const vm = placement.find(object => object.kind === 'vm')
  const host = placement.find(object => object.kind === 'host')
  const external = logical?.kind === 'endpoint' ? logical : undefined
  return { node, logical, deployment, vm, host, external }
}

export function mapCallStep(scenario: CallScenario, step: FlowStep, graph: TopologyGraph) {
  const nodes = new Map(scenario.nodes.map(node => [node.id, node]))
  const routes = new Map(scenario.routes.map(route => [route.id, route]))
  const participants = new Map<string, ReturnType<typeof locate>>()
  function participant(id: string) {
    const known = participants.get(id)
    if (known) return known
    const location = locate(nodes.get(id)!, graph)
    participants.set(id, location)
    return location
  }

  const traffic = step.transmissions.map(transmission => {
    const route = routes.get(transmission.routeId)!
    const reversed = transmission.direction === 'reverse'
    return {
      transmission,
      route,
      from: participant(reversed ? route.to : route.from),
      to: participant(reversed ? route.from : route.to),
    }
  })

  return {
    participants: [...participants.values()],
    traffic,
  }
}

export type CallStepMapping = ReturnType<typeof mapCallStep>

export function highlightCallStep(mapping: CallStepMapping, view: ArchitectureView): DiagramHighlight {
  const objects = new Set(view.nodes.map(node => node.objectId))
  const objectIds = new Set<string>()
  const linkIds = new Set<string>()

  for (const participant of mapping.participants) {
    const relevant: readonly (TopologyObject | undefined)[] = view.id === 'physical'
      ? [participant.external, participant.vm, participant.host]
      : view.id === 'deployment' ? [participant.logical, participant.deployment] : [participant.logical]
    for (const object of relevant) {
      if (object && objects.has(object.id)) objectIds.add(object.id)
    }
  }

  if (view.id !== 'physical') {
    const visibleLinks = new Set(view.connections.map(connection => connection.linkId))
    for (const { route } of mapping.traffic) {
      if (route.architectureLinkId && visibleLinks.has(route.architectureLinkId)) {
        linkIds.add(route.architectureLinkId)
      }
    }
  }
  return { objectIds, linkIds }
}
