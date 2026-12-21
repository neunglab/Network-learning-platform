import { useState } from 'react'
import type { Language } from '../../core/module-registry/translations'
import { PlaybackControls } from '../../app/PlaybackControls'
import { usePlayback } from '../../app/usePlayback'
import { Icon } from '../../shared/Icon'
import { multiSiteText, stageLabel } from './content'
import { multiSiteReference } from './index'
import { multiSiteTrace } from './model'
import type { SiteFlow } from './model'
import { NetworkDiagram } from './NetworkDiagram'
import { multiSiteFabric } from './topology'
import type { View } from './topology'

export function MultiSiteLab({ language }: { language: Language }) {
  const thai = language === 'th'
  const [dciUp, setDciUp] = useState(true)
  const [flow, setFlow] = useState<SiteFlow>('cross')
  const [view, setView] = useState<View>('logical')
  const scenario = multiSiteTrace(flow, dciUp)
  const [playback, dispatch] = usePlayback(scenario.stages.length)
  const stage = scenario.stages[playback.index]!
  const flowLabel = { local: thai ? 'ภายใน Site A' : 'Within Site A', cross: thai ? 'ข้าม Site A → Site B' : 'Across Site A → Site B' }
  const viewLabel = view === 'logical' ? 'Logical View' : 'Physical View'
  const flowGroup = thai ? 'เลือก Traffic ที่จะไล่' : 'Traffic to trace'
  const compare = thai ? 'ผลต่อ Traffic เมื่อ DCI ล่ม' : 'Traffic impact of DCI loss'

  return <>
    <div className="panel routing-toolbar">
      <label>{thai ? 'สถานะ DCI' : 'DCI state'}
        <select value={dciUp ? 'up' : 'down'} onChange={event => {
          setDciUp(event.target.value === 'up')
          dispatch({ type: 'restart' })
        }}>
          <option value="up">DCI Up</option>
          <option value="down">DCI Down</option>
        </select>
      </label>
      <div className="routing-modes" role="group" aria-label={flowGroup}>
        {(['local', 'cross'] as const).map(item => <button key={item} className="action-button" type="button" aria-pressed={flow === item}
          onClick={() => { setFlow(item); dispatch({ type: 'restart' }) }}>{flowLabel[item]}</button>)}
      </div>
    </div>
    <nav className="view-tabs routing-views" aria-label={thai ? 'มุมมองแผนภาพ' : 'Diagram view'}>
      {(['logical', 'physical'] as const).map(item => <button type="button" key={item} className={view === item ? 'active' : ''}
        aria-current={view === item ? 'page' : undefined} onClick={() => setView(item)}>
        <Icon name={item === 'logical' ? 'diagram' : 'server'} size={17} />{item === 'logical' ? 'Logical View' : 'Physical View'}
      </button>)}
    </nav>
    <div className="routing-grid dc-multisite-grid">
      <section className="panel routing-diagram">
        <header><h2>{viewLabel}</h2><p>{view === 'logical' ? 'Site A · VNI 10010 ↔ BGW / DCI ↔ Site B · VNI 10010'
          : 'Host / ToR ↔ Routed Fabric ↔ Border Gateway'}</p></header>
        <div className="dc-multisite-scroll" tabIndex={0} role="region" aria-label={viewLabel + ' · Site A / Site B'}>
          <NetworkDiagram diagram={multiSiteFabric(view)} lesson="vxlan" view={view} stage={stage} title={'VXLAN EVPN Multi-Site · ' + viewLabel} />
        </div>
        <p className={'dc-plane-label dc-plane-' + stage.plane}>{stage.plane === 'control' ? 'EVPN · Control Plane' : 'VXLAN · Data Plane'}</p>
      </section>
      <section className="panel routing-trace" aria-label="Traffic Flow">
        <div role="status" className="routing-step">
          <p className="routing-step-count">{flowLabel[flow]} · {playback.index + 1} / {scenario.stages.length}</p>
          <h2>{stageLabel(stage.event, language)}</h2>
          <p>{multiSiteText(flow === 'cross', stage.event, language)}</p>
        </div>
        <PlaybackControls language={language} label="Multi-Site Traffic Flow" state={playback} dispatch={dispatch} stepCount={scenario.stages.length} />
        <ol className="routing-step-list" aria-label={thai ? 'ขั้นตอน Traffic Flow' : 'Traffic Flow steps'}>
          {scenario.stages.map((item, index) => <li key={item.event}><button type="button"
            aria-current={playback.index === index ? 'step' : undefined} onClick={() => dispatch({ type: 'seek', index })}>
            {index + 1}. {stageLabel(item.event, language)}
          </button></li>)}
        </ol>
      </section>
    </div>
    <section className="panel routing-table routing-details dc-site-compare" aria-label={compare}>
      <h2>{compare}</h2>
      <table>
        <thead><tr><th scope="col">{thai ? 'เส้นทาง' : 'Path'}</th>
          <th scope="col" className={dciUp ? 'routing-table-active' : undefined}>DCI Up</th>
          <th scope="col" className={!dciUp ? 'routing-table-active' : undefined}>DCI Down</th></tr></thead>
        <tbody>{(['local', 'cross'] as const).map(item => (
          <tr key={item} className={flow === item ? 'routing-table-active' : undefined}>
            <th scope="row">{item === 'local' ? 'Host A1 → Host A2' : 'Host A1 → Host B1'}<small>{flowLabel[item]}</small></th>
            {[true, false].map(up => {
              const delivered = multiSiteTrace(item, up).delivered
              return <td key={String(up)}><strong>{delivered ? thai ? 'ถึงปลายทาง' : 'Delivered'
                : thai ? 'หยุดที่ Leaf A1' : 'Stops at Leaf A1'}</strong></td>
            })}
          </tr>
        ))}</tbody>
      </table>
    </section>
    <p className="workspace-note"><Icon name="info" size={16} />{thai
      ? 'Lab ใช้ Border Gateway หนึ่งตัวต่อ Site และ DCI เส้นเดียว ผลเมื่อ DCI Down เป็นภาพหลัง EVPN Converge โดย Fabric ภายในยังปกติและไม่มีเส้นทางข้าม Site สำรอง'
      : 'This lab uses one Border Gateway per site and one DCI. DCI Down shows the converged result with healthy local fabrics and no alternate inter-site path.'}</p>
    <p className="dc-source"><a href={multiSiteReference} target="_blank" rel="noreferrer">Cisco · VXLAN EVPN Multi-Site</a></p>
  </>
}
