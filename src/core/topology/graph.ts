import type { CommunicationLink, TopologyDefinition, TopologyObject } from './types'

export function createGraph(topology: TopologyDefinition) {
  const objects = new Map(topology.objects.map(object => [object.id, object]))
  const components = new Map(topology.components.map(component => [component.id, component]))
  const references = new Map(topology.references.map(reference => [reference.id, reference]))
  const links = new Map(topology.links.map(link => [link.id, link]))
  const children = new Map<string, string[]>()

  for (const object of topology.objects) {
    if (!object.parentId) continue
    const siblings = children.get(object.parentId) ?? []
    siblings.push(object.id)
    children.set(object.parentId, siblings)
  }

  function ancestors(id: string): string[] {
    const result: string[] = []
    const visited = new Set([id])
    let parent = objects.get(id)?.parentId
    while (parent && !visited.has(parent) && objects.has(parent)) {
      result.push(parent)
      visited.add(parent)
      parent = objects.get(parent)?.parentId
    }
    return result
  }

  function descendants(id: string): string[] {
    const result = new Set<string>()
    function visit(parent: string) {
      for (const child of children.get(parent) ?? []) {
        if (child === id || result.has(child)) continue
        result.add(child)
        visit(child)
      }
    }
    visit(id)
    return [...result]
  }

  function selection(id: string | null) {
    const exact = id ? objects.get(id) : undefined
    const owned = new Set(exact ? [exact.id, ...descendants(exact.id)] : [])
    const mapped = new Set(exact ? [...owned, ...ancestors(exact.id)] : [])
    const related = new Set<string>()
    const projected = new Set<string>()
    const connections: CommunicationLink[] = []
    for (const link of topology.links) {
      if (!owned.has(link.from) && !owned.has(link.to)) continue
      connections.push(link)
      for (const peer of [link.from, link.to]) {
        if (owned.has(peer)) continue
        related.add(peer)
        for (const ancestor of ancestors(peer)) projected.add(ancestor)
      }
    }
    return { exact, mapped, related, projected, connections, linkIds: new Set(connections.map(link => link.id)) }
  }

  function getObject(id: string): TopologyObject {
    const object = objects.get(id)
    if (!object) throw new Error(`Unknown topology object "${id}"`)
    return object
  }

  return { objects, components, links, references, ancestors, descendants, selection, getObject }
}

export type TopologyGraph = ReturnType<typeof createGraph>
export type TopologySelection = ReturnType<TopologyGraph['selection']>
