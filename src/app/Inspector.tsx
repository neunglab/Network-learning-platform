import { useRef } from 'react'
import type { Language, LearningCopy } from '../core/module-registry/translations'
import { labels } from './language'
import type { TopologyGraph, TopologySelection } from '../core/topology/graph'
import type { TopologyObject } from '../core/topology/types'
import { linkStyles } from '../core/visualization/linkStyles'
import { Icon } from '../shared/Icon'

const layerLabels: Record<TopologyObject['kind'], string> = {
  logical: 'Application role',
  deployment: 'Deployment instance',
  vm: 'Virtual machine',
  host: 'Physical host',
  endpoint: 'External endpoint',
  network: 'Network segment',
}

export function Inspector({ graph, selection, language, translated, onSelect, onClear }: {
  graph: TopologyGraph
  selection: TopologySelection
  language: Language
  translated?: LearningCopy
  onSelect(id: string): void
  onClear(): void
}) {
  const connectionsHeading = useRef<HTMLHeadingElement>(null)
  const object = selection.exact
  const component = object ? graph.components.get(object.component) : undefined
  const copy = component && (translated?.components[component.id] ?? component)
  const text = labels[language].inspector

  return (
    <aside className="inspector panel" aria-labelledby="inspector-title">
      <div className="inspector-heading">
        <div><Icon name="info" size={17} /><h2 id="inspector-title">{text.title}</h2></div>
        {object && <button className="icon-button" onClick={onClear} title={text.clear} aria-label={text.clear}><Icon name="close" size={16} /></button>}
      </div>
      {object && component && copy ? (
        <div className="inspector-content" key={object.id}>
          <div className="object-heading">
            <div className={`object-symbol tone-${component.accent}`}><Icon name={component.icon} size={22} /></div>
            <div className="object-title">
              <h3>{object.name}</h3>
              <div className="object-tags">
                <span>{layerLabels[object.kind]}</span>
                {object.side !== 'shared' && <span className={`side-tag side-${object.side}`}>Side {object.side}</span>}
              </div>
            </div>
          </div>
          {object.detail && <p className="object-full-name">{object.detail}</p>}
          {component.fullName !== object.name && component.fullName !== object.detail && <p className="object-full-name">{component.fullName}</p>}
          <p className="object-summary">{copy.description}</p>
          {selection.connections.length > 0 && (
            <button className="detail-jump" onClick={() => {
              connectionsHeading.current?.focus({ preventScroll: true })
              connectionsHeading.current?.scrollIntoView({ block: 'start' })
            }}><Icon name="link" size={13} /> {text.viewConnections} ({selection.connections.length})</button>
          )}

          <section className="detail-section">
            <h4>{text.responsibilities}</h4>
            <ul className="responsibilities">{copy.responsibilities.map(item => <li key={item}>{item}</li>)}</ul>
          </section>

          <section className="detail-section">
            <h4>{text.mapping}</h4>
            <p>{copy.deployment}</p>
            {selection.mapped.size > 1 && (
              <div className="mapping-list">
                {[...graph.ancestors(object.id), ...graph.descendants(object.id)].map(id => {
                  const relative = graph.getObject(id)
                  const definition = graph.components.get(relative.component)!
                  return (
                    <button key={id} onClick={() => onSelect(id)} className="mapping-item">
                      <Icon name={definition.icon} size={15} />
                      <span><span>{relative.name}</span><small>{layerLabels[relative.kind]}</small></span>
                      <Icon name="chevron" size={13} />
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          <section className="detail-section">
            <h4 ref={connectionsHeading} tabIndex={-1}>{text.connections} <span className="count">{selection.connections.length}</span></h4>
            {selection.connections.length === 0 && <p>{text.connectionsEmpty}</p>}
            <div className="relationship-list">
              {selection.connections.map(link => {
                const targets = [link.from, link.to].filter(id => id !== object.id)
                const reference = graph.references.get(link.reference)!
                return (
                  <article className="relationship" key={link.id}>
                    <div className="relationship-type"><i className={`relationship-mark link-${linkStyles[link.category]}`} />{link.category}</div>
                    <div className="relationship-targets">
                      {targets.map(id => <button key={id} onClick={() => onSelect(id)}>{graph.getObject(id).name}<Icon name="chevron" size={12} /></button>)}
                    </div>
                    <p>{translated?.connections[link.id] ?? link.description}</p>
                    {(link.network || link.protocol || link.example) && (
                      <div className="link-meta">{[link.protocol, link.network, link.example ? text.example : undefined].filter(Boolean).join(' · ')}</div>
                    )}
                    <a href={reference.url} target="_blank" rel="noreferrer">{text.reference} <Icon name="up-right" size={12} /></a>
                  </article>
                )
              })}
            </div>
          </section>

          <section className="detail-section"><h4>{text.redundancy}</h4><p>{copy.redundancy}</p></section>
          <section className="detail-section"><h4>{text.troubleshooting}</h4><p>{copy.troubleshooting}</p></section>

          <section className="detail-section">
            <h4>{text.references}</h4>
            <ul className="detail-references">
              {component.references.map(id => {
                const reference = graph.references.get(id)!
                return <li key={id}><a href={reference.url} target="_blank" rel="noreferrer">{reference.title}<Icon name="up-right" size={13} /></a></li>
              })}
            </ul>
          </section>
        </div>
      ) : (
        <div className="inspector-empty">
          <div className="object-symbol tone-violet"><Icon name="diagram" size={22} /></div>
          <h3>{text.select}</h3>
          <p>{text.selectHelp}</p>
        </div>
      )}
    </aside>
  )
}
