import type { ModuleDefinition, ModuleMetadata, createModuleRegistry } from '../module-registry/registry'

export interface ModuleRepository {
  list(): Promise<readonly ModuleMetadata[]>
  load(id: string): Promise<ModuleDefinition | undefined>
}

export function createLocalModuleRepository(registry: ReturnType<typeof createModuleRegistry>): ModuleRepository {
  return {
    async list() { return registry.list() },
    async load(id) { return registry.get(id) },
  }
}
