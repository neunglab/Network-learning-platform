import { useId, useMemo, useState } from 'react'
import type { Language } from '../../core/module-registry/translations'
import { Icon } from '../../shared/Icon'
import { BgpLab } from './BgpLab'
import { LookupLab, PolicyLab } from './PolicyLab'
import { routingCopy } from './copy'
import { connectedLink, destinationIp, destinationRouter, linkName, links, mapPoints, prefix, routers, source, staticRoutes, stubCost } from './network'
import type { LinkId, Router, RoutingMode } from './network'
import { eigrpDelay, eigrpFailureLesson, isAdjacent, snapshot } from './simulation'
import type { EigrpProfile, Route } from './simulation'

type Copy = typeof routingCopy[Language]
type Mode = 'learning' | 'packet'
type Snapshot = ReturnType<typeof snapshot>

function routeLabel(route: Route | undefined, copy: Copy) {
  if (!route) return copy.noRoute
  if (route.kind === 'connected') return copy.connected
  if (route.kind === 'static') return 'S ' + copy.via + ' ' + route.nextHop + ' · AD ' + route.distance
  if (route.kind === 'eigrp') return 'D ' + copy.via + ' ' + route.nextHop + ' · Metric ' + route.metric
  return 'O ' + copy.via + ' ' + route.nextHop + ' · Cost ' + route.cost
}

function routePath(state: Snapshot) {
  return state.trace.hops.map(hop => hop.router).join(' → ') + (state.trace.result === 'delivered' ? ' → ' + destinationIp : '')
}

function RoutingDiagram({ mode, profile, down, activeLinks, currentRouter, deliver, direction, copy }: {
  mode: RoutingMode; profile: EigrpProfile; down: LinkId | null; activeLinks: readonly LinkId[]; currentRouter?: Router
  deliver: boolean; direction?: Router; copy: Copy
}) {
  const titleId = useId()
  const arrowId = useId()

  return (
    <svg className="routing-map" viewBox="0 0 640 280" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{copy.topology}{down && ' · ' + linkName(links.find(link => link.id === down)!) + ' ' + copy.down}</title>
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10Z" fill="var(--accent)" />
        </marker>
      </defs>
      {links.map(link => {
        const { from, to, id } = link
        const a = mapPoints[from]
        const b = mapPoints[to]
        const highlight = activeLinks.includes(id)
        const isDown = id === down
        const arrow = direction && highlight
        const start = arrow && direction === to ? b : a
        const end = start === a ? b : a
        return <g key={id} className={isDown ? 'routing-link-down' : highlight ? 'routing-link-active' : undefined}>
          <line className="routing-map-link" x1={start.x} y1={start.y}
            x2={arrow ? start.x + (end.x - start.x) * .73 : end.x} y2={arrow ? start.y + (end.y - start.y) * .73 : end.y}
            markerEnd={arrow ? 'url(#' + arrowId + ')' : undefined} />
          {arrow && <line className="routing-map-link" x1={start.x + (end.x - start.x) * .73} y1={start.y + (end.y - start.y) * .73}
            x2={end.x} y2={end.y} />}
          <text className="routing-link-label" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 12}>
            {isDown ? copy.down : mode === 'ospf' ? 'Cost ' + link.cost : mode === 'eigrp' ? 'Delay ' + eigrpDelay(link, profile) : copy.up}
          </text>
        </g>
      })}
      <g className={deliver ? 'routing-link-active' : undefined}>
        <line className="routing-map-link" x1={mapPoints.R4.x} y1={mapPoints.R4.y} x2={mapPoints.lan.x - 79} y2={mapPoints.lan.y}
          markerEnd={deliver ? 'url(#' + arrowId + ')' : undefined} />
        {mode === 'ospf' && <text className="routing-link-label" x={481} y={180}>{copy.stub} {stubCost}</text>}
      </g>
      {routers.map(router => (
        <g key={router} transform={'translate(' + mapPoints[router].x + ' ' + mapPoints[router].y + ')'}
          className={router === currentRouter ? 'routing-node-active' : undefined}>
          <rect className="routing-map-node" x="-39" y="-22" width="78" height="44" rx="11" />
          <text y="6">{router}</text>
        </g>
      ))}
      <g className={deliver ? 'routing-node-active' : undefined} transform={'translate(' + mapPoints.lan.x + ' ' + mapPoints.lan.y + ')'}>
        <rect className="routing-map-node" x="-77" y="-28" width="154" height="56" rx="10" />
        <text y="-4">{copy.lan}</text>
        <text className="routing-lan-prefix" y="16">{prefix}</text>
      </g>
    </svg>
  )
}

