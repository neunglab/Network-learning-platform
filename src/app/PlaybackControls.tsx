import type { Language } from '../core/module-registry/translations'
import type { PlaybackEvent, PlaybackState } from '../core/simulation/playback'
import { Icon } from '../shared/Icon'
import { labels } from './language'

export function PlaybackControls({ language, state, dispatch, stepCount, label }: {
  language: Language
  state: PlaybackState
  dispatch(event: PlaybackEvent): void
  stepCount: number
  label?: string
}) {
  const text = labels[language].flow

  return (
    <div className="flow-controls" role="group" aria-label={label ?? text.playback}>
      <button className="action-button" onClick={() => dispatch({ type: 'play' })} disabled={state.playing}><Icon name="play" size={15} /> {text.play}</button>
      <button onClick={() => dispatch({ type: 'pause' })} disabled={!state.playing}><Icon name="stop" size={15} /> {text.stop}</button>
      <button onClick={() => dispatch({ type: 'previous' })} disabled={state.index === 0}><Icon className="flow-previous" name="chevron" size={15} /> {text.previous}</button>
      <button onClick={() => dispatch({ type: 'next' })} disabled={state.index === stepCount - 1}>{text.next} <Icon name="chevron" size={15} /></button>
      <button onClick={() => dispatch({ type: 'restart' })}><Icon name="restart" size={15} /> {text.restart}</button>
    </div>
  )
}
