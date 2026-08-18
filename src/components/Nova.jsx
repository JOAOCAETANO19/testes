import { useState } from 'react'
import { useGame } from '../game/GameContext.jsx'
import { novaReply, hintFor } from '../game/nova.js'

export default function Nova({ phase, seed }) {
  const { addHint, unlockAch, save } = useGame()
  const [log, setLog] = useState(() => [
    seed || 'NOVA online. Canal seguro estabelecido. Posso orientar — sem entregar o núcleo de graça.',
  ])
  const [text, setText] = useState('')
  const used = save.phaseState[`hints${phase}`] || 0

  const say = (msg) => setLog((l) => [...l, msg])

  const send = () => {
    if (!text.trim()) return
    unlockAch('first')
    say('VOCÊ: ' + text)
    say(novaReply(text, phase))
    setText('')
  }

  const hint = () => {
    addHint()
    const next = used
    say(hintFor(phase, next))
    // persist hint index
    const { patch } = { patch: null }
    void patch
  }

  return (
    <aside className="panel nova nova-dock">
      <div className="nova-head">
        <div className="nova-orb" />
        <div>
          <strong>NOVA</strong>
          <div className="muted">assistente de recinto</div>
        </div>
      </div>
      <div className="nova-log">
        {log.map((m, i) => (
          <div key={i} className="nova-msg">{m}</div>
        ))}
      </div>
      <HintButton phase={phase} say={say} />
      <div className="nova-input-row">
        <input
          value={text}
          placeholder="falar com a NOVA…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button className="btn" onClick={send}>ENVIAR</button>
      </div>
    </aside>
  )
}

function HintButton({ phase, say }) {
  const { addHint, patch, save } = useGame()
  const used = save.phaseState[`h${phase}`] || 0
  return (
    <button
      className="btn ghost"
      style={{ marginTop: 8 }}
      onClick={() => {
        addHint()
        say('DICA ' + (used + 1) + ': ' + hintFor(phase, used))
        patch((s) => ({ ...s, phaseState: { ...s.phaseState, [`h${phase}`]: used + 1 } }))
      }}
    >
      PEDIR DICA ({used}/3)
    </button>
  )
}
