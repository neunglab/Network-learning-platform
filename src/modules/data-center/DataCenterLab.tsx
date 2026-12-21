import { useState } from 'react'
import type { Language } from '../../core/module-registry/translations'
import { PlaybackControls } from '../../app/PlaybackControls'
import { usePlayback } from '../../app/usePlayback'
import { Icon } from '../../shared/Icon'
import { names, scenarioLabel, stageLabel, stageText } from './content'
import { references } from './index'
import { lessonIds, scenarios, singleSiteTimeline, timeline } from './model'
import type { Scenario, VxlanPlane } from './model'
import { MultiSiteLab } from './MultiSiteLab'
import { VpcOperations } from './VpcOperations'
import { NetworkDiagram } from './NetworkDiagram'
import { fabric, redundancy } from './topology'
import type { Lesson, View } from './topology'

const copy = {
  en: {
    intro: 'Explore the fabric and trace what changes in the control plane and on the wire.',
    lessons: 'Data center lessons', views: 'Diagram view', scenario: 'Scenario',
    logical: 'Logical View', physical: 'Physical View', flow: 'Traffic Flow', stages: 'Traffic Flow steps',
    data: 'Data Plane · Traffic', control: 'Control Plane · State / advertisements', compare: 'Before / After',
    baseline: 'Before', current: 'Selected checkpoint', scope: 'Fictional teaching topology. Steps show one illustrative forwarding path and do not model convergence timers.',
    gateway: 'Gateway VIP 192.0.2.1', logicalVxlan: 'Overlay VNI 10010 · VLAN 10',
    physicalFabric: 'Leaf–spine cabling · routed uplinks', physicalPair: 'Physical chassis and links',
    checks: 'What to check', learn: 'Predict the next hop, play the step and verify it against the link or protocol state.',
  },
  th: {
    intro: 'ดูภาพรวม Fabric แล้วไล่ทีละขั้นว่า Control Plane เรียนรู้อะไร และ Traffic วิ่งทางไหน',
    lessons: 'บทเรียน Data Center', views: 'มุมมองแผนภาพ', scenario: 'สถานการณ์',
    logical: 'Logical View', physical: 'Physical View', flow: 'Traffic Flow', stages: 'ขั้นตอน Traffic Flow',
    data: 'Data Plane · เส้นทาง Traffic', control: 'Control Plane · สถานะและการประกาศ Route', compare: 'เทียบก่อน / หลัง',
    baseline: 'ก่อนเกิดเหตุ', current: 'ขั้นที่เลือก', scope: 'Topology จำลองสำหรับการเรียนรู้ แสดงเส้นทางตัวอย่างหนึ่งเส้นต่อ Flow และไม่จำลองเวลา Convergence จริง',
    gateway: 'Gateway VIP 192.0.2.1', logicalVxlan: 'Overlay VNI 10010 · VLAN 10',
    physicalFabric: 'สาย Leaf–Spine · Routed Uplinks', physicalPair: 'Chassis และสายที่ต่อจริงใน Lab',
    checks: 'สิ่งที่ควรตรวจ', learn: 'ลองทายเส้นถัดไป กดเดินทีละขั้น แล้วใช้สถานะ Link หรือ Protocol ตรวจคำตอบ',
  },
} as const
const checks = {
  vpc: ['show vpc brief', 'show port-channel summary'],
  vss: ['show switch virtual', 'show etherchannel summary'],
  hsrp: ['show hsrp brief'],
  vxlan: ['show bgp l2vpn evpn', 'show nve peers', 'show nve vni'],
} as const

