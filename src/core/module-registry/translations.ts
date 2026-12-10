import type { FlowStep, CallScenario } from '../simulation/scenario'
import type { ComponentDefinition } from '../topology/types'

export type Language = 'en' | 'th'
export type ComponentCopy = Pick<ComponentDefinition, 'description' | 'responsibilities' | 'deployment' | 'redundancy' | 'troubleshooting'>

export interface ScenarioCopy extends Pick<CallScenario, 'title' | 'description' | 'scope'> {
  readonly steps: Readonly<Record<string,
    Pick<FlowStep, 'title' | 'description' | 'callerExperience'> & { readonly transmissions: Readonly<Record<string, string>> }
  >>
}

export interface LearningCopy {
  readonly components: Readonly<Record<string, ComponentCopy>>
  readonly connections: Readonly<Record<string, string>>
  readonly callScenario?: ScenarioCopy
}
