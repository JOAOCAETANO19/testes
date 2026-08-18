const TS = 40

export function tileSize() { return TS }

export function drawWorld(ctx, w, W, H, tool) {
  const shake = w.shake > 0 ? (Math.random() - 0.5) * w.shake : 0
  const camX = w.px * TS - W / 2 + shake
  const camY = w.py * TS - H / 2 + shake * 0.6

  const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * 0.75)
  g.addColorStop(0, w.chase ? '#2a0814' : '#0c1230')
  g.addColorStop(1, '#03040a')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  for (let y = 0; y < w.h; y++) {
    for (let x = 0; x < w.w; x++) {
      const sx = x * TS - camX
      const sy = y * TS - camY
      if (sx < -TS || sy < -TS || sx > W || sy > H) continue
      const wall = w.tiles[y][x] === '#'
      if (wall) {
        const hg = ctx.createLinearGradient(sx, sy, sx + TS, sy + TS)
        hg.addColorStop(0, '#1a2244')
        hg.addColorStop(1, '#0a1024')
        ctx.fillStyle = hg
        ctx.fillRect(sx, sy, TS, TS)
        ctx.fillStyle = 'rgba(255,45,180,0.35)'
        ctx.fillRect(sx, sy, 3, TS)
        ctx.fillStyle = 'rgba(45,226,255,0.12)'
        ctx.fillRect(sx + 4, sy + 4, TS - 8, 3)
      } else {
        ctx.fillStyle = (x + y) % 2 ? '#0a1228' : '#0d1630'
        ctx.fillRect(sx, sy, TS, TS)
        ctx.strokeStyle = 'rgba(45,226,255,0.06)'
        ctx.strokeRect(sx + 0.5, sy + 0.5, TS - 1, TS - 1)
        // wet shine
        ctx.fillStyle = `rgba(80,160,255,${0.03 + Math.sin(w.t * 2 + x) * 0.02})`
        ctx.fillRect(sx, sy + TS * 0.7, TS, 4)
      }
    }
  }

  // camera cones always visible (readable stealth)
  w.ents.forEach((e) => {
    if (e.x < 0) return
    if (e.type !== 'camera' && e.type !== 'drone') return
    const cx = e.x * TS - camX + TS / 2
    const cy = e.y * TS - camY + TS / 2
    const range = (e.type === 'camera' ? 3.5 : 2.7) * TS
    const ang = e.type === 'camera' ? (Math.sin(w.t * 0.7 + e.x) * 0.9 + Math.PI / 2) : w.t
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(e.type === 'drone' ? ang : 0)
    ctx.beginPath()
    if (e.type === 'camera') {
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, range, ang - 0.55, ang + 0.55)
      ctx.closePath()
    } else {
      ctx.arc(0, 0, range, 0, Math.PI * 2)
    }
    const dead = e.off || w.empT > 0
    ctx.fillStyle = dead ? 'rgba(80,90,110,0.12)' : w.chase ? 'rgba(255,40,70,0.22)' : 'rgba(255,60,90,0.14)'
    ctx.fill()
    ctx.restore()
  })

  w.ents.forEach((e) => {
    if (e.x < 0) return
    const sx = e.x * TS - camX
    const sy = e.y * TS - camY
    drawEnt(ctx, e, sx, sy, w)
  })

  if (w.decoy) {
    ctx.save()
    ctx.translate(w.decoy.x * TS - camX, w.decoy.y * TS - camY)
    ctx.fillStyle = '#ffb020'
    ctx.shadowColor = '#ffb020'
    ctx.shadowBlur = 16
    ctx.beginPath()
    ctx.arc(0, 0, 7 + Math.sin(w.t * 8) * 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // particles
  w.fx.forEach((p) => {
    ctx.globalAlpha = Math.max(0, p.life)
    ctx.fillStyle = p.c
    ctx.fillRect(p.x * TS - camX, p.y * TS - camY, 3, 3)
    ctx.globalAlpha = 1
  })

  // rain streaks
  ctx.strokeStyle = 'rgba(180,210,255,0.18)'
  ctx.lineWidth = 1
  for (let i = 0; i < 40; i++) {
    const rx = ((i * 97 + w.t * 220) % (W + 40)) - 20
    const ry = ((i * 53 + w.t * 380) % (H + 40)) - 20
    ctx.beginPath()
    ctx.moveTo(rx, ry)
    ctx.lineTo(rx - 4, ry + 16)
    ctx.stroke()
  }

  drawAgent(ctx, w.px * TS - camX, w.py * TS - camY, w)

  // interact hint
  const near = closest(w)
  if (near && near.d < 1.25) {
    const hx = near.e.x * TS - camX + TS / 2
    const hy = near.e.y * TS - camY - 8
    ctx.fillStyle = 'rgba(5,8,16,0.75)'
    ctx.fillRect(hx - 18, hy - 16, 36, 16)
    ctx.fillStyle = '#2de2ff'
    ctx.font = 'bold 11px Rajdhani'
    ctx.textAlign = 'center'
    ctx.fillText('E USE', hx, hy - 4)
  }

  // vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.72)
  vg.addColorStop(0, 'rgba(0,0,0,0)')
  vg.addColorStop(1, w.chase ? 'rgba(80,0,20,0.55)' : 'rgba(0,0,0,0.45)')
  ctx.fillStyle = vg
  ctx.fillRect(0, 0, W, H)

  drawMinimap(ctx, w, W)
}

function drawEnt(ctx, e, sx, sy, w) {
  const pulse = 0.5 + Math.sin(w.t * 4 + e.x) * 0.5
  ctx.save()
  ctx.translate(sx + TS / 2, sy + TS / 2)
  if (e.type === 'npc') {
    ctx.fillStyle = '#ff2bd6'
    ctx.shadowColor = '#ff2bd6'
    ctx.shadowBlur = 14
    round(ctx, -10, -12, 20, 24, 6)
    ctx.fill()
    ctx.fillStyle = '#1a0820'
    ctx.fillRect(-6, -6, 5, 5)
    ctx.fillRect(2, -6, 5, 5)
  } else if (e.type === 'terminal') {
    ctx.fillStyle = '#123'
    round(ctx, -14, -12, 28, 26, 4)
    ctx.fill()
    ctx.fillStyle = `rgba(45,226,255,${0.4 + pulse * 0.5})`
    ctx.fillRect(-10, -8, 20, 12)
    ctx.shadowColor = '#2de2ff'
    ctx.shadowBlur = 10
  } else if (e.type === 'energy') {
    ctx.fillStyle = e.used ? '#335' : '#3dff9c'
    ctx.shadowColor = e.used ? 'transparent' : '#3dff9c'
    ctx.shadowBlur = 18
    ctx.beginPath()
    ctx.arc(0, 0, 8 + pulse * 3, 0, Math.PI * 2)
    ctx.fill()
  } else if (e.type === 'chip' || e.type === 'secret') {
    ctx.rotate(w.t)
    ctx.fillStyle = e.type === 'chip' ? '#ffb020' : '#c77dff'
    ctx.shadowColor = ctx.fillStyle
    ctx.shadowBlur = 16
    ctx.fillRect(-7, -7, 14, 14)
  } else if (e.type === 'door') {
    ctx.fillStyle = e.open ? '#1a3' : '#4a5570'
    ctx.fillRect(-16, -6, 32, 12)
    if (!e.open) {
      ctx.fillStyle = '#2de2ff'
      ctx.fillRect(-3, -3, 6, 6)
    }
  } else if (e.type === 'exit') {
    ctx.strokeStyle = '#fff'
    ctx.shadowColor = '#2de2ff'
    ctx.shadowBlur = 12
    ctx.strokeRect(-12, -12, 24, 24)
    ctx.fillStyle = `rgba(255,255,255,${0.15 + pulse * 0.2})`
    ctx.fillRect(-12, -12, 24, 24)
  } else if (e.type === 'camera') {
    ctx.fillStyle = e.off ? '#556' : '#ff3355'
    ctx.shadowColor = e.off ? 'transparent' : '#ff3355'
    ctx.shadowBlur = 12
    ctx.fillRect(-8, -6, 16, 12)
  } else if (e.type === 'drone') {
    ctx.rotate(w.t * 2)
    ctx.fillStyle = e.off ? '#556' : '#ff7a3c'
    ctx.shadowColor = e.off ? 'transparent' : '#ff7a3c'
    ctx.shadowBlur = 14
    ctx.beginPath()
    ctx.moveTo(0, -10)
    ctx.lineTo(10, 8)
    ctx.lineTo(-10, 8)
    ctx.closePath()
    ctx.fill()
  } else {
    ctx.fillStyle = '#889'
    ctx.fillRect(-10, -10, 20, 20)
  }
  ctx.restore()
}

function drawAgent(ctx, x, y, w) {
  ctx.save()
  ctx.translate(x, y)
  ctx.shadowColor = w.chase ? '#ff3355' : '#2de2ff'
  ctx.shadowBlur = 18
  // body
  ctx.fillStyle = '#12182c'
  round(ctx, -9, -11, 18, 22, 5)
  ctx.fill()
  ctx.fillStyle = '#2de2ff'
  ctx.fillRect(-8, -4, 16, 5)
  ctx.fillStyle = '#0a0e18'
  ctx.fillRect(-5, -9, 4, 4)
  ctx.fillRect(1, -9, 4, 4)
  ctx.fillStyle = 'rgba(45,226,255,0.9)'
  ctx.fillRect(-6, -10, 12, 3)
  if (w.dashing) {
    ctx.globalAlpha = 0.35
    ctx.fillStyle = '#2de2ff'
    ctx.fillRect(-16, -8, 10, 14)
  }
  ctx.restore()
}

function drawMinimap(ctx, w, W) {
  const mw = 110
  const mh = (w.h / w.w) * mw
  const x0 = W - mw - 14
  const y0 = 12
  ctx.fillStyle = 'rgba(6,8,16,0.72)'
  ctx.fillRect(x0 - 4, y0 - 4, mw + 8, mh + 8)
  const sx = mw / w.w
  const sy = mh / w.h
  for (let y = 0; y < w.h; y++) {
    for (let x = 0; x < w.w; x++) {
      ctx.fillStyle = w.tiles[y][x] === '#' ? '#223' : '#152038'
      ctx.fillRect(x0 + x * sx, y0 + y * sy, sx, sy)
    }
  }
  w.ents.forEach((e) => {
    if (e.x < 0) return
    ctx.fillStyle = e.type === 'exit' ? '#fff' : e.type === 'camera' || e.type === 'drone' ? '#f35' : '#2de2ff'
    ctx.fillRect(x0 + e.x * sx, y0 + e.y * sy, 3, 3)
  })
  ctx.fillStyle = '#2de2ff'
  ctx.fillRect(x0 + w.px * sx - 2, y0 + w.py * sy - 2, 4, 4)
}

function round(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export function closest(w) {
  return w.ents
    .map((e) => ({ e, d: Math.hypot(e.x + 0.5 - w.px, e.y + 0.5 - w.py) }))
    .filter((x) => x.e.x > -1)
    .sort((a, b) => a.d - b.d)[0]
}

export function burst(w, x, y, c, n = 10) {
  for (let i = 0; i < n; i++) {
    w.fx.push({
      x, y,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      life: 1,
      c,
    })
  }
}
