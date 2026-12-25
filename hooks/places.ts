import type { Place } from './actor'
import { canvas, dot } from './canvas'
import type { Canvas } from './canvas'
import { backdrop, GROUND, heavens, noise, snowfall } from './scenery'
import type { Sky } from './scenery'

export type Weather = { sky: Sky; isWinter: boolean }

const AIR: Record<Sky, string[]> = { day: ['#7db9e8', '#93c6ec', '#aad3ef', '#c3e0f2'], dusk: ['#4b3f72', '#7a4f7e', '#b0637a', '#d98a73'], night: ['#10152e', '#151c3b', '#1b2447', '#232d54'] }

const fill = (c: Canvas, x0: number, x1: number, y0: number, y1: number, color: string) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) dot(c, x, y, color)
}

const bands = (c: Canvas, base: number, colors: string[]) => {
  for (let y = 0; y < base; y++) fill(c, 0, c.width - 1, y, y, colors[Math.min(Math.floor((y / base) * colors.length), colors.length - 1)]!)
}

const floorboards = (c: Canvas, base: number, board: string, joint: string, under: string) => {
  fill(c, 0, c.width - 1, base, base + 1, board)
  fill(c, 0, c.width - 1, base + 2, base + 2, under)
  for (let x = 3; x < c.width; x += 11) dot(c, x, base, joint)
  for (let x = 9; x < c.width; x += 11) dot(c, x, base + 1, joint)
}

