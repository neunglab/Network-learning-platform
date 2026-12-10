/** Pure state transition boundary for deterministic educational scenarios. */
export interface SimulationContract<State, Event> {
  initialState(): State
  apply(state: Readonly<State>, event: Readonly<Event>): State
}
