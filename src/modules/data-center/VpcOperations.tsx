import { useState } from 'react'
import { NetworkDiagram } from './NetworkDiagram'
import type { Stage } from './model'
import { redundancy } from './topology'
import type { View } from './topology'
import { buildCopy, checkCopy, faultCopy } from './vpc-copy'
import { buildSnapshot, buildSteps, checkOutput, commands, decisiveCheck, faultSnapshot, faults, sampleFlow } from './vpc-operations'
import type { Command, Fault, Peer, Vlan } from './vpc-operations'
import './vpc-operations.css'

const guide = 'https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/105x/configuration/interfaces/cisco-nexus-9000-series-nx-os-interfaces-configuration-guide-release-105x/m_configuring_vpcs_9x.html'

function VlanSelect({ vlan, onChange }: { vlan: Vlan; onChange(vlan: Vlan): void }) {
  return <label>VLAN <select value={vlan} onChange={event => onChange(event.target.value === '10' ? 10 : 20)}>
    <option value={10}>VLAN 10</option><option value={20}>VLAN 20</option>
  </select></label>
}

function DiagramPanel({ stage, th, rolesReady = true }: { stage: Stage; th: boolean; rolesReady?: boolean }) {
  const [view, setView] = useState<View>('logical')
  const layout = redundancy('vpc', view)
  const diagram = rolesReady || view === 'physical' ? layout : {
    ...layout,
    nodes: layout.nodes.map(node => node.id === 'a' || node.id === 'b'
      ? { ...node, detail: th ? 'รอ Adjacency' : 'Roles pending' } : node),
  }
  return <section className="panel routing-diagram">
    <header className="vpc-figure-head">
      <nav className="view-tabs" aria-label={th ? 'มุมมองแผนภาพ' : 'Diagram view'}>
        {(['logical', 'physical'] as const).map(item => <button key={item} type="button"
          className={view === item ? 'active' : ''} aria-current={view === item ? 'page' : undefined}
          onClick={() => setView(item)}>{item === 'logical' ? 'Logical View' : 'Physical View'}</button>)}
      </nav>
    </header>
    <NetworkDiagram diagram={diagram} view={view} lesson="vpc" stage={stage}
      title={(view === 'logical' ? 'Logical' : 'Physical') + ' view · Nexus 9000 vPC'} />
    <p className={'dc-plane-label dc-plane-' + stage.plane}>
      {stage.plane === 'control' ? 'Control Plane' : 'Data Plane'}
    </p>
  </section>
}

function Build({ th }: { th: boolean }) {
  const [index, setIndex] = useState(0)
  const [vlan, setVlan] = useState<Vlan>(10)
  const locale = th ? 1 : 0
  const step = buildSteps[index]!
  const detail = buildCopy[step]
  const state = buildSnapshot(step)
  const traffic = step === 'ingress' || step === 'forward'
  const flow = sampleFlow(vlan)
  const stage: Stage = {
    event: 'healthy',
    plane: traffic ? 'data' : 'control',
    flows: (traffic ? flow.path.slice(0, step === 'ingress' ? 1 : 2)
      : step === 'keepalive' ? ['keepalive'] as const : step === 'discover' || step === 'consistency' ? ['peer'] as const : []).map(link => ({ link })),
    focus: traffic ? (step === 'ingress' ? flow.edge === 'A' ? 'a' : 'b' : 'destination') : undefined,
  }
  const phase = index < 4 ? 'Build' : index < 7 ? 'Init' : 'Traffic Flow'
  const nextStep = buildSteps[index + 1]
  const signal = (up: boolean) => up ? 'Up' : th ? 'ยังไม่พร้อม' : 'Pending'

  return <>
    <div className="routing-grid">
      <DiagramPanel stage={stage} th={th} rolesReady={state.adjacency} />
      <section className="panel routing-trace" aria-label={th ? 'Build และ Init ทีละขั้น' : 'Guided build and initialization'}>
        <div role="status" className="routing-step">
          <p className="routing-step-count">{phase} · {index + 1} / {buildSteps.length}</p>
          <h2>{detail.name[locale]}</h2><p>{detail.detail[locale]}</p>
          {detail.risk && <p><strong>{th ? 'จุดเสี่ยง' : 'Watch for'} · </strong>{detail.risk[locale]}</p>}
          {traffic && <p className="routing-step-route">VLAN {vlan} · Host A → N9K-{flow.edge}{step === 'forward' ? ' → Destination' : ''}</p>}
        </div>
        {traffic && <div className="vpc-controls"><VlanSelect vlan={vlan} onChange={setVlan} /></div>}
        <div className="routing-step-controls">
          <button type="button" className="action-button" disabled={index === 0}
            onClick={() => setIndex(index - 1)}>{th ? 'ก่อนหน้า' : 'Previous'}</button>
          {nextStep && <button type="button" className="action-button" onClick={() => setIndex(index + 1)}>
            {th ? 'ทำขั้นถัดไป' : 'Apply next step'}</button>}
          <button type="button" className="action-button" onClick={() => { setIndex(0); setVlan(10) }}>{th ? 'เริ่มใหม่' : 'Restart'}</button>
        </div>
        <ol className="routing-step-list" aria-label={th ? 'รายการขั้นตอน' : 'Build steps'}>
          {buildSteps.map((item, position) => <li key={item}><button type="button"
            disabled={position > index} aria-current={position === index ? 'step' : undefined}
            onClick={() => setIndex(position)}>{position + 1}. {buildCopy[item].name[locale]}</button></li>)}
        </ol>
      </section>
    </div>
    <section className="panel routing-table routing-details">
      <h2>{th ? 'สถานะที่ขั้นปัจจุบัน' : 'Current state'}</h2>
      <table><tbody>
        <tr><th scope="row">vPC Domain</th><td>10</td></tr>
        <tr><th scope="row">Peer-Keepalive</th><td>{signal(state.keepalive)}</td></tr>
        <tr><th scope="row">Peer-Link / Adjacency</th><td>{signal(state.peerLink)}</td></tr>
        <tr><th scope="row">Roles</th><td>{state.adjacency ? 'A Primary · B Secondary' : '—'}</td></tr>
        <tr><th scope="row">Consistency</th><td>{state.consistency ? 'Pass · VLAN 10,20' : '—'}</td></tr>
        <tr><th scope="row">Po10 / LACP</th><td>{signal(state.hostBundle)}</td></tr>
      </tbody></table>
    </section>
  </>
}