type Painted = Exclude<Place, 'land'>
/** What does not move, per place. */
const PAINT: Record<Painted, (c: Canvas, base: number, w: Weather) => void> = {
  space: (c, base) => {
    bands(c, base, ['#05061a', '#080a22', '#0c0f2c', '#111536'])
    for (let i = 0; i < c.width / 3; i++) dot(c, Math.floor(noise(i + 3) * c.width), Math.floor(noise(i + 51) * base), noise(i + 9) > 0.7 ? '#7d86b8' : '#434a78')
    // a ringed planet
    const px = Math.floor(c.width * 0.45)
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) dot(c, px + x, 3 + y, x + y < -1 ? '#5f4a8c' : '#43346a')
    for (let x = -4; x <= 4; x++) dot(c, px + x, 3 + Math.round(x / 3), '#7d68a8')
    fill(c, 0, c.width - 1, base, base + 1, '#6d7288')
    fill(c, 0, c.width - 1, base + 2, base + 2, '#474b5e')
    for (let x = 2; x < c.width; x += 9) {
      const at = x + Math.floor(noise(x) * 5)
      fill(c, at, at + 2, base + 1, base + 1, '#54586e')
      dot(c, at + 1, base, '#8b90a6')
    }
  },
  sea: (c, base, w) => {
    bands(c, base, AIR[w.sky])
    const water = { day: ['#3f86c4', '#2f6fae'], dusk: ['#6a4f86', '#4d3d70'], night: ['#182a52', '#112042'] }[w.sky]
    const horizon = base - 5
    fill(c, 0, c.width - 1, horizon, base - 3, water[0]!)
    fill(c, 0, c.width - 1, base - 2, base - 1, water[1]!)
    const sand = w.sky === 'night' ? ['#8a7a63', '#6f614e'] : ['#ecd29a', '#cfb076']
    fill(c, 0, c.width - 1, base, base + 1, sand[0]!)
    fill(c, 0, c.width - 1, base + 2, base + 2, sand[1]!)
    for (let x = 1; x < c.width; x += 7) dot(c, x + Math.floor(noise(x) * 4), base + (x % 2), sand[1]!)
    // a far island with its palm
    const ix = Math.floor(c.width * 0.18)
    fill(c, ix - 5, ix + 5, horizon - 1, horizon - 1, '#b79a6a')
    fill(c, ix, ix, horizon - 4, horizon - 2, '#6e4522')
    for (const [x, y] of [[-3, -3], [-2, -4], [-1, -5], [0, -5], [1, -5], [2, -4], [3, -3], [-1, -4], [1, -4]] as const) dot(c, ix + x, horizon + y, '#2f7042')
  },
  inside: (c, base, w) => {
    const night = w.sky === 'night'
    fill(c, 0, c.width - 1, 0, base - 1, night ? '#3c4a5c' : '#6d8a94')
    for (let x = 2; x < c.width; x += 6) fill(c, x, x, 0, base - 4, night ? '#41506340'.slice(0, 7) : '#759299')
    fill(c, 0, c.width - 1, base - 3, base - 1, night ? '#4d3b33' : '#8a6a52')
    // windows on the hour's sky
    for (let x = 14; x + 13 < c.width; x += 58) {
      const top = 1
      const low = Math.max(top + 5, base - 5)
      fill(c, x - 1, x + 13, top - 1, low + 1, '#e9e1d0')
      for (let y = top; y <= low; y++) fill(c, x, x + 12, y, y, AIR[w.sky][Math.min(3, Math.floor(((y - top) / (low - top + 1)) * 4))]!)
      if (night) for (const [dx, dy] of [[2, 2], [5, 1], [8, 3], [3, 5]] as const) dot(c, x + dx, top + dy, '#dfe6ff')
      fill(c, x + 9, x + 10, top + 1, top + 2, night ? '#f3efd2' : w.sky === 'dusk' ? '#ffb36b' : '#ffe27a')
      for (let dx = 0; dx < 13; dx++) fill(c, x + dx, x + dx, low - Math.max(0, 2 - Math.floor(Math.abs(dx - 4) / 2)), low, w.isWinter ? '#eef3fa' : night ? '#1f4a3c' : '#4a9a55')
      fill(c, x + 6, x + 6, top, low, '#e9e1d0')
    }
    floorboards(c, base, '#a9764a', '#7a5030', '#6e4522')
  },
  slope: (c, base, w) => {
    bands(c, base, AIR[w.sky])
    const snow = { day: ['#f4f8fd', '#d3e0f0'], dusk: ['#d9c4d6', '#b79fbe'], night: ['#9aa7cc', '#7683ac'] }[w.sky]
    const hill = { day: ['#e3edf9', '#a9c1dd'], dusk: ['#b79fbe', '#8b73a0'], night: ['#56648f', '#3f4b73'] }[w.sky]
    // long runs going down, one after the other
    for (let x = 0; x < c.width; x++) {
      const p = (x % 64) / 64
      const high = Math.round(base - 1 - (p < 0.15 ? (p / 0.15) * 9 : 9 * (1 - (p - 0.15) / 0.85)))
      fill(c, x, x, high, base - 1, hill[1]!)
      dot(c, x, high, hill[0]!)
    }
    for (let x = 5; x < c.width; x += 17) {
      const y = base - 3 + (x % 3)
      for (const [dx, dy] of [[0, -3], [0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]] as const) dot(c, x + dx, y + dy, '#2f6a4a')
    }
    fill(c, 0, c.width - 1, base, base + 1, snow[0]!)
    fill(c, 0, c.width - 1, base + 2, base + 2, snow[1]!)
  },
  stage: (c, base) => {
    bands(c, base, ['#141022', '#181329', '#1d1731', '#231c3a'])
    fill(c, 0, c.width - 1, 0, 0, '#45404f')
    for (let x = 0; x < c.width; x += 2) dot(c, x, 1, '#2f2b3a')
    for (let x = 0; x < 5; x++) {
      const color = x % 2 ? '#5e1620' : '#86202c'
      fill(c, x, x, 0, base - 1, color)
      fill(c, c.width - 1 - x, c.width - 1 - x, 0, base - 1, color)
    }
    floorboards(c, base, '#6e4a3a', '#4f3328', '#2b1c18')
  },
  pitch: (c, base, w) => {
    bands(c, base, AIR[w.sky])
    const stand = base - 7
    fill(c, 0, c.width - 1, stand, base - 2, w.sky === 'night' ? '#2b2f45' : '#59607a')
    fill(c, 0, c.width - 1, stand - 1, stand - 1, '#c8d2dc')
    fill(c, 0, c.width - 1, base - 1, base - 1, '#e8e8e8')
    for (let x = 1; x < c.width; x += 3)
      for (let row = 0; row < 3; row++) if (noise(x * 3 + row) > 0.25) dot(c, x + (row % 2), stand + 1 + row * 2 - (row === 2 ? 1 : 0), ['#c9788a', '#c9b36a', '#7aa6c9', '#d7c2ae', '#8fb58a'][Math.floor(noise(x + row * 77) * 5)]!)
    const grass = w.sky === 'night' ? ['#2c5a40', '#356a4b'] : ['#4f9e46', '#5fb054']
    for (let x = 0; x < c.width; x++) fill(c, x, x, base, base + 2, grass[Math.floor(x / 8) % 2]!)
    for (let x = 12; x < c.width; x += 48) fill(c, x, x + 1, base, base + 2, '#eaf2ea')
    // floodlights
    for (const x of [6, c.width - 7]) {
      fill(c, x, x, 1, stand - 1, '#8a9099')
      fill(c, x - 1, x + 1, 0, 1, w.sky === 'day' ? '#dfe4ea' : '#fff2a8')
    }
  },
}

