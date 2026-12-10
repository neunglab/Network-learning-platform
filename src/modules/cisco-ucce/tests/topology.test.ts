import { describe, expect, it } from 'vitest'
import { createLocalModuleRepository } from '../../../core/data-access/modules'
import { createModuleRegistry } from '../../../core/module-registry/registry'
import { createGraph } from '../../../core/topology/graph'
import { validateTopology } from '../../../core/topology/validate'
import type { TopologyDefinition } from '../../../core/topology/types'
import { ciscoUcce } from '..'

const { topology, views } = ciscoUcce
const graph = createGraph(topology)
const validate = (override: Partial<TopologyDefinition>) => validateTopology({ ...topology, ...override }, views)

describe('UCCE topology integrity', () => {
  it('has valid stable identifiers, references, routes and layout geometry', () => {
    expect(validateTopology(topology, views)).toEqual([])
    expect(graph.objects.size).toBe(topology.objects.length)
    expect(graph.links.size).toBe(topology.links.length)
    expect(views.map(view => view.id)).toEqual(['logical', 'deployment', 'physical'])
  })

  it('uses the same Rogger deployment and VM for Router and Logger on each side', () => {
    for (const side of ['a', 'b']) {
      const expected = [`dep-rogger-${side}`, `vm-rogger-${side}`, `host-${side}`]
      expect(graph.ancestors(`router-${side}`)).toEqual(expected)
      expect(graph.ancestors(`logger-${side}`)).toEqual(expected)
      expect(graph.getObject(expected[0]!).kind).toBe('deployment')
    }
    expect(views.find(view => view.id === 'logical')?.nodes.some(node => node.objectId.startsWith('dep-rogger'))).toBe(false)
  })

  it('maps the AW and HDS roles through a dedicated shared data server guest', () => {
    expect(graph.ancestors('aw-a')).toEqual(['dep-data-server-a', 'vm-data-server-a', 'host-a'])
    expect(graph.ancestors('hds-a')).toEqual(graph.ancestors('aw-a'))
    expect(graph.ancestors('router-a')).not.toContain('vm-data-server-a')
  })

  it('rejects repeated identifiers and missing component references', () => {
    const base = graph.getObject('router-a')
    const errors = validate({ objects: [...topology.objects, base, { ...base, id: 'router-clone', component: 'missing' }] })
    expect(errors).toContain('Duplicate object "router-a"')
    expect(errors).toContain('router-clone has an unknown component "missing"')
  })

  it('rejects missing, incorrect and cross-side parent mappings', () => {
    const replacements = new Map([['router-a', 'missing'], ['dep-pg-b', 'host-b'], ['vm-rogger-a', 'host-b']])
    const errors = validate({
      objects: topology.objects.map(object => replacements.has(object.id) ? { ...object, parentId: replacements.get(object.id) } : object),
    })
    expect(errors).toContain('router-a requires a deployment parent')
    expect(errors).toContain('dep-pg-b requires a vm parent')
    expect(errors).toContain('vm-rogger-a has an inconsistent parent "host-b"')
  })

  it('rejects unknown link endpoints, missing citations and mixed connectivity layers', () => {
    const errors = validate({
      links: topology.links.map(link => {
        if (link.id === 'router-sync') return { ...link, to: 'missing', reference: 'unknown' }
        if (link.id === 'host-visible-b') return { ...link, from: 'router-b' }
        return link
      }),
    })
    expect(errors).toContain('router-sync has invalid endpoints')
    expect(errors).toContain('router-sync has an unknown technical reference')
    expect(errors).toContain('host-visible-b mixes incompatible connectivity layers')
  })

  it('rejects a diagram route that cannot resolve its endpoints', () => {
    const logical = views[0]!
    const errors = validateTopology(topology, [{
      ...logical,
      connections: [...logical.connections, { linkId: 'host-visible-a', points: [{ x: 0, y: 0 }, { x: 10, y: 10 }] }],
    }, ...views.slice(1)])
    expect(errors).toContain('logical cannot resolve endpoints for "host-visible-a"')
  })
})

describe('cross-view selection', () => {
  it('keeps a logical selection exact and projects it onto only its own placement chain', () => {
    const selected = graph.selection('router-a')
    expect(selected.exact?.id).toBe('router-a')
    expect([...selected.mapped]).toEqual(['router-a', 'dep-rogger-a', 'vm-rogger-a', 'host-a'])
    expect(selected.mapped.has('logger-a')).toBe(false)
    expect(selected.related).toEqual(new Set(['logger-a', 'pg-a', 'router-b']))
    expect(selected.projected.has('dep-rogger-b')).toBe(true)
    expect(selected.linkIds.has('router-sync')).toBe(true)
    expect(selected.linkIds.has('pg-sync')).toBe(false)
    expect(views.map(view => view.nodes.some(node => selected.mapped.has(node.objectId)))).toEqual([true, true, true])
  })

  it('maps physical hosts to their VMs and hosted roles without selecting the peer host', () => {
    const selected = graph.selection('host-b')
    expect(selected.exact?.id).toBe('host-b')
    expect(selected.mapped.size).toBe(24)
    expect([...selected.mapped]).toEqual(expect.arrayContaining(['vm-rogger-b', 'dep-rogger-b', 'router-b', 'logger-b', 'cuic-b']))
    expect(selected.mapped.has('host-a')).toBe(false)
    expect(selected.linkIds.has('host-visible-b')).toBe(true)
    expect(selected.linkIds.has('host-visible-a')).toBe(false)
  })

  it('clears stale and empty selections without retaining highlights', () => {
    for (const id of [null, 'removed-object']) {
      const selected = graph.selection(id)
      expect(selected.exact).toBeUndefined()
      expect(selected.mapped.size).toBe(0)
      expect(selected.related.size).toBe(0)
      expect(selected.linkIds.size).toBe(0)
    }
  })
})

describe('module registration and data access', () => {
  it('registers a module and loads its metadata and definition through the local repository', async () => {
    const registry = createModuleRegistry()
    registry.register(ciscoUcce)
    const repository = createLocalModuleRepository(registry)
    await expect(repository.list()).resolves.toEqual([ciscoUcce.metadata])
    await expect(repository.load('cisco-ucce')).resolves.toBe(ciscoUcce)
    await expect(repository.load('missing')).resolves.toBeUndefined()
    expect(() => registry.register(ciscoUcce)).toThrow('already registered')
  })

  it('rejects invalid topology and invalid default selections before publishing a module', () => {
    const registry = createModuleRegistry()
    expect(() => registry.register({ ...ciscoUcce, defaultSelection: 'host-a' })).toThrow('Default selection is missing')
    expect(() => registry.register({ ...ciscoUcce, topology: { ...topology, objects: [] } })).toThrow('invalid endpoints')
    expect(registry.list()).toEqual([])
  })
})
