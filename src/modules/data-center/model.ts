import type { Lesson, LinkId, NodeId } from './topology'

export const lessonIds = ['overview', 'vpc', 'vss', 'hsrp', 'vxlan'] as const
export const scenarios = {
  overview: ['normal'],
  vpc: ['member', 'peer-down', 'peer-link'],
  vss: ['chassis'],
  hsrp: ['gateway'],
  vxlan: ['normal', 'underlay', 'route-target'],
} as const

export type Scenario = typeof scenarios[Lesson][number]
export type Event = 'overview' | 'healthy' | 'detect' | 'switch' | 'recover' | 'learn' | 'resolve' | 'encap' |
  'transit' | 'decap' | 'no-import' | 'no-encap' |
  'site-learn' | 'site-withdraw' | 'site-encap' | 'local-transit' | 'site-egress' | 'dci-transit' | 'site-decap' | 'site-drop'
type Flow = { link: LinkId; reverse?: boolean }
export type Stage = {
  event: Event
  plane: 'data' | 'control'
  flows: readonly Flow[]
  focus?: NodeId
  down?: readonly LinkId[]
  suspended?: readonly LinkId[]
  offline?: NodeId
  selected?: 'A' | 'B' | 'Spine 1' | 'Spine 2'
}

const toFlows = (links: readonly LinkId[]) => links.map(link => ({ link }))

export function timeline(lesson: Lesson, scenario: Scenario): readonly Stage[] {
  if (lesson === 'overview') return [
    { event: 'overview', plane: 'data', flows: toFlows(['source-a']), focus: 'a' },
    { event: 'transit', plane: 'data', flows: [{ link: 'a-s1' }, { link: 'b-s1', reverse: true }], focus: 's1' },
    { event: 'decap', plane: 'data', flows: toFlows(['b-destination']), focus: 'b' },
  ]
  if (lesson === 'vxlan') {
    const outage = scenario === 'underlay'
    const down = outage ? ['a-s1'] as const : []
    const spine = outage ? 'Spine 2' : 'Spine 1'
    const transit = outage ? ['a-s2', 'b-s2'] as const : ['a-s1', 'b-s1'] as const
    const steps: Stage[] = [
      { event: 'learn', plane: 'control', flows: toFlows(['b-s1']), focus: 'b' },
      { event: scenario === 'route-target' ? 'no-import' : 'resolve', plane: 'control',
        flows: [{ link: 'a-s1', reverse: true }], focus: 'a' },
    ]
    if (scenario !== 'route-target') steps.push(
      { event: 'encap', plane: 'data', flows: toFlows(['source-a']), focus: 'a', down, selected: spine },
      { event: 'transit', plane: 'data', flows: [{ link: transit[0] }, { link: transit[1], reverse: true }],
        focus: outage ? 's2' : 's1', down, selected: spine },
      { event: 'decap', plane: 'data', flows: toFlows(['b-destination']), focus: 'b', down, selected: spine },
    )
    return steps
  }

  const hsrp = lesson === 'hsrp'
  const primary = hsrp ? ['source-access', 'access-a', 'a-destination'] as const : ['source-a', 'a-destination'] as const
  const backup = hsrp ? ['source-access', 'access-b', 'b-destination'] as const : ['source-b', 'b-destination'] as const
  const peerLink = scenario === 'peer-link'
  const down: readonly LinkId[] = peerLink ? ['peer'] : scenario === 'member' ? ['source-a'] : lesson === 'vpc'
    ? ['source-a', 'a-destination', 'peer', 'keepalive'] : lesson === 'vss'
      ? ['source-a', 'a-destination', 'peer'] : ['access-a', 'a-destination']
  const offline = scenario === 'peer-down' || lesson === 'vss' || hsrp ? 'a' : undefined
  // Show a sample flow using B before a peer-link fault so that suspension
  // of the secondary member visibly moves this flow to A.
  return [
    { event: 'healthy', plane: 'data', flows: toFlows(peerLink ? backup : primary), selected: peerLink ? 'B' : 'A' },
    { event: 'detect', plane: 'control', flows: [], down, offline,
      suspended: peerLink ? ['source-b'] : [], focus: peerLink ? 'b' : 'a' },
    { event: 'switch', plane: 'data', flows: toFlows(peerLink ? primary : backup), down, offline,
      suspended: peerLink ? ['source-b'] : [], selected: peerLink ? 'A' : 'B' },
    { event: 'recover', plane: 'data', flows: toFlows(peerLink ? primary : backup),
      selected: peerLink ? 'A' : 'B' },
  ]
}


export type VxlanPlane = 'control' | 'data'

export function singleSiteTimeline(scenario: Scenario, plane: VxlanPlane): readonly Stage[] {
  const steps = timeline('vxlan', scenario).filter(stage => stage.plane === plane)
  if (steps.length === 0) return [{
    event: 'no-encap', plane: 'data', flows: toFlows(['source-a']), focus: 'a',
  }]
  return steps
}

export type SiteFlow = 'local' | 'cross'

export function multiSiteTrace(flow: SiteFlow, dciUp: boolean): {
  stages: readonly Stage[]
  delivered: boolean
} {
  const down: readonly LinkId[] = dciUp ? [] : ['dci']
  const local = flow === 'local'
  if (!dciUp && !local) return {
    delivered: false,
    stages: [
      { event: 'site-withdraw', plane: 'control', flows: [{ link: 'fabric-bgw-a', reverse: true }, { link: 'a-s1', reverse: true }],
        down, focus: 'bgw-a' },
      { event: 'site-drop', plane: 'data', flows: toFlows(['source-a']), down, focus: 'a' },
    ],
  }

  if (local) return {
    delivered: true,
    stages: [
      { event: 'site-learn', plane: 'control',
        flows: [{ link: 'local-fabric', reverse: true }, { link: 'a-s1', reverse: true }], focus: 'a', down },
      { event: 'site-encap', plane: 'data', flows: toFlows(['source-a']), focus: 'a', down },
      { event: 'local-transit', plane: 'data', flows: toFlows(['a-s1', 'local-fabric']), focus: 'local-leaf', down },
      { event: 'site-decap', plane: 'data', flows: toFlows(['local-access']), focus: 'local-host', down },
    ],
  }

  return {
    delivered: true,
    stages: [
      { event: 'site-learn', plane: 'control', down, focus: 'a',
        flows: [{ link: 'b-s2' }, { link: 'bgw-b-fabric', reverse: true }, { link: 'dci', reverse: true },
          { link: 'fabric-bgw-a', reverse: true }, { link: 'a-s1', reverse: true }] },
      { event: 'site-encap', plane: 'data', flows: toFlows(['source-a']), down, focus: 'a' },
      { event: 'site-egress', plane: 'data', flows: toFlows(['a-s1', 'fabric-bgw-a']), down, focus: 'bgw-a' },
      { event: 'dci-transit', plane: 'data', flows: toFlows(['dci']), down, focus: 'bgw-b' },
      { event: 'site-decap', plane: 'data', flows: [{ link: 'bgw-b-fabric' }, { link: 'b-s2', reverse: true }, { link: 'b-destination' }],
        down, focus: 'destination' },
    ],
  }
}
