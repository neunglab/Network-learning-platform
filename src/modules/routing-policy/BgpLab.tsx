import { useState } from 'react'
import type { Language } from '../../core/module-registry/translations'
import { bgpExample, bgpScenarios, evaluateBgp } from './bgp'
import type { BgpPath } from './bgp'
import { BgpFailoverLab } from './BgpFailoverLab'
import { LessonTrace } from './LessonTrace'
import type { LessonStep } from './LessonTrace'

const attributeRows: readonly [string, (path: BgpPath) => string | number][] = [
  ['Weight', path => path.weight], ['Local Preference', path => path.localPref],
  ['AS_PATH', path => path.asPath.join(' ')], ['Origin', path => path.origin], ['MED', path => path.med],
  ['Session', path => path.session], ['IGP Cost', path => path.igpCost],
]

const ruleHelp: Record<string, readonly [string, string]> = {
  'Next Hop': ['Only paths with a reachable next hop qualify.', 'BGP พิจารณาเฉพาะ Path ที่ Next Hop เข้าถึงได้'],
  'Weight': ['Higher Cisco Weight wins on this router.', 'Cisco Weight สูงกว่าชนะ และมีผลเฉพาะ Router ตัวนี้'],
  'Local Preference': ['Higher Local Preference wins within the local AS.', 'Local Preference สูงกว่าชนะ ใช้เลือกทางออกภายใน AS'],
  'AS_PATH': ['The shorter AS path wins.', 'AS_PATH ที่สั้นกว่าชนะ'],
  'Origin': ['The preference is IGP, then EGP, then Incomplete.', 'ลำดับ Origin ที่เลือกคือ IGP ตามด้วย EGP และ Incomplete'],
  'MED': ['Lower MED wins when these paths are comparable.', 'MED ต่ำกว่าชนะในกรณีที่สอง Path เทียบ MED กันได้'],
  'eBGP / iBGP': ['An external path wins over an internal path here.', 'เมื่อเทียบมาถึงขั้นนี้ Path จาก eBGP ชนะ iBGP'],
  'IGP Cost': ['Lower IGP cost to the BGP next hop wins.', 'IGP Cost ไปยัง BGP Next Hop ที่ต่ำกว่าชนะ'],
  'Router ID': ['The lower router ID breaks the remaining tie in this lab.', 'Lab ใช้ Router ID ที่ต่ำกว่าเพื่อตัดสินเมื่อค่าอื่นเสมอกัน'],
}

