import { useId } from 'react'
import { allowedVlans } from './frame'
import type { FrameStep } from './frame'
import { links, nodeById, nodes } from './network'

export function FrameDiagram({ step, vlan10Allowed, gatewayEnabled, interVlan, thai }: {
  step: FrameStep; vlan10Allowed: boolean; gatewayEnabled: boolean; interVlan: boolean; thai: boolean
}) {
  const titleId = useId()
  const markerId = useId()
  return <svg className="routing-map switching-map" viewBox="0 0 580 318" role="img" aria-labelledby={titleId}>
    <title id={titleId}>{thai ? 'แผนภาพ Switch 3 ตัวและ Frame Path' : 'Three-switch VLAN topology and frame path'}</title>
    <defs>
      <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0L10 5L0 10Z" fill="var(--switching-active)" />
      </marker>
    </defs>
    {links.map(link => {
      const from = nodeById[link.from]
      const to = nodeById[link.to]
      const active = step.link === link.id
      const blocked = active && !step.next
      const isTrunk = link.mode === 'trunk'
      const allowed = link.id === 'sw2-sw3' ? allowedVlans(vlan10Allowed).join(', ') : '10, 20'
      const x = (from.x + to.x) / 2
      const y = (from.y + to.y) / 2
      return <g key={link.id} className={blocked ? 'switching-link-drop' : undefined}>
        <line className="routing-map-link" x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
        {active && !blocked && <line className="switching-frame-arrow"
          x1={from.x + (to.x - from.x) * .32} y1={from.y + (to.y - from.y) * .32}
          x2={from.x + (to.x - from.x) * .69} y2={from.y + (to.y - from.y) * .69}
          markerEnd={'url(#' + markerId + ')'} />}
        {blocked && <path className="switching-drop-mark" d={'M ' + (x - 6) + ' ' + (y - 6) + ' l 12 12 m -12 0 l 12 -12'} />}
        <text x={isTrunk ? x : x + 14} y={isTrunk ? y - 14 : y + 4}
          className={'routing-link-label' + (isTrunk ? '' : ' switching-access-label')}>
          {isTrunk ? 'Trunk' : 'Access'}
        </text>
        {isTrunk && <text x={x} y={y + 23} className="routing-link-label">{allowed}</text>}
      </g>
    })}
    {nodes.map(node => {
      const active = node.id === step.node || node.id === step.next
      const drop = node.id === step.node && (step.event === 'blocked-trunk' || step.event === 'no-gateway')
      return <g key={node.id} transform={'translate(' + node.x + ' ' + node.y + ')'}
        className={drop ? 'switching-node-drop' : active ? 'switching-node-active' : undefined}>
        <rect className="routing-map-node" x="-53" y="-26" width="106" height="52" rx="10" />
        <text y="-3">{node.name}</text>
        <text className="routing-lan-prefix" y="16">{node.kind === 'endpoint' ? 'VLAN ' + node.vlan
          : node.id === 'sw2' && interVlan ? (gatewayEnabled ? 'SVI Up' : 'SVI Down') : 'Switch'}</text>
      </g>
    })}
  </svg>
}
