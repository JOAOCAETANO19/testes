import { useState } from 'react'
import Nova from '../components/Nova.jsx'
import { useGame } from '../game/GameContext.jsx'
import { sfx } from '../game/audio.js'

export default function Phase5() {
  const { grantXp, addError, completePhase, unlockAch, addClue, save } = useGame()
  const [iso, setIso] = useState(false)
  const [fw, setFw] = useState(false)
  const [auth, setAuth] = useState(false)
  const [core, setCore] = useState(false)
  const [lines, setLines] = useState(['NEXORA CORE v7 — sessão degradada', 'digite help'])
  const [cmd, setCmd] = useState('')
  const [decision, setDecision] = useState(null)

  const log = (t) => setLines((l) => [...l, t])

  const run = () => {
    const c = cmd.trim().toLowerCase()
    setCmd('')
    log('> ' + c)
    if (c === 'help') {
      log('comandos: scan | isolate | patch | auth <token> | restore | status')
    } else if (c === 'scan') {
      log('segmentos: NET-A contaminado · FW-RULES drift · AUTH-NOVA offline · CORE locked')
      addClue('scan')
      grantXp(15, 'Scan')
    } else if (c === 'isolate') {
      setIso(true)
      sfx.ok()
      log('rede isolada. tráfego externo cortado.')
      grantXp(25, 'Isolamento')
    } else if (c === 'patch') {
      if (!iso) { addError(); log('recusado: isole a rede antes de patchar.'); return }
      setFw(true)
      sfx.ok()
      log('firewall restaurado (regras de emergência).')
      grantXp(25, 'Patch')
    } else if (c.startsWith('auth')) {
      if (!fw) { addError(); log('auth recusado: firewall instável.'); return }
      if (c.includes('nova-7') || c.includes('rhea-02:14') || c.includes('rhea')) {
        setAuth(true)
        sfx.unlock()
        log('handshake NOVA aceito.')
        grantXp(30, 'Auth')
      } else {
        addError()
        log('token inválido. tente o token do cofre ou NOVA-7.')
      }
    } else if (c === 'restore') {
      if (!auth) { addError(); log('núcleo recusa restore sem auth.'); return }
      setCore(true)
      sfx.unlock()
      log('NÚCLEO RESTAURADO. lockdown em queda.')
      grantXp(40, 'Restore')
      unlockAch('core')
      addClue('core')
    } else if (c === 'status') {
      log(`iso=${iso} fw=${fw} auth=${auth} core=${core}`)
    } else {
      log('comando desconhecido. help')
    }
  }

  const escape = (choice) => {
    setDecision(choice)
    if (!(save.phaseState.h5 > 0)) unlockAch('mind')
    if (save.errors === 0) unlockAch('zero')
    completePhase(5, { mercy: choice === 'report' })
  }

  return (
    <div className="screen">
      <div className="phase-layout">
        <div className="panel">
          <h2>SETOR 05 — SISTEMA COMPROMETIDO</h2>
          <p className="muted mb">Clímax. Isole, corrija, autentique, restaure. Depois decida o destino do acesso de Rhea.</p>
          <div className="sys-grid mb">
            <div className={`sys-mod ${iso ? 'open' : 'locked'}`}>Rede {iso ? 'isolada' : 'exposta'}</div>
            <div className={`sys-mod ${fw ? 'open' : 'locked'}`}>Firewall {fw ? 'ok' : 'drift'}</div>
            <div className={`sys-mod ${auth ? 'open' : 'locked'}`}>Auth {auth ? 'NOVA' : 'offline'}</div>
            <div className={`sys-mod ${core ? 'open' : 'locked'}`}>Núcleo {core ? 'seu' : 'trancado'}</div>
          </div>
          <div className="terminal">
            {lines.slice(-12).join('\n')}
            <input
              className="term-input"
              value={cmd}
              autoFocus
              placeholder="_"
              onChange={(e) => setCmd(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && run()}
            />
          </div>
          {core && !decision && (
            <div style={{ marginTop: 14 }}>
              <p className="mb">Sessão de Rhea ainda existe. O que você faz?</p>
              <div className="row">
                <button className="btn" onClick={() => escape('report')}>REGISTRAR E PRESERVAR EVIDÊNCIA</button>
                <button className="btn ghost" onClick={() => escape('wipe')}>APAGAR SESSÃO AGORA</button>
              </div>
            </div>
          )}
        </div>
        <Nova phase={5} seed="Ordem importa. Um núcleo assustado recusa atalhos. help é um comando, não uma rendição." />
      </div>
    </div>
  )
}
