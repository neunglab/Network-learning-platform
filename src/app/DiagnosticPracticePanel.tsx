import { useState } from 'react'
import type { Language } from '../core/module-registry/translations'
import type { DiagnosticIncident, DiagnosticTool } from '../core/simulation/diagnostics'
import type { TechnicalReference } from '../core/topology/types'
import { Icon } from '../shared/Icon'
import { failureLabels } from './failure-labels'

export function DiagnosticPracticePanel({ incident, tools, references, language, revealed, onReveal }: {
  incident: DiagnosticIncident
  tools: readonly DiagnosticTool[]
  references: readonly TechnicalReference[]
  language: Language
  revealed: boolean
  onReveal(): void
}) {
  const [toolId, setToolId] = useState(incident.probes[0]!.toolId)
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set())
  const [guess, setGuess] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'retry' | null>(null)
  const text = failureLabels[language]
  const probe = incident.probes.find(entry => entry.toolId === toolId)!
  const tool = tools.find(entry => entry.id === toolId)!
  const reference = references.find(entry => entry.id === tool.referenceId)!
  const answer = incident.choices.find(choice => choice.id === incident.answerId)!

  function checkDiagnosis() {
    const correct = guess === incident.answerId
    setFeedback(correct ? 'correct' : 'retry')
    if (correct) onReveal()
  }

  return (
    <section className="panel failure-practice" aria-labelledby="failure-symptoms">
      <h3 id="failure-symptoms">{text.symptom}</h3>
      <p className="failure-symptom">{incident.symptom[language]}</p>
      <p>{text.readOnly}</p>

      <div className="failure-controls diagnosis-tool-controls">
        <label className="failure-field">
          {text.tool}
          <select value={toolId} onChange={event => setToolId(event.currentTarget.value)}>
            {incident.probes.map(entry => (
              <option key={entry.toolId} value={entry.toolId}>{tools.find(item => item.id === entry.toolId)!.name}</option>
            ))}
          </select>
        </label>
        <button className="action-button" disabled={checked.has(toolId)} onClick={() => setChecked(previous => new Set([...previous, toolId]))}>
          {text.runCheck}
        </button>
      </div>
      <dl className="diagnostic-evidence">
        <div>
          <dt>{text.lookFor}</dt>
          <dd>{probe.lookFor[language]}</dd>
        </div>
        {checked.has(toolId) && (
          <>
            <div className="diagnostic-result" aria-live="polite">
              <dt>{text.result}</dt>
              <dd>{probe.result[language]}</dd>
            </div>
            <div>
              <dt>{text.nextCheck}</dt>
              <dd>{probe.next[language]}</dd>
            </div>
          </>
        )}
      </dl>
      <a className="flow-reference diagnostic-reference" href={reference.url} target="_blank" rel="noreferrer">
        {reference.title} <Icon name="up-right" size={13} />
      </a>

      {revealed ? (
        <div className="failure-diagnosis diagnostic-answer" role="status">
          <h4>{text.confirmedCause}</h4>
          <p><strong>{answer.label[language]}</strong></p>
          <p>{incident.explanation[language]}</p>
          {feedback === 'correct' && <p>{incident.failureId ? text.correct : text.correctDiagnostic}</p>}
        </div>
      ) : (
        <>
          <div className="failure-controls failure-diagnosis">
            <label className="failure-field">
              {text.diagnosis}
              <select value={guess} onChange={event => {
                setGuess(event.currentTarget.value)
                setFeedback(null)
              }}>
                <option value="">{text.choose}</option>
                {incident.choices.map(choice => <option key={choice.id} value={choice.id}>{choice.label[language]}</option>)}
              </select>
            </label>
            <button className="action-button" disabled={!guess} onClick={checkDiagnosis}>{text.submit}</button>
            <button className="action-button" onClick={onReveal}>{text.reveal}</button>
          </div>
          {feedback === 'retry' && <p role="status">{text.retry}</p>}
        </>
      )}
    </section>
  )
}
