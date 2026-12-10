import type { CallScenario, FlowNode, FlowRoute } from '../../../core/simulation/scenario'
import type { IconName } from '../../../core/topology/types'

function node(id: string, title: string, caption: string, icon: IconName, x: number, y: number, objectId?: string): FlowNode {
  return { id, title, caption, icon, x, y, width: 140, height: 61, objectId }
}

function route(id: string, channel: FlowRoute['channel'], from: string, to: string, points: readonly (readonly [number, number])[], architectureLinkId?: string): FlowRoute {
  return { id, channel, from, to, architectureLinkId, points: points.map(([x, y]) => ({ x, y })) }
}

export const inboundCall: CallScenario = {
  id: 'inbound-ivr-agent',
  title: 'External caller → IVR → Agent',
  description: 'Follow one inbound SIP call through Unified CVP and Unified CCE routing to an agent phone.',
  scope: 'This 12.6(2) Comprehensive call flow shows one normal call. The example uses a SIP trunk, one Voice Browser, an available agent after the IVR prompt, and direct RTP from ingress to the agent phone. SIP proxies and the VXML application exchange are omitted from the diagram.',
  width: 860,
  height: 428,
  nodes: [
    node('carrier', 'External caller', 'Carrier SIP trunk', 'phone', 20, 190),
    node('ingress', 'SIP ingress', 'Voice gateway / CUBE', 'gateway', 190, 190, 'ingress'),
    node('cvp', 'Unified CVP', 'Call Server', 'phone', 360, 190, 'cvp-a'),
    node('pg', 'VRU PG', 'Routing interface', 'gateway', 360, 105, 'pg-a'),
    node('router', 'UCCE Router', 'Routing script', 'route', 360, 20, 'router-a'),
    node('ivr', 'Voice Browser', 'IVR media endpoint', 'headset', 360, 345),
    node('cucm', 'Unified CM', 'Call control', 'server', 530, 190, 'cucm-a'),
    node('agent-phone', 'Agent phone', 'Registered SIP phone', 'phone', 700, 190),
  ],
  routes: [
    route('carrier-ingress', 'sip', 'carrier', 'ingress', [[160, 220], [190, 220]]),
    route('ingress-cvp', 'sip', 'ingress', 'cvp', [[330, 220], [360, 220]], 'ingress-cvp'),
    route('cvp-pg', 'routing', 'cvp', 'pg', [[430, 190], [430, 166]], 'pg-cvp-a'),
    route('pg-router', 'routing', 'pg', 'router', [[430, 105], [430, 81]], 'route-pg-a'),
    route('cvp-ivr', 'sip', 'cvp', 'ivr', [[430, 251], [430, 345]]),
    route('ingress-ivr', 'rtp', 'ingress', 'ivr', [[279, 251], [279, 375], [360, 375]]),
    route('cvp-cucm', 'sip', 'cvp', 'cucm', [[500, 220], [530, 220]], 'cvp-cucm-a'),
    route('cucm-phone', 'sip', 'cucm', 'agent-phone', [[670, 220], [700, 220]]),
    route('ingress-phone', 'rtp', 'ingress', 'agent-phone', [[240, 251], [240, 288], [770, 288], [770, 251]]),
  ],
  steps: [
    {
      id: 'arrive', title: 'Call reaches the voice gateway',
      description: 'The carrier sends a SIP INVITE to the ingress voice gateway. The dialed number identifies the contact-center service the caller is trying to reach.',
      callerExperience: 'The caller dials the contact-center number.',
      referenceId: 'overview',
      transmissions: [{ routeId: 'carrier-ingress', label: 'Inbound SIP INVITE' }],
    },
    {
      id: 'forward', title: 'Ingress signals Unified CVP',
      description: 'The ingress gateway sends a SIP INVITE to Unified CVP Call Server. CVP is the call-control entry point for this comprehensive scenario.',
      callerExperience: 'The caller is waiting for the service to respond.',
      referenceId: 'overview',
      transmissions: [{ routeId: 'ingress-cvp', label: 'SIP INVITE to the Call Server' }],
    },
    {
      id: 'route-request', title: 'CVP requests a routing decision',
      description: 'CVP passes the routing request through the VRU Peripheral Gateway. The Unified CCE Router runs the routing script associated with the dialed number and call type.',
      callerExperience: 'Unified CCE determines the first treatment for the call.',
      referenceId: 'overview',
      transmissions: [
        { routeId: 'cvp-pg', label: 'Route request' },
        { routeId: 'pg-router', label: 'Request the routing script' },
      ],
    },
    {
      id: 'ivr-label', title: 'UCCE returns the IVR destination',
      description: 'The Router’s Send to VRU treatment returns a network VRU label through the VRU PG. CVP uses the label to set up the Voice Browser leg.',
      callerExperience: 'The system prepares the IVR session.',
      referenceId: 'overview',
      transmissions: [
        { routeId: 'pg-router', label: 'Network VRU label and correlation ID', direction: 'reverse' },
        { routeId: 'cvp-pg', label: 'Deliver the VRU label to CVP', direction: 'reverse' },
      ],
    },
    {
      id: 'ivr-signaling', title: 'CVP opens the IVR call leg',
      description: 'CVP sends a SIP INVITE to the Voice Browser. The Voice Browser and CVP VXML services coordinate the prompt and input collection.',
      callerExperience: 'The welcome menu is being prepared.',
      referenceId: 'overview',
      transmissions: [{ routeId: 'cvp-ivr', label: 'SIP INVITE to the Voice Browser' }],
    },
    {
      id: 'ivr-media', title: 'The caller hears the IVR prompt',
      description: 'The Voice Browser renders the IVR prompt. In this example the audio path runs between the ingress gateway and the Voice Browser.',
      callerExperience: 'The caller hears the greeting and makes a menu choice.',
      referenceId: 'cvp-flow',
      transmissions: [{ routeId: 'ingress-ivr', label: 'IVR audio between ingress and Voice Browser', direction: 'both' }],
    },
    {
      id: 'agent-label', title: 'UCCE selects an available agent',
      description: 'After IVR treatment, the routing script selects an available agent and returns the destination label to CVP through the VRU PG. CVP releases the Voice Browser leg as it transfers the call.',
      callerExperience: 'The call leaves IVR and is routed to an agent.',
      referenceId: 'overview',
      transmissions: [
        { routeId: 'pg-router', label: 'Return the selected agent label', direction: 'reverse' },
        { routeId: 'cvp-pg', label: 'Deliver the agent destination to CVP', direction: 'reverse' },
      ],
    },
    {
      id: 'ring', title: 'Unified CM rings the agent phone',
      description: 'CVP uses the agent label to send SIP signaling toward Unified CM. Unified CM alerts the registered SIP phone in this example.',
      callerExperience: 'The caller may hear ringback while the agent phone rings.',
      referenceId: 'topology',
      transmissions: [
        { routeId: 'cvp-cucm', label: 'SIP signaling toward the selected agent' },
        { routeId: 'cucm-phone', label: 'Alert the registered SIP phone' },
      ],
    },
    {
      id: 'connected', title: 'Agent answers and voice flows',
      description: 'After the agent answers, the illustrated RTP path connects the ingress gateway and the agent phone. CVP and Unified CM continue to handle call signaling.',
      callerExperience: 'The caller and agent can speak to each other.',
      referenceId: 'topology',
      transmissions: [{ routeId: 'ingress-phone', label: 'Two-way conversation audio', direction: 'both' }],
    },
  ],
}
