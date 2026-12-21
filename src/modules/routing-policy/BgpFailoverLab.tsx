import { useState } from 'react'
import type { Language } from '../../core/module-registry/translations'
import { PlaybackControls } from '../../app/PlaybackControls'
import { usePlayback } from '../../app/usePlayback'
import { Icon } from '../../shared/Icon'
import { BgpFailoverDiagram } from './BgpFailoverDiagram'
import { bgpFailoverPhases, bgpFailoverSnapshot, bgpFaults } from './bgp-failover'
import type { BgpEdge, BgpFailoverPhase, BgpFault } from './bgp-failover'
import { routingCopy } from './copy'
import { destinationIp, linkName, prefix } from './network'

type Snapshot = ReturnType<typeof bgpFailoverSnapshot>

const labels = {
  en: {
    phases: { before: 'Before failure', 'session-down': 'Session Down', failover: 'Failover', 'session-restored': 'Session restored', recovery: 'Recovery' },
    fault: 'BGP session to interrupt', preference: 'Preferred edge (Local Preference 200)', timeline: 'BGP failover timeline',
    link: 'Physical link', allUp: 'All physical links Up', session: 'BGP session', adjacency: 'Peers',
    candidates: 'Routes learned at R1', learned: 'Learned', absent: 'Unavailable', best: 'R1 BGP best path',
    forwarding: 'R1 forwarding entry', r2Route: 'R2 route to destination', present: 'Via R4', delivery: 'Delivered',
    drawUpdates: 'Route advertisement or retained path', drawPackets: 'Packet forwarding', drawWithdrawal: 'BGP Withdrawal',
    assumptions: 'R1 uses iBGP with R2/R3 in AS 64512. Both edges use eBGP to R4 in AS 64520 and next-hop-self toward R1. This lab models checkpoints with Graceful Restart disabled and no default route for the destination. Playback does not represent real convergence time.',
  },
  th: {
    phases: { before: 'ก่อนล่ม', 'session-down': 'Session Down', failover: 'สลับเส้นทาง', 'session-restored': 'Session กลับมา', recovery: 'เรียนรู้ Route ครบอีกครั้ง' },
    fault: 'เลือก BGP Session ที่จะจำลองให้ล่ม', preference: 'Edge หลัก (Local Preference 200)', timeline: 'Timeline ของ BGP Failover',
    link: 'Physical Link', allUp: 'Physical Link ทุกเส้น Up', session: 'BGP Session', adjacency: 'คู่ Peer',
    candidates: 'Route ที่ R1 เรียนรู้', learned: 'เรียนรู้แล้ว', absent: 'ไม่มี Route', best: 'BGP Best Path ที่ R1',
    forwarding: 'Forwarding Entry ที่ R1', r2Route: 'Route ไปปลายทางที่ R2', present: 'ผ่าน R4', delivery: 'ถึงปลายทาง',
    drawUpdates: 'การประกาศ Route หรือเส้นทางที่ยังใช้งานได้', drawPackets: 'เส้นทางส่ง Packet', drawWithdrawal: 'BGP Withdrawal',
    assumptions: 'R1 ใช้ iBGP กับ R2/R3 ใน AS 64512 ส่วน Edge ทั้งคู่ใช้ eBGP ไป R4 ใน AS 64520 และตั้ง next-hop-self ไป R1 ใน Lab นี้ปิด Graceful Restart และไม่มี Default Route ไปปลายทาง เวลาเล่นเป็นตัวอย่างของแต่ละช่วงและไม่อิงเวลาที่ระบบจริงใช้สลับทาง',
  },
} as const

