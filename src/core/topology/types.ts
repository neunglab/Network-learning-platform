export type Side = 'A' | 'B' | 'shared'
export type ObjectKind = 'logical' | 'deployment' | 'vm' | 'host' | 'endpoint' | 'network'
export type ViewId = 'logical' | 'deployment' | 'physical'
export type IconName = 'route' | 'database' | 'gateway' | 'headset' | 'phone' | 'chart' | 'settings' | 'desktop' | 'server' | 'box' | 'network' | 'layers'
export type LinkCategory = 'Routing control' | 'Application signaling' | 'Data replication' | 'Private synchronization' | 'Agent communication' | 'Reporting' | 'Management' | 'Network connectivity'

export interface TechnicalReference {
  readonly id: string
  readonly title: string
  readonly url: string
  readonly description: string
}

export interface ComponentDefinition {
  readonly id: string
  readonly name: string
  readonly fullName: string
  readonly role: string
  readonly icon: IconName
  readonly accent: 'violet' | 'blue' | 'teal' | 'amber'
  readonly description: string
  readonly responsibilities: readonly string[]
  readonly deployment: string
  readonly redundancy: string
  readonly troubleshooting: string
  readonly references: readonly string[]
}

export interface TopologyObject {
  readonly id: string
  readonly component: string
  readonly kind: ObjectKind
  readonly side: Side
  readonly name: string
  readonly detail?: string
  readonly parentId?: string
}

export interface CommunicationLink {
  readonly id: string
  readonly from: string
  readonly to: string
  readonly category: LinkCategory
  readonly description: string
  readonly reference: string
  readonly protocol?: string
  readonly network?: 'Public / visible' | 'Private'
  readonly example?: true
}

export interface TopologyDefinition {
  readonly objects: readonly TopologyObject[]
  readonly components: readonly ComponentDefinition[]
  readonly links: readonly CommunicationLink[]
  readonly references: readonly TechnicalReference[]
}

export interface Point {
  readonly x: number
  readonly y: number
}

export interface DiagramBox extends Point {
  readonly width: number
  readonly height: number
}

export interface DiagramNode extends DiagramBox {
  readonly objectId: string
  readonly variant?: 'card' | 'compact' | 'boundary'
  readonly label?: string
  readonly caption?: string
}

export interface DiagramZone extends DiagramBox {
  readonly id: string
  readonly label: string
  readonly caption: string
  readonly tone: Side
}

export interface DiagramConnection {
  readonly linkId: string
  readonly points: readonly Point[]
}

export interface ArchitectureView {
  readonly id: ViewId
  readonly name: string
  readonly description: string
  readonly width: number
  readonly height: number
  readonly zones: readonly DiagramZone[]
  readonly nodes: readonly DiagramNode[]
  readonly connections: readonly DiagramConnection[]
  readonly annotations?: readonly (Point & { readonly text: string })[]
}
