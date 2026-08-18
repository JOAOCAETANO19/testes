let ctx
const state = { music: 0.35, sfx: 0.55, muted: false, osc: null, gain: null }

export function setVolumes({ music, sfx, muted }) {
  if (music != null) state.music = music
  if (sfx != null) state.sfx = sfx
  if (muted != null) state.muted = muted
  if (state.gain) state.gain.gain.value = state.muted ? 0 : state.music * 0.04
}

function ensure() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  return ctx
}

export function resumeAudio() {
  try { ensure().resume() } catch { /* ignore */ }
}

export function playTone(freq = 440, dur = 0.12, type = 'sine', vol = 0.08) {
  if (state.muted) return
  try {
    const c = ensure()
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.value = freq
    g.gain.value = vol * state.sfx
    o.connect(g); g.connect(c.destination)
    o.start()
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur)
    o.stop(c.currentTime + dur)
  } catch { /* ignore */ }
}

export const sfx = {
  click: () => playTone(520, 0.06, 'square', 0.04),
  ok: () => { playTone(660, 0.1, 'triangle', 0.07); setTimeout(() => playTone(880, 0.14, 'triangle', 0.07), 80) },
  err: () => playTone(160, 0.22, 'sawtooth', 0.05),
  unlock: () => { playTone(440, 0.1); setTimeout(() => playTone(660, 0.12), 90); setTimeout(() => playTone(880, 0.18), 180) },
  notify: () => playTone(740, 0.08, 'sine', 0.05),
}

export function startAmbience() {
  if (state.osc) return
  try {
    const c = ensure()
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.value = 92
    g.gain.value = state.muted ? 0 : state.music * 0.04
    o.connect(g); g.connect(c.destination)
    o.start()
    state.osc = o
    state.gain = g
  } catch { /* ignore */ }
}

export function stopAmbience() {
  try { state.osc?.stop() } catch { /* ignore */ }
  state.osc = null
  state.gain = null
}
