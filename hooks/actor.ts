import { canvas, dot, put, spot } from './canvas'
import type { Brush } from './canvas'
import { SKINS } from './skins'
import type { Sky } from './scenery'

export type Actor = { skin: string; shade: number }
export type Pose = {
  /** Walking: which foot is forward. */
  step?: number
  isSitting?: boolean
  isBlinking?: boolean
  /** Pixels off the ground. */
  lift?: number
  /** Where the eyes look, from -1 to 1. */
  look?: number
  front?: 'down' | 'out' | 'up'
  back?: 'down' | 'up'
  /** Eyes of a feeling: pleased, startled, knocked out. */
  eyes?: 'happy' | 'wide' | 'dizzy'
  mouth?: 'open' | 'grin'
  isSooty?: boolean
}
/** Where the scene takes place; `land` is the everyday landscape. */
export type Place = 'land' | 'space' | 'sea' | 'inside' | 'slope' | 'stage' | 'pitch'
export type Stage = {
  tick: number
  isWinter: boolean
  me: Brush
  mine: Actor
  friends: { b: Brush; who: Actor }[]
  sky: Sky
  /** The highest pixel row that shows, counted from the ground: 13, or 9 in a low window. */
  top: number
}
export type Act = {
  /** Where friends stand, from Clawd; they face him. */
  friends: readonly number[]
  /** Columns needed behind him and in front of him. */
  back: number
  front: number
  /** Ticks it lasts. */
  ticks: number
  place?: Place
  /** Plays while Claude works, */
  isWork?: boolean
  /** and only then. */
  isWorkOnly?: boolean
  winterOnly?: boolean
  draw: (t: number, s: Stage) => void
}

export const HALF = 5
const BODY = ['.hhhhhhhhh.', '.ooooooooo.', '.ooooooooo.', '.ooooooooo.', '.ooooooooo.', '.sssssssss.']
const FEET = [['.s.s...s.s.'], ['..s.s.s.s..']]
/** Shades of orange, so that friends are told apart. */
const SHADES: Record<string, string>[] = [{}, { o: 'O', h: 'H', s: 'S' }, { o: 'q', h: 'Q', s: 'z' }]
const SOOT = { o: 'x', h: 'X', s: 'k' }
const ARM = { down: 3, out: 4, up: 6 }

export const clawd = (b: Brush, who: Actor, pose: Pose = {}) => {
  const swap = pose.isSooty ? SOOT : SHADES[who.shade % SHADES.length]!
  const lift = Math.round(pose.lift ?? 0)
  const legs = pose.isSitting ? 0 : 1
  const up = lift + legs

  if (legs) put(b, -HALF, lift, FEET[pose.step ?? 0]!, swap)
  put(b, -HALF, up, BODY, swap)
  const look = pose.look ?? 0
  // feelings take more room: the eyes move apart for them
  const apart = pose.eyes === 'happy' || pose.eyes === 'dizzy' ? 3 : 2
  for (const x of [-apart + look, apart + look]) {
    if (pose.isSooty) {
      spot(b, x, up + 4, 'w')
      spot(b, x, up + 3, 'e')
    } else if (pose.eyes === 'happy') {
      spot(b, x, up + 4, 'e')
      spot(b, x - 1, up + 3, 'e')
      spot(b, x + 1, up + 3, 'e')
    } else if (pose.eyes === 'dizzy') {
      for (const [dx, du] of [[-1, 4], [1, 4], [0, 3], [-1, 2], [1, 2]] as const) spot(b, x + dx, up + du, 'e')
    } else if (pose.eyes === 'wide') {
      for (const du of [2, 3, 4]) {
        spot(b, x, up + du, du === 3 ? 'e' : 'w')
        spot(b, x + 1, up + du, 'w')
      }
    } else {
      if (!pose.isBlinking) spot(b, x, up + 4, 'e')
      spot(b, x, up + 3, pose.isBlinking ? 's' : 'e')
    }
  }
  if (pose.mouth === 'open') for (const [dx, du] of [[0, 1], [1, 1], [0, 0], [1, 0]] as const) spot(b, dx + look, up + du, 'R')
  if (pose.mouth === 'grin') for (const dx of [0, 1]) spot(b, dx + look, up + 1, 'e')
  const front = ARM[pose.front ?? 'down'] - 1 + up
  const back = ARM[pose.back ?? 'down'] - 1 + up
  put(b, HALF, front, ['o'], swap)
  if (pose.front === 'out') put(b, HALF + 1, front, ['o'], swap)
  put(b, -HALF, back, ['o'], swap)

  const skin = SKINS[who.skin] ?? {}
  if (skin.face) put(b, -HALF, up + BODY.length - skin.face.length, skin.face)
  if (skin.hat) put(b, -HALF, up + BODY.length, skin.hat)
}

