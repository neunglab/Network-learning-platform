import { createGraph } from './graph'
import type { ArchitectureView, ObjectKind, TopologyDefinition } from './types'

const parentKind: Partial<Record<ObjectKind, ObjectKind>> = {
  logical: 'deployment', deployment: 'vm', vm: 'host',
}

function checkIds(entries: readonly { id: string }[], label: string, errors: string[]) {
  const seen = new Set<string>()
  for (const { id } of entries) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) errors.push(`Invalid ${label} identifier "${id}"`)
    if (seen.has(id)) errors.push(`Duplicate ${label} "${id}"`)
    seen.add(id)
  }
}

export function validateTopology(topology: TopologyDefinition, views: readonly ArchitectureView[]): string[] {
  const errors: string[] = []
  checkIds(topology.objects, 'object', errors)
  checkIds(topology.components, 'component', errors)
  checkIds(topology.links, 'link', errors)
  checkIds(topology.references, 'reference', errors)
  checkIds(views, 'view', errors)
  const graph = createGraph(topology)
  const placedObjects = new Set<string>()

  for (const component of topology.components) {
    for (const reference of component.references) {
      if (!graph.references.has(reference)) errors.push(`${component.id} has an unknown reference "${reference}"`)
    }
  }

  for (const object of topology.objects) {
    if (!graph.components.has(object.component)) errors.push(`${object.id} has an unknown component "${object.component}"`)
    const expected = parentKind[object.kind]
    const parent = object.parentId ? graph.objects.get(object.parentId) : undefined
    if (expected && parent?.kind !== expected) errors.push(`${object.id} requires a ${expected} parent`)
    if (!expected && object.parentId) errors.push(`${object.id} cannot have a parent`)
    if (parent && (object.side !== parent.side || parent.id === object.id)) {
      errors.push(`${object.id} has an inconsistent parent "${parent.id}"`)
    }
  }

  for (const link of topology.links) {
    const from = graph.objects.get(link.from)
    const to = graph.objects.get(link.to)
    if (!from || !to || link.from === link.to) errors.push(`${link.id} has invalid endpoints`)
    if (!graph.references.has(link.reference)) errors.push(`${link.id} has an unknown technical reference`)
    if (from && to) {
      const validKinds = link.category === 'Network connectivity' ? ['host', 'network', 'endpoint'] : ['logical', 'endpoint']
      if (!validKinds.includes(from.kind) || !validKinds.includes(to.kind)) {
        errors.push(`${link.id} mixes incompatible connectivity layers`)
      }
    }
  }

  for (const view of views) {
    if (!Number.isFinite(view.width) || !Number.isFinite(view.height) || view.width <= 0 || view.height <= 0) {
      errors.push(`${view.id} has an invalid canvas size`)
    }
    const ids = new Set<string>()
    const drawnLinks = new Set<string>()
    checkIds(view.zones, `${view.id} zone`, errors)
    for (const node of view.nodes) {
      if (ids.has(node.objectId)) errors.push(`${view.id} contains duplicate object "${node.objectId}"`)
      if (!graph.objects.has(node.objectId)) errors.push(`${view.id} contains unknown object "${node.objectId}"`)
      ids.add(node.objectId)
      placedObjects.add(node.objectId)
    }
    for (const bounds of [...view.nodes, ...view.zones]) {
      if (![bounds.x, bounds.y, bounds.width, bounds.height].every(Number.isFinite) ||
        bounds.x < 0 || bounds.y < 0 || bounds.width <= 0 || bounds.height <= 0 ||
        bounds.x + bounds.width > view.width || bounds.y + bounds.height > view.height) {
        errors.push(`${view.id} has out-of-bounds geometry`)
      }
    }
    for (const connection of view.connections) {
      if (drawnLinks.has(connection.linkId)) errors.push(`${view.id} contains duplicate link "${connection.linkId}"`)
      drawnLinks.add(connection.linkId)
      const link = graph.links.get(connection.linkId)
      if (!link || ![link.from, link.to].every(id => [id, ...graph.ancestors(id)].some(objectId => ids.has(objectId)))) {
        errors.push(`${view.id} cannot resolve endpoints for "${connection.linkId}"`)
      }
      if (connection.points.length < 2 || connection.points.some(({x, y}) =>
        !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > view.width || y > view.height)) {
        errors.push(`${view.id} has an invalid route for "${connection.linkId}"`)
      }
    }
  }

  for (const object of topology.objects) {
    if (!placedObjects.has(object.id)) errors.push(`${object.id} is missing from all views`)
  }

  return errors
}
