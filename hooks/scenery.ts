import { canvas, dot } from './canvas'
import type { Canvas } from './canvas'

export type Sky = 'day' | 'dusk' | 'night'
export type Place = { sky: Sky; isWinter: boolean }

export const GROUND = 3

type Look = { sky: string[]; far: string; near: string; cap: string; leaf: string; leafDark: string; ground: string; tuft: string; soil: string }

const LOOKS: Record<Sky, Look> = {
  day: { sky: ['#7db9e8', '#93c6ec', '#aad3ef', '#c3e0f2'], far: '#8fa9c4', near: '#6f8fa8', cap: '#f4f7fa', leaf: '#3f8f55', leafDark: '#2f7042', ground: '#6bb05a', tuft: '#83c46e', soil: '#4d8a42' },
  dusk: { sky: ['#4b3f72', '#7a4f7e', '#b0637a', '#d98a73'], far: '#6d5480', near: '#4f4068', cap: '#e8c7c8', leaf: '#2f5d4a', leafDark: '#22463a', ground: '#4a7550', tuft: '#5c8a5e', soil: '#34573c' },
  night: { sky: ['#10152e', '#151c3b', '#1b2447', '#232d54'], far: '#2f3a63', near: '#26304f', cap: '#8f9cc4', leaf: '#1f4a3c', leafDark: '#17382e', ground: '#2c5140', tuft: '#38634d', soil: '#1f3c30' },
}
const SNOW: Record<Sky, { ground: string; tuft: string; soil: string }> = {
  day: { ground: '#f2f6fb', tuft: '#dbe6f2', soil: '#c9d8e8' },
  dusk: { ground: '#d9c4d6', tuft: '#c4adc6', soil: '#a890b0' },
  night: { ground: '#aab6d6', tuft: '#95a2c6', soil: '#7785ad' },
}
const BULBS = ['#ff4d4d', '#ffd54a', '#4cd964', '#4aa8ff', '#ff7ad1']

/** A number from 0 to 1 that is always the same for one n. */
export const noise = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453

  return x - Math.floor(x)
}

const ridge = (x: number, period: number, seed: number) => {
  const i = Math.floor(x / period)
  const t = x / period - i
  const peak = 0.55 + 0.45 * noise(i + seed)

  return peak * (1 - Math.abs(2 * t - 1))
}

const mountains = (c: Canvas, base: number, look: Look) => {
  for (let x = 0; x < c.width; x++) {
    const far = Math.round(ridge(x + 9, 34, 3) * 10)
    const near = Math.round(ridge(x, 22, 11) * 5)
    for (let up = 0; up < far; up++) dot(c, x, base - 1 - up, far > 5 && up >= far - 2 ? look.cap : look.far)
    for (let up = 0; up < near; up++) dot(c, x, base - 1 - up, look.near)
  }
}

const PINE = ['..a..', '.aab.', '.aab.', 'aaabb', '..t..']

const trees = (c: Canvas, base: number, look: Look, isWinter: boolean) => {
  for (let i = 0; i * 13 < c.width; i++) {
    if (noise(i + 40) < 0.35) continue
    const x = i * 13 + Math.floor(noise(i + 80) * 8)
    const art = noise(i + 60) > 0.5 ? PINE : PINE.slice(1)
    art.forEach((line, y) => [...line].forEach((ink, dx) => {
      if (ink === '.') return
      const isCapped = isWinter && ink === 'a' && (y === 0 || dx === line.indexOf('a'))
      dot(c, x + dx, base - art.length + y, ink === 't' ? '#5b3d24' : isCapped ? look.cap : ink === 'a' ? look.leaf : look.leafDark)
    }))
  }
}