/** Whatever `draw` paints around a point of the ground, turned by quarters about its middle, `up` pixels high. */
export const turned = (b: Brush, quarter: number, up: number, draw: (inner: Brush) => void) => {
  const size = 31
  const mid = 15
  const floor = 24
  const inner: Brush = { c: canvas(size, size, ''), x: mid, way: 1, floor }
  draw(inner)
  inner.c.pixels.forEach((color, i) => {
    if (!color) return
    let dx = (i % size) - mid
    let du = floor - 1 - Math.floor(i / size) - 3
    for (let q = 0; q < ((quarter % 4) + 4) % 4; q++) [dx, du] = [du, -dx]
    dot(b.c, b.x + dx * b.way, b.floor - 1 - (du + 3 + Math.round(up)), color)
  })
}

export const blinks = (t: number) => t % 37 < 2
export const zigzag = (t: number, most: number) => Math.abs((t % (2 * most)) - most)

/** How far `t` is from `from` to `to`, between 0 and 1. */
export const seg = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)))
export const ease = (p: number) => p * p * (3 - 2 * p)
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p
/** A jump or a throw: 0, up to `high`, and 0 again. */
export const arc = (p: number, high: number) => 4 * high * p * (1 - p)
/** The value at `t` going through the [tick, value] keys, slow at each end of a leg. */
export const path = (t: number, keys: readonly (readonly [number, number])[]): number => {
  let [from, a] = keys[0]!
  for (const [to, b] of keys) {
    if (t < to) return lerp(a, b, ease(seg(t, from, to)))
    ;[from, a] = [to, b]
  }

  return a
}

/** Art coming out of the ground: what is still under it does not show. */
export const emerge = (b: Brush, dx: number, up: number, art: readonly string[]) =>
  put(b, dx, Math.max(0, up), art.slice(0, Math.max(0, art.length + Math.min(0, up))))

/** The same brush, `dx` further forward. */
export const at = (b: Brush, dx: number): Brush => ({ ...b, x: b.x + Math.round(dx) * b.way })

export const line = (b: Brush, x0: number, u0: number, x1: number, u1: number, ink: string) => {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(u1 - u0))))
  for (let i = 0; i <= n; i++) spot(b, lerp(x0, x1, i / n), lerp(u0, u1, i / n), ink)
}

export const box = (b: Brush, x0: number, x1: number, u0: number, u1: number, ink: string) => {
  for (let x = x0; x <= x1; x++) for (let u = u0; u <= u1; u++) spot(b, x, u, ink)
}

/** Bits flying out of a point, `age` ticks after the bang, then gone. */
export const burst = (b: Brush, dx: number, up: number, age: number, inks: string, most = 9, far = 1) => {
  if (age < 0 || age >= most) return
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + 0.3
    const r = (1 + age) * far * (i % 2 ? 1 : 0.65)
    spot(b, dx + Math.cos(angle) * r, up + Math.sin(angle) * r * 0.7, inks[age < most / 3 ? 0 : 1 + (i % Math.max(1, inks.length - 1))] ?? inks[0]!)
  }
}

export const say = (b: Brush, dx: number, up: number, char: string, color: string) => {
  const x = b.x + Math.round(dx) * b.way
  const row = Math.floor((b.floor - 1 - Math.round(up)) / 2)
  if (x >= 0 && x < b.c.width && row >= 0) b.c.glyphs.set(row * b.c.width + x, { char, color })
}

/** Words centred on a column, read from left to right whichever way the brush faces. */
export const words = (b: Brush, dx: number, up: number, text: string, color: string) => {
  const chars = [...text]
  chars.forEach((char, i) => say(b, dx + (i - Math.floor(chars.length / 2)) * b.way, up, char, color))
}

const DIGITS: Record<string, readonly string[]> = {
  '0': ['yyy', 'y.y', 'y.y', 'y.y', 'yyy'], '1': ['.y.', 'yy.', '.y.', '.y.', 'yyy'], '2': ['yyy', '..y', 'yyy', 'y..', 'yyy'], '3': ['yyy', '..y', '.yy', '..y', 'yyy'],
  '4': ['y.y', 'y.y', 'yyy', '..y', '..y'], '5': ['yyy', 'y..', 'yyy', '..y', 'yyy'], '-': ['...', '...', 'yyy', '...', '...'], '!': ['.y.', '.y.', '.y.', '...', '.y.'],
}
/** Big figures, three pixels by five, readable from left to right whichever way the brush faces. */
export const figures = (b: Brush, dx: number, up: number, text: string, ink = 'y') => {
  const wide = text.length * 4 - 1
  const left = b.x + Math.round(dx) * b.way - Math.floor(wide / 2)
  const plain: Brush = { ...b, x: left, way: 1 }
  ;[...text].forEach((char, i) => put(plain, i * 4, up, DIGITS[char] ?? [], { y: ink }))
}

export const thinks = (b: Brush, t: number) => {
  const n = Math.floor(t / 5) % 4
  for (let i = 0; i < n; i++) spot(b, 6 + i * 2, 10, 'w')
}

/** A drop of sweat running down beside the head. */
export const sweat = (b: Brush, t: number) => {
  const fall = Math.floor(t / 2) % 4
  spot(b, -6, 7 - fall, 'c')
  spot(b, -6, 6 - fall, 'u')
}
