import { useEffect } from 'react'
import type { Language, ScenarioCopy } from '../core/module-registry/translations'
import { labels } from './language'
import { usePlayback } from './usePlayback'
import { PlaybackControls } from './PlaybackControls'
import type { CallScenario } from '../core/simulation/scenario'
import type { TechnicalReference } from '../core/topology/types'
import { FlowDiagram, flowChannelLabels } from '../core/visualization/FlowDiagram'
import { Icon } from '../shared/Icon'

export function CallFlow({ scenario, references, language, translated, expanded, onToggleFullscreen, onStepChange }: {
  scenario: CallScenario
  references: readonly TechnicalReference[]
  language: Language
  translated?: ScenarioCopy
  expanded: boolean
  onToggleFullscreen(): void
  onStepChange(index: number): void
}) {
  const [state, dispatch] = usePlayback(scenario.steps.length)
  const step = scenario.steps[state.index]!
  const stepCopy = translated?.steps[step.id]
  const text = labels[language].flow
  const fullscreenLabel = expanded ? text.exitFullscreen : text.enterFullscreen
  const reference = references.find(entry => entry.id === step.referenceId)!
  const routes = new Map(scenario.routes.map(route => [route.id, route]))
  const nodes = new Map(scenario.nodes.map(node => [node.id, node]))

  useEffect(() => { onStepChange(state.index) }, [onStepChange, state.index])

  return (
    <section className="call-flow" aria-labelledby="call-flow-title">
      <div className="flow-workspace">
        <div className="panel flow-panel">
          <header className="flow-header">
            <div>
              <h2 id="call-flow-title">{translated?.title ?? scenario.title}</h2>
              <p>{translated?.description ?? scenario.description}</p>
            </div>
            <button className="action-button flow-fullscreen" data-fullscreen-toggle aria-pressed={expanded}
              onClick={onToggleFullscreen} title={expanded ? `${fullscreenLabel} (Esc)` : fullscreenLabel}>
              <Icon name={expanded ? 'collapse' : 'expand'} size={16} /> {fullscreenLabel}
            </button>
          </header>
          <FlowDiagram scenario={scenario} transmissions={step.transmissions} accessibleLabel={`${text.diagram} · ${stepCopy?.title ?? step.title}`} playing={state.playing} />
          <PlaybackControls language={language} state={state} dispatch={dispatch} stepCount={scenario.steps.length} />
        </div>

        <aside className="panel flow-detail" aria-label={text.current}>
          <div role="status" className="flow-step-header">
            <p>{text.step(state.index + 1, scenario.steps.length)}</p>
            <h3>{stepCopy?.title ?? step.title}</h3>
          </div>
          <p className="flow-explanation">{stepCopy?.description ?? step.description}</p>
          <div className="flow-experience">
            <h4>{text.caller}</h4>
            <p>{stepCopy?.callerExperience ?? step.callerExperience}</p>
          </div>
          <ul className="flow-transmissions" aria-label={text.traffic}>
            {step.transmissions.map(transmission => {
              const route = routes.get(transmission.routeId)!
              const reversed = transmission.direction === 'reverse'
              const from = nodes.get(reversed ? route.to : route.from)!
              const to = nodes.get(reversed ? route.from : route.to)!
              return (
                <li key={route.id} className={`flow-${route.channel}`}>
                  <span className="flow-channel-label">{flowChannelLabels[route.channel]}</span>
                  <strong>{from.title} {transmission.direction === 'both' ? '↔' : '→'} {to.title}</strong>
                  <p>{stepCopy?.transmissions[route.id] ?? transmission.label}</p>
                </li>
              )
            })}
          </ul>
          <a className="flow-reference" href={reference.url} target="_blank" rel="noreferrer">{text.reference} <Icon name="up-right" size={13} /></a>
        </aside>
      </div>

      <nav className="panel flow-timeline" aria-label={text.steps}>
        {scenario.steps.map((item, index) => (
          <button key={item.id} aria-current={state.index === index ? 'step' : undefined}
            onClick={() => dispatch({ type: 'seek', index })}>
            <span>{index + 1}</span> {translated?.steps[item.id]?.title ?? item.title}
          </button>
        ))}
      </nav>
      <p className="workspace-note"><Icon name="info" size={16} />{translated?.scope ?? scenario.scope}</p>
    </section>
  )
}