function learningDescription(fault: BgpFault, phase: BgpFailoverPhase, state: Snapshot, th: boolean) {
  switch (phase) {
    case 'before':
      return th ? 'R4 ประกาศ Prefix ผ่าน R2 และ R3 ทั้งสองตัวส่ง Route ให้ R1 ผ่าน iBGP โดย R1 เลือก ' + state.best + ' จาก Local Preference'
        : 'R4 advertises the prefix through R2 and R3. Both advertise to R1 over iBGP. Local Preference makes ' + state.best + ' the best path.'
    case 'session-down':
      if (fault === 'r2-r4') return th ? 'R2 เสีย Route ที่เรียนจาก R4 และส่ง Withdrawal ไป R1 ผ่าน iBGP ที่ยัง Up ภาพนี้แสดงช่วงที่ R1 ยังไม่ได้ประมวลผล Withdrawal'
        : 'R2 loses the route learned from R4 and sends a withdrawal over its still-established iBGP session. R1 has yet to process that update in this checkpoint.'
      return th ? 'R1 ตัด Route ที่เรียนจาก R2 เมื่อ iBGP Session ปิด ส่วน R2 ยังมี eBGP Route ไป R4 ไม่ต้องรอ Withdrawal ผ่าน Session ที่ล่ม'
        : 'When the iBGP session closes, R1 invalidates the routes learned from R2. R2 still has its eBGP route from R4. R1 does not need a withdrawal from the failed session.'
    case 'failover':
      return th ? 'R1 เหลือ Route ผ่าน R3 ที่ Next Hop ยังเข้าถึงได้ และติดตั้ง Forwarding Entry ผ่าน R3'
        : 'R3 is the remaining eligible next hop. R1 installs forwarding through R3.'
    case 'session-restored':
      return th ? 'BGP Session กลับมา Established แล้ว ในภาพนี้การประกาศ Route ผ่าน R2 ยังมาไม่ถึง R1 จึงยังใช้ R3'
        : 'The BGP session is established again. The route through R2 has not reached R1 yet, so forwarding remains on R3.'
    case 'recovery':
      return th ? 'R1 เรียนรู้ Prefix ครบทั้งสองทางอีกครั้งและเลือก ' + state.best + ' ตาม Local Preference'
        : 'R1 learns the prefix through both edges again and selects ' + state.best + ' by Local Preference.'
  }
}

function packetDescription(phase: BgpFailoverPhase, state: Snapshot, th: boolean) {
  if (phase === 'session-down' && !state.delivered) return th
    ? 'ตัวอย่าง Packet ช่วงเปลี่ยนเส้นทาง R1 ยังใช้ Forwarding Entry เดิมผ่าน R2 แต่ R2 ไม่มี Route ไปปลายทางแล้ว จึงทิ้ง Packet'
    : 'This sample packet leaves R1 on its previous forwarding entry. R2 has already removed the destination route, so it drops the packet.'
  if (phase === 'session-down' && state.nextHop === 'R2') return th
    ? 'ตัวอย่าง Packet ที่ R1 ยังส่งตาม Forwarding Entry เดิม R2 ยังมี Route และส่งต่อถึง R4 ได้ ก่อนที่ R1 จะเปลี่ยนไปใช้ R3'
    : 'This sample packet still uses the previous forwarding entry. R2 retains its route to R4, so the packet can arrive before R1 switches to R3.'
  return th ? 'R1 ใช้ Forwarding Entry ผ่าน ' + state.nextHop + ' แล้ว Packet ไปถึง R4 และ IP ปลายทาง'
    : 'R1 forwards through ' + state.nextHop + '. The packet reaches R4 and the destination IP.'
}

function pathLabel(state: Snapshot) {
  return state.packet.join(' → ') + (state.delivered ? ' → ' + destinationIp : '')
}

