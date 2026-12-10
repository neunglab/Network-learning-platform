import type { SimulationContract } from './contract'

export interface PlaybackState {
  readonly index: number
  readonly playing: boolean
}

export type PlaybackEvent =
  | { type: 'play' | 'pause' | 'previous' | 'next' | 'restart' | 'tick' }
  | { type: 'seek'; index: number }

export const stepDurationMs = 3200

export function createPlayback(stepCount: number): SimulationContract<PlaybackState, PlaybackEvent> {
  const last = stepCount - 1
  const initialState = (): PlaybackState => ({ index: 0, playing: false })
  const seek = (index: number): PlaybackState => ({ index: Math.min(last, Math.max(0, index)), playing: false })

  return {
    initialState,
    apply(state, event) {
      switch (event.type) {
        case 'play':
          return last === 0 ? state : { index: state.index === last ? 0 : state.index, playing: true }
        case 'pause':
          return { ...state, playing: false }
        case 'previous':
          return seek(state.index - 1)
        case 'next':
          return seek(state.index + 1)
        case 'restart':
          return initialState()
        case 'seek':
          return seek(event.index)
        case 'tick': {
          if (!state.playing) return state
          const index = Math.min(state.index + 1, last)
          return { index, playing: index < last }
        }
      }
    },
  }
}
