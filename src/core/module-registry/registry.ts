import type { LearningCopy } from './translations'
import { validateFailureLab, type FailureLabDefinition } from '../simulation/failure'
import { validateScenario, type CallScenario } from '../simulation/scenario'
import { validateTopology } from '../topology/validate'
import type { ArchitectureView, TopologyDefinition, ViewId } from '../topology/types'

export interface ModuleMetadata {
  readonly id: string
  readonly name: string
  readonly fullName: string
  readonly category: string
  readonly description: string
  readonly release: string
  readonly referenceDesign: string
  readonly workspace?: 'routing-lab' | 'switching-lab' | 'data-center-lab'
}

export interface ModuleDefinition {
  readonly metadata: ModuleMetadata
  readonly topology: TopologyDefinition
  readonly views: readonly ArchitectureView[]
  readonly callScenario?: CallScenario
  readonly failureLab?: FailureLabDefinition
  readonly thaiCopy?: LearningCopy
  readonly defaultView: ViewId
  readonly defaultSelection: string | null
  readonly notes: readonly { title: string; text: string }[]
}

export function createModuleRegistry() {
  const modules = new Map<string, ModuleDefinition>()

  function register(module: ModuleDefinition) {
    const { id } = module.metadata
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid module identifier "${id}"`)
    if (modules.has(id)) throw new Error(`Module "${id}" is already registered`)
    const errors = validateTopology(module.topology, module.views)
    if (module.callScenario) errors.push(...validateScenario(module.callScenario, module.topology))
    if (module.failureLab) errors.push(...validateFailureLab(module.failureLab, module.topology))
    const initialView = module.views.find(view => view.id === module.defaultView)
    if (!initialView) errors.push('Default view is missing')
    if (module.defaultSelection && !initialView?.nodes.some(node => node.objectId === module.defaultSelection)) {
      errors.push('Default selection is missing from the default view')
    }
    if (errors.length) throw new Error(`Invalid module "${id}": ${errors.join('; ')}`)
    modules.set(id, module)
  }

  return {
    register,
    list: () => [...modules.values()].map(module => module.metadata),
    get: (id: string) => modules.get(id),
  }
}
