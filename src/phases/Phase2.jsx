import { useState } from 'react'
import Nova from '../components/Nova.jsx'
import { useGame } from '../game/GameContext.jsx'
import { sfx } from '../game/audio.js'

const CODE = '4192'

export default function Phase2() {
  const { grantXp, addError, completePhase, unlockAch, addClue, save } = useGame()
  const [pin, setPin] = useState('')
  const [msg, setMsg] = useState('Aguardando sequência…')
  const [open, setOpen] = useState(false)

  const press = (k) => {
    sfx.click()
    if (k === 'C') { setPin(''); return }
    if (k === 'OK') {
      if (pin === CODE) {
        sfx.ok()
        setOpen(true)
        setMsg('COFRE ABERTO — token RHEA-02:14')
        grantXp(60, 'Cofre aberto')
        addClue('vault')
        unlockAch('vault')
        if (!(save.phaseState.h2 > 0)) unlockAch('mind')
      } else {
        addError()
        setMsg('Sequência recusada. Os padrões do mural ainda valem.')
        setPin('')
      }
      return
    }
    if (pin.length < 6) setPin(pin + k)
  }

  return (
    <div className="screen">
      <div className="phase-layout">
        <div className="panel">
          <h2>SETOR 02 — COFRE</h2>
          <p className="muted mb">Um cofre de quatro dígitos. As pistas estão no ambiente, não no teclado.</p>
          <div className="board mb">
            <div className="clue-card"><strong>Relógio quebrado</strong><div className="muted">Ponteiro das horas preso no 4.</div></div>
            <div className="clue-card"><strong>Porta SEC</strong><div className="muted">Placa: “SETOR-1 — acesso único”.</div></div>
            <div className="clue-card"><strong>Câmera</strong><div className="muted">Etiqueta desgastada: CAM-9.</div></div>
            <div className="clue-card"><strong>Crachá no chão</strong><div className="muted">ID interno …-2. Sem nome.</div></div>
          </div>
          <div className="vault-display">{(pin || '••••').padEnd(4, '•').slice(0, 6)}</div>
          <div className="keypad mb">
            {['1','2','3','4','5','6','7','8','9','C','0','OK'].map((k) => (
              <button key={k} className="key" onClick={() => press(k)}>{k}</button>
            ))}
          </div>
          <p>{msg}</p>
          {open && (
            <button className="btn" style={{ marginTop: 12 }} onClick={() => completePhase(2)}>
              COLETAR TOKEN E SAIR
            </button>
          )}
        </div>
        <Nova phase={2} seed="Quatro objetos. Quatro dígitos. Ordem de leitura: relógio, porta, câmera, crachá — ou será?" />
      </div>
    </div>
  )
}
