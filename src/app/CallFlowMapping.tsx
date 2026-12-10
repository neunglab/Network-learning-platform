import type { Language, ScenarioCopy } from '../core/module-registry/translations'
import type { CallScenario } from '../core/simulation/scenario'
import { mapCallStep, type CallStepMapping, type DiagramHighlight } from '../core/topology/call-flow-mapping'
import type { TopologyGraph } from '../core/topology/graph'
import type { ViewId } from '../core/topology/types'
import { flowChannelLabels } from '../core/visualization/FlowDiagram'
import { Icon } from '../shared/Icon'
import { labels } from './language'
import { mappingLabels } from './mapping-labels'

export function CallFlowMapping({ scenario, graph, index, onChange, onOpenView, language, translated, expanded, onToggleFullscreen }: {
  scenario: CallScenario
  graph: TopologyGraph
  index: number
  onChange(index: number): void
  onOpenView(id: ViewId): void
  language: Language
  translated?: ScenarioCopy
  expanded: boolean
  onToggleFullscreen(): void
}) {
  const text = mappingLabels[language]
  const flow = labels[language].flow
  const step = scenario.steps[index]!
  const stepCopy = translated?.steps[step.id]
  const mapping = mapCallStep(scenario, step, graph)

  return (
    <section className="call-mapping" aria-labelledby="mapping-heading">
      <header className="panel mapping-header">
        <div><h2 id="mapping-heading">{text.heading}</h2><p>{text.intro}</p></div>
        <button className="action-button" data-fullscreen-toggle aria-pressed={expanded} onClick={onToggleFullscreen}>
          <Icon name={expanded ? 'collapse' : 'expand'} size={16} />
          {expanded ? flow.exitFullscreen : flow.enterFullscreen}
        </button>
      </header>

      <nav className="panel flow-timeline mapping-steps" aria-label={text.steps}>
        {scenario.steps.map((item, itemIndex) => (
          <button key={item.id} aria-current={index === itemIndex ? 'step' : undefined} onClick={() => onChange(itemIndex)}>
            <span>{itemIndex + 1}</span> {translated?.steps[item.id]?.title ?? item.title}
          </button>
        ))}
      </nav>

      <section className="panel mapping-current" aria-label={text.current}>
        <div role="status">
          <p className="mapping-step-number">{flow.step(index + 1, scenario.steps.length)}</p>
          <h3>{stepCopy?.title ?? step.title}</h3>
          <p>{stepCopy?.description ?? step.description}</p>
        </div>
        <div className="mapping-view-actions">
          <button className="action-button" onClick={() => onOpenView('logical')}><Icon name="diagram" size={16} />{text.viewLogical}</button>
          <button className="action-button" onClick={() => onOpenView('physical')}><Icon name="server" size={16} />{text.viewPhysical}</button>
        </div>
      </section>

      <div className="mapping-panels">
        <section className="panel mapping-panel" aria-labelledby="mapping-traffic">
          <h3 id="mapping-traffic">{text.traffic}</h3>
          <ul className="mapping-traffic-list">
            {mapping.traffic.map(({ transmission, route, from, to }) => (
              <li key={route.id} className={`flow-${route.channel}`}>
                <span className="flow-channel-label">{flowChannelLabels[route.channel]}</span>
                <strong>{from.node.title} {transmission.direction === 'both' ? '↔' : '→'} {to.node.title}</strong>
                <p>{stepCopy?.transmissions[route.id] ?? transmission.label}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel mapping-panel" aria-labelledby="mapping-placements">
          <h3 id="mapping-placements">{text.placement}</h3>
          <table className="mapping-table">
            <thead><tr><th scope="col">{text.participant}</th><th scope="col">{text.logical}</th><th scope="col">{text.physical}</th></tr></thead>
            <tbody>
              {mapping.participants.map(item => (
                <tr key={item.node.id}>
                  <th scope="row">{item.node.title}</th>
                  <td>{item.logical?.name ?? text.missingLogical}</td>
                  <td>
                    {item.vm && item.host ? <><strong>{item.vm.name}</strong><small>{item.host.name}</small></>
                      : item.external ? <span className="mapping-external">{text.external}</span>
                      : <span className="mapping-unavailable">{text.missingPhysical}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      <p className="workspace-note"><Icon name="info" size={16} />{text.synthetic}</p>
    </section>
  )
}

export function MappingTracePanel({ graph, mapping, trace, title, language, onBack }: {
  graph: TopologyGraph
  mapping: CallStepMapping
  trace: DiagramHighlight
  title: string
  language: Language
  onBack(): void
}) {
  const text = mappingLabels[language]
  const missing = mapping.participants.filter(item => !item.external && (!item.vm || !item.host))

  return (
    <aside className="panel mapping-trace" aria-labelledby="mapping-trace-title">
      <h2 id="mapping-trace-title">{text.trace}</h2>
      <p className="mapping-trace-title">{title}</p>
      <p>{text.traceHint}</p>
      {trace.objectIds.size > 0 && (
        <>
          <h3>{text.visible}</h3>
          <ul>{[...trace.objectIds].map(id => <li key={id}>{graph.getObject(id).name}</li>)}</ul>
        </>
      )}
      {missing.length > 0 && (
        <>
          <h3>{text.unplaced}</h3>
          <ul>{missing.map(item => <li key={item.node.id}>{item.node.title}</li>)}</ul>
        </>
      )}
      <button className="action-button" onClick={onBack}><Icon name="diagram" size={15} />{text.back}</button>
    </aside>
  )
}
