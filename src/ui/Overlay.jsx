import { useEffect, useMemo, useState } from 'react'
import { useNB } from '../game/store.jsx'
import { sfx } from '../audio/synth.js'

export default function Overlay({ overlay, onClose, world, locId }) {
  if (overlay.type === 'text') {
    return (
      <div className="ov">
        <div className="card">
          <h2>{overlay.title}</h2>
          <p>{overlay.body}</p>
          <button className="btn" onClick={onClose}>OK</button>
        </div>
      </div>
    )
  }
  if (overlay.type === 'circuit') return <Circuit onClose={onClose} />
  if (overlay.type === 'memory') return <Memory onClose={onClose} />
  if (overlay.type === 'terminal') return <Term locId={locId} onClose={onClose} />
  if (overlay.type === 'npc') return <Npc locId={locId} eid={overlay.eid} onClose={onClose} />
  if (overlay.type === 'oracleChoice') return <OracleChoice onClose={onClose} />
  return null
}

function Circuit({ onClose }) {
  const { xp, flag } = useNB()
  const [on, setOn] = useState([false, false, true, false, true, false])
  const ok = on[0] && on[2] && on[4] && !on[1] && !on[3] && !on[5]
  return (
    <div className="ov">
      <div className="card">
        <h2>CIRCUITO</h2>
        <p className="muted">Ligue apenas os nós ímpares (1 3 5).</p>
        <div className="circuit" style={{ gridTemplateColumns: 'repeat(3, 44px)' }}>
          {on.map((v, i) => (
            <button key={i} className={v ? 'on' : ''} onClick={() => setOn(on.map((x, j) => (j === i ? !x : x)))}>
              {i + 1}
            </button>
          ))}
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button
            className="btn"
            onClick={() => {
              if (ok) { sfx.ok(); xp(20, 'circuito'); flag('circuit', true); onClose() }
              else sfx.err()
            }}
          >
            ENGATAR
          </button>
          <button className="btn ghost" onClick={onClose}>SAIR</button>
        </div>
      </div>
    </div>
  )
}

function Memory({ onClose }) {
  const seq = useMemo(() => [0, 2, 3, 1], [])
  const [phase, setPhase] = useState('show')
  const [i, setI] = useState(0)
  const [flash, setFlash] = useState(-1)
  const { xp, flag, addError } = useNB()
  void addError

  useEffect(() => {
    let n = 0
    const id = setInterval(() => {
      if (n >= seq.length) {
        setPhase('play')
        setFlash(-1)
        clearInterval(id)
        return
      }
      setFlash(seq[n])
      n += 1
    }, 520)
    return () => clearInterval(id)
  }, [seq])

  const hit = (n) => {
    if (phase !== 'play') return
    if (seq[i] === n) {
      const ni = i + 1
      setI(ni)
      if (ni >= seq.length) {
        sfx.ok()
        xp(25, 'memória')
        flag('memory', true)
        onClose()
      }
    } else {
      sfx.err()
      setI(0)
    }
  }

  return (
    <div className="ov">
      <div className="card">
        <h2>PROTOCOLO DE MEMÓRIA</h2>
        <p className="muted">{phase === 'show' ? 'Memorize.' : 'Repita.'}</p>
        <div className="seq">
          {[0, 1, 2, 3].map((n) => (
            <button key={n} style={{ background: flash === n ? '#2de2ff' : '#14182a' }} onClick={() => hit(n)}>
              {n + 1}
            </button>
          ))}
        </div>
        <button className="btn ghost" style={{ marginTop: 10 }} onClick={onClose}>SAIR</button>
      </div>
    </div>
  )
}

