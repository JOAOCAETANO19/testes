import { useGame } from '../game/GameContext.jsx'
import { ACHIEVEMENTS, computeRank } from '../game/achievements.js'
import { clearSave, defaultSave } from '../game/save.js'
import { setVolumes } from '../game/audio.js'

export function Intro() {
  const { go } = useGame()
  return (
    <div className="screen">
      <div className="panel" style={{ maxWidth: 640, margin: '40px auto' }}>
        <h2>TRANSMISSÃO INTERCEPTADA</h2>
        <p className="mb">O sistema foi comprometido. Você tem o turno da noite no recinto Nexora.</p>
        <p className="mb muted">
          Um analista júnior preso numa instalação virtual. Logs adulterados, um cofre trancado,
          cifras no backbone e alguém que não deveria ter acessado o núcleo.
        </p>
        <p className="mb">NOVA: “Não confie no primeiro sinal verde. Investigue.”</p>
        <button className="btn" onClick={() => go('map')}>ACEITAR MISSÃO</button>
      </div>
    </div>
  )
}

export function MapScreen() {
  const { save, go } = useGame()
  const nodes = [
    { id: 1, label: 'E-MAIL / PHISHING', screen: 'phase1' },
    { id: 2, label: 'COFRE DIGITAL', screen: 'phase2' },
    { id: 3, label: 'CRIPTOGRAFIA', screen: 'phase3' },
    { id: 4, label: 'INVESTIGAÇÃO', screen: 'phase4' },
    { id: 5, label: 'SISTEMA COMPROMETIDO', screen: 'phase5' },
  ]
  return (
    <div className="screen">
      <div className="map-wrap">
        <h2>MAPA DO RECINTO</h2>
        <p className="muted mb">Setores desbloqueiam em cadeia. Restaure o núcleo para escapar.</p>
        {nodes.map((n, i) => (
          <div key={n.id}>
            <button
              className={`map-node ${save.unlocked > n.id ? 'done' : ''}`}
              disabled={save.unlocked < n.id}
              onClick={() => go(n.screen, { phase: n.id })}
            >
              <span className="map-num">{String(n.id).padStart(2, '0')}</span>
              <span>
                <strong>{n.label}</strong>
                <div className="muted">{save.unlocked > n.id ? 'restaurado' : save.unlocked === n.id ? 'ativo' : 'bloqueado'}</div>
              </span>
            </button>
            {i < nodes.length - 1 && <div className="map-line" />}
          </div>
        ))}
        <button className="map-node" disabled={!save.finished} onClick={() => go('ending')}>
          <span className="map-num">OK</span>
          <span>ESCAPE</span>
        </button>
      </div>
    </div>
  )
}

export function Settings() {
  const { save, patch, go } = useGame()
  const st = save.settings
  const set = (k, v) => {
    const settings = { ...st, [k]: v }
    patch({ settings })
    setVolumes(settings)
  }
  return (
    <div className="screen">
      <div className="panel" style={{ maxWidth: 520, margin: '0 auto' }}>
        <h2>CONFIGURAÇÕES</h2>
        <p className="muted mb">Música</p>
        <input className="slider mb" type="range" min="0" max="1" step="0.05" value={st.music} onChange={(e) => set('music', +e.target.value)} />
        <p className="muted mb">Efeitos</p>
        <input className="slider mb" type="range" min="0" max="1" step="0.05" value={st.sfx} onChange={(e) => set('sfx', +e.target.value)} />
        <label className="mb" style={{ display: 'block' }}>
          <input type="checkbox" checked={st.muted} onChange={(e) => set('muted', e.target.checked)} /> Mudo
        </label>
        <label className="mb" style={{ display: 'block' }}>
          <input type="checkbox" checked={st.highContrast} onChange={(e) => set('highContrast', e.target.checked)} /> Alto contraste
        </label>
        <label className="mb" style={{ display: 'block' }}>
          <input type="checkbox" checked={st.reduceMotion} onChange={(e) => set('reduceMotion', e.target.checked)} /> Reduzir animações
        </label>
        <div className="row" style={{ marginTop: 16 }}>
          <button className="btn ghost" onClick={() => go('menu')}>VOLTAR</button>
          <button
            className="btn danger"
            onClick={() => {
              clearSave()
              patch(defaultSave())
              go('menu')
            }}
          >
            RESETAR PROGRESSO
          </button>
        </div>
      </div>
    </div>
  )
}

export function HowTo() {
  const { go } = useGame()
  return (
    <div className="screen">
      <div className="panel" style={{ maxWidth: 560, margin: '0 auto' }}>
        <h2>COMO JOGAR</h2>
        <p className="mb">Explore cada setor. Leia, cruze pistas, converse com a NOVA.</p>
        <p className="mb">Dicas são progressivas: vaga → específica → quase o caminho.</p>
        <p className="mb">XP sobe com descobertas. Erros ensinam — a NOVA explica o porquê.</p>
        <p className="muted mb">Tudo é simulado. Nenhum sistema real é acessado.</p>
        <button className="btn" onClick={() => go('menu')}>VOLTAR</button>
      </div>
    </div>
  )
}

export function Achievements() {
  const { save, go } = useGame()
  return (
    <div className="screen">
      <h2>CONQUISTAS</h2>
      <div className="ach-grid">
        {ACHIEVEMENTS.map((a) => (
          <div key={a.id} className={`ach ${save.achievements.includes(a.id) ? '' : 'locked'}`}>
            <strong>{a.name}</strong>
            <div className="muted">{a.desc}</div>
          </div>
        ))}
      </div>
      <button className="btn" style={{ marginTop: 16 }} onClick={() => go('menu')}>VOLTAR</button>
    </div>
  )
}

export function Story() {
  const { save, go } = useGame()
  const lines = {
    1: 'A caixa de entrada era a porta da frente. Alguém tentou a chave errada — de propósito.',
    2: 'O cofre abriu. Dentro: um token de sessão e um nome riscado. Rhea.',
    3: 'A cifra falava de um acesso às 02:14. Horário que o plantão jura estar vazio.',
    4: 'Rhea Voss. SEC-04. O relatório oficial mente sobre o laboratório K7.',
    5: 'O núcleo respira de novo. O lockdown cai. Você não está mais preso.',
  }
  return (
    <div className="screen">
      <div className="panel" style={{ maxWidth: 560, margin: '40px auto' }}>
        <h2>REGISTRO DE MISSÃO</h2>
        <p className="mb">{lines[save.phase] || 'Progresso gravado.'}</p>
        <button className="btn" onClick={() => go(save.finished ? 'ending' : 'map')}>CONTINUAR</button>
      </div>
    </div>
  )
}

export function Ending() {
  const { save, go, newGame } = useGame()
  const r = computeRank(save)
  return (
    <div className="screen ending">
      <div className="rank">{r.rank}</div>
      <h2>{r.label}</h2>
      <p className="muted mb">Pontuação {r.score}</p>
      <div className="panel mb">
        <p>Tempo: {Math.floor(save.elapsedMs / 60000)}m {Math.floor((save.elapsedMs / 1000) % 60)}s</p>
        <p>XP: {save.xp}</p>
        <p>Erros: {save.errors}</p>
        <p>Dicas: {save.hints}</p>
        <p>Pistas: {save.clues.length}</p>
        <p>Conquistas: {save.achievements.length}</p>
      </div>
      <p className="mb">O recinto abre. NOVA: “Bom trabalho, analista. O sistema é seu de novo.”</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn" onClick={() => go('menu')}>MENU</button>
        <button className="btn ghost" onClick={newGame}>NOVO JOGO</button>
      </div>
    </div>
  )
}
