import { useState } from 'react'
import type { Language } from '../core/module-registry/translations'
import { failurePhases, failureSnapshot, type FailureCase, type FailureLabDefinition, type FailurePhase } from '../core/simulation/failure'
import type { TechnicalReference } from '../core/topology/types'
import { FlowDiagram } from '../core/visualization/FlowDiagram'
import { Icon } from '../shared/Icon'
import { FailureTimeline } from './FailureTimeline'
import { DiagnosticPracticePanel } from './DiagnosticPracticePanel'
import { failureLabels } from './failure-labels'
import { labels } from './language'

function CheckList({ fault, language }: { fault: FailureCase; language: Language }) {
  return (
    <div className="failure-checks">
      {fault.checks.map(check => (
        <details key={check.id}>
          <summary>{check.label[language]}</summary>
          <p>{check.finding[language]}</p>
        </details>
      ))}
    </div>
  )
}

function Comparison({ lab, fault, language, references }: {
  lab: FailureLabDefinition
  fault: FailureCase
  language: Language
  references: readonly TechnicalReference[]
}) {
  const [phase, setPhase] = useState<FailurePhase>('incoming')
  const [faultActive, setFaultActive] = useState(true)
  const text = failureLabels[language]
  const impact = fault.impacts[phase]
  const snapshot = failureSnapshot(lab, fault, phase, faultActive)
  const reference = references.find(entry => entry.id === fault.referenceId)!

  return (
    <div className="failure-comparison">
      <div className="failure-charts">
        <section className="panel failure-visual" aria-label={text.paths}>
          <div className="failure-chart-toolbar">
            <label className="failure-field">
              {text.phase}
              <select value={phase} onChange={event => {
                const next = failurePhases.find(item => item === event.currentTarget.value)
                if (next) setPhase(next)
              }}>
                {failurePhases.map(item => <option value={item} key={item}>{text.phases[item]}</option>)}
              </select>
            </label>
            <div className="failure-switch" role="group" aria-label={text.view}>
              <button onClick={() => setFaultActive(false)} aria-pressed={!faultActive}>{text.normal}</button>
              <button onClick={() => setFaultActive(true)} aria-pressed={faultActive}>{text.fault}</button>
            </div>
          </div>
          <FlowDiagram scenario={lab.diagram} transmissions={snapshot.transmissions} playing={false}
            downNode={snapshot.downNode} uncertainRoutes={snapshot.uncertainRoutes}
            accessibleLabel={`${faultActive ? text.fault : text.normal} · ${text.phases[phase]}`} />
          {faultActive && (
            <div className="failure-legend">
              <span><i className="failure-down-mark" />{text.down}</span>
              {snapshot.uncertainRoutes.length > 0 && <span><i className="failure-conditional-mark" />{text.conditional}</span>}
            </div>
          )}
        </section>

        <aside className="panel failure-impact">
          <h3>{fault.title}</h3>
          <div className="failure-result">
            <h4>{text.normal}</h4>
            <p>{text.normalDetail[phase]}</p>
          </div>
          <div className="failure-result failure-result-fault">
            <h4>{text.outcome[impact.status]}</h4>
            <p>{impact.detail[language]}</p>
          </div>
          <h4>{text.assumption}</h4>
          <p>{fault.assumption[language]}</p>
          <a className="flow-reference" href={reference.url} target="_blank" rel="noreferrer">{text.reference}<Icon name="up-right" size={13} /></a>
        </aside>
      </div>
    </div>
  )
}

function FailureStudy({ lab, fault, language, references, startWithTimeline }: {
  lab: FailureLabDefinition
  fault: FailureCase
  language: Language
  references: readonly TechnicalReference[]
  startWithTimeline: boolean
}) {
  const [showTimeline, setShowTimeline] = useState(startWithTimeline)
  const text = failureLabels[language]

  return (
    <>
      <div className="failure-controls failure-switch" role="group" aria-label={text.lessonView}>
        <button onClick={() => setShowTimeline(false)} aria-pressed={!showTimeline}>{text.comparison}</button>
        <button onClick={() => setShowTimeline(true)} aria-pressed={showTimeline}>{text.timeline}</button>
      </div>
      {showTimeline ? (
        <FailureTimeline key={fault.id} lab={lab} fault={fault} language={language} references={references} />
      ) : (
        <Comparison lab={lab} fault={fault} language={language} references={references} />
      )}
    </>
  )
}