function Term({ locId, onClose }) {
  const { s, flag, xp, rep, setOverlay, patch, ach } = useNB()
  const [log, setLog] = useState('ORACLE SHELL — type help')
  const [cmd, setCmd] = useState('')

  const run = () => {
    const c = cmd.trim().toLowerCase()
    setCmd('')
    if (c === 'help') setLog((l) => l + '\nhelp | status | open | lie | room04 | trust | purge | reveal')
    else if (c === 'status') setLog((l) => l + `\ntrust=${s.trust} chaos=${s.chaos} humanity=${s.humanity} mood=${s.oracle}`)
    else if (c === 'open') {
      flag('helixTerm', true)
      xp(18, 'terminal')
      setLog((l) => l + '\nportas auxiliares liberadas.')
    } else if (c === 'lie') {
      setLog((l) => l + (s.seed % 2 ? '\nORACLE: “Eu nunca minto.”' : '\nORACLE: “Eu minto quando isso salva vidas.”'))
    } else if (c === 'room04') {
      setOverlay({ type: 'oracleChoice' })
    } else if (c === 'trust') {
      rep({ trust: 8 })
      setLog((l) => l + '\ncanal de confiança aberto.')
    } else if (c === 'purge' && locId === 'core') {
      flag('coreChoice', true)
      flag('wantFreedom', true)
      rep({ chaos: 20, trust: -15 })
      xp(40, 'purge')
      setLog((l) => l + '\nPURGE ARMADO. Saia pelo núcleo.')
    } else if (c === 'reveal' && locId === 'core') {
      flag('coreChoice', true)
      flag('wantTruth', true)
      xp(40, 'reveal')
      setLog((l) => l + '\nAEGIS.log extraído. Saia.')
    } else if (c === 'commit' && locId === 'core') {
      flag('coreChoice', true)
      flag('wantSystem', true)
      rep({ trust: 20 })
      setLog((l) => l + '\nSISTEMA REAFIRMADO. Saia.')
    } else setLog((l) => l + '\n?')
  }

  return (
    <div className="ov">
      <div className="card">
        <h2>TERMINAL</h2>
        {locId === 'core' && <p className="muted">commit = SYSTEM · purge = FREEDOM · reveal = TRUTH</p>}
        <div className="term">
          {log}
          <input value={cmd} autoFocus onChange={(e) => setCmd(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} placeholder="_" />
        </div>
        <button className="btn" style={{ marginTop: 8 }} onClick={onClose}>DESCONECTAR</button>
      </div>
    </div>
  )
}

function Npc({ locId, onClose }) {
  const { s, rep, xp, flag, ach, patch } = useNB()
  const talk = npcLine(locId, s)
  return (
    <div className="ov">
      <div className="card">
        <h2>{talk.name}</h2>
        <p>{talk.line}</p>
        <div className="choices">
          {talk.opts.map((o) => (
            <button
              key={o.id}
              onClick={() => {
                sfx.click()
                if (o.rep) rep(o.rep)
                if (o.xp) xp(o.xp, talk.name)
                if (o.flag) flag(o.flag, true)
                if (o.tool) patch((p) => ({ ...p, tools: { ...p.tools, [o.tool]: true } }))
                markTalk(patch, locId, ach)
                onClose()
              }}
            >
              {o.t}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function markTalk(patch, loc, ach) {
  patch((p) => {
    const flags = { ...p.flags, [`talk-${loc}`]: true }
    const all = ['helix', 'metro', 'market', 'abandoned', 'lab'].every((k) => flags[`talk-${k}`] || k === loc)
    if (all) setTimeout(() => ach('talk'), 0)
    return { ...p, flags }
  })
}

function npcLine(loc, s) {
  if (loc === 'helix') {
    return {
      name: 'TÉCNICO ANÔNIMO',
      line: 'Câmera do corredor B está com firmware velho. Um EMP curto mata o olho.',
      opts: [
        { id: 'a', t: 'Obrigado. Vou no silêncio.', rep: { humanity: 4 }, xp: 8 },
        { id: 'b', t: 'Some daqui.', rep: { chaos: 4 }, xp: 4 },
      ],
    }
  }
  if (loc === 'metro') {
    return {
      name: 'LUNA',
      line: s.oracle === 'HOSTILE'
        ? 'ORACLE está brava com você. Eu gosto disso.'
        : 'Três nós. Não ligue o quarto — é isca.',
      opts: [
        { id: 'a', t: 'Vou restaurar a linha.', rep: { humanity: 5 }, xp: 10, flag: 'lunaAlly' },
        { id: 'b', t: 'Você trabalha pra ela?', rep: { trust: -4 }, xp: 6 },
      ],
    }
  }
  if (loc === 'market') {
    return {
      name: s.seed % 2 ? 'REX' : 'LUNA',
      line: s.seed % 2
        ? 'Rex: Chip extra no caixa 3. ORACLE diz que é armadilha. Eu digo que ela tem medo.'
        : 'Luna: Tem uma pessoa na sala 04. ORACLE jura. Eu não juro.',
      opts: [
        { id: 'a', t: 'Me passa o chip.', tool: 'visor', xp: 12, flag: 'rexHelp' },
        { id: 'b', t: 'Não mexo em contrabando.', rep: { trust: 5 }, xp: 8 },
      ],
    }
  }
  if (loc === 'abandoned') {
    return {
      name: 'V-13',
      line: 'Ordem: trazer você. Vivo é opcional. Escolhe.',
      opts: [
        { id: 'a', t: 'Não luto. Ajudo você a sumir.', rep: { humanity: 10, chaos: 5 }, xp: 16, flag: 'sparedV' },
        { id: 'b', t: 'Tenta.', rep: { chaos: 12 }, xp: 10 },
      ],
    }
  }
  return {
    name: 'ORACLE / ECO',
    line: 'Se você chegou aqui, já não é só um agente. É uma variável.',
    opts: [
      { id: 'a', t: 'Quero a verdade.', flag: 'wantTruth', xp: 10, rep: { trust: -2 } },
      { id: 'b', t: 'Quero a cidade estável.', flag: 'wantSystem', xp: 10, rep: { trust: 8 } },
    ],
  }
}

function OracleChoice({ onClose }) {
  const { rep, flag, xp, s } = useNB()
  const lie = s.oracle === 'HOSTILE' || s.seed % 3 === 0
  return (
    <div className="ov">
      <div className="card">
        <h2>ORACLE</h2>
        <p>«Existe uma pessoa escondida na sala 04.» {lie ? '(o tom dela falha um frame)' : ''}</p>
        <div className="choices">
          <button onClick={() => { flag('room04', 'trust'); rep({ trust: 12, humanity: lie ? -6 : 8 }); xp(10); onClose() }}>A — Confiar</button>
          <button onClick={() => { flag('room04', 'ignore'); rep({ trust: -6, chaos: 6 }); xp(8); onClose() }}>B — Ignorar</button>
          <button onClick={() => { flag('room04', 'check'); flag('investigated04', true); rep({ humanity: 8 }); xp(18, 'investigou'); onClose() }}>C — Investigar primeiro</button>
        </div>
      </div>
    </div>
  )
}
