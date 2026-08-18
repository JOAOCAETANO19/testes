let ctx, amb, ambGain, chaseOsc
const S = { music: 0.4, sfx: 0.55, muted: false }

export function setAudio(p) {
  Object.assign(S, p)
  if (ambGain) ambGain.gain.value = S.muted ? 0 : S.music * 0.035
}

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}
export function resumeAudio() { try { ac().resume() } catch { /* */ } }

export function tone(f = 440, d = 0.1, type = 'sine', v = 0.07) {
  if (S.muted) return
  try {
    const c = ac()
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.value = f
    g.gain.value = v * S.sfx
    o.connect(g); g.connect(c.destination)
    o.start()
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + d)
    o.stop(c.currentTime + d)
  } catch { /* */ }
}

export const sfx = {
  click: () => tone(520, 0.05, 'square', 0.03),
  ok: () => { tone(660, 0.08, 'triangle'); setTimeout(() => tone(880, 0.12, 'triangle'), 70) },
  err: () => tone(140, 0.2, 'sawtooth', 0.04),
  door: () => tone(240, 0.16, 'square', 0.03),
  alert: () => { tone(880, 0.08, 'square', 0.05); setTimeout(() => tone(660, 0.08, 'square', 0.05), 90) },
  emp: () => tone(90, 0.3, 'sawtooth', 0.05),
  pickup: () => tone(740, 0.08),
}

export function startAmbience() {
  if (amb) return
  try {
    const c = ac()
    amb = c.createOscillator()
    ambGain = c.createGain()
    amb.type = 'sine'
    amb.frequency.value = 78
    ambGain.gain.value = S.muted ? 0 : S.music * 0.035
    amb.connect(ambGain); ambGain.connect(c.destination)
    amb.start()
  } catch { /* */ }
}

export function setChase(on) {
  if (on && !chaseOsc) {
    try {
      const c = ac()
      chaseOsc = c.createOscillator()
      const g = c.createGain()
      chaseOsc.type = 'sawtooth'
      chaseOsc.frequency.value = 55
      g.gain.value = S.muted ? 0 : S.music * 0.03
      chaseOsc.connect(g); g.connect(c.destination)
      chaseOsc.start()
      chaseOsc._g = g
    } catch { /* */ }
  }
  if (!on && chaseOsc) {
    try { chaseOsc.stop() } catch { /* */ }
    chaseOsc = null
  }
}
