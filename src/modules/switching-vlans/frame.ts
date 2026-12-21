import type { LinkId, NodeId, Vlan } from './network'
import { nodeById } from './network'

export type Lesson = 'trunk' | 'inter-vlan'
export type FrameStep = {
  event: 'access-in' | 'tag' | 'route' | 'blocked-trunk' | 'no-gateway' | 'access-out'
  node: NodeId
  vlan: Vlan
  link?: LinkId
  next?: NodeId
}

export function allowedVlans(allowVlan10: boolean): readonly Vlan[] {
  return allowVlan10 ? [10, 20] : [20]
}

export function traceFrame(lesson: Lesson, allowVlan10: boolean, gatewayEnabled: boolean) {
  const destination = lesson === 'trunk' ? nodeById['pc-b'] : nodeById['pc-c']
  const steps: FrameStep[] = [{ event: 'access-in', node: 'pc-a', vlan: 10, link: 'pc-a-sw1', next: 'sw1' }]
  if (lesson === 'inter-vlan' && !gatewayEnabled) {
    steps[0] = { event: 'no-gateway', node: 'pc-a', vlan: 10 }
    return { steps, delivered: false, destination }
  }

  steps.push({ event: 'tag', node: 'sw1', next: 'sw2', link: 'sw1-sw2', vlan: 10 })
  if (lesson === 'inter-vlan') {
    steps.push({ event: 'route', node: 'sw2', vlan: 20 })
  }

  const vlan = destination.vlan
  if (!allowedVlans(allowVlan10).includes(vlan)) {
    steps.push({ event: 'blocked-trunk', node: 'sw2', link: 'sw2-sw3', vlan })
    return { steps, delivered: false, destination }
  }

  steps.push({ event: 'tag', node: 'sw2', next: 'sw3', link: 'sw2-sw3', vlan })
  steps.push({
    event: 'access-out', node: 'sw3', next: destination.id,
    link: destination.id === 'pc-b' ? 'sw3-pc-b' : 'sw3-pc-c', vlan,
  })
  return { steps, delivered: true, destination }
}

export function framePath(result: ReturnType<typeof traceFrame>) {
  return [nodeById['pc-a'].name, ...result.steps.flatMap(step => step.next ? [nodeById[step.next].name] : [])].join(' → ')
}