function FaultFlow({ fault, th }: { fault: Fault; th: boolean }) {
  const [vlan, setVlan] = useState<Vlan>(10)
  const [hop, setHop] = useState(0)
  const result = sampleFlow(vlan, fault)
  const state = faultSnapshot(fault, 'B')
  const stage: Stage = {
    event: 'healthy', plane: 'data',
    flows: result.path.slice(0, hop + 1).map(link => ({ link })),
    focus: result.edge ? (hop === 0 ? result.edge === 'A' ? 'a' : 'b' : 'destination') : 'source',
    down: fault === 'keepalive' ? ['keepalive', 'peer'] : fault === 'peer-link' ? ['peer'] : [],
    suspended: fault === 'peer-link' ? ['source-b'] : [],
  }
  return <div className="routing-grid routing-details">
    <DiagramPanel stage={stage} th={th} rolesReady={fault !== 'keepalive'} />
    <section className="panel routing-trace" aria-label="Traffic Flow">
      <h2>Traffic Flow</h2>
      <div className="vpc-controls"><VlanSelect vlan={vlan} onChange={value => { setVlan(value); setHop(0) }} /></div>
      <p role="status" className="routing-step-route">{result.result === 'delivered'
        ? 'Host A → N9K-' + result.edge + (hop === 1 ? ' → Destination' : '')
        : result.result === 'blocked'
          ? th ? 'VLAN 10 ถูก Suspend ในตัวอย่างนี้' : 'VLAN 10 is suspended in this example.'
          : th ? 'Po10 ยังไม่พร้อมส่ง Traffic ตอน Init' : 'Po10 is not ready to forward during bring-up.'}</p>
      {result.result === 'delivered' && <div className="routing-step-controls">
        <button className="action-button" type="button" disabled={!hop} onClick={() => setHop(0)}>{th ? 'ก่อนหน้า' : 'Previous'}</button>
        <button className="action-button" type="button" disabled={!!hop} onClick={() => setHop(1)}>{th ? 'ถัดไป' : 'Next'}</button>
      </div>}
      <table className="vpc-state"><tbody>
        <tr><th scope="row">Po10 · N9K-A</th><td>{faultSnapshot(fault, 'A').hostBundle ? 'Up' : 'Down'}</td></tr>
        <tr><th scope="row">Po10 · N9K-B</th><td>{state.hostBundle ? 'Up' : fault === 'peer-link' ? 'Suspended' : 'Down'}</td></tr>
        <tr><th scope="row">Active VLANs · N9K-A</th><td>{faultSnapshot(fault, 'A').vlans}</td></tr>
      </tbody></table>
    </section>
  </div>
}

