import { useGame } from '../game/GameContext.jsx'

function fmt(ms) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

export default function Hud() {
  const { save, level, go } = useGame()
  if (save.screen === 'menu' || save.screen === 'intro') return null
  return (
    <header className="hud-top">
      <div className="brand">CYBER ESCAPE</div>
      <div className="xp-wrap">
        <div className="xp-meta">
          <span>LV {level.id} {level.name}</span>
          <span>{save.xp} XP</span>
        </div>
        <div className="xp-bar"><div className="xp-fill" style={{ width: `${level.pct}%` }} /></div>
      </div>
      <div className="timer">{fmt(save.elapsedMs)}</div>
      <div className="hud-actions">
        <button className="icon-btn" onClick={() => go('map')}>MAPA</button>
        <button className="icon-btn" onClick={() => go('settings')}>CFG</button>
        <button className="icon-btn" onClick={() => go('menu')}>MENU</button>
      </div>
    </header>
  )
}
