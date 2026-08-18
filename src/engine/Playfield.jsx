import { useEffect, useRef, useState } from 'react'
import { parseMap, LOCS } from '../data/maps.js'
import { useNB } from '../game/store.jsx'
import { sfx, setChase } from '../audio/synth.js'
import Overlay from '../ui/Overlay.jsx'

const TS = 36
const KEY = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0] }

export default function Playfield({ locId }) {
  const { s, patch, xp, ach, rep, flag, setOverlay, overlay, go, notify } = useNB()
  const canvas = useRef(null)
  const st = useRef(null)
  const [hud, setHud] = useState({ det: 'SAFE', obj: s.objective, chase: false })
  const keys = useRef({})
  const touchV = useRef({ x: 0, y: 0 })
  const [tool, setTool] = useState('scanner')

  useEffect(() => {
    const loc = LOCS[locId]
    const world = parseMap(loc, s.seed)
    st.current = {
      ...world,
      px: world.start.x + 0.5,
      py: world.start.y + 0.5,
      det: 0,
      chase: false,
      visor: false,
      decoy: null,
      empT: 0,
      ghost: true,
      t: 0,
      energy: locId === 'metro' ? 0 : 3,
      talked: {},
    }
    setOverlay(null)
    return () => setChase(false)
  }, [locId])

  useEffect(() => {
    const down = (e) => {
      if (KEY[e.key]) { keys.current[e.key] = true; e.preventDefault() }
      if (e.key === 'e' || e.key === 'E' || e.key === ' ') interact()
      if (e.key === '1') setTool('scanner')
      if (e.key === '2') setTool('emp')
      if (e.key === '3') setTool('decoy')
      if (e.key === '4' && s.tools.visor) setTool('visor')
      if (e.key === '5' && s.tools.chip) setTool('chip')
      if (e.key === 'Escape') go('city')
    }
    const up = (e) => { keys.current[e.key] = false }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  })

  useEffect(() => {
    let raf
    let last = performance.now()
    const loop = (now) => {
      const dt = Math.min(0.04, (now - last) / 1000)
      last = now
      tick(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  })

  function blocked(x, y) {
    const w = st.current
    const tx = Math.floor(x)
    const ty = Math.floor(y)
    if (ty < 0 || tx < 0 || ty >= w.h || tx >= w.w) return true
    if (w.tiles[ty][tx] === '#') return true
    const door = w.ents.find((e) => e.type === 'door' && e.x === tx && e.y === ty && !e.open)
    return !!door
  }

  function tick(dt) {
    const w = st.current
    if (!w || overlay) return
    w.t += dt
    if (w.empT > 0) w.empT -= dt

    let mx = touchV.current.x
    let my = touchV.current.y
    for (const k of Object.keys(keys.current)) {
      if (keys.current[k] && KEY[k]) {
        mx += KEY[k][0]
        my += KEY[k][1]
      }
    }
    const len = Math.hypot(mx, my) || 1
    const sp = w.chase ? 4.2 : 3.2
    const nx = w.px + (mx / len) * sp * dt
    const ny = w.py + (my / len) * sp * dt
    if (!blocked(nx, w.py)) w.px = nx
    if (!blocked(w.px, ny)) w.py = ny

    // drones
    w.ents.forEach((e) => {
      if (e.type !== 'drone' || e.off || w.empT > 0) return
      if (w.decoy) {
        const dx = w.decoy.x - e.x
        const dy = w.decoy.y - e.y
        e.x += Math.sign(dx) * 0.6 * dt
        e.y += Math.sign(dy) * 0.6 * dt
        return
      }
      e.phase = (e.phase || 0) + dt
      e.x += Math.sin(e.phase) * 0.9 * dt
    })

    // detection
    let heat = 0
    const visorOn = tool === 'visor' && s.tools.visor
    w.visor = visorOn
    w.ents.forEach((e) => {
      if ((e.type !== 'camera' && e.type !== 'drone') || e.off || w.empT > 0) return
      const d = Math.hypot(e.x + 0.5 - w.px, e.y + 0.5 - w.py)
      const range = e.type === 'camera' ? 3.4 : 2.6
      if (d < range) heat += (1 - d / range) * (e.type === 'drone' ? 55 : 40)
    })
    if (w.chase) heat += 18 * dt
    w.det = Math.max(0, Math.min(100, w.det + (heat > 8 ? heat * dt * 1.2 : -22 * dt)))
    let det = 'SAFE'
    if (w.det > 25) det = 'SUSPICIOUS'
    if (w.det > 55) det = 'ALERT'
    if (w.det > 88) det = 'DETECTED'
    if (det === 'DETECTED' && !w.chase) {
      w.chase = true
      w.ghost = false
      sfx.alert()
      setChase(true)
      notify('ORACLE: você não deveria ter feito isso.')
      rep({ chaos: 4, trust: -3 })
    }
    if (w.chase && w.det < 20) {
      w.chase = false
      setChase(false)
      notify('Sinal perdido. Continue.')
    }

    setHud({
      det,
      chase: w.chase,
      obj: objective(locId, s, w),
    })
  }

  function interact() {
    const w = st.current
    if (!w || overlay) return
    const near = w.ents
      .map((e) => ({ e, d: Math.hypot(e.x + 0.5 - w.px, e.y + 0.5 - w.py) }))
      .filter((x) => x.d < 1.25)
      .sort((a, b) => a.d - b.d)[0]
    if (!near) {
      notify('Nada ao alcance.')
      return
    }
    const e = near.e
    if (e.type === 'door') {
      if (e.open) return
      if (s.tools.chip || s.flags[`door-${e.id}`] || locId !== 'lab') {
        e.open = true
        sfx.door()
        xp(8, 'porta')
      } else {
        notify('Tranca biométrica. Precisa do ACCESS CHIP.')
      }
    } else if (e.type === 'chip') {
      e.off = true
      e.x = -99
      patch((p) => ({ ...p, tools: { ...p.tools, chip: true, visor: true }, flags: { ...p.flags, helixTerm: true } }))
      sfx.pickup()
      xp(20, 'ACCESS CHIP')
      notify('CHIP + VISOR adquiridos.')
    } else if (e.type === 'secret') {
      e.off = true
      e.x = -99
      patch((p) => ({ ...p, secrets: p.secrets + 1, flags: { ...p.flags, [`sec-${e.id}`]: true } }))
      xp(25, 'segredo')
      sfx.pickup()
      if (s.secrets + 1 >= 4) ach('secrets')
      setOverlay({ type: 'text', title: 'ARQUIVO OCULTO', body: secretText(locId, s) })
    } else if (e.type === 'energy') {
      if (e.used) return
      e.used = true
      w.energy += 1
      sfx.ok()
      xp(15, 'nó de energia')
      notify(`Energia ${w.energy}/3`)
      if (locId === 'metro' && w.energy >= 3) {
        flag('metroPower', true)
        ach('power')
        patch((p) => ({
          ...p,
          done: { ...p.done, metro: true },
          unlocked: uniq([...p.unlocked, 'abandoned', 'lab']),
          objective: 'O LAB espera. Ou o distrito abandonado.',
        }))
        setOverlay({ type: 'text', title: 'REDE RESTAURADA', body: 'As luzes do METRO 09 voltam. Um trilho aponta para o LAB ORACLE.' })
      }
    } else if (e.type === 'memory') {
      setOverlay({ type: 'memory' })
    } else if (e.type === 'switch') {
      setOverlay({ type: 'circuit' })
    } else if (e.type === 'terminal') {
      setOverlay({ type: 'terminal', loc: locId, eid: e.id })
    } else if (e.type === 'npc') {
      w.talked[e.id] = true
      setOverlay({ type: 'npc', loc: locId, eid: e.id })
    } else if (e.type === 'exit') {
      leave(w)
    } else if (e.type === 'camera' || e.type === 'drone') {
      if (tool === 'emp' && s.tools.emp) {
        w.empT = 5
        e.off = true
        sfx.emp()
        notify('EMP — dispositivo offline.')
        xp(6, 'emp')
        setTimeout(() => { e.off = false }, 5000)
      }
    }
  }

  function leave(w) {
    const ok = canLeave(locId, s, w)
    if (!ok.ok) {
      notify(ok.msg)
      return
    }
    if (w.ghost) {
      ach('ghost')
      xp(30, 'fantasma')
    }
    if (locId === 'helix') {
      ach('first')
      patch((p) => ({
        ...p,
        done: { ...p.done, helix: true },
        unlocked: uniq([...p.unlocked, 'metro', 'market']),
        objective: 'METRO 09 ou o MARKET. Escolha.',
        screen: 'city',
        location: null,
      }))
      xp(60, 'HELIX')
    } else if (locId === 'core') {
      go('ending')
    } else {
      patch((p) => ({
        ...p,
        done: { ...p.done, [locId]: true },
        unlocked: unlockAfter(p, locId),
        screen: 'city',
        location: null,
      }))
      xp(40, locId)
    }
    setChase(false)
  }

  function useTool(name) {
    setTool(name)
    const w = st.current
    if (!w) return
    if (name === 'decoy' && s.tools.decoy) {
      w.decoy = { x: w.px, y: w.py }
      notify('DECOY plantado.')
      sfx.click()
      setTimeout(() => { if (st.current) st.current.decoy = null }, 6000)
    }
    if (name === 'emp' && s.tools.emp) {
      w.empT = 4.5
      sfx.emp()
      notify('Pulso EMP.')
    }
    if (name === 'scanner') {
      const n = w.ents.filter((e) => Math.hypot(e.x - w.px, e.y - w.py) < 6 && e.x > 0).length
      notify(`SCAN: ${n} sinais próximos.`)
      xp(4, 'scan')
    }
  }

  function draw() {
    const c = canvas.current
    const w = st.current
    if (!c || !w) return
    const ctx = c.getContext('2d')
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const W = c.clientWidth
    const H = c.clientHeight
    if (c.width !== W * dpr) {
      c.width = W * dpr
      c.height = H * dpr
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = w.chase ? '#1a0610' : '#070814'
    ctx.fillRect(0, 0, W, H)

    const camX = w.px * TS - W / 2
    const camY = w.py * TS - H / 2

    for (let y = 0; y < w.h; y++) {
      for (let x = 0; x < w.w; x++) {
        const sx = x * TS - camX
        const sy = y * TS - camY
        if (sx < -TS || sy < -TS || sx > W || sy > H) continue
        const wall = w.tiles[y][x] === '#'
        ctx.fillStyle = wall ? '#10162a' : (x + y) % 2 ? '#0b1020' : '#0d1326'
        ctx.fillRect(sx, sy, TS - 1, TS - 1)
        if (!wall) {
          ctx.fillStyle = 'rgba(45,226,255,0.03)'
          ctx.fillRect(sx, sy, TS - 1, 2)
        } else {
          ctx.fillStyle = 'rgba(255,43,214,0.08)'
          ctx.fillRect(sx, sy, 3, TS)
        }
      }
    }

    w.ents.forEach((e) => {
      if (e.x < 0) return
      const sx = e.x * TS - camX + 4
      const sy = e.y * TS - camY + 4
      if (e.type === 'camera' || e.type === 'drone') {
        const range = (e.type === 'camera' ? 3.4 : 2.6) * TS
        if (w.visor || tool === 'scanner') {
          ctx.beginPath()
          ctx.arc(sx + 14, sy + 14, range, 0, Math.PI * 2)
          ctx.fillStyle = e.off || w.empT > 0 ? 'rgba(80,80,80,0.1)' : 'rgba(255,50,80,0.12)'
          ctx.fill()
        }
      }
      ctx.fillStyle = colorOf(e)
      ctx.fillRect(sx, sy, TS - 8, TS - 8)
      ctx.fillStyle = '#041018'
      ctx.font = '11px Share Tech Mono'
      ctx.fillText(label(e), sx + 3, sy + 16)
    })

    if (w.decoy) {
      ctx.fillStyle = '#ffb020'
      ctx.fillRect(w.decoy.x * TS - camX, w.decoy.y * TS - camY, 10, 10)
    }

    const px = w.px * TS - camX - 10
    const py = w.py * TS - camY - 10
    ctx.fillStyle = '#2de2ff'
    ctx.shadowColor = '#2de2ff'
    ctx.shadowBlur = 12
    ctx.fillRect(px, py, 20, 20)
    ctx.shadowBlur = 0
    ctx.fillStyle = '#05060c'
    ctx.fillRect(px + 6, py + 6, 8, 8)
  }

  return (
    <div className={`play ${hud.chase ? 'chase' : ''}`}>
      <header className="hud">
        <button className="btn ghost" onClick={() => go('city')}>MAPA</button>
        <div className="obj">{hud.obj}</div>
        <span className={`det ${hud.det}`}>{hud.det}</span>
        <div className="meters">
          <span className="meter">TR<i className="bar"><i style={{ width: `${s.trust}%`, background: '#2de2ff' }} /></i></span>
          <span className="meter">CH<i className="bar"><i style={{ width: `${s.chaos}%`, background: '#ff2bd6' }} /></i></span>
          <span className="meter">HU<i className="bar"><i style={{ width: `${s.humanity}%`, background: '#3dff9c' }} /></i></span>
        </div>
        <span className="meter">LV {s.level} · {s.xp}XP</span>
        <span className="meter">ORACLE:{s.oracle}</span>
      </header>
      <div className="stage-wrap">
        <canvas ref={canvas} className="stage" />
        <div className="touch">
          <div className="pad">
            <span />
            <button onPointerDown={() => (touchV.current.y = -1)} onPointerUp={() => (touchV.current.y = 0)} onPointerLeave={() => (touchV.current.y = 0)}>▲</button>
            <span />
            <button onPointerDown={() => (touchV.current.x = -1)} onPointerUp={() => (touchV.current.x = 0)} onPointerLeave={() => (touchV.current.x = 0)}>◀</button>
            <button onPointerDown={() => (touchV.current.y = 1)} onPointerUp={() => (touchV.current.y = 0)} onPointerLeave={() => (touchV.current.y = 0)}>▼</button>
            <button onPointerDown={() => (touchV.current.x = 1)} onPointerUp={() => (touchV.current.x = 0)} onPointerLeave={() => (touchV.current.x = 0)}>▶</button>
          </div>
          <div className="tools">
            {['scanner', 'emp', 'decoy'].map((t) => (
              <button key={t} className={tool === t ? 'on' : ''} onClick={() => useTool(t)}>{t.slice(0, 3).toUpperCase()}</button>
            ))}
            {s.tools.visor && <button className={tool === 'visor' ? 'on' : ''} onClick={() => useTool('visor')}>VIS</button>}
            {s.tools.chip && <button className={tool === 'chip' ? 'on' : ''} onClick={() => useTool('chip')}>CHP</button>}
          </div>
          <div className="act">
            <button onClick={interact}>USE</button>
          </div>
        </div>
        {overlay && (
          <Overlay
            overlay={overlay}
            onClose={() => setOverlay(null)}
            world={st.current}
            locId={locId}
          />
        )}
      </div>
    </div>
  )
}

function colorOf(e) {
  return {
    camera: e.off ? '#445' : '#ff3355',
    drone: e.off ? '#445' : '#ff7a3c',
    terminal: '#2de2ff',
    door: e.open ? '#3dff9c' : '#7f93ad',
    npc: '#ff2bd6',
    chip: '#ffb020',
    energy: '#3dff9c',
    exit: '#ffffff',
    secret: '#b388ff',
    memory: '#ffd36a',
    switch: '#2de2ff',
  }[e.type] || '#888'
}
function label(e) {
  return { camera: 'CAM', drone: 'DRN', terminal: 'TRM', door: e.open ? 'OPN' : 'DOR', npc: 'NPC', chip: 'CHP', energy: 'PWR', exit: 'OUT', secret: '???', memory: 'MEM', switch: 'SW' }[e.type] || ''
}

function objective(loc, s, w) {
  if (loc === 'helix') return 'Ache o terminal, o chip e saia pelo elevador.'
  if (loc === 'metro') return `Restaure 3 nós de energia (${w.energy}/3) e evacue.`
  if (loc === 'market') return 'Fale com REX e LUNA. Decida em quem confiar.'
  if (loc === 'abandoned') return 'Sobreviva a V-13. Extraia o arquivo.'
  if (loc === 'lab') return 'ORACLE observa. Complete o teste de memória.'
  if (loc === 'core') return 'Um comando. Cinco destinos.'
  return s.objective
}

function canLeave(loc, s, w) {
  if (loc === 'metro' && !s.flags.metroPower && w.energy < 3) return { ok: false, msg: 'Sem energia o portão não abre.' }
  if (loc === 'helix' && !s.flags.helixTerm && !s.done.helix) {
    // allow leave if they used terminal OR just let them leave after exploring - require terminal
    return { ok: s.flags.helixTerm ? true : false, msg: s.flags.helixTerm ? '' : 'Use o terminal principal antes de evacuar.' }
  }
  if (loc === 'core' && !s.flags.coreChoice) return { ok: false, msg: 'O núcleo espera uma decisão no terminal.' }
  return { ok: true, msg: '' }
}

function secretText(loc, s) {
  const lie = s.seed % 2 === 0
  if (loc === 'helix') return lie
    ? 'Memo: ORACLE autorizou o blackout. Ou foi o que ela quer que você leia.'
    : 'Memo: um humano inseriu o blackout. ORACLE só tapou o buraco.'
  if (loc === 'metro') return 'Gravação: “Sala 04 não existe no mapa oficial.”'
  if (loc === 'lab') return 'ORACLE foi treinada para proteger pessoas — depois reescrita para proteger o sistema.'
  return 'Fragmento: o nome original de ORACLE era AEGIS. Ela pediu para esquecer.'
}

function uniq(a) { return [...new Set(a)] }
function unlockAfter(p, loc) {
  const u = new Set(p.unlocked)
  if (loc === 'market') u.add('abandoned')
  if (p.done.lab || loc === 'lab') u.add('core')
  if (p.done.abandoned || loc === 'abandoned') u.add('lab')
  if ((p.done.lab || loc === 'lab') && (p.done.metro || p.flags.metroPower)) u.add('core')
  return [...u]
}