function Exercise({ lesson, language }: { lesson: Lesson; language: Language }) {
  const options: readonly Scenario[] = scenarios[lesson]
  const [scenario, setScenario] = useState<Scenario>(options[0]!)
  const [view, setView] = useState<View>('logical')
  const [plane, setPlane] = useState<VxlanPlane>('control')
  const content = copy[language]
  const stages = lesson === 'vxlan' ? singleSiteTimeline(scenario, plane) : timeline(lesson, scenario)
  const flowTitle = lesson === 'vxlan' ? plane === 'control' ? 'EVPN Route Learning' : 'VXLAN Traffic Flow' : content.flow
  const [playback, dispatch] = usePlayback(stages.length)
  const stage = stages[playback.index]!
  const isFabric = lesson === 'overview' || lesson === 'vxlan'
  const diagram = isFabric ? fabric(view, lesson === 'overview') : redundancy(lesson, view)
  const subtitle = view === 'physical' ? isFabric ? content.physicalFabric : content.physicalPair
    : lesson === 'vxlan' ? content.logicalVxlan : lesson === 'hsrp' ? content.gateway : names[lesson]
  const reference = references.find(item => item.name.toLowerCase() === lesson || lesson === 'vxlan' && item.name === 'VXLAN/EVPN')

  function pathName(selected: typeof stage.selected) {
    if (!selected) return stage.event === 'no-import' || stage.event === 'no-encap'
      ? language === 'th' ? 'ไม่มี Remote Entry' : 'No remote entry'
      : stage.event === 'detect' ? language === 'th' ? 'กำลังตรวจสถานะเส้นทาง' : 'Checking surviving path' : '—'
    if (selected.startsWith('Spine')) return 'Host A → Leaf A → ' + selected + ' → Leaf B → Host B'
    const edge = lesson === 'vpc' ? 'N9K-' : lesson === 'vss' ? 'Catalyst-' : 'Gateway-'
    if (lesson === 'hsrp') return content.gateway + ' → ' + edge + selected + ' → Destination'
    return (lesson === 'vss' ? 'Access SW' : 'Host A') + ' → ' + edge + selected + ' → Destination'
  }

  return <>
    {options.length > 1 && <div className="panel routing-toolbar"><label>{content.scenario}
      <select value={scenario} onChange={event => {
        const item = options.find(option => option === event.target.value)
        if (item) setScenario(item)
        dispatch({ type: 'restart' })
      }}>
        {options.map(item => <option key={item} value={item}>{scenarioLabel(item, language)}</option>)}
      </select></label></div>}
    {lesson === 'vxlan' && <nav className="view-tabs routing-views" aria-label={language === 'th' ? 'เลือก Plane' : 'Plane to trace'}>
      {(['control', 'data'] as const).map(item => <button type="button" key={item}
        className={plane === item ? 'active' : ''} aria-current={plane === item ? 'page' : undefined}
        onClick={() => { setPlane(item); dispatch({ type: 'restart' }) }}>
        <Icon name={item === 'control' ? 'network' : 'route'} size={17} />{item === 'control' ? 'EVPN Route Learning' : 'VXLAN Traffic Flow'}
      </button>)}
    </nav>}
    <nav className="view-tabs routing-views" aria-label={content.views}>
      {(['logical', 'physical'] as const).map(item => <button type="button" key={item} className={view === item ? 'active' : ''}
        aria-current={view === item ? 'page' : undefined} onClick={() => setView(item)}>
        <Icon name={item === 'logical' ? 'diagram' : 'server'} size={17} />{content[item]}
      </button>)}
    </nav>
    <div className="routing-grid">
      <section className="panel routing-diagram">
        <header><h2>{content[view]}</h2><p>{subtitle}</p></header>
        <NetworkDiagram diagram={diagram} lesson={lesson} view={view} stage={stage} title={names[lesson] + ' · ' + content[view]} />
        <p className={'dc-plane-label dc-plane-' + stage.plane}>{content[stage.plane]}</p>
      </section>
      <section className="panel routing-trace" aria-label={flowTitle}>
        <div role="status" className="routing-step">
          <p className="routing-step-count">{flowTitle} · {playback.index + 1} / {stages.length}</p>
          <h2>{stageLabel(stage.event, language)}</h2><p>{stageText(lesson, scenario, stage, language)}</p>
          {stage.selected && <p className="routing-step-route">{pathName(stage.selected)}</p>}
        </div>
        <PlaybackControls language={language} state={playback} dispatch={dispatch} stepCount={stages.length} label={flowTitle} />
        <ol className="routing-step-list" aria-label={content.stages}>
          {stages.map((item, index) => <li key={item.event}><button type="button"
            aria-current={playback.index === index ? 'step' : undefined} onClick={() => dispatch({ type: 'seek', index })}>
            {index + 1}. {stageLabel(item.event, language)}
          </button></li>)}
        </ol>
      </section>
    </div>
    {lesson === 'overview' && <div className="notes-grid routing-details">
      <article className="panel note"><h3>Leaf–Spine</h3><p>{language === 'th'
        ? 'Leaf รับสายจาก Server และต่อ Routed Link ไปทุก Spine โครงสร้างนี้ช่วยให้เส้นทางระหว่าง Leaf มีจำนวน Hop สม่ำเสมอ'
        : 'Leaves attach servers and have routed links to every spine, giving leaf-to-leaf traffic a consistent hop count.'}</p></article>
      <article className="panel note"><h3>vPC · VSS · HSRP</h3><p>{language === 'th'
        ? 'vPC รวมสายจากสอง Nexus เป็น Port-channel, VSS รวม Catalyst เป็น Switch เชิงตรรกะตัวเดียว, HSRP ให้ Host ใช้ Default Gateway IP ร่วมกัน'
        : 'vPC presents a shared Port-channel, VSS presents one logical switch, and HSRP supplies one default gateway IP.'}</p></article>
      <article className="panel note"><h3>VXLAN/EVPN</h3><p>{language === 'th'
        ? 'VXLAN ห่อ Frame เพื่อส่งข้าม IP Fabric ส่วน EVPN ประกาศว่า MAC/IP ปลายทางอยู่หลัง VTEP ตัวไหน'
        : 'VXLAN carries Ethernet frames across the IP fabric. EVPN advertises which VTEP can reach the destination MAC/IP.'}</p></article>
    </div>}
    {lesson !== 'overview' && <div className="routing-grid routing-details">
      <section className="panel routing-comparison">
        <h2>{content.compare}</h2>
        <div className="routing-comparison-values">
          <div><h3>{content.baseline}</h3><p>{lesson === 'vxlan' && plane === 'control'
            ? 'Leaf B → Spine 1 / RR → Leaf A' : pathName(lesson === 'vxlan' ? 'Spine 1' : stages[0]?.selected)}</p></div>
          <div><h3>{content.current}</h3><p>{stage.event === 'learn' ? 'Leaf B → Spine 1 / RR'
            : stage.event === 'resolve' ? 'Spine 1 / RR → Leaf A · VNI 10010' : pathName(stage.selected)}</p></div>
        </div>
      </section>
      <section className="panel routing-table dc-checks">
        <h2>{content.checks}</h2>
        <p>{content.learn}</p>
        {checks[lesson].map(command => <code key={command}>{command}</code>)}
        {reference && <a href={reference.url} target="_blank" rel="noreferrer">{reference.title}</a>}
      </section>
    </div>}
    <p className="workspace-note"><Icon name="info" size={16} />{content.scope}</p>
  </>
}

