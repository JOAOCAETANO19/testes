const KEY = 'cyber-escape-save-v1'

export const defaultSave = () => ({
  version: 1,
  startedAt: Date.now(),
  elapsedMs: 0,
  screen: 'menu',
  phase: 0,
  unlocked: 1,
  xp: 0,
  level: 1,
  errors: 0,
  hints: 0,
  clues: [],
  achievements: [],
  optional: {},
  settings: { music: 0.35, sfx: 0.55, muted: false, highContrast: false, reduceMotion: false },
  phaseState: {},
  finished: false,
  rank: null,
})

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultSave()
    return { ...defaultSave(), ...JSON.parse(raw) }
  } catch {
    return defaultSave()
  }
}

export function persist(save) {
  localStorage.setItem(KEY, JSON.stringify(save))
}

export function clearSave() {
  localStorage.removeItem(KEY)
}

export const LEVELS = [
  { id: 1, name: 'RECRUTA', need: 0 },
  { id: 2, name: 'ANALISTA', need: 120 },
  { id: 3, name: 'INVESTIGADOR', need: 280 },
  { id: 4, name: 'ESPECIALISTA', need: 480 },
  { id: 5, name: 'CYBER GUARDIAN', need: 720 },
]

export function levelFromXp(xp) {
  let lvl = LEVELS[0]
  for (const l of LEVELS) if (xp >= l.need) lvl = l
  const next = LEVELS.find((l) => l.need > xp)
  const prev = lvl.need
  const span = (next?.need ?? prev + 200) - prev
  return { ...lvl, nextNeed: next?.need ?? lvl.need, pct: Math.min(100, ((xp - prev) / span) * 100) }
}
