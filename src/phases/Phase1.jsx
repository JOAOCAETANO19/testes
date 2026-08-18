import { useMemo, useState } from 'react'
import Nova from '../components/Nova.jsx'
import { useGame } from '../game/GameContext.jsx'
import { sfx } from '../game/audio.js'

const MAIL = [
  {
    id: 'm1',
    from: 'Ana Costa <ana.costa@nexora.inc>',
    subj: 'Standup adiado para 10:15',
    preview: 'Sala B, mesmo link interno.',
    body: `Oi — o standup passou para 10:15 na sala B.
Link interno: nexora.inc/meet/standup
Sem anexos. Qualquer coisa me chama no canal #ops.`,
    phishing: false,
    why: 'Domínio corporativo correto, tom casual, sem urgência financeira nem link suspeito.',
  },
  {
    id: 'm2',
    from: 'Nexora Payroll <payments@nex0ra-secure.net>',
    subj: 'URGENTE: confirme seu salário em 15 minutos',
    preview: 'Sua conta será bloqueada…',
    body: `Sua folha foi retida por “atividade irregular”.
Confirme AGORA ou o pagamento de hoje será cancelado.

Acesse: http://nex0ra-secure.net/login-pay
(observe o zero no nome e o domínio que não é .inc)

Anexo: payroll_reset.exe (bloqueado pelo simulador)`,
    phishing: true,
    why: 'Urgência artificial, domínio falso (nex0ra-secure.net), pedido de credencial e anexo executável.',
  },
  {
    id: 'm3',
    from: 'NOVA <nova@recinto.local>',
    subj: 'Canal de orientação ativo',
    preview: 'Estou isolada no segmento B.',
    body: `Não sou e-mail de RH.
Se alguém pedir sua senha do núcleo por aqui, ignore.
Pista: o atacante gosta de prazos curtos e zeros no lugar de “o”.`,
    phishing: false,
    why: 'Mensagem interna da assistente, sem links de captura.',
  },
  {
    id: 'm4',
    from: 'Facilities <ops@nexora.inc>',
    subj: 'Manutenção do gerador — 02:00',
    preview: 'Janela curta no setor 4.',
    body: `Manutenção programada 02:00–02:40 no setor 4.
Crachás SEC continuam válidos. Sem reset de senha nesta janela.`,
    phishing: false,
    why: 'Comunicado operacional sem pedido de dados. O horário depois vira pista, não é golpe.',
  },
]

export default function Phase1() {
  const { grantXp, addError, completePhase, unlockAch, addClue, save } = useGame()
  const [open, setOpen] = useState(MAIL[0].id)
  const [flagged, setFlagged] = useState({})
  const [seen, setSeen] = useState({ [MAIL[0].id]: true })
  const [explain, setExplain] = useState(null)
  const [done, setDone] = useState(false)
  const mail = MAIL.find((m) => m.id === open)
  const openedAll = useMemo(() => Object.keys(seen).length >= MAIL.length, [seen])

  const openMail = (id) => {
    setOpen(id)
    setSeen((s) => ({ ...s, [id]: true }))
    if (Object.keys({ ...seen, [id]: true }).length >= MAIL.length) unlockAch('curious')
  }

  const flag = () => {
    setFlagged((f) => ({ ...f, [mail.id]: !f[mail.id] }))
  }

  const submit = () => {
    const marks = MAIL.filter((m) => flagged[m.id])
    if (marks.length !== 1 || !marks[0].phishing) {
      addError()
      const extra = marks.find((m) => !m.phishing)
      setExplain(
        extra
          ? `“${extra.subj}” não é phishing. ${extra.why}`
          : 'Marque somente a mensagem realmente perigosa. Revise remetente e URL.'
      )
      return
    }
    sfx.ok()
    setDone(true)
    setExplain(marks[0].why)
    grantXp(50, 'Phishing identificado')
    addClue('phish')
    unlockAch('eagle')
    const noHint = !(save.phaseState.h1 > 0)
    if (noHint) unlockAch('mind')
  }

  return (
    <div className="screen">
      <div className="phase-layout">
        <div className="panel">
          <h2>SETOR 01 — CAIXA DE ENTRADA</h2>
          <p className="muted mb">Abra as mensagens, inspecione remetente e links. Marque o golpe e confirme.</p>
          <div className="mail-app">
            <div className="mail-list">
              {MAIL.map((m) => (
                <button key={m.id} className={`mail-item ${open === m.id ? 'active' : ''} ${flagged[m.id] ? 'flagged' : ''}`} onClick={() => openMail(m.id)}>
                  <div className="from">{m.from}</div>
                  <div className="subj">{m.subj}</div>
                </button>
              ))}
            </div>
            <div className="mail-body">
              <div className="from mb">{mail.from}</div>
              <h3 className="mb">{mail.subj}</h3>
              <p style={{ whiteSpace: 'pre-wrap' }} className="mb">{mail.body}</p>
              {mail.id === 'm2' && (
                <p className="muted mb">
                  Link inspecionado: <span className="link-fake">nex0ra-secure.net</span> ≠ nexora.inc
                </p>
              )}
              <div className="row">
                <button className="btn ghost" onClick={flag}>{flagged[mail.id] ? 'DESMARCAR' : 'MARCAR SUSPEITA'}</button>
                <button className="btn" onClick={submit} disabled={done}>CONFIRMAR ANÁLISE</button>
              </div>
              {explain && <p className="mb" style={{ marginTop: 12 }}>{explain}</p>}
              {done && (
                <button className="btn" style={{ marginTop: 10 }} onClick={() => completePhase(1, { p1fast: save.elapsedMs < 180000 })}>
                  AVANÇAR
                </button>
              )}
              {openedAll && <span className="badge ok" style={{ marginLeft: 8 }}>todas lidas</span>}
            </div>
          </div>
        </div>
        <Nova phase={1} seed="Quatro mensagens. Só uma quer a sua sessão. Não julgue pelo assunto." />
      </div>
    </div>
  )
}