/** What moves behind the actors, per place. */
const LIVE: Record<Painted, (c: Canvas, tick: number, base: number, w: Weather) => void> = {
  space: (c, tick, base) => {
    for (let i = 0; i < c.width / 9; i++) {
      const x = Math.floor((noise(i + 13) * c.width + c.width - ((tick * (i % 3 ? 0.25 : 0.6)) % c.width)) % c.width)
      dot(c, x, Math.floor(noise(i + 71) * (base - 1)), i % 3 ? '#9aa3d8' : '#ffffff')
    }
  },
  sea: (c, tick, base) => {
    for (let i = 0; i < c.width / 6; i++) {
      const y = base - 5 + (i % 5)
      const x = Math.floor((noise(i + 31) * c.width + (tick * (1 + (i % 5))) / 14) % c.width)
      dot(c, x, y, '#a9d8f2')
      dot(c, x + 1, y, '#a9d8f2')
    }
  },
  inside: () => {},
  slope: (c, tick, _base, w) => { if (w.isWinter) snowfall(c, tick, 0) },
  stage: (c, tick, base) => {
    const beams = ['#ff5f8f', '#59c7ff', '#ffd54a', '#8cf07a']
    for (let i = 0; i * 22 + 10 < c.width - 5; i++) {
      const from = i * 22 + 12
      const color = beams[(i + Math.floor(tick / 20)) % beams.length]!
      const lean = Math.sin(tick / 14 + i * 2) * 0.9
      dot(c, from, 1, color)
      dot(c, from + 1, 1, color)
      for (let y = 2; y < base; y++) {
        const mid = Math.round(from + lean * y)
        const wide = Math.floor(y / 4)
        for (let x = mid - wide; x <= mid + wide; x++) if ((x + y) % 2 === 0 && x > 4 && x < c.width - 5) dot(c, x, y, y > base / 2 ? '#4a3f6a' : '#655890')
      }
    }
  },
  pitch: (c, tick, base) => {
    for (let i = 0; i < c.width / 16; i++) {
      const n = Math.floor(tick / 5) + i * 7
      dot(c, Math.floor(noise(n) * c.width), base - 6 + Math.floor(noise(n + 1) * 4), '#ffffff')
    }
  },
}

const kept = new Map<string, Canvas>()

/** A place's still part, painted once per size, hour and season. */
export const scenery = (place: Place, width: number, height: number, w: Weather): Canvas => {
  const key = [place, width, height, w.sky, w.isWinter].join()
  let c = kept.get(key)
  if (!c) {
    if (kept.size > 7) kept.clear()
    if (place === 'land') c = backdrop(width, height, w)
    else {
      c = canvas(width, height, '#000000')
      PAINT[place](c, height - GROUND, w)
    }
    kept.set(key, c)
  }

  return c
}

/** A fresh canvas of the place at this tick, `top` being where the sky's moving things start. */
export const view = (place: Place, width: number, height: number, w: Weather, tick: number, top: number): Canvas => {
  const still = scenery(place, width, height, w)
  const c: Canvas = { ...still, pixels: still.pixels.slice(), glyphs: new Map() }

  if (place === 'land') {
    heavens(c, tick, w.sky, top)
    if (w.isWinter) snowfall(c, tick, top)
  } else LIVE[place](c, tick, height - GROUND, w)

  return c
}

/** The new place pushing the old one out: `p` from 0 to 1, from the left, or from the right. */
export const wipe = (next: Canvas, old: Canvas, p: number, fromLeft: boolean): Canvas => {
  const edge = Math.round(next.width * (fromLeft ? p : 1 - p))
  for (let y = 0; y < next.height; y++) {
    const row = y * next.width
    for (let x = 0; x < next.width; x++) if (fromLeft ? x >= edge : x < edge) next.pixels[row + x] = old.pixels[row + x]!
    dot(next, edge, y, '#fff2a8')
  }

  return next
}
