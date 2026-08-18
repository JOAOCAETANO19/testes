import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { defaultSave, loadSave, persist, levelFromXp } from './save'
import { sfx, setVolumes, startAmbience, resumeAudio } from './audio'
import { ACHIEVEMENTS } from './achievements'

const Ctx = createContext(null)
export const useGame = () => useContext(Ctx)

export function GameProvider({ children }) {
  const [save, setSave] = useState(() => loadSave())
  const [toast, setToast] = useState(null)
  const [tick, setTick] = useState(0)
  const running = save.screen !== 'menu' && save.screen !== 'settings' && save.screen !== 'howto' && save.screen !== 'achievements' && !save.finished
  const last = useRef(Date.now())

  useEffect(() => { persist(save) }, [save])
  useEffect(() => {
    setVolumes(save.settings)
  }, [save.settings])

  useEffect(() => {
    const id = setInterval(() => {
      if (!running) { last.current = Date.now(); return }
      const now = Date.now()
      const dt = now - last.current
      last.current = now
      setSave((s) => ({ ...s, elapsedMs: s.elapsedMs + dt }))
      setTick((t) => t + 1)
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  const notify = (msg) => {
    setToast(msg)
    sfx.notify()
    setTimeout(() => setToast(null), 2800)
  }

  const patch = (fn) => setSave((s) => (typeof fn === 'function' ? fn(s) : { ...s, ...fn }))

  const grantXp = (amount, reason) => {
    setSave((s) => {
      const xp = s.xp + amount
      const before = levelFromXp(s.xp)
      const after = levelFromXp(xp)
      if (after.id > before.id) setTimeout(() => notify(`Nível ${after.id} — ${after.name}`), 200)
      return { ...s, xp, level: after.id }
    })
    if (reason) notify(`+${amount} XP · ${reason}`)
    else notify(`+${amount} XP`)
  }

  const unlockAch = (id) => {
    setSave((s) => {
      if (s.achievements.includes(id)) return s
      const a = ACHIEVEMENTS.find((x) => x.id === id)
      if (a) setTimeout(() => notify(`Conquista: ${a.name}`), 50)
      return { ...s, achievements: [...s.achievements, id] }
    })
  }

  const addError = () => {
    sfx.err()
    setSave((s) => ({ ...s, errors: s.errors + 1 }))
  }

  const addHint = () => setSave((s) => ({ ...s, hints: s.hints + 1 }))

  const addClue = (id) => {
    setSave((s) => (s.clues.includes(id) ? s : { ...s, clues: [...s.clues, id] }))
  }

  const completePhase = (n, extras = {}) => {
    sfx.unlock()
    setSave((s) => ({
      ...s,
      unlocked: Math.max(s.unlocked, n + 1),
      phase: n,
      screen: n >= 5 ? 'ending' : 'story',
      finished: n >= 5,
      optional: { ...s.optional, ...extras },
    }))
    grantXp(80, `Fase ${n} concluída`)
    if (n >= 5) unlockAch('guardian')
    if (extras.p1fast) unlockAch('speed')
  }

  const go = (screen, extra = {}) => {
    resumeAudio()
    startAmbience()
    sfx.click()
    setSave((s) => ({ ...s, screen, ...extra }))
  }

  const newGame = () => {
    resumeAudio()
    startAmbience()
    const fresh = defaultSave()
    fresh.screen = 'intro'
    fresh.settings = save.settings
    setSave(fresh)
  }

  const value = useMemo(
    () => ({
      save, tick, toast, patch, go, newGame, grantXp, unlockAch, addError, addHint, addClue, completePhase, notify,
      level: levelFromXp(save.xp),
    }),
    [save, tick, toast]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
