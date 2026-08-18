import { useState } from 'react'
import Nova from '../components/Nova.jsx'
import { useGame } from '../game/GameContext.jsx'
import { sfx } from '../game/audio.js'

const CLUES = [
  { id: 'c1', title: 'Crachá Rhea Voss', text: 'Nível SEC. Último check-in declarado: 21:40.' },
  { id: 'c2', title: 'Log oficial', text: 'Acesso ao núcleo: LAB-K7 às 03:01. Assinado automaticamente.' },
  { id: 'c3', title: 'Log cru SEC-04', text: 'auth ok 02:14 user=rvoss device=SEC-04' },
  { id: 'c4', title: 'Inventário', text: 'LAB-K7 foi descomissionado há 11 meses. Sem hardware ativo.' },
  { id: 'c5', title: 'Câmera corredor', text: 'Silhueta no setor 4, 02:12. Distintivo SEC visível.' },
]

const TRUTH = { who: 'rhea', when: '0214', device: 'sec04' }

export default function Phase4() {
  const { grantXp, addError, completePhase, unlockAch, addClue, save } = useGame()
  const { selected, setSelected } = usePair()
  const [form, setForm] = useState({ who: '', when: '', device: '' })
  const [ok, setOk] = useState(false)
  const [fb, setFb] = useState('')

  const submit = () => {
    if (form.who === TRUTH.who && form.when === TRUTH.when && form.device === TRUTH.device) {
      sfx.ok()
      setOk(true)
      setFb('Hipótese confirmada. O log oficial é a pista falsa.')
      grantXp(80, 'Caso fechado')
      addClue('case')
      if (selected.length >= 4) unlockAch('eagle')
      if (!(save.phaseState.h4 > 0)) unlockAch('mind')
    } else {
      addError()
      setFb('Inconsistência. LAB-K7 não existe mais — desconfie do relatório “oficial”.')
    }
  }

  return (
    <div className="screen">
      <div className="phase-layout">
        <div className="panel">
          <h2>SETOR 04 — INVESTIGAÇÃO</h2>
          <p className="muted mb">Relacione pistas. Monte quem / quando / dispositivo. Uma evidência é fabricada.</p>
          <div className="board mb">
            {CLUES.map((c) => (
              <button
                key={c.id}
                className={`clue-card ${selected.includes(c.id) ? 'selected' : ''}`}
                onClick={() => setSelected((s) => (s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id]))}
              >
                <strong>{c.title}</strong>
                <div className="muted">{c.text}</div>
              </button>
            ))}
          </div>
          <div className="row mb">
            <select value={form.who} onChange={(e) => setForm({ ...form, who: e.target.value })}>
              <option value="">Quem?</option>
              <option value="rhea">Rhea Voss</option>
              <option value="ana">Ana Costa</option>
              <option value="ghost">Conta de serviço</option>
            </select>
            <select value={form.when} onChange={(e) => setForm({ ...form, when: e.target.value })}>
              <option value="">Quando?</option>
              <option value="2140">21:40</option>
              <option value="0214">02:14</option>
              <option value="0301">03:01</option>
            </select>
            <select value={form.device} onChange={(e) => setForm({ ...form, device: e.target.value })}>
              <option value="">Dispositivo?</option>
              <option value="labk7">LAB-K7</option>
              <option value="sec04">SEC-04</option>
              <option value="mail">Estação de e-mail</option>
            </select>
          </div>
          <button className="btn" onClick={submit} disabled={ok}>FECHAR CASO</button>
          {fb && <p style={{ marginTop: 10 }}>{fb}</p>}
          {ok && <button className="btn" style={{ marginTop: 8 }} onClick={() => completePhase(4)}>IR AO NÚCLEO</button>}
        </div>
        <Nova phase={4} seed="Três eixos: identidade, tempo, máquina. O relatório bonito costuma ser o mentiroso." />
      </div>
    </div>
  )
}

function usePair() {
  const [selected, setSelected] = useState([])
  return { selected, setSelected }
}
