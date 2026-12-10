import { useState } from 'react'
import type { Language } from '../core/module-registry/translations'
import { failurePhases, failureStages, failureStageSnapshot, type FailureCase, type FailureLabDefinition, type FailurePhase } from '../core/simulation/failure'
import type { TechnicalReference } from '../core/topology/types'
import { FlowDiagram } from '../core/visualization/FlowDiagram'
import { Icon } from '../shared/Icon'
import { failureLabels } from './failure-labels'
import { PlaybackControls } from './PlaybackControls'
import { usePlayback } from './usePlayback'

export function FailureTimeline({ lab, fault, language, references }: {
  lab: FailureLabDefinition
  fault: FailureCase
  language: Language
  references: readonly TechnicalReference[]
}) {
  const [phase, setPhase] = useState<FailurePhase>('incoming')
  const [state, dispatch] = usePlayback(failureStages.length)
  const stage = failureStages[state.index]!
  const text = failureLabels[language]
  const checkpoint = fault.timeline[stage]
  const snapshot = failureStageSnapshot(lab, fault, phase, stage)
  const reference = references.find(entry => entry.id === fault.referenceId)!

  return (
    <section className="failure-timeline" data-stage={stage} aria-label={text.timeline}>
      <div className="panel failure-timeline-controls">
        <PlaybackControls language={language} state={state} dispatch={dispatch} stepCount={failureStages.length} label={text.timelinePlayback} />
        <nav className="flow-timeline" aria-label={text.timelineSteps}>
          {failureStages.map((item, index) => (
            <button key={item} aria-current={stage === item ? 'step' : undefined}
              onClick={() => dispatch({ type: 'seek', index })}>
              <span>{index + 1}</span> {text.stages[item]}
            </button>
          ))}
        </nav>
      </div>
      <div className="failure-charts">
        <section className="panel failure-visual" aria-label={text.paths}>
          <div className="failure-chart-toolbar">
            <div role="status" className="failure-stage-heading">
              <h3>{text.stages[stage]}</h3>
              <p>{checkpoint.summary[language]}</p>
            </div>
            <label className="failure-field">
              {text.diagramPhase}
              <select value={phase} onChange={event => {
                const next = event.currentTarget.value
                const match = failurePhases.find(item => item === next)
                if (match) setPhase(match)
              }}>
                {failurePhases.map(item => <option value={item} key={item}>{text.phases[item]}</option>)}
              </select>
            </label>
          </div>
          <FlowDiagram scenario={lab.diagram} transmissions={snapshot.transmissions} playing={state.playing}
            downNode={snapshot.downNode} recoveredNode={snapshot.recoveredNode} nodeCaptions={snapshot.nodeCaptions}
            uncertainRoutes={snapshot.uncertainRoutes} accessibleLabel={`${text.stages[stage]} · ${text.phases[phase]}`} />
          {(snapshot.downNode || snapshot.uncertainRoutes.length > 0) && (
            <div className="failure-legend">
              {snapshot.downNode && <span><i className="failure-down-mark" />{text.down}</span>}
              {snapshot.uncertainRoutes.length > 0 && <span><i className="failure-conditional-mark" />{text.conditional}</span>}
            </div>
          )}
        </section>
        <aside className="panel failure-impact failure-timeline-impact" aria-label={text.callImpacts}>
          <h3>{text.callImpacts}</h3>
          {failurePhases.map(item => (
            <div className="failure-result" data-phase={item} key={item}>
              <h4>{text.callStates[item]}</h4>
              <p>{checkpoint.callImpacts[item][language]}</p>
            </div>
          ))}
          <h4>{text.assumption}</h4>
          <p>{fault.assumption[language]}</p>
          <a className="flow-reference" href={reference.url} target="_blank" rel="noreferrer">{text.reference}<Icon name="up-right" size={13} /></a>
        </aside>
      </div>
      <p className="failure-timing">{text.timing}</p>
    </section>
  )
}
