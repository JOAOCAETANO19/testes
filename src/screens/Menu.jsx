import { useGame } from '../game/GameContext.jsx'
import { resumeAudio, startAmbience } from '../game/audio.js'

export default function Menu() {
  const { save, go, newGame } = useGame()
  return (
    <div className="menu">
      <div className="menu-card">
        <div className="glitch-title">CYBER ESCAPE</div>
        <p className="subtitle">Think. Investigate. Escape.</p>
        <button
          className="menu-btn primary"
          disabled={save.xp === 0 && save.unlocked <= 1 && save.elapsedMs < 1500 && !save.phase}
          onClick={() => {
            resumeAudio(); startAmbience()
            go(save.finished ? 'ending' : 'map')
          }}
        >
          ▶ CONTINUAR
        </button>
        <button className="menu-btn" onClick={newGame}>▶ NOVO JOGO</button>
        <button className="menu-btn" onClick={() => go('achievements')}>🏆 CONQUISTAS</button>
        <button className="menu-btn" onClick={() => go('settings')}>⚙ CONFIGURAÇÕES</button>
        <button className="menu-btn" onClick={() => go('howto')}>❓ COMO JOGAR</button>
      </div>
    </div>
  )
}
