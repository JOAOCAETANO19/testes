/** Tile codes: # wall . floor P start X exit T terminal C camera R drone
 *  N npc D door L locked K chip E energy ? secret M memory S switch
 */
export const LOCS = {
  helix: {
    id: 'helix',
    name: 'HELIX TOWER',
    blurb: 'Câmeras, drones e um terminal de acesso.',
    w: 22,
    h: 16,
    grid: `
######################
#P...C....#....T....X#
#..####...#...####...#
#..#..D...D......#...#
#..#..#...#..R...#...#
#.....#...#......#K..#
###D###...###D########
#.........#.....C....#
#..N......#....###...#
#.........#....#E#...#
#..C......D....#.#...#
#.........#....#?#...#
#....R....#..........#
#.........#.....T....#
#....................#
######################`.trim().split('\n'),
  },
  metro: {
    id: 'metro',
    name: 'METRO 09',
    blurb: 'Estação morta. Restaure a energia.',
    w: 24,
    h: 14,
    grid: `
########################
#P....#....E....#.....X#
#..C..#.........#..R...#
#.....#...###...#......#
#..N..D...#?#...D......#
#.....#...###...#..T...#
####D######.######D#####
#.........#.#..........#
#..E......#.#.....E....#
#.........#C#..........#
#....R....#.#.....T....#
#.........#.#..........#
#.....................S#
########################`.trim().split('\n'),
  },
  market: {
    id: 'market',
    name: 'NEON MARKET',
    blurb: 'Rex e Luna. Rumores, chips, escolhas.',
    w: 20,
    h: 13,
    grid: `
####################
#P................X#
#..###......###....#
#..#N#......#N#....#
#..###......###....#
#..................#
#....C........C....#
#..................#
#..T..........K....#
#..................#
#........R.........#
#..................#
####################`.trim().split('\n'),
  },
  abandoned: {
    id: 'abandoned',
    name: 'ABANDONED DISTRICT',
    blurb: 'V-13 caça. Sem luz. Sem regras.',
    w: 22,
    h: 15,
    grid: `
######################
#P..C................#
#......#####....R....#
#......#...#.........#
#..T...#.?D#....C....#
#......#...#.........#
#......#####.........#
#....................#
#...R........#####...#
#............#N..#...#
#............#...D..X#
#....C.......#####...#
#....................#
#.................K..#
######################`.trim().split('\n'),
  },
  lab: {
    id: 'lab',
    name: 'ORACLE LAB',
    blurb: 'As paredes mentem. ORACLE fala.',
    w: 21,
    h: 15,
    grid: `
#####################
#P....#....C....#..X#
#..T..#.........#...#
#.....#...M.....#...#
###D#####D###D###...#
#.........#.........#
#..C......#....R....#
#.........#.........#
#....N....D....T....#
#.........#.........#
#..?......#....E....#
#.........#.........#
#....R....#....C....#
#...................#
#####################`.trim().split('\n'),
  },
  core: {
    id: 'core',
    name: 'DATA CORE',
    blurb: 'O coração. Um único comando decide a cidade.',
    w: 18,
    h: 14,
    grid: `
##################
#P..............X#
#..############..#
#..#..........#..#
#..#....TT....#..#
#..#..........#..#
#..####D..D####..#
#....C......C....#
#................#
#.......N........#
#................#
#....R......R....#
#................#
##################`.trim().split('\n'),
  },
}

export function parseMap(loc, seed) {
  const rows = loc.grid.map((r) => r.split(''))
  const ents = []
  let start = { x: 1, y: 1 }
  rows.forEach((row, y) =>
    row.forEach((ch, x) => {
      if (ch === 'P') { start = { x, y }; rows[y][x] = '.' }
      else if ('TCDRNKEX?MESL'.includes(ch) && ch !== '.') {
        const type = {
          T: 'terminal', C: 'camera', D: 'door', R: 'drone', N: 'npc',
          K: 'chip', E: 'energy', X: 'exit', '?': 'secret', M: 'memory',
          S: 'switch', L: 'locked',
        }[ch]
        ents.push({ id: `${loc.id}-${ch}-${x}-${y}`, type, x, y, ch, off: false, open: ch === 'D' ? false : undefined })
        if (ch === 'D' || ch === 'X' || ch === 'T' || ch === 'N' || ch === 'K' || ch === '?' || ch === 'E' || ch === 'M' || ch === 'S') {
          rows[y][x] = '.'
        } else if (ch === 'C' || ch === 'R') {
          rows[y][x] = '.'
        }
      }
    })
  )
  // seed: maybe disable a camera
  if (seed % 3 === 0) {
    const cam = ents.find((e) => e.type === 'camera')
    if (cam) cam.off = true
  }
  if (seed % 5 === 1) {
    const door = ents.find((e) => e.type === 'door')
    if (door) door.open = true
  }
  return { tiles: rows, ents, start, w: loc.w, h: loc.h, id: loc.id, name: loc.name }
}
