import type { ModuleDefinition } from '../../core/module-registry/registry'
import { thaiComponents } from './content/th-components'
import { thaiConnections } from './content/th-connections'
import { thaiCallFlow } from './content/th-call-flow'
import { ucceFailureLab } from './data/failure-cases'
import { inboundCall } from './data/inbound-call'
import { topology } from './data/topology'
import { views } from './views/layouts'

export const ciscoUcce: ModuleDefinition = {
  metadata: {
    id: 'cisco-ucce', name: 'Cisco UCCE', fullName: 'Cisco Unified Contact Center Enterprise',
    category: 'Collaboration and Contact Center',
    description: 'Explore how routing, call control, agent services and reporting fit together in a duplexed contact center.',
    release: '12.6(2)', referenceDesign: '2000 Agent Reference Design',
  },
  topology,
  callScenario: inboundCall,
  failureLab: ucceFailureLab,
  thaiCopy: { components: thaiComponents, connections: thaiConnections, callScenario: thaiCallFlow },
  views,
  defaultView: 'logical',
  defaultSelection: 'router-a',
  notes: [
    { title: 'Why two sides?', text: 'Side A and Side B separate critical roles into two failure domains. Router synchronization, PG standby behavior and application clustering each follow their own availability rules.' },
    { title: 'Visible and private networks', text: 'The visible (public) path carries enterprise contact center traffic, including controller-to-PG communication. The separate private path carries synchronization traffic for duplexed Unified CCE components.' },
    { title: 'Educational scope', text: 'Placement and endpoint paths are simplified. The modeled host assignments are fictional, and the example omits supporting components and additional service paths. Connection lines describe relationships and carry no sequence or media semantics.' },
  ],
}