function IgpLab({ language, eigrp = false }: { language: Language; eigrp?: boolean }) {
  const [mode, setMode] = useState<RoutingMode>(eigrp ? 'eigrp' : 'static')
  const [profile, setProfile] = useState<EigrpProfile>('ready')
  const [view, setView] = useState<Mode>('learning')
  const [down, setDown] = useState<LinkId | null>(null)
  const [index, setIndex] = useState(0)
  const copy = routingCopy[language]
  const before = useMemo(() => snapshot(mode, null, profile), [mode, profile])
  const after = useMemo(() => down ? snapshot(mode, down, profile) : before, [mode, down, profile, before])
  const dual = eigrpFailureLesson(down, profile)
  const th = language === 'th'
  const eigrpSteps = [
    ['EIGRP Neighbors', th ? 'Router ส่ง Update ผ่าน Link ที่ยังมี Neighbor อยู่' : 'Routers exchange updates across surviving neighbor links.'],
    ['Successor & Feasible Successor', th ? 'ตารางแสดงค่าก่อน Link ล่ม เส้นสำรองต้องมี Reported Distance (RD) ต่ำกว่า Feasible Distance (FD) ของ R1' : 'The table shows pre-fault values. An eligible backup must advertise a reported distance (RD) below the feasible distance (FD) at R1.'],
    ['DUAL · ' + (dual.event === 'backup' ? 'Feasible Successor' : dual.event === 'query' ? 'Query / Reply' : 'Passive'),
      dual.event === 'backup'
        ? th ? 'เมื่อเสีย Successor จะใช้ Feasible Successor ได้โดยไม่ต้อง Query สำหรับ Prefix นี้' : 'After losing its successor, R1 can use the feasible successor without querying for this prefix.'
        : dual.event === 'query'
          ? th ? 'R1 ไม่มี Feasible Successor พร้อมใช้ จึงเข้า Active และใช้ Query / Reply เพื่อคำนวณทางใหม่' : 'R1 has no feasible successor and goes Active, using Query/Reply to compute the new route.'
          : th ? 'R1 ยังใช้ Successor เดิมสำหรับ Prefix นี้' : 'R1 keeps the current successor for this prefix.'],
    [copy.staticInstall, th ? 'Routing Table แสดงผลหลัง DUAL เข้าที่แล้ว' : 'The routing table shows the result after convergence.'],
  ]
  const failedLink = links.find(link => link.id === down)
  const learningSteps = eigrp ? eigrpSteps : mode === 'static'
    ? [[copy.staticConfig, copy.staticConfigBody], [copy.staticCheck, copy.staticCheckBody], [copy.staticInstall, copy.staticInstallBody]]
    : [[copy.ospfNeighbors, copy.ospfNeighborsBody], [copy.ospfFlood, copy.ospfFloodBody], [copy.ospfSpf, copy.ospfSpfBody], [copy.ospfInstall, copy.ospfInstallBody]]
  const packetSteps = after.trace.hops.map(({ router, route }) => {
    if (!route) return [
      copy.drop + ' ' + router,
      after.trace.result === 'loop' ? copy.loopBody : router + ' ' + copy.dropBody,
    ]
    if (route.kind === 'connected') return [copy.local, copy.localBody]
    return [router + ' → ' + route.nextHop, router + ' ' + copy.forwardBody + ' ' + route.nextHop + '.']
  })
  const steps = view === 'learning' ? learningSteps : packetSteps
  const hop = view === 'packet' ? after.trace.hops[index] : undefined
  const sourceRoute = after.table.get(source)
  const packetEnd = hop?.router === destinationRouter && hop.route?.kind === 'connected'
  const [stepTitle, stepBody] = steps[index]!
  let highlightedLinks: readonly LinkId[] = []
  if (hop?.link) highlightedLinks = [hop.link]
  if (view === 'learning' && mode !== 'static') {
    highlightedLinks = index < 2 ? after.activeLinks.map(link => link.id) : after.trace.hops.flatMap(item => item.link ? [item.link] : [])
  }
  if (view === 'learning' && mode === 'static') {
    if (index === 1) highlightedLinks = after.activeLinks.filter(link => link.from === source || link.to === source).map(link => link.id)
    if (index === 2 && sourceRoute?.kind === 'static') {
      const selected = connectedLink(source, sourceRoute.nextHop)
      if (selected) highlightedLinks = [selected.id]
    }
  }

  return (
    <>
      <div className="panel routing-toolbar">
        {eigrp ? <label>{th ? 'ตั้งค่าเส้นสำรอง' : 'Backup scenario'}
          <select value={profile} onChange={event => { setProfile(event.target.value === 'query' ? 'query' : 'ready'); setIndex(0) }}>
            <option value="ready">{th ? 'มี Feasible Successor' : 'Feasible successor available'}</option>
            <option value="query">{th ? 'ไม่มี Feasible Successor' : 'No feasible successor'}</option>
          </select>
        </label> : <div className="routing-modes" role="group" aria-label={copy.mode}>
          <button type="button" className="action-button" aria-pressed={mode === 'static'} onClick={() => { setMode('static'); setIndex(0) }}>Static Routing</button>
          <button type="button" className="action-button" aria-pressed={mode === 'ospf'} onClick={() => { setMode('ospf'); setIndex(0) }}>OSPF</button>
        </div>}
        <label>{copy.link}
          <select value={down ?? ''} onChange={event => {
            setDown(links.find(link => link.id === event.target.value)?.id ?? null)
            setIndex(0)
          }}>
            <option value="">{copy.allUp}</option>
            {links.map(link => <option key={link.id} value={link.id}>{linkName(link)}</option>)}
          </select>
        </label>
      </div>
      <nav className="view-tabs routing-views" aria-label={copy.trace}>
        <button type="button" className={view === 'learning' ? 'active' : ''} aria-current={view === 'learning' ? 'page' : undefined}
          onClick={() => { setView('learning'); setIndex(0) }}><Icon name="network" size={17} />{copy.learning}</button>
        <button type="button" className={view === 'packet' ? 'active' : ''} aria-current={view === 'packet' ? 'page' : undefined}
          onClick={() => { setView('packet'); setIndex(0) }}><Icon name="route" size={17} />{copy.packet}</button>
      </nav>
      <div className="routing-grid">
        <div className="panel routing-diagram">
          <header><h2>{copy.topology}</h2><p>{copy.source} {source} → {copy.destination} {destinationIp}</p></header>
          <RoutingDiagram mode={mode} profile={profile} down={down} copy={copy} activeLinks={highlightedLinks}
            currentRouter={hop?.router ?? (mode === 'static' || index >= 2 ? source : undefined)}
            direction={hop?.router} deliver={!!packetEnd} />
        </div>
        <section className="panel routing-trace" aria-label={view === 'learning' ? copy.learning : copy.packet}>
          <div role="status" className="routing-step">
            <p className="routing-step-count">{index + 1} / {steps.length}</p><h2>{stepTitle}</h2><p>{stepBody}</p>
            {view === 'learning' && mode === 'static' && index === 1 && (
              <ul>{staticRoutes[source].map(route => <li key={route.nextHop}>
                {route.nextHop} · AD {route.distance} · {isAdjacent(source, route.nextHop, down) ? copy.up : copy.down}
              </li>)}</ul>
            )}
            {view === 'learning' && eigrp && index === 1 && <ul>
              <li>R1 FD · {dual.fd}</li>
              {dual.paths.map(path => <li key={path.neighbor}>{path.neighbor} · RD {path.rd} · Metric {path.metric} · {path.successor ? 'Successor' : path.feasible ? 'Feasible Successor' : th ? 'ไม่ผ่าน Feasibility Condition' : 'Fails feasibility condition'}</li>)}
            </ul>}
            {view === 'learning' && index === steps.length - 1 && <p className="routing-step-route">R1 · {routeLabel(sourceRoute, copy)}</p>}
            {hop && <p className="routing-step-route">{hop.router} · {routeLabel(hop.route, copy)}</p>}
          </div>
          <div className="routing-step-controls">
            <button type="button" className="action-button" onClick={() => setIndex(index - 1)} disabled={index === 0}>{copy.previous}</button>
            <button type="button" className="action-button" onClick={() => setIndex(index + 1)} disabled={index === steps.length - 1}>{copy.next}</button>
            <button type="button" className="action-button" onClick={() => setIndex(0)} disabled={index === 0}><Icon name="restart" size={15} />{copy.restart}</button>
          </div>
          <ol className="routing-step-list" aria-label={copy.steps}>
            {steps.map(([title], step) => <li key={title}>
              <button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => setIndex(step)}>{step + 1}. {title}</button>
            </li>)}
          </ol>
        </section>
      </div>
      <div className="routing-grid routing-details">
        <section className="panel routing-comparison">
          <h2>{copy.comparison}</h2>
          <div className="routing-comparison-values">
            {[{ label: copy.before, state: before }, {
              label: copy.after + ' · ' + (failedLink ? linkName(failedLink) + ' ' + copy.down : copy.allUp), state: after,
            }].map(({ label, state }) => (
              <div key={label}><h3>{label}</h3><p data-result={state.trace.result}>{copy[state.trace.result]}</p>
                <p>{routePath(state)}</p><p>R1 · {routeLabel(state.table.get(source), copy)}</p></div>
            ))}
          </div>
        </section>
        <section className="panel routing-table">
          <h2>{copy.table} <span>{prefix}</span></h2>
          <table><thead><tr><th scope="col">{copy.router}</th><th scope="col">{copy.route}</th></tr></thead>
            <tbody>{routers.map(router => <tr key={router} className={hop?.router === router ? 'routing-table-active' : undefined}>
              <th scope="row">{router}</th><td>{routeLabel(after.table.get(router), copy)}</td>
            </tr>)}</tbody>
          </table>
        </section>
      </div>
      <p className="workspace-note"><Icon name="info" size={16} />{eigrp ? th
        ? 'Lab ใช้ Classic Metric, Bandwidth เท่ากันทุก Link และ Delay หน่วย 10 µs จำลองผลหลัง DUAL เข้าที่แล้ว พร้อมอธิบายการใช้ Query / Reply'
        : 'Classic metric with equal link bandwidth and delay in 10 µs units. The lab illustrates Query/Reply and shows forwarding after convergence.'
        : copy.scope}</p>
    </>
  )
}


