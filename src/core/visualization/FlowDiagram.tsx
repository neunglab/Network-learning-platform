import { useId } from 'react'
import { Icon } from '../../shared/Icon'
import { flowChannels, type CallScenario, type FlowTransmission } from '../simulation/scenario'

export const flowChannelLabels = { sip: 'SIP signaling', routing: 'Routing control', rtp: 'RTP audio', cti: 'CTI control', reporting: 'Reporting data' } as const

export function FlowDiagram({ scenario, transmissions, playing, accessibleLabel, downNode, recoveredNode, nodeCaptions, uncertainRoutes = [] }: {
  scenario: CallScenario
  transmissions: readonly FlowTransmission[]
  playing: boolean
  accessibleLabel: string
  downNode?: string
  recoveredNode?: string
  nodeCaptions?: Readonly<Record<string, string>>
  uncertainRoutes?: readonly string[]
}) {
  const markerId = useId()
  const active = new Map(transmissions.map(transmission => [transmission.routeId, transmission]))
  const visibleChannels = flowChannels.filter(channel => scenario.routes.some(route => route.channel === channel))
  const activeNodes = new Set(scenario.routes.filter(route => active.has(route.id)).flatMap(route => [route.from, route.to]))

  return (
    <>
      <div className="flow-surface">
        <svg className="flow-svg" width={scenario.width} height={scenario.height} viewBox={`0 0 ${scenario.width} ${scenario.height}`}
          role="img" aria-label={accessibleLabel}>
          <defs>
            {visibleChannels.map(channel => (
              <marker key={channel} id={`${markerId}-${channel}`} className={`flow-${channel}`} markerUnits="userSpaceOnUse" markerWidth={11} markerHeight={11}
                refX={7} refY={4} viewBox="0 0 8 8" orient="auto-start-reverse">
                <path d="M0 1 8 4 0 7Z" />
              </marker>
            ))}
          </defs>
          {[false, true].map(layer => (
            <g key={String(layer)}>
              {scenario.routes.filter(route => (active.has(route.id) || uncertainRoutes.includes(route.id)) === layer).map(route => {
                const transmission = active.get(route.id)
                const blocked = downNode !== undefined && (route.from === downNode || route.to === downNode)
                const uncertain = uncertainRoutes.includes(route.id)
                const arrow = transmission ? `url(#${markerId}-${route.channel})` : undefined
                const points = route.points.map(point => `${point.x},${point.y}`).join(' ')
                return (
                  <g className={`flow-route flow-${route.channel}${transmission ? ' flow-active' : ''}${blocked ? ' flow-blocked' : ''}${uncertain ? ' flow-uncertain' : ''}`} key={route.id} data-route={route.id}>
                    <polyline points={points} markerEnd={transmission?.direction === 'reverse' ? undefined : arrow}
                      markerStart={transmission?.direction ? arrow : undefined} />
                    {transmission && playing && <polyline className={`flow-motion${transmission.direction === 'reverse' ? ' flow-motion-reverse' : ''}`} points={points} />}
                  </g>
                )
              })}
            </g>
          ))}
          {scenario.nodes.map(node => (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}
              className={`flow-node${activeNodes.has(node.id) ? ' flow-node-active' : ''}${downNode === node.id ? ' flow-node-down' : ''}${recoveredNode === node.id ? ' flow-node-restored' : ''}`}
              data-flow-node={node.id} data-state={downNode === node.id ? 'down' : recoveredNode === node.id ? 'recovered' : undefined}>
              <rect width={node.width} height={node.height} rx={9} />
              <Icon name={node.icon} x={11} y={13} size={15} />
              <text className="flow-node-title" x={32} y={25}>{node.title}</text>
              <text className="flow-node-caption" x={11} y={44}>{downNode === node.id ? 'DOWN' : nodeCaptions?.[node.id] ?? node.caption}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="flow-legend" aria-label="Call flow legend">
        {visibleChannels.map(channel => (
          <span className={`flow-${channel}`} key={channel}>
            <svg width="25" height="10" aria-hidden="true">
              <path className="flow-legend-stroke" d="M1 5h22" />
              <path className="flow-legend-arrow" d="m20 2 5 3-5 3Z" />
            </svg>
            {flowChannelLabels[channel]}
          </span>
        ))}
      </div>
    </>
  )
}