function PracticeCase({ fault, th }: { fault: Fault; th: boolean }) {
  const [peer, setPeer] = useState<Peer>('A')
  const [command, setCommand] = useState<Command>('brief')
  const [checked, setChecked] = useState<{ peer: Peer; command: Command }>()
  const [guess, setGuess] = useState<Fault | ''>('')
  const [status, setStatus] = useState<'open' | 'wrong' | 'correct' | 'revealed'>('open')
  const locale = th ? 1 : 0
  const solved = status === 'correct' || status === 'revealed'

  return <>
    <div className="routing-grid">
      <section className="panel routing-trace">
        <h2>{th ? 'อาการที่พบ' : 'Reported symptom'}</h2>
        <p>{faultCopy[fault].symptom[locale]}</p>
        <div className="vpc-controls">
          <label>{th ? 'เลือกสาเหตุ' : 'Choose a cause'}
            <select value={guess} disabled={solved} onChange={event => {
              setGuess(faults.find(item => item === event.target.value) ?? '')
              if (!solved) setStatus('open')
            }}>
              <option value="">{th ? 'เลือกคำตอบ' : 'Select an answer'}</option>
              {faults.map(item => <option key={item} value={item}>{faultCopy[item].title[locale]}</option>)}
            </select>
          </label>
          <button className="action-button" type="button" disabled={!guess || solved}
            onClick={() => setStatus(guess === fault ? 'correct' : 'wrong')}>{th ? 'ตรวจคำตอบ' : 'Check answer'}</button>
          <button className="action-button" type="button" disabled={solved}
            onClick={() => setStatus('revealed')}>{th ? 'เฉลย' : 'Reveal cause'}</button>
        </div>
        <div aria-live="polite">
          {status === 'wrong' && <p>{th ? 'ลองเทียบ Peer-Link, Keepalive และ Active VLANs ก่อนตอบอีกครั้ง' : 'Compare peer-link, keepalive and active VLAN evidence, then try again.'}</p>}
          {solved && <><h3>{faultCopy[fault].title[locale]}</h3><p>{faultCopy[fault].explanation[locale]}</p>
            <p>{th ? 'คำสั่งที่ชี้สาเหตุชัดเจน' : 'Key check'} · <code>{commands[decisiveCheck[fault]]}</code></p></>}
        </div>
      </section>
      <section className="panel routing-trace" aria-label={th ? 'ผลตรวจจำลอง' : 'Simulated diagnostics'}>
        <h2>{th ? 'ตรวจด้วยคำสั่งจำลอง' : 'Simulated diagnostics'}</h2>
        <div className="vpc-controls">
          <label>Switch <select value={peer} onChange={event => setPeer(event.target.value === 'A' ? 'A' : 'B')}>
            <option value="A">N9K-A</option><option value="B">N9K-B</option>
          </select></label>
          <label>{th ? 'คำสั่ง' : 'Command'} <select value={command}
            onChange={event => setCommand(event.target.value as Command)}>
            {Object.entries(commands).map(([id, line]) => <option key={id} value={id}>{line}</option>)}
          </select></label>
          <button type="button" className="action-button" onClick={() => setChecked({ peer, command })}>
            {th ? 'รันคำสั่งตรวจ' : 'Run check'}</button>
        </div>
        <div aria-live="polite">
          {checked && <>
            <pre>{['N9K-' + checked.peer + '# ' + commands[checked.command], ...checkOutput(fault, checked.peer, checked.command)].join('\n')}</pre>
            <p>{checkCopy[checked.command][locale]}</p>
          </>}
        </div>
      </section>
    </div>
    {solved && <FaultFlow fault={fault} th={th} />}
  </>
}

export function VpcOperations({ th }: { th: boolean }) {
  const [mode, setMode] = useState<'build' | 'practice'>('build')
  const [fault, setFault] = useState<Fault>('keepalive')
  return <section className="vpc-operations">
    <nav className="view-tabs" aria-label={th ? 'โหมด Simulator' : 'Simulator mode'}>
      {(['build', 'practice'] as const).map(item => <button key={item} type="button"
        className={mode === item ? 'active' : ''} aria-current={mode === item ? 'page' : undefined}
        onClick={() => setMode(item)}>{item === 'build' ? 'Build → Init → Traffic Flow' : th ? 'ฝึก Troubleshooting' : 'Troubleshooting Practice'}</button>)}
    </nav>
    {mode === 'build' ? <Build th={th} /> : <>
      <div className="panel routing-toolbar"><label>{th ? 'เลือกโจทย์' : 'Practice case'}
        <select value={fault} onChange={event => {
          const next = faults.find(item => item === event.target.value)
          if (next) setFault(next)
        }}>
          {faults.map((item, index) => <option key={item} value={item}>{(th ? 'โจทย์ ' : 'Case ') + (index + 1)}</option>)}
        </select>
      </label></div>
      <PracticeCase key={fault} fault={fault} th={th} />
    </>}
    <p className="workspace-note">{th ? 'Lab สาธิต Known Unicast และใช้ผลคำสั่งแบบย่อ NX-OS 10.5(x) โดยไม่เชื่อมต่ออุปกรณ์จริง' : 'The lab uses known-unicast traffic and abbreviated NX-OS 10.5(x) command output on a simulated topology.'}</p>
    <p className="dc-source"><a href={guide} target="_blank" rel="noreferrer">Cisco · Configuring vPCs on NX-OS 10.5(x)</a></p>
  </section>
}
