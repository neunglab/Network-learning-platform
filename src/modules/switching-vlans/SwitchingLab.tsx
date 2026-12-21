import { useState } from 'react'
import type { Language } from '../../core/module-registry/translations'
import { PlaybackControls } from '../../app/PlaybackControls'
import { usePlayback } from '../../app/usePlayback'
import { Icon } from '../../shared/Icon'
import { allowedVlans, framePath, traceFrame } from './frame'
import type { FrameStep, Lesson } from './frame'
import { FrameDiagram } from './FrameDiagram'
import { gateways, nodeById } from './network'

const ui = {
  en: {
    intro: 'Follow an Ethernet frame across three switches and see where a VLAN boundary changes the path.',
    lessons: 'Switching lessons', frame: 'Frame Path', topology: 'Switching Topology', vlan10: 'Allow VLAN 10 on the SW2–SW3 trunk',
    gateway: 'Enable SW2 SVIs and IP routing', before: 'Before · Default lab settings', after: 'After · Current settings',
    comparison: 'Before / After', delivered: 'Delivered', dropped: 'Stopped at', step: 'Frame steps',
    tag: '802.1Q tagged', untagged: 'Untagged on the wire', blocked: 'No frame sent on this link',
    route: 'Route the IP packet and build a new frame', accessIn: 'Classify the untagged frame', accessOut: 'Exit through the access port',
    trunk: 'Forward on the trunk', noGateway: 'Default gateway unavailable', abort: 'VLAN 10 blocked at SW2',
    settings: 'Trunk and access settings', trunkList: 'Allowed VLANs', access: 'Access port',
    vlanConcept: 'Each VLAN is a separate Layer 2 broadcast domain. An access port assigns untagged traffic to one VLAN, while a trunk carries multiple VLANs between switches.',
    scope: 'The lab follows one known-unicast IPv4 packet in one direction. MAC and ARP entries are assumed ready when the path is available. VLAN 10 and 20 are tagged on the trunks, and the native VLAN is outside the example.',
  },
  th: {
    intro: 'ไล่ Ethernet Frame ผ่าน Switch 3 ตัว แล้วดูว่า VLAN และ Gateway เปลี่ยนเส้นทางอย่างไร',
    lessons: 'บทเรียน Switching', frame: 'Frame Path', topology: 'แผนภาพ Switching', vlan10: 'อนุญาต VLAN 10 บน Trunk SW2–SW3',
    gateway: 'เปิด SVI และ IP Routing บน SW2', before: 'ก่อน · ค่าเริ่มต้นของ Lab', after: 'หลัง · ค่าที่เลือกตอนนี้',
    comparison: 'เทียบก่อน / หลัง', delivered: 'ถึงปลายทาง', dropped: 'หยุดที่', step: 'ขั้นตอน Frame Path',
    tag: 'มี 802.1Q Tag', untagged: 'ไม่มี Tag บนสาย', blocked: 'ไม่มี Frame ถูกส่งออก Link นี้',
    route: 'Route IP Packet แล้วสร้าง Frame ใหม่', accessIn: 'จัด Frame ที่ไม่มี Tag เข้า VLAN', accessOut: 'ส่งออก Access Port',
    trunk: 'ส่ง Frame ผ่าน Trunk', noGateway: 'ใช้งาน Default Gateway ไม่ได้', abort: 'SW2 บล็อก VLAN 10',
    settings: 'ค่า Trunk และ Access Port', trunkList: 'Allowed VLANs', access: 'Access Port',
    vlanConcept: 'แต่ละ VLAN เป็น Broadcast Domain แยกกัน Access Port จัด Frame ไม่มี Tag เข้า VLAN เดียว ส่วน Trunk พาหลาย VLAN ข้ามระหว่าง Switch ได้',
    scope: 'Lab ไล่ IPv4 Packet ขาเดียวโดยสมมติว่า Switch และ PC มี MAC/ARP ที่จำเป็นเมื่อเส้นทางพร้อม VLAN 10 และ 20 มี Tag บน Trunk ส่วน Native VLAN อยู่นอกตัวอย่างนี้',
  },
} as const

