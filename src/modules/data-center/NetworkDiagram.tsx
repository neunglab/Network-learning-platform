import { useId } from 'react'
import type { Stage } from './model'
import { height, width } from './topology'
import type { Diagram, Lesson, NodeId, View } from './topology'

export function NetworkDiagram({ diagram, lesson, view, stage, title }: {
  diagram: Diagram; lesson: Lesson; view: View; stage: Stage; title: string
}) {
  const titleId = useId()
  const marker = useId()
  const nodeHalfWidth = diagram.zones ? 54 : 62
  const nodes = new Map(diagram.nodes.map(node => [node.id, node]))
  const domain = view === 'logical' && (lesson === 'vpc' || lesson === 'vss')
  const active = new Set(diagram.links.filter(link => stage.flows.some(flow => flow.link === link.id))
    .flatMap(link => [link.from, link.to]))
  function role(node: NodeId, detail: string) {
    if (stage.offline === node) return 'Down'
    if (view === 'physical' || (node !== 'a' && node !== 'b')) return detail
    const active = (stage.event === 'healthy' ? 'a' : 'b') === node
    if (lesson === 'vss') return active ? 'Active Supervisor' : 'Standby Supervisor'
    if (lesson === 'hsrp') return active ? 'Active Gateway' : 'Standby Gateway'
    return detail
  }

  return <svg className={'routing-map dc-map dc-map-' + stage.plane} viewBox={'0 0 ' + (diagram.width ?? width) + ' ' + height}
    role="img" aria-labelledby={titleId}>
    <title id={titleId}>{title}</title>
    <defs>
      <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path className="dc-arrow-tip" d="M0 0L10 5L0 10Z" />
      </marker>
    </defs>
    {diagram.zones?.map(zone => <g className="dc-domain" key={zone.label}>
      <rect x={zone.x} y="12" width={zone.width} height="314" rx="16" />
      <text x={zone.x + zone.width / 2} y="39">{zone.label}</text>
    </g>)}
    {domain && <g className="dc-domain">
      <rect x="232" y="10" width="212" height="310" rx="16" />
      <text x="338" y="37">{lesson === 'vss' ? 'One logical switch' : 'vPC Domain'}</text>
    </g>}
    {diagram.links.map(link => {
      const a = nodes.get(link.from)!
      const b = nodes.get(link.to)!
      const flow = stage.flows.find(item => item.link === link.id)
      const down = stage.down?.includes(link.id)
      const suspended = stage.suspended?.includes(link.id)
      const offset = link.offset ?? 0
      const labelPosition = link.id === 'a-s2' || link.id === 'b-s1' ? .33 : .5
      const vertical = a.x === b.x || Math.abs(a.x - b.x) < 4
      const labelX = a.x + (b.x - a.x) * labelPosition + offset + (vertical ? offset < 0 ? -49 : 48 : 0)
      const labelY = a.y + (b.y - a.y) * labelPosition - (vertical ? 0 : 12)
      const start = flow?.reverse ? b : a
      const end = flow?.reverse ? a : b
      const point = (first: number, last: number, portion: number) => first + (last - first) * portion
      const edge = Math.min(nodeHalfWidth / Math.abs(end.x - start.x), 26 / Math.abs(end.y - start.y))
      const arrowStart = diagram.zones ? edge + .02 : .38
      const arrowEnd = diagram.zones ? 1 - edge - .02 : .63
      return <g key={link.id} className={down || suspended ? 'dc-link-inactive' : undefined}>
        <line className={'routing-map-link' + (link.control ? ' dc-link-control' : '')}
          x1={a.x + offset} y1={a.y} x2={b.x + offset} y2={b.y} />
        {flow && <line className="dc-flow-arrow"
          x1={point(start.x, end.x, arrowStart) + offset} y1={point(start.y, end.y, arrowStart)}
          x2={point(start.x, end.x, arrowEnd) + offset} y2={point(start.y, end.y, arrowEnd)}
          markerEnd={'url(#' + marker + ')'} />}
        {(link.label || down || suspended) && <text className="routing-link-label" x={labelX} y={labelY}>
          {suspended ? 'Suspended' : [link.label, down ? 'Down' : undefined].filter(Boolean).join(' · ')}
        </text>}
      </g>
    })}
    {diagram.nodes.map(node => (
      <g key={node.id} transform={'translate(' + node.x + ' ' + node.y + ')'}
        className={stage.offline === node.id ? 'dc-node-down' : active.has(node.id) || stage.focus === node.id ? 'dc-node-active' : undefined}>
        <rect className="routing-map-node" x={-nodeHalfWidth} y="-26" width={2 * nodeHalfWidth} height="52" rx="10" />
        <text y="-4">{node.title}</text>
        <text className="routing-lan-prefix" y="16">{role(node.id, node.detail)}</text>
      </g>
    ))}
  </svg>
}