const lessons = [
  { id: 'igp', label: 'Static & OSPF' },
  { id: 'eigrp', label: 'EIGRP' },
  { id: 'bgp', label: 'BGP Best Path' },
  { id: 'policy', label: 'Redistribution & Route-map' },
  { id: 'lookup', label: 'Route Lookup' },
] as const

export function RoutingLab({ language }: { language: Language }) {
  const [lesson, setLesson] = useState<typeof lessons[number]['id']>('igp')
  return <section className="routing-lab">
    <div className="page-intro"><div><h1>Routing &amp; Route Policy</h1><p>{routingCopy[language].intro}</p></div></div>
    <nav className="view-tabs routing-lesson-tabs" aria-label={language === 'th' ? 'บทเรียน Routing' : 'Routing lessons'}>
      {lessons.map(item => <button type="button" key={item.id} className={lesson === item.id ? 'active' : ''}
        aria-current={lesson === item.id ? 'page' : undefined} onClick={() => setLesson(item.id)}>{item.label}</button>)}
    </nav>
    {lesson === 'igp' && <IgpLab language={language} />}
    {lesson === 'eigrp' && <IgpLab key="eigrp" language={language} eigrp />}
    {lesson === 'bgp' && <BgpLab language={language} />}
    {lesson === 'policy' && <PolicyLab language={language} />}
    {lesson === 'lookup' && <LookupLab language={language} />}
  </section>
}
