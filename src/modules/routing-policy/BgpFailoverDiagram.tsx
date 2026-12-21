import { useId } from 'react'
import { destinationIp, mapPoints, prefix, routers } from './network'
import type { Router } from './network'
import type { bgpFailoverSnapshot } from './bgp-failover'

type Snapshot = ReturnType<typeof bgpFailoverSnapshot>

export function BgpFailoverDiagram({ state, learning, th }: { state: Snapshot; learning: boolean; th: boolean }) {
  const titleId = useId()
  const arrowId = useId()
  const withdrawArrowId = useId()
  const dropped = learning || state.delivered ? undefined : state.packet.at(-1)

  function arrow(from: Router, to: Router, withdraw = false) {
    const a = mapPoints[from]
    const b = mapPoints[to]
    const at = (start: number, end: number, portion: number) => start + (end - start) * portion
    return <line className={withdraw ? 'bgp-map-withdraw' : 'bgp-map-trace'}
      x1={at(a.x, b.x, .24)} y1={at(a.y, b.y, .24)} x2={at(a.x, b.x, .77)} y2={at(a.y, b.y, .77)}
      markerEnd={'url(#' + (withdraw ? withdrawArrowId : arrowId) + ')'} />
  }

  return <svg className={'routing-map bgp-map' + (learning ? ' bgp-map-learning' : ' bgp-map-packet')}
    viewBox="0 0 646 280" role="img" aria-labelledby={titleId}>
    <title id={titleId}>{learning
      ? (th ? 'แผนภาพ BGP Route Learning' : 'BGP Route Learning topology')
      : (th ? 'เส้นทาง Packet ' : 'Packet path ') + state.packet.join(' → ') + (state.delivered ? ' → ' + destinationIp : ' · Drop')}</title>
    <defs>
      <marker id={arrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0L10 5L0 10Z" className="bgp-map-arrow" />
      </marker>
      <marker id={withdrawArrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0L10 5L0 10Z" fill="var(--data-line)" />
      </marker>
    </defs>
    {state.sessions.map(link => {
      const { from, to } = link
      const a = mapPoints[from]
      const b = mapPoints[to]
      const packetHop = state.packet.indexOf(from)
      const carryingPacket = packetHop >= 0 && state.packet[packetHop + 1] === to
      return <g key={link.id}>
        <line className="routing-map-link" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        {learning && state.learningLinks.includes(link.id) && arrow(to, from)}
        {learning && state.withdrawal === link.id && arrow(to, from, true)}
        {!learning && carryingPacket && arrow(from, to)}
        <text className={'routing-link-label' + (link.established ? '' : ' bgp-map-session-down')}
          x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 13}>
          {(link.to === 'R4' ? 'eBGP' : 'iBGP') + (link.established ? ' Up' : ' Down')}
        </text>
      </g>
    })}
    <line className="routing-map-link" x1={mapPoints.R4.x} y1={mapPoints.R4.y} x2={mapPoints.lan.x - 74} y2={mapPoints.lan.y} />
    {!learning && state.delivered && <line className="bgp-map-trace"
      x1={mapPoints.R4.x + 36} y1={mapPoints.R4.y} x2={mapPoints.lan.x - 75} y2={mapPoints.lan.y}
      markerEnd={'url(#' + arrowId + ')'} />}
    {routers.map(router => {
      const active = learning ? (router === 'R1' || router === state.best) : state.packet.includes(router)
      return <g key={router} transform={'translate(' + mapPoints[router].x + ' ' + mapPoints[router].y + ')'}
        className={router === dropped ? 'bgp-map-drop' : active ? 'bgp-map-node-active' : undefined}>
        <rect className="routing-map-node" x="-35" y="-22" width="70" height="44" rx="10" />
        <text y="6">{router}</text>
        {router === dropped && <text className="routing-link-label bgp-map-session-down" y="-31">Drop</text>}
        {router === 'R1' && <text y="42" className="routing-lan-prefix">AS 64512</text>}
        {router === 'R4' && <text y="42" className="routing-lan-prefix">AS 64520</text>}
      </g>
    })}
    <g transform={'translate(' + mapPoints.lan.x + ' ' + mapPoints.lan.y + ')'}
      className={!learning && state.delivered ? 'bgp-map-node-active' : undefined}>
      <rect className="routing-map-node" x="-73" y="-28" width="146" height="56" rx="10" />
      <text y="-4">{learning ? 'Prefix' : 'Destination'}</text>
      <text className="routing-lan-prefix" y="16">{learning ? prefix : destinationIp}</text>
    </g>
  </svg>
}