function describeStep(step: FrameStep, lesson: Lesson, thai: boolean): [string, string, string] {
  const copy = ui[thai ? 'th' : 'en']
  const here = nodeById[step.node].name
  const next = step.next && nodeById[step.next].name
  switch (step.event) {
    case 'access-in':
      return [copy.accessIn, thai
        ? 'PC-A ส่ง Frame ไม่มี Tag เข้า Access Port ของ SW1 จากนั้น SW1 จัด Frame เข้า VLAN 10 ตามค่าของพอร์ต' +
          (lesson === 'inter-vlan' ? ' เพราะ PC-C อยู่อีก Subnet, Destination MAC ของ Frame ขาแรกจึงเป็น MAC ของ Gateway ' + gateways[10] : '')
        : 'PC-A sends an untagged frame. SW1 classifies it into VLAN 10 on ingress.' +
          (lesson === 'inter-vlan' ? ' PC-C is off-subnet, so the frame is addressed to the MAC of gateway ' + gateways[10] : ''), copy.untagged]
    case 'tag':
      return [copy.trunk + ' · ' + here + ' → ' + next, thai
        ? here + ' ตรวจ Allowed VLANs แล้วส่ง Frame ไป ' + next + ' พร้อม 802.1Q Tag ที่ระบุ VLAN ' + step.vlan
        : here + ' checks the allowed list and sends the frame to ' + next + ' with an 802.1Q VLAN ' + step.vlan + ' tag.',
      copy.tag + ' · VLAN ' + step.vlan]
    case 'blocked-trunk':
      return [copy.abort, thai
        ? 'Frame มาถึง SW2 ใน VLAN 10 แต่ Trunk ขาออกไป SW3 อนุญาตเฉพาะ VLAN 20 จึงไม่มี Frame ไปถึง SW3 แม้ Link ยัง Up'
        : 'The VLAN 10 frame reached SW2, but the egress trunk allows only VLAN 20. No frame is sent to SW3 even though the link is up.',
      copy.blocked]
    case 'access-out':
      return [copy.accessOut + ' · ' + next, thai
        ? 'SW3 รับ Frame ของ VLAN ' + step.vlan + ' จาก Trunk แล้วส่งออก Access Port ไป ' + next + ' โดยไม่มี 802.1Q Tag'
        : 'SW3 receives the VLAN ' + step.vlan + ' frame on the trunk and sends it untagged out the access port to ' + next + '.', copy.untagged]
    case 'route':
      return [copy.route, thai
        ? 'SW2 รับ Frame ที่ SVI VLAN 10 แล้วดู Destination IP ใน Routing Table พบว่า PC-C อยู่เครือข่ายของ SVI VLAN 20 จึงสร้าง Frame ใหม่จาก MAC ของ SVI VLAN 20 ไปยัง MAC ของ PC-C โดย Destination IP ยังเป็น IP ของ PC-C'
        : 'SW2 receives the frame on the VLAN 10 SVI and looks up the destination IP. The VLAN 20 network is connected, so SW2 builds a new frame from the VLAN 20 SVI MAC to the PC-C MAC. The destination IP is still PC-C.',
      'SVI 10 → SVI 20']
    case 'no-gateway':
      return [copy.noGateway, thai
        ? 'PC-C อยู่อีก Subnet จึงต้องส่งผ่าน Default Gateway แต่ SVI VLAN 10 ปิดอยู่ PC-A จึงหา MAC ของ Gateway ไม่ได้และส่ง IP Packet นี้ต่อไม่ได้'
        : 'PC-C is in a different subnet. The VLAN 10 SVI is off, so PC-A cannot resolve the gateway MAC or send this IP packet.',
      copy.blocked]
  }
}