function BgpAttributeLab({ language }: { language: Language }) {
  const [scenario, setScenario] = useState<typeof bgpScenarios[number]['id']>('local-pref')
  const [apply, setApply] = useState(true)
  const [staticOverride, setStaticOverride] = useState(false)
  const th = language === 'th'
  const paths = bgpExample(scenario, apply)
  const baseline = bgpExample(scenario, false)
  const reference = evaluateBgp(baseline)
  const result = evaluateBgp(paths)
  const winner = result.winner
  const installation = staticOverride ? 'Static → Backup' : winner ? 'BGP → Edge ' + winner.id : th ? 'ไม่มี Route' : 'No route'
  const traversal = ['R1', staticOverride ? 'Backup' : 'Edge ' + winner?.id, '203.0.113.10']
  const learning: LessonStep[] = [
    { title: th ? 'รับ Prefix เดียวกันจากสองทาง' : 'Receive two paths for one prefix',
      body: <p>{th ? 'R1 รับ Route 203.0.113.0/24 จาก Edge A และ B ค่าในตารางคือ Attribute ที่ BGP ใช้เทียบ' : 'R1 learns 203.0.113.0/24 from Edge A and Edge B. The table shows the attributes compared by BGP.'}</p> },
    ...result.steps.map(step => ({
      title: step.rule,
      body: <><p>{ruleHelp[step.rule]?.[th ? 1 : 0]}</p><p>{step.result === 'skipped'
        ? th ? 'ข้าม MED เพราะ Path มาจาก Neighbor AS ต่างกันตามค่าเริ่มต้นของ Lab' : 'MED is skipped because the paths come from different neighboring ASes under the lab defaults.'
        : step.result === 'tie'
          ? th ? 'กติกานี้ยังไม่ตัด Path ใดออก จึงเปรียบเทียบที่ขั้นถัดไป' : 'Both candidates remain at this rule, so the next rule is evaluated.'
          : (th ? 'ตัด Path ' : 'Eliminated path ') + step.removed.join(', ') + (th ? ' · เหลือ ' : ' · Remaining ') + (step.remaining.join(', ') || '—')}</p></>,
      path: step.remaining.map(id => 'Edge ' + id),
    })),
    { title: th ? 'ตรวจว่า Route ไหนลง Routing Table' : 'Check the installed route',
      body: <p>{installation}. {staticOverride && (th
        ? 'Static Route สำหรับ Prefix เดียวกันมี AD ต่ำกว่า จึงถูกติดตั้ง ขณะที่ BGP Best Path ยังอยู่ใน BGP Table'
        : 'The same-prefix static route has lower administrative distance. The BGP best path remains in the BGP table.')}</p> },
  ]
  const packet: LessonStep[] = !winner && !staticOverride ? [
    { title: th ? 'Packet หยุดที่ R1' : 'Drop at R1', body: <p>{installation}</p>, path: ['R1'] },
  ] : traversal.map((node, position) => ({
    title: position === 0 ? th ? 'R1 ดู Routing Table' : 'R1 checks the routing table' : node,
    body: <p>{position < 2 ? (th ? 'ส่งต่อไป ' : 'Forward to ') + traversal[position + 1] : th ? 'Packet ถึงปลายทาง' : 'The packet reaches the destination.'}</p>,
    path: traversal.slice(0, position + 1),
  }))

  return <>
    <div className="panel routing-toolbar">
      <label>{th ? 'เลือก BGP Attribute' : 'BGP attribute to compare'}
        <select value={scenario} onChange={event => {
          const selected = bgpScenarios.find(item => item.id === event.target.value)
          if (selected) setScenario(selected.id)
        }}>{bgpScenarios.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
      </label>
      <label><input type="checkbox" checked={apply} onChange={event => setApply(event.target.checked)} />{th ? 'ใช้ค่าที่เปลี่ยนใน Scenario' : 'Apply scenario change'}</label>
      <label><input type="checkbox" checked={staticOverride} onChange={event => setStaticOverride(event.target.checked)} />{th ? 'เพิ่ม Static Route (AD 1)' : 'Add static route (AD 1)'}</label>
    </div>
    <div className="routing-grid">
      <div>
        <section className="panel routing-table">
          <h2>BGP Table · 203.0.113.0/24</h2>
          <table><thead><tr><th scope="col">Attribute</th><th scope="col">Edge A</th><th scope="col">Edge B</th></tr></thead>
            <tbody>
              <tr><th scope="row">Next Hop</th>{paths.map(path => <td key={path.id}>{path.reachable ? 'Reachable' : 'Unreachable'}</td>)}</tr>
              {attributeRows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th>{paths.map((path, position) => {
                const previous = value(baseline[position]!)
                return <td key={path.id}>{value(path)}{previous !== value(path) &&
                  <small className="routing-previous-value">{th ? 'เดิม' : 'Previously'} {previous}</small>}</td>
              })}</tr>)}
            </tbody>
          </table>
        </section>
        <section className="panel routing-comparison policy-margin">
          <h2>{th ? 'เทียบก่อน / หลัง' : 'Before / After'}</h2>
          <div className="routing-comparison-values">
            <div><h3>{th ? 'ก่อนเปลี่ยน' : 'Baseline'}</h3><p>Best Path · {reference.winner?.id ?? '—'}</p><p>{reference.decidingRule}</p></div>
            <div><h3>{th ? 'สถานะปัจจุบัน' : 'Current'}</h3><p>Best Path · {winner?.id ?? '—'}</p><p>{result.decidingRule}</p><p>{installation}</p></div>
          </div>
        </section>
      </div>
      <div><LessonTrace key={scenario + ':' + apply + ':' + staticOverride} language={language} learning={learning} packet={packet} /></div>
    </div>
    <p className="workspace-note">{th ? 'Lab ใช้ BGP Path ที่เรียนรู้จากเพื่อนบ้านสองทางตามลำดับ Cisco ค่า MED เปรียบเทียบเมื่อ Neighbor AS เดียวกัน และใช้ IGP Cost หลังเงื่อนไขก่อนหน้าเสมอกัน' : 'Two received paths use selected Cisco best-path rules. MED is compared for the same neighboring AS, and IGP cost is considered after earlier rules tie.'}</p>
  </>
}


export function BgpLab({ language }: { language: Language }) {
  const [failover, setFailover] = useState(false)
  return <>
    <nav className="view-tabs routing-views" aria-label={language === 'th' ? 'หัวข้อ BGP' : 'BGP lessons'}>
      <button type="button" className={!failover ? 'active' : ''} aria-current={!failover ? 'page' : undefined} onClick={() => setFailover(false)}>
        {language === 'th' ? 'เทียบ BGP Attribute' : 'BGP Attributes'}
      </button>
      <button type="button" className={failover ? 'active' : ''} aria-current={failover ? 'page' : undefined} onClick={() => setFailover(true)}>BGP Failover</button>
    </nav>
    {failover ? <BgpFailoverLab language={language} /> : <BgpAttributeLab language={language} />}
  </>
}