/** What does not move: sky, mountains, trees, ground. */
export const backdrop = (width: number, height: number, place: Place): Canvas => {
  const look = { ...LOOKS[place.sky], ...(place.isWinter ? SNOW[place.sky] : {}) }
  const c = canvas(width, height, look.sky[0]!)
  const base = height - GROUND

  for (let y = 0; y < base; y++)
    for (let x = 0; x < width; x++) dot(c, x, y, look.sky[Math.min(Math.floor((y / base) * look.sky.length), look.sky.length - 1)]!)
  mountains(c, base, look)
  trees(c, base, look, place.isWinter)
  for (let x = 0; x < width; x++) {
    dot(c, x, base, noise(x) > 0.8 ? look.tuft : look.ground)
    dot(c, x, base + 1, noise(x + 500) > 0.85 ? look.tuft : look.ground)
    dot(c, x, base + 2, look.soil)
  }

  return c
}

const CLOUD = ['..www...', '.wwwwww.', 'wwwwwwww']

/** What moves behind the actors: clouds, stars, the moon or the sun. */
export const heavens = (c: Canvas, tick: number, sky: Sky, top: number) => {
  const light = sky === 'day' ? '#ffe27a' : sky === 'dusk' ? '#ffb36b' : '#f3efd2'
  const at = c.width - 12
  ;['.aa.', 'aaaa', 'aaaa', '.aa.'].forEach((line, y) => [...line].forEach((ink, x) => {
    if (ink === 'a' && !(sky === 'night' && x < 2 && y < 3)) dot(c, at + x, top + y, light)
  }))
  if (sky === 'night') {
    for (let i = 0; i < c.width / 7; i++)
      if (Math.floor(tick / 12 + i * 3) % 9) dot(c, Math.floor(noise(i + 7) * c.width), top + Math.floor(noise(i + 90) * 4), noise(i) > 0.5 ? '#dfe6ff' : '#8f9cc4')

    return
  }
  const color = sky === 'day' ? '#ffffff' : '#e9a9a0'
  for (let i = 0; i < Math.ceil(c.width / 60); i++) {
    const x = Math.floor((noise(i + 20) * 40 + i * 60 + tick / 25) % (c.width + 16)) - 8
    CLOUD.forEach((line, y) => [...line].forEach((ink, dx) => { if (ink === 'w' && x + dx < at - 1) dot(c, x + dx, top + y, color) }))
  }
}

/** Flakes behind the actors, from `top` down to the ground. */
export const snowfall = (c: Canvas, tick: number, top: number) => {
  const height = c.height - 1 - top
  for (let i = 0; i < c.width / 8; i++) {
    const fall = tick / (4 + noise(i) * 3) + noise(i + 30) * height
    const x = Math.floor(noise(i + 200 + Math.floor(fall / height) * 17) * c.width + Math.sin(tick / 15 + i) * 1.5)
    dot(c, x, top + Math.floor(fall % height), '#ffffff')
  }
}

const SWAG = 16
const DOTS = [[0x1, 0x8], [0x2, 0x10], [0x4, 0x20], [0x40, 0x80]]

/** A string of lights along the top, behind whoever reaches that high: a fine cable, its bulbs lit in turn. */
export const garland = (c: Canvas, tick: number, bare: Canvas) => {
  const hang = (row: number, x: number, char: string, color: string) => {
    const at = row * c.width + x
    const isFree = [0, 1].every(half => c.pixels[(row * 2 + half) * c.width + x] === bare.pixels[(row * 2 + half) * c.width + x])

    if (isFree && !c.glyphs.has(at)) c.glyphs.set(at, { char, color })
  }
  for (let x = 0; x < c.width; x++) {
    let bits = 0
    for (const half of [0, 1]) {
      const t = ((x + half / 2) % SWAG) / SWAG
      bits |= DOTS[Math.min(3, Math.floor(4 * 4 * t * (1 - t)))]![half]!
    }
    hang(0, x, String.fromCodePoint(0x2800 + bits), '#7d9a6a')
  }
  for (let n = 0, x = 2; x < c.width; n++, x += 4) {
    const color = BULBS[n % BULBS.length]!
    const isLit = Math.floor(tick / 6 + n) % 3 !== 0
    hang(1, x, '●', isLit ? color : '#6b5a5a')
  }
}
