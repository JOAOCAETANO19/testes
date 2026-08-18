import { useMemo, useState } from 'react'
import Nova from '../components/Nova.jsx'
import { useGame } from '../game/GameContext.jsx'
import { sfx } from '../game/audio.js'

const CIPHER = 'DFHVVR DR QXFOHR DV 02:14'
const ANSWER = 'ACESSO AO NUCLEO AS 02:14'

function norm(s) {
  return s.toUpperCase().replace(/[ÁÀÃÂ]/g, 'A').replace(/[ÉÊ]/g, 'E').replace(/[Í]/g, 'I').replace(/[ÓÔÕ]/g, 'O').replace(/[Ú]/g, 'U').replace(/Ç/g, 'C').replace(/[^A-Z0-9:]/g, '')
}

export default function Phase3() {
  const { grantXp, addError, completePhase, unlockAch, addClue, save } = useGame()
  const [guess, setGuess] = useState('')
  const [shift, setShift] = useState({})
  const [ok, setOk] = useState(false)
  const [fb, setFb] = useState('')

  const preview = useMemo(() => {
    return CIPHER.split('').map((ch) => {
      if (ch < 'A' || ch > 'Z') return ch
      return shift[ch] || ch
    }).join('')
  }, [shift])

  const trySolve = () => {
    if (norm(guess) === norm(ANSWER) || norm(preview) === norm(ANSWER)) {
      sfx.ok()
      setOk(true)
      setFb('Mensagem restaurada. O núcleo foi tocado às 02:14.')
      grantXp(70, 'Cifra quebrada')
      addClue('cipher')
      unlockAch('crypto')
      if (!(save.phaseState.h3 > 0)) unlockAch('mind')
    } else {
      addError()
      setFb('Ainda não. LOG fragmentado: cipher=CAESAR meta=SHIFT-3')
    }
  }

  const letters = [...new Set(CIPHER.replace(/[^A-Z]/g, '').split(''))]

  return (
    <div className="screen">
      <div className="phase-layout">
        <div className="panel">
          <h2>SETOR 03 — CRIPTOGRAFIA</h2>
          <p className="muted mb">Interceptação em substituição. Mapeie letras ou traduza direto.</p>
          <div className="cipher-box mb">{CIPHER}</div>
          <p className="muted">Prévia com mapa:</p>
          <div className="cipher-box mb">{preview}</div>
          <div className="letter-map">
            {letters.map((L) => (
              <label key={L} style={{ textAlign: 'center', fontSize: 11 }}>
                {L}→
                <input
                  maxLength={1}
                  value={shift[L] || ''}
                  onChange={(e) => setShift({ ...shift, [L]: e.target.value.toUpperCase() })}
                />
              </label>
            ))}
          </div>
          <input
            className="mb"
            style={{ width: '100%', padding: 10, background: '#0a1118', border: '1px solid var(--panel-border)', borderRadius: 8 }}
            placeholder="tradução completa"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
          />
          <button className="btn" onClick={trySolve} disabled={ok}>DECIFRAR</button>
          {fb && <p className="mb" style={{ marginTop: 10 }}>{fb}</p>}
          {ok && <button className="btn" style={{ marginTop: 8 }} onClick={() => completePhase(3)}>ARQUIVAR LOG</button>}
        </div>
        <Nova phase={3} seed="Substituição clássica. O log técnico no rodapé do decodificador não é ruído." />
      </div>
    </div>
  )
}