export default function DataCenterLab({ language }: { language: Language }) {
  const [lesson, setLesson] = useState<Lesson>('overview')
  const [vpcOperations, setVpcOperations] = useState(false)
  const [topology, setTopology] = useState<'single' | 'multi'>('single')
  const content = copy[language]
  return <section className="data-center-lab">
    <div className="page-intro"><div><h1>Data Center Networking</h1><p>{content.intro}</p></div></div>
    <nav className="view-tabs routing-lesson-tabs" aria-label={content.lessons}>
      {lessonIds.map(item => <button key={item} type="button" className={lesson === item ? 'active' : ''}
        aria-current={lesson === item ? 'page' : undefined} onClick={() => setLesson(item)}>{names[item]}</button>)}
    </nav>
    {lesson === 'vpc' && <nav className="view-tabs routing-views" aria-label={language === 'th' ? 'บทเรียน vPC' : 'vPC lessons'}>
      <button type="button" className={!vpcOperations ? 'active' : ''} aria-current={!vpcOperations ? 'page' : undefined}
        onClick={() => setVpcOperations(false)}>{language === 'th' ? 'จำลอง Failover' : 'Failover'}</button>
      <button type="button" className={vpcOperations ? 'active' : ''} aria-current={vpcOperations ? 'page' : undefined}
        onClick={() => setVpcOperations(true)}>Build &amp; Troubleshooting</button>
    </nav>}
    {lesson === 'vxlan' && <nav className="view-tabs routing-views" aria-label={language === 'th' ? 'เลือก Site' : 'Site topology'}>
      {(['single', 'multi'] as const).map(item => <button type="button" key={item}
        className={topology === item ? 'active' : ''} aria-current={topology === item ? 'page' : undefined} onClick={() => setTopology(item)}>
        {item === 'single' ? 'Single Site' : 'Multi-Site'}
      </button>)}
    </nav>}
    {lesson === 'vpc' && vpcOperations ? <VpcOperations th={language === 'th'} />
      : lesson === 'vxlan' && topology === 'multi' ? <MultiSiteLab language={language} />
      : <Exercise key={lesson} lesson={lesson} language={language} />}
  </section>
}
