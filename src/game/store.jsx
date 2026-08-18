import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { defaultState, load, persist, levelOf } from '../save/storage.js'
import { setAudio, resumeAudio, startAmbience, sfx } from '../audio/synth.js'

const C = createContext(null)
export const useNB = () => useContext(C)

export const ACH = [
  { id: 'ghost', name: 'GHOST PROTOCOL', desc: 'Saia de um setor sem DETECÇÃO.' },
  { id: 'first', name: 'FIRST BREACH', desc: 'Complete HELIX TOWER.' },
  { id: 'power', name: 'LIGHTS UP', desc: 'Restaure a energia do METRO 09.' },
  { id: 'heart', name: 'HUMAN SIGNAL', desc: 'Humanity ≥ 70.' },
  { id: 'chaos', name: 'NO RULES', desc: 'Chaos ≥ 70.' },
  { id: 'end1', name: 'SYSTEM', desc: 'Final SYSTEM.' },
  { id: 'end2', name: 'FREEDOM', desc: 'Final FREEDOM.' },
  { id: 'end3', name: 'TRUTH', desc: 'Final TRUTH.' },
  { id: 'end4', name: 'BETRAYAL', desc: 'Final BETRAYAL.' },
  { id: 'end5', name: 'UNKNOWN', desc: 'Final secreto.' },
  { id: 'talk', name: 'VOICE IN THE WIRE', desc: 'Fale com todos os NPCs.' },
  { id: 'secrets', name: 'ARCHIVE RAT', desc: 'Ache 4 segredos.' },
]

export function Provider({ children }) {
  const [s, setS] = useState(() => load())
  const [toast, setToast] = useState(null)
  const [overlay, setOverlay] = useState(null)

  useEffect(() => persist(s), [s])
  useEffect(() => setAudio(s.settings), [s.settings])

  const notify = (m) => {
    setToast(m)
    setTimeout(() => setToast(null), 2400)
  }

  const patch = (fn) => setS((p) => (typeof fn === 'function' ? fn(p) : { ...p, ...fn }))

  const xp = (n, why) => {
    setS((p) => {
      const nx = p.xp + n
      const a = levelOf(p.xp)
      const b = levelOf(nx)
      if (b.lv > a.lv) setTimeout(() => notify(`LEVEL ${b.lv}`), 100)
      return { ...p, xp: nx, level: b.lv }
    })
    notify(`+${n} XP${why ? ' · ' + why : ''}`)
  }

  const ach = (id) => {
    setS((p) => {
      if (p.achievements.includes(id)) return p
      const a = ACH.find((x) => x.id === id)
      if (a) setTimeout(() => notify('◆ ' + a.name), 40)
      return { ...p, achievements: [...p.achievements, id] }
    })
  }

  const rep = (d) => {
    setS((p) => {
      const trust = clamp(p.trust + (d.trust || 0))
      const chaos = clamp(p.chaos + (d.chaos || 0))
      const humanity = clamp(p.humanity + (d.humanity || 0))
      let oracle = p.oracle
      if (trust >= 70) oracle = 'FRIENDLY'
      else if (chaos >= 65) oracle = 'HOSTILE'
      else if (trust <= 25) oracle = 'SUSPICIOUS'
      else oracle = 'UNKNOWN'
      const n = { ...p, trust, chaos, humanity, oracle }
      if (humanity >= 70) setTimeout(() => ach('heart'), 0)
      if (chaos >= 70) setTimeout(() => ach('chaos'), 0)
      return n
    })
  }

  const go = (screen, extra = {}) => {
    sfx.click()
    resumeAudio()
    startAmbience()
    setS((p) => ({ ...p, screen, ...extra }))
    setOverlay(null)
  }

  const newGame = () => {
    resumeAudio()
    startAmbience()
    const n = defaultState()
    n.screen = 'intro'
    n.settings = s.settings
    setS(n)
    setOverlay(null)
  }

  const flag = (k, v = true) => setS((p) => ({ ...p, flags: { ...p.flags, [k]: v } }))

  const value = useMemo(
    () => ({ s, toast, overlay, setOverlay, patch, go, newGame, xp, ach, rep, notify, flag, lv: levelOf(s.xp) }),
    [s, toast, overlay]
  )
  return <C.Provider value={value}>{children}</C.Provider>
}

function clamp(n) {
  return Math.max(0, Math.min(100, n))
}