export default function SwitchingLab({ language }: { language: Language }) {
  const [lesson, setLesson] = useState<Lesson>('trunk')
  const [vlan10Allowed, setVlan10Allowed] = useState(true)
  const [gatewayEnabled, setGatewayEnabled] = useState(true)
  const thai = language === 'th'
  const copy = ui[language]
  const interVlan = lesson === 'inter-vlan'
  const baseline = traceFrame(lesson, true, true)
  const current = traceFrame(lesson, vlan10Allowed, gatewayEnabled)
  const [playback, dispatch] = usePlayback(current.steps.length)
  const frame = current.steps[playback.index]!
  const [title, detail, wire] = describeStep(frame, lesson, thai)
  const last = current.delivered ? current.destination.name : nodeById[current.steps.at(-1)!.node].name

  return <section className="switching-lab">
    <div className="page-intro"><div><h1>Switching &amp; VLANs</h1><p>{copy.intro}</p></div></div>
    <nav className="view-tabs routing-lesson-tabs" aria-label={copy.lessons}>
      <button type="button" className={!interVlan ? 'active' : ''} aria-current={!interVlan ? 'page' : undefined}
        onClick={() => { setLesson('trunk'); dispatch({ type: 'restart' }) }}>Access &amp; Trunk 802.1Q</button>
      <button type="button" className={interVlan ? 'active' : ''} aria-current={interVlan ? 'page' : undefined}
        onClick={() => { setLesson('inter-vlan'); dispatch({ type: 'restart' }) }}>Inter-VLAN Routing</button>
    </nav>
    <div className="panel routing-toolbar">
      <label><input type="checkbox" checked={vlan10Allowed} onChange={event => {
        setVlan10Allowed(event.target.checked)
        dispatch({ type: 'restart' })
      }} />{copy.vlan10}</label>
      {interVlan && <label><input type="checkbox" checked={gatewayEnabled} onChange={event => {
        setGatewayEnabled(event.target.checked)
        dispatch({ type: 'restart' })
      }} />{copy.gateway}</label>}
    </div>
    <div className="routing-grid">
      <section className="panel routing-diagram">
        <header><h2>{copy.topology}</h2><p>PC-A · VLAN 10 → {current.destination.name} · VLAN {current.destination.vlan}</p></header>
        <FrameDiagram step={frame} vlan10Allowed={vlan10Allowed} gatewayEnabled={gatewayEnabled} interVlan={interVlan} thai={thai} />
        <div className="switching-settings-line"><span>SW1–SW2 · VLAN 10, 20</span><span>SW2–SW3 · VLAN {allowedVlans(vlan10Allowed).join(', ')}</span></div>
      </section>
      <section className="panel routing-trace" aria-label={copy.frame}>
        <div role="status" className="routing-step">
          <p className="routing-step-count">{copy.frame} · {playback.index + 1} / {current.steps.length}</p>
          <h2>{title}</h2>
          <p>{detail}</p>
          <p className="routing-step-route">{wire}</p>
        </div>
        <PlaybackControls language={language} label={copy.frame} state={playback} dispatch={dispatch} stepCount={current.steps.length} />
        <ol className="routing-step-list" aria-label={copy.step}>
          {current.steps.map((step, index) => <li key={step.event + ':' + step.node}>
            <button type="button" aria-current={playback.index === index ? 'step' : undefined} onClick={() => dispatch({ type: 'seek', index })}>
              {index + 1}. {describeStep(step, lesson, thai)[0]}
            </button>
          </li>)}
        </ol>
      </section>
    </div>
    <div className="routing-grid routing-details">
      <section className="panel routing-comparison">
        <h2>{copy.comparison}</h2>
        <div className="routing-comparison-values">
          <div><h3>{copy.before}</h3><p data-result="delivered">{copy.delivered} · {baseline.destination.name}</p><p>{framePath(baseline)}</p></div>
          <div><h3>{copy.after}</h3><p data-result={current.delivered ? 'delivered' : 'no-route'}>{current.delivered ? copy.delivered : copy.dropped} · {last}</p>
            <p>{framePath(current)}</p></div>
        </div>
      </section>
      <section className="panel routing-table">
        <h2>{copy.settings}</h2>
        <table><thead><tr><th scope="col">{copy.access}</th><th scope="col">VLAN</th>{interVlan && <><th scope="col">IPv4</th><th scope="col">Default Gateway</th></>}</tr></thead>
          <tbody>{(['pc-a', 'pc-b', 'pc-c'] as const).map(id => {
            const host = nodeById[id]
            const switchName = id === 'pc-a' ? 'SW1' : 'SW3'
            return <tr key={id}><th scope="row">{switchName} {host.port} · {host.name}</th><td>{host.vlan}</td>
              {interVlan && <><td>{host.ip}/24</td><td>{gateways[host.vlan]}</td></>}</tr>
          })}</tbody>
        </table>
        {interVlan && <p>{thai
          ? 'SVI คือ Interface แบบ Layer 3 ของ VLAN บน SW2 แต่ละ VLAN มี Gateway IP ของตัวเอง'
          : 'An SVI is the Layer 3 interface for a VLAN on SW2. Each VLAN has its own gateway IP.'}</p>}
        {!interVlan && <><p>{copy.vlanConcept}</p><p>{copy.trunkList} · <code>show interfaces trunk</code></p></>}
      </section>
    </div>
    <p className="workspace-note"><Icon name="info" size={16} />{copy.scope}</p>
  </section>
}
