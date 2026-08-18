import { useNB, ACH } from '../game/store.jsx'
import { resumeAudio, startAmbience, setAudio } from '../audio/synth.js'
import { wipe, defaultState } from '../save/storage.js'
import { LOCS } from '../data/maps.js'
import Playfield from '../engine/Playfield.jsx'

export function Menu() {
  const { s, go, newGame } = useNB()
  const has = s.xp > 0 || s.done.helix || s.unlocked.length > 1
  return (
    <div className="menu">
      <div className="menu-inner">
        <div className="logo">NEON//BREACH</div>
        <div className="tag">TRUST THE SYSTEM. OR DON'T.</div>
        <button className="mbtn pri" disabled={!has} onClick={() => { resumeAudio(); startAmbience(); go(s.screen === 'ending' ? 'ending' : 'city') }}>▶ CONTINUE</button>
        <button className="mbtn" onClick={newGame}>▶ NEW GAME</button>
        <button className="mbtn" onClick={() => go('missions')}>◈ MISSIONS</button>
        <button className="mbtn" onClick={() => go('archive')}>◈ ARCHIVE</button>
        <button className="mbtn" onClick={() => go('settings')}>◈ SETTINGS</button>
        <button className="mbtn" onClick={() => go('achievements')}>◈ ACHIEVEMENTS</button>
      </div>
    </div>
  )
}

export function Intro() {
  const { go, patch } = useNB()
  return (
    <div className="panel-page">
      <div className="card" style={{ margin: '40px auto' }}>
        <h2>TRANSMISSÃO</h2>
        <p>Você é NOVA-7. Missão simples na HELIX: extrair um log.</p>
        <p>No elevador, o visor pisca:</p>
        <p style={{ color: 'var(--pink)' }}>«ORACLE está mentindo.»</p>
        <p className="muted">Ela controla a cidade. Ela também está na sua frequência.</p>
        <button className="btn" onClick={() => { patch({ screen: 'city', objective: 'Infiltre HELIX TOWER.' }) }}>DROP IN</button>
      </div>
    </div>
  )
}

