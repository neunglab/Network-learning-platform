import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Language } from '../../core/module-registry/translations'
import { Icon } from '../../shared/Icon'
import { routingCopy } from './copy'

export type LessonStep = { title: string; body: ReactNode; path?: readonly string[] }

export function LessonTrace({ learning, packet, language }: {
  learning: readonly LessonStep[]; packet: readonly LessonStep[]; language: Language
}) {
  const [view, setView] = useState<'learning' | 'packet'>('learning')
  const [index, setIndex] = useState(0)
  const copy = routingCopy[language]
  const steps = view === 'learning' ? learning : packet
  const step = steps[index]!
  return <>
    <nav className="view-tabs routing-views" aria-label={copy.trace}>
      <button type="button" className={view === 'learning' ? 'active' : ''} aria-current={view === 'learning' ? 'page' : undefined}
        onClick={() => { setView('learning'); setIndex(0) }}><Icon name="network" size={17} />{copy.learning}</button>
      <button type="button" className={view === 'packet' ? 'active' : ''} aria-current={view === 'packet' ? 'page' : undefined}
        onClick={() => { setView('packet'); setIndex(0) }}><Icon name="route" size={17} />{copy.packet}</button>
    </nav>
    <section className="panel routing-trace guided-routing" aria-label={view === 'learning' ? copy.learning : copy.packet}>
      <div role="status" className="routing-step">
        <p className="routing-step-count">{index + 1} / {steps.length}</p>
        <h2>{step.title}</h2><div>{step.body}</div>
        {!!step.path?.length && <ol className="routing-hop-strip" aria-label={copy.packet}>
          {step.path.map((hop, position) => <li key={hop} aria-current={position === step.path!.length - 1 ? 'step' : undefined}>
            {position > 0 && <span aria-hidden="true">→</span>}<strong>{hop}</strong>
          </li>)}
        </ol>}
      </div>
      <div className="routing-step-controls">
        <button type="button" className="action-button" onClick={() => setIndex(index - 1)} disabled={index === 0}>{copy.previous}</button>
        <button type="button" className="action-button" onClick={() => setIndex(index + 1)} disabled={index === steps.length - 1}>{copy.next}</button>
        <button type="button" className="action-button" onClick={() => setIndex(0)} disabled={index === 0}><Icon name="restart" size={15} />{copy.restart}</button>
      </div>
      <ol className="routing-step-list" aria-label={copy.steps}>
        {steps.map(({ title }, position) => <li key={position}>
          <button type="button" aria-current={index === position ? 'step' : undefined} onClick={() => setIndex(position)}>{position + 1}. {title}</button>
        </li>)}
      </ol>
    </section>
  </>
}
