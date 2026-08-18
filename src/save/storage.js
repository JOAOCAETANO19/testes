const KEY = 'neon-breach-v1'

export const defaultState = () => ({
  version: 1,
  screen: 'menu',
  location: null,
  xp: 0,
  level: 1,
  trust: 40,
  chaos: 10,
  humanity: 40,
  oracle: 'UNKNOWN',
  tools: { scanner: true, emp: true, decoy: true, visor: false, chip: false },
  unlocked: ['helix'],
  done: {},
  flags: {},
  secrets: 0,
  endings: [],
  achievements: [],
  settings: { music: 0.4, sfx: 0.55, muted: false },
  seed: Math.floor(Math.random() * 1e9),
  objective: 'Infiltre a HELIX TOWER.',
  run: null,
})

export function load() {
  try {
    return { ...defaultState(), ...JSON.parse(localStorage.getItem(KEY) || 'null') }
  } catch {
    return defaultState()
  }
}
export function persist(s) {
  localStorage.setItem(KEY, JSON.stringify(s))
}
export function wipe() {
  localStorage.removeItem(KEY)
}

export function levelOf(xp) {
  const t = [0, 80, 180, 320, 500, 720]
  let lv = 1
  for (let i = 0; i < t.length; i++) if (xp >= t[i]) lv = i + 1
  const need = t[lv] ?? t[t.length - 1] + 200
  const prev = t[lv - 1] ?? 0
  return { lv, need, pct: Math.min(100, ((xp - prev) / (need - prev)) * 100) }
}
