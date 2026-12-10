import { useEffect, useMemo, useReducer } from 'react'
import { createPlayback, stepDurationMs } from '../core/simulation/playback'

export function usePlayback(stepCount: number) {
  const playback = useMemo(() => createPlayback(stepCount), [stepCount])
  const [state, dispatch] = useReducer(playback.apply, undefined, playback.initialState)

  useEffect(() => {
    if (!state.playing) return
    const timer = window.setTimeout(() => dispatch({ type: 'tick' }), stepDurationMs)
    return () => window.clearTimeout(timer)
  }, [state])

  return [state, dispatch] as const
}