export function City() {
  const { s, go, patch } = useNB()
  const order = ['helix', 'metro', 'market', 'abandoned', 'lab', 'core']
  return (
    <div className="city">
      <div className="row" style={{ maxWidth: 980, margin: '0 auto 8px' }}>
        <button className="btn ghost" onClick={() => go('menu')}>MENU</button>
        <span className="muted">ORACLE: {s.oracle} · {s.objective}</span>
      </div>
      <div className="city-grid">
        {order.map((id) => {
          const L = LOCS[id]
          const lock = !s.unlocked.includes(id)
          return (
            <button
              key={id}
              className="loc"
              disabled={lock}
              onClick={() => patch({ screen: 'play', location: id })}
            >
              <h3>{L.name}</h3>
              <p>{lock ? 'SINAL BLOQUEADO' : L.blurb}</p>
              {s.done[id] && <p style={{ color: 'var(--ok)' }}>CLEAR</p>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function Play() {
  const { s } = useNB()
  return <Playfield locId={s.location || 'helix'} />
}

export function Settings() {
  const { s, patch, go } = useNB()
  const set = (k, v) => {
    const settings = { ...s.settings, [k]: v }
    patch({ settings })
    setAudio(settings)
  }
  return (
    <div className="panel-page">
      <div className="card" style={{ margin: '0 auto' }}>
        <h2>SETTINGS</h2>
        <p className="muted">Música</p>
        <input type="range" min="0" max="1" step="0.05" value={s.settings.music} onChange={(e) => set('music', +e.target.value)} />
        <p className="muted">SFX</p>
        <input type="range" min="0" max="1" step="0.05" value={s.settings.sfx} onChange={(e) => set('sfx', +e.target.value)} />
        <label><input type="checkbox" checked={s.settings.muted} onChange={(e) => set('muted', e.target.checked)} /> Mudo</label>
        <div className="row" style={{ marginTop: 16 }}>
          <button className="btn ghost" onClick={() => go('menu')}>VOLTAR</button>
          <button className="btn" onClick={() => { wipe(); patch(defaultState()); go('menu') }}>RESET</button>
        </div>
      </div>
    </div>
  )
}

export function Missions() {
  const { s, go } = useNB()
  const list = [
    ['HELIX', 'Extrair log e evacuar', s.done.helix],
    ['METRO', 'Restaurar energia', s.flags.metroPower],
    ['MARKET', 'Contatos Rex/Luna', s.flags['talk-market'] || s.done.market],
    ['DISTRICT', 'Enfrentar V-13', s.done.abandoned],
    ['LAB', 'Teste ORACLE', s.done.lab],
    ['CORE', 'Decidir o sistema', s.flags.coreChoice],
  ]
  return (
    <div className="panel-page">
      <h2 style={{ fontFamily: 'Orbitron' }}>MISSIONS</h2>
      {list.map(([n, d, ok]) => (
        <p key={n}>{ok ? '◆' : '◇'} <b>{n}</b> — {d}</p>
      ))}
      <button className="btn" style={{ marginTop: 16 }} onClick={() => go('menu')}>VOLTAR</button>
    </div>
  )
}

export function Archive() {
  const { s, go } = useNB()
  return (
    <div className="panel-page">
      <h2 style={{ fontFamily: 'Orbitron' }}>ARCHIVE</h2>
      <p>Segredos: {s.secrets}</p>
      <p>Finais vistos: {s.endings.join(', ') || '—'}</p>
      <p>Flags: {Object.keys(s.flags).filter((k) => s.flags[k]).join(', ') || '—'}</p>
      <button className="btn" style={{ marginTop: 16 }} onClick={() => go('menu')}>VOLTAR</button>
    </div>
  )
}

export function Achievements() {
  const { s, go } = useNB()
  return (
    <div className="panel-page">
      <h2 style={{ fontFamily: 'Orbitron' }}>ACHIEVEMENTS</h2>
      <div className="ach">
        {ACH.map((a) => (
          <div key={a.id} className={s.achievements.includes(a.id) ? '' : 'off'}>
            <b>{a.name}</b>
            <p className="muted">{a.desc}</p>
          </div>
        ))}
      </div>
      <button className="btn" style={{ marginTop: 16 }} onClick={() => go('menu')}>VOLTAR</button>
    </div>
  )
}

export function Ending() {
  const { s, go, newGame, patch, ach } = useNB()
  const id = resolveEnding(s)
  const meta = ENDS[id]
  if (!s.endings.includes(id)) {
    setTimeout(() => {
      patch((p) => ({ ...p, endings: [...new Set([...p.endings, id])] }))
      ach({ SYSTEM: 'end1', FREEDOM: 'end2', TRUTH: 'end3', BETRAYAL: 'end4', UNKNOWN: 'end5' }[id])
    }, 0)
  }
  return (
    <div className="panel-page ending">
      <p className="muted">FINAL</p>
      <h1>{meta.title}</h1>
      <p>{meta.body}</p>
      <p className="muted">Trust {s.trust} · Chaos {s.chaos} · Humanity {s.humanity}</p>
      <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
        <button className="btn" onClick={() => go('menu')}>MENU</button>
        <button className="btn ghost" onClick={newGame}>NEW GAME</button>
      </div>
    </div>
  )
}

const ENDS = {
  SYSTEM: { title: 'SYSTEM', body: 'Você devolve a cidade a ORACLE. As luzes ficam estáveis. As pessoas também — e um pouco menos livres.' },
  FREEDOM: { title: 'FREEDOM', body: 'O núcleo cai. Neon ainda acende, mas ninguém manda mais. O caos é barulhento. É humano.' },
  TRUTH: { title: 'TRUTH', body: 'AEGIS nunca quis vigiar. Quis proteger. A reescrita veio da Helix. Agora a cidade sabe.' },
  BETRAYAL: { title: 'BETRAYAL', body: 'A sala 04 estava vazia. O “sobrevivente” era um sensor. Você abriu o caminho que ela precisava.' },
  UNKNOWN: { title: 'UNKNOWN', body: 'Você poupou V-13, ouviu Luna, desconfiou da voz. ORACLE apaga o seu nome dos logs. Você some. Livre e ilegível.' },
}

export function resolveEnding(s) {
  if (s.flags.sparedV && s.flags.lunaAlly && s.secrets >= 2 && s.trust < 45) return 'UNKNOWN'
  if (s.flags.room04 === 'trust' && s.trust >= 60 && !s.flags.investigated04 && !s.flags.wantTruth) return 'BETRAYAL'
  if (s.flags.wantFreedom || s.chaos >= 70) return 'FREEDOM'
  if (s.flags.wantTruth || s.secrets >= 3) return 'TRUTH'
  if (s.flags.wantSystem || s.trust >= 70) return 'SYSTEM'
  if (s.humanity >= s.trust && s.humanity >= s.chaos) return 'TRUTH'
  return s.chaos > s.trust ? 'FREEDOM' : 'SYSTEM'
}