export function FailureLab({ lab, language, references, expanded, onToggleFullscreen }: {
  lab: FailureLabDefinition
  language: Language
  references: readonly TechnicalReference[]
  expanded: boolean
  onToggleFullscreen(): void
}) {
  const [mode, setMode] = useState<'compare' | 'practice'>('compare')
  const [caseId, setCaseId] = useState(lab.cases[0].id)
  const [incidentIndex, setIncidentIndex] = useState(() => Math.floor(Math.random() * lab.practice.incidents.length))
  const [revealed, setRevealed] = useState(false)
  const text = failureLabels[language]
  const fullscreen = labels[language].flow
  const fault = lab.cases.find(item => item.id === caseId)!
  const incident = lab.practice.incidents[incidentIndex]!
  const revealedFault = revealed ? lab.cases.find(item => item.id === incident.failureId) : undefined

  function selectIncident(index: number) {
    setIncidentIndex(index)
    setRevealed(false)
  }

  function newIncident() {
    const count = lab.practice.incidents.length
    const index = (incidentIndex + 1 + Math.floor(Math.random() * (count - 1))) % count
    selectIncident(index)
  }

  return (
    <section className="failure-lab" aria-labelledby="failure-title">
      <header className="panel failure-header">
        <div><h2 id="failure-title">{text.title}</h2><p>{text.intro}</p></div>
        <button className="action-button flow-fullscreen" data-fullscreen-toggle aria-pressed={expanded} onClick={onToggleFullscreen}>
          <Icon name={expanded ? 'collapse' : 'expand'} size={16} />{expanded ? fullscreen.exitFullscreen : fullscreen.enterFullscreen}
        </button>
      </header>
      <div className="failure-controls">
        <div className="failure-switch" role="group" aria-label={text.mode}>
          <button onClick={() => setMode('compare')} aria-pressed={mode === 'compare'}>{text.compare}</button>
          <button onClick={() => setMode('practice')} aria-pressed={mode === 'practice'}>{text.practice}</button>
        </div>
        {mode === 'compare' ? (
          <label className="failure-field">
            {text.case}
            <select value={caseId} onChange={event => setCaseId(event.currentTarget.value)}>
              {lab.cases.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
          </label>
        ) : (
          <>
            <label className="failure-field">
              {text.practiceCase}
              <select value={incidentIndex} onChange={event => selectIncident(event.currentTarget.selectedIndex)}>
                {lab.practice.incidents.map((item, index) => <option key={item.id} value={index}>{item.title[language]}</option>)}
              </select>
            </label>
            <button className="action-button" onClick={newIncident}>{text.another}</button>
          </>
        )}
      </div>
      {mode === 'practice' ? (
        <>
          <DiagnosticPracticePanel key={`incident-${incident.id}`} incident={incident} tools={lab.practice.tools} references={references}
            language={language} revealed={revealed} onReveal={() => setRevealed(true)} />
          {revealedFault && (
            <FailureStudy key={`study-${revealedFault.id}`} startWithTimeline lab={lab} fault={revealedFault} language={language} references={references} />
          )}
        </>
      ) : (
        <FailureStudy startWithTimeline={false} lab={lab} fault={fault} language={language} references={references} />
      )}
      {mode === 'compare' && (
        <section className="panel failure-check-panel">
          <h3>{text.diagnostic}</h3>
          <CheckList key={fault.id} fault={fault} language={language} />
        </section>
      )}
      <p className="failure-note"><Icon name="info" size={16} />{text.simulated}</p>
    </section>
  )
}
