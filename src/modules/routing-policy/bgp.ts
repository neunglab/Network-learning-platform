export type BgpPath = {
  id: 'A' | 'B'
  reachable: boolean
  weight: number
  localPref: number
  asPath: readonly number[]
  origin: 'IGP' | 'EGP' | 'Incomplete'
  med: number
  session: 'eBGP' | 'iBGP'
  igpCost: number
  routerId: number
}

const originPreference = { IGP: 0, EGP: 1, Incomplete: 2 }
const rules: readonly {
  id: string
  score: (path: BgpPath) => number
  applies?: (paths: readonly BgpPath[]) => boolean
}[] = [
  { id: 'Next Hop', score: path => path.reachable ? 1 : 0 },
  { id: 'Weight', score: path => path.weight },
  { id: 'Local Preference', score: path => path.localPref },
  { id: 'AS_PATH', score: path => -path.asPath.length },
  { id: 'Origin', score: path => -originPreference[path.origin] },
  { id: 'MED', score: path => -path.med, applies: paths => paths.every(path => path.asPath[0] === paths[0]?.asPath[0]) },
  { id: 'eBGP / iBGP', score: path => path.session === 'eBGP' ? 1 : 0 },
  { id: 'IGP Cost', score: path => -path.igpCost },
  { id: 'Router ID', score: path => -path.routerId },
]

const baseA: BgpPath = { id: 'A', reachable: true, weight: 0, localPref: 100, asPath: [64520],
  origin: 'IGP', med: 50, session: 'eBGP', igpCost: 10, routerId: 1 }
const baseB: BgpPath = { ...baseA, id: 'B', asPath: [64530, 64520], igpCost: 20, routerId: 2 }

export const bgpScenarios = [
  { id: 'local-pref', label: 'Local Preference', baseline: [baseA, baseB], change: { localPref: 200 } },
  { id: 'as-path', label: 'AS_PATH', baseline: [{ ...baseA, asPath: [64520, 64521] }, { ...baseB, asPath: [64530] }], change: { asPath: [64530, 64530, 64530] } },
  { id: 'next-hop', label: 'Next Hop Reachability', baseline: [baseA, baseB], changeA: { reachable: false } },
  { id: 'weight', label: 'Cisco Weight', baseline: [baseA, { ...baseB, localPref: 90 }], change: { weight: 200 } },
  { id: 'origin', label: 'Origin', baseline: [{ ...baseA, origin: 'EGP' }, { ...baseB, origin: 'Incomplete', asPath: [64530] }], change: { origin: 'IGP' } },
  { id: 'med', label: 'MED · Same Neighbor AS', baseline: [baseA, { ...baseB, asPath: [64520] }], change: { med: 20 } },
  { id: 'med-skip', label: 'MED · Different Neighbor AS', baseline: [baseA, { ...baseB, asPath: [64530] }], change: { med: 20 } },
  { id: 'session', label: 'eBGP vs iBGP', baseline: [{ ...baseA, session: 'iBGP' }, { ...baseB, session: 'iBGP', asPath: [64530] }], change: { session: 'eBGP' } },
  { id: 'igp', label: 'IGP Cost to Next Hop', baseline: [baseA, { ...baseB, asPath: [64530] }], change: { igpCost: 5 } },
] as const satisfies readonly {
  id: string; label: string; baseline: readonly [BgpPath, BgpPath]; changeA?: Partial<BgpPath>; change?: Partial<BgpPath>
}[]

export function evaluateBgp(paths: readonly BgpPath[]) {
  const steps: { rule: string; result: 'tie' | 'filtered' | 'skipped'; removed: BgpPath['id'][]; remaining: BgpPath['id'][] }[] = []
  let candidates = [...paths]
  for (const rule of rules) {
    if (rule.id !== 'Next Hop' && candidates.length <= 1) break
    const skip = !!rule.applies && !rule.applies(candidates)
    const score = rule.id === 'Next Hop' ? 1 : Math.max(...candidates.map(rule.score))
    const survivors = skip ? candidates : candidates.filter(path => rule.score(path) === score)
    const removed = candidates.filter(path => !survivors.includes(path)).map(path => path.id)
    steps.push({ rule: rule.id, result: skip ? 'skipped' : removed.length ? 'filtered' : 'tie',
      removed, remaining: survivors.map(path => path.id) })
    candidates = survivors
  }
  return { steps, winner: candidates[0], decidingRule: steps.slice().reverse().find(step => step.result === 'filtered')?.rule }
}

export function bgpExample(id: typeof bgpScenarios[number]['id'], apply: boolean): readonly BgpPath[] {
  const scenario = bgpScenarios.find(item => item.id === id)!
  const [a, b] = scenario.baseline
  if (!apply) return [a, b]
  return [{ ...a, ...('changeA' in scenario ? scenario.changeA : {}) },
    { ...b, ...('change' in scenario ? scenario.change : {}) }]
}