export function BgpFailoverLab({ language }: { language: Language }) {
  const [fault, setFault] = useState<BgpFault>('r2-r4')
  const [preferred, setPreferred] = useState<BgpEdge>('R2')
  const [learning, setLearning] = useState(true)
  const [playback, dispatch] = usePlayback(bgpFailoverPhases.length)
  const copy = labels[language]
  const trace = routingCopy[language]
  const th = language === 'th'
  const phase = bgpFailoverPhases[playback.index]!
  const current = bgpFailoverSnapshot(fault, phase, preferred)
  const before = bgpFailoverSnapshot(fault, 'before', preferred)
  const after = bgpFailoverSnapshot(fault, 'failover', preferred)

  return <>
    <div className="panel routing-toolbar">
      <label>{copy.fault}<select value={fault} onChange={event => {
        const option = bgpFaults.find(item => item.id === event.target.value)
        if (option) setFault(option.id)
        dispatch({ type: 'restart' })
      }}>
        {bgpFaults.map(item => <option key={item.id} value={item.id}>{item.label} · {item.protocol}</option>)}
      </select></label>
      <label>{copy.preference}<select value={preferred} onChange={event => {
        setPreferred(event.target.value === 'R3' ? 'R3' : 'R2')
        dispatch({ type: 'restart' })
      }}>
        <option>R2</option><option>R3</option>
      </select></label>
    </div>
    <nav className="view-tabs routing-views" aria-label={trace.trace}>
      <button type="button" className={learning ? 'active' : ''} aria-current={learning ? 'page' : undefined} onClick={() => setLearning(true)}>
        <Icon name="network" size={17} />{trace.learning}
      </button>
      <button type="button" className={!learning ? 'active' : ''} aria-current={!learning ? 'page' : undefined} onClick={() => setLearning(false)}>
        <Icon name="route" size={17} />{trace.packet}
      </button>
    </nav>
    <div className="routing-grid">
      <section className="panel routing-diagram">
        <header><h2>{trace.topology}</h2><p>{copy.allUp}</p></header>
        <BgpFailoverDiagram state={current} learning={learning} th={th} />
        <div className="bgp-map-legend">
          <span className={learning ? 'bgp-legend-control' : 'bgp-legend-data'}>{learning ? copy.drawUpdates : copy.drawPackets}</span>
          {learning && current.withdrawal && <span className="bgp-legend-withdraw">{copy.drawWithdrawal}</span>}
        </div>
      </section>
      <section className="panel routing-trace" aria-label={copy.timeline}>
        <div className="routing-step" role="status">
          <p className="routing-step-count">{playback.index + 1} / {bgpFailoverPhases.length}</p><h2>{copy.phases[phase]}</h2>
          <p>{learning ? learningDescription(fault, phase, current, th) : packetDescription(phase, current, th)}</p>
          <p className="routing-step-route">{learning ? copy.best + ' · ' + current.best : pathLabel(current) + (current.delivered ? '' : ' · Drop')}</p>
        </div>
        <PlaybackControls language={language} label={copy.timeline} state={playback} dispatch={dispatch} stepCount={bgpFailoverPhases.length} />
        <ol className="routing-step-list" aria-label={trace.steps}>
          {bgpFailoverPhases.map((item, index) => <li key={item}>
            <button type="button" aria-current={phase === item ? 'step' : undefined} onClick={() => dispatch({ type: 'seek', index })}>
              {index + 1}. {copy.phases[item]}
            </button>
          </li>)}
        </ol>
      </section>
    </div>
    <div className="routing-grid routing-details">
      <section className="panel routing-comparison">
        <h2>{trace.comparison}</h2>
        <div className="routing-comparison-values bgp-compare">
          {[{ label: copy.phases.before, state: before }, { label: copy.phases.failover, state: after }].map(({ label, state }) =>
            <div key={label}><h3>{label}</h3><p>{copy.forwarding} · {state.nextHop}</p><p>{pathLabel(state)}</p></div>)}
          <div><h3>{th ? 'ขั้นปัจจุบัน' : 'Selected checkpoint'}</h3><p>{copy.forwarding} · {current.nextHop}</p>
            <p>{pathLabel(current)}</p><p data-result={current.delivered ? 'delivered' : 'no-route'}>{current.delivered ? copy.delivery : trace.drop + ' R2'}</p>
          </div>
        </div>
      </section>
      <section className="panel routing-table">
        <h2>{copy.candidates} · {prefix}</h2>
        <table><thead><tr><th scope="col">Next Hop</th><th scope="col">Local Preference</th><th scope="col">{trace.route}</th></tr></thead>
          <tbody>{(['R2', 'R3'] as const).map(edge => {
            const candidate = current.candidates.find(route => route.edge === edge)
            return <tr key={edge} className={current.best === edge ? 'routing-table-active' : undefined}>
              <th scope="row">{edge}</th><td>{candidate?.localPref ?? '—'}</td><td>{current.best === edge ? 'Best Path' : candidate ? copy.learned : copy.absent}</td>
            </tr>
          })}</tbody>
        </table>
        <p className="policy-margin">{copy.r2Route} · {current.edgeR2HasRoute ? copy.present : copy.absent}</p>
      </section>
    </div>
    <section className="panel routing-table policy-margin">
      <h2>{copy.session}</h2>
      <table><thead><tr><th scope="col">{copy.adjacency}</th><th scope="col">{copy.link}</th><th scope="col">{copy.session}</th></tr></thead>
        <tbody>{current.sessions.map(session => <tr key={session.id}>
          <th scope="row">{linkName(session)} · {session.to === 'R4' ? 'eBGP' : 'iBGP'}</th><td>{session.linkUp ? 'Up' : 'Down'}</td>
          <td className={session.established ? undefined : 'bgp-session-down'}>{session.established ? 'Established' : 'Down'}</td>
        </tr>)}</tbody>
      </table>
    </section>
    <p className="workspace-note"><Icon name="info" size={16} />{copy.assumptions}</p>
  </>
}
