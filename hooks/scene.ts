import { ACTS, clawd, HALF } from './acts'
import type { Actor, Place } from './acts'
import { rows, spot } from './canvas'
import type { Brush, Canvas, Run } from './canvas'
import { scenery, view, wipe } from './places'
import { garland, GROUND } from './scenery'
import type { Sky } from './scenery'
import { friendSkin } from './skins'

export const TALL = 8
export const LOW = 6
const SLEEPS_AFTER = 3000
const HOP = 9
/** Ticks the change of place takes. */
export const WIPE = 10
/** Ticks before the scene that suits the tool may come back. */
const HINT_GAP = 4

type Way = 1 | -1
type Friend = { x: number; goal: number; way: Way; who: Actor }
export type World = {
  columns: number
  rows: number
  skin: string
  isWorking: boolean
  /** What suits the tool Claude used last. */
  hint: string
  /** A scene the person asked for; `n` tells one ask from the next. */
  asked: { act: string; n: number }
  month: number
  day: number
  hour: number
}
export type Scene = {
  tick: number
  x: number
  way: Way
  act: string
  phase: 'walk' | 'gather' | 'play'
  goal: number
  /** The way he turns once there. */
  facing: Way
  t: number
  friends: Friend[]
  leaving: Friend[]
  idle: number
  hop: number
  asked: number
  /** What shows behind, what showed before, and the ticks left of the change. */
  place: Place
  from: Place
  wipe: number
  /** The scenes shown, the latest last. */
  seen: string[]
}

export const START: Scene = { tick: 0, x: -1, way: 1, act: 'read', phase: 'walk', goal: 0, facing: 1, t: 0, friends: [], leaving: [], idle: 0, hop: 0, asked: 0, place: 'land', from: 'land', wipe: 0, seen: [] }

const isWinter = (w: World) => w.month === 12 || w.month <= 2
export const skyAt = (hour: number, month: number): Sky => {
  const isShort = month >= 11 || month <= 2
  const [dawn, day, dusk, night] = isShort ? [7, 9, 16, 18] : [5, 7, 20, 22]

  return hour < dawn || hour >= night ? 'night' : hour < day || hour >= dusk ? 'dusk' : 'day'
}

/** The places where an act fits, facing one way; null when the strip is too narrow. */
const reach = (name: string, facing: Way, columns: number): [number, number] | null => {
  const act = ACTS[name]!
  const [left, right] = facing > 0 ? [act.back, act.front] : [act.front, act.back]

  return left + right < columns ? [left, columns - 1 - right] : null
}

export const choices = (w: World): string[] =>
  Object.keys(ACTS).filter(name => {
    const act = ACTS[name]!

    return name !== 'sleep' && (!act.winterOnly || isWinter(w)) && reach(name, 1, w.columns) && (w.isWorking ? act.isWork || name === w.hint : !act.isWorkOnly)
  })

const heading = (s: Scene, name: string, w: World, random: () => number): Scene => {
  const facing: Way = random() < 0.5 ? 1 : -1
  const [low, high] = reach(name, facing, w.columns) ?? [HALF, Math.max(HALF, w.columns - 1 - HALF)]
  let goal = low + Math.floor(random() * (high - low + 1))
  // a real walk between two scenes, where there is room for one
  if (Math.abs(goal - s.x) < 12) goal = Math.abs(high - s.x) > Math.abs(low - s.x) ? high : low

  const place = ACTS[name]!.place ?? 'land'
  const change = place === s.place ? {} : { place, from: s.place, wipe: s.x < 0 ? 0 : WIPE }

  return { ...s, ...change, act: name, phase: 'walk', goal, facing, t: 0, friends: [], leaving: [...s.leaving, ...s.friends.map(f => ({ ...f, way: -f.way as Way }))], seen: [...s.seen.slice(-63), name] }
}

const pick = (s: Scene, w: World, random: () => number): Scene => {
  const list = choices(w)
  // a scene waits for two thirds of the others to have played
  const seen = s.seen.filter(name => list.includes(name))
  const recent = new Set(seen.slice(Math.max(0, seen.length - Math.floor((list.length * 2) / 3))))
  const fresh = list.filter(name => !recent.has(name))
  const from = fresh.length ? fresh : list.length ? list : ['read']
  // what suits the tool comes back sooner
  const suits = w.isWorking && list.includes(w.hint) && !s.seen.slice(-HINT_GAP).includes(w.hint)
  const name = suits && random() < 0.5 ? w.hint : from[Math.floor(random() * from.length)]!

  return heading(s, name, w, random)
}

const gathered = (s: Scene, w: World): Scene => {
  const act = ACTS[s.act]!
  const friends = act.friends.map((dx, i): Friend => {
    const goal = s.goal + dx * s.facing
    const isRight = goal > s.goal

    return { goal, x: isRight ? w.columns + HALF + i : -HALF - i, way: isRight ? -1 : 1, who: { skin: friendSkin(w.skin, w.month, w.day, i + s.tick), shade: i + 1 } }
  })

  return { ...s, phase: friends.length ? 'gather' : 'play', way: s.facing, t: 0, friends }
}

const toward = (f: Friend): Friend => ({ ...f, x: f.x + Math.sign(f.goal - f.x) })

/** One tick later. */
export const step = (s: Scene, w: World, random: () => number): Scene => {
  const next: Scene = {
    ...s, tick: s.tick + 1, hop: Math.max(0, s.hop - 1), wipe: Math.max(0, s.wipe - 1), idle: w.isWorking ? 0 : s.idle + 1,
    leaving: s.leaving.map(f => ({ ...f, x: f.x + f.way })).filter(f => f.x > -2 * HALF && f.x < w.columns + 2 * HALF),
  }
  if (s.x < 0 || s.x >= w.columns) return pick({ ...next, x: Math.floor(w.columns / 2), friends: [] }, w, random)
  if (w.asked.n !== s.asked) return { ...heading(next, w.asked.act, w, random), asked: w.asked.n }

  const isAsleep = s.act === 'sleep' && s.phase === 'play'
  if (next.idle > SLEEPS_AFTER && s.act !== 'sleep') return heading(next, 'sleep', w, random)
  if (isAsleep && w.isWorking) return pick(next, w, random)

  if (s.phase === 'walk') return s.x === s.goal ? gathered(next, w) : { ...next, way: s.goal > s.x ? 1 : -1, x: s.x + Math.sign(s.goal - s.x) }
  if (s.phase === 'gather') return s.friends.every(f => f.x === f.goal) ? { ...next, phase: 'play', t: 0 } : { ...next, friends: s.friends.map(toward) }
  if (s.t + 1 >= ACTS[s.act]!.ticks) return pick(next, w, random)

  return { ...next, t: s.t + 1 }
}

/** A still picture for those who asked for less motion. */
export const still = (w: World): Scene => ({ ...START, tick: 1, x: Math.floor(w.columns / 2), goal: Math.floor(w.columns / 2), phase: 'play', t: 20 })

export const isAsleep = (s: Scene) => s.act === 'sleep' && s.phase === 'play'
export const hopped = (s: Scene): Scene => ({ ...s, hop: HOP, idle: 0 })

/** The picture as rows of cells. */
export const picture = (s: Scene, w: World): Run[][] => {
  const weather = { sky: skyAt(w.hour, w.month), isWinter: isWinter(w) }
  const hasGarland = w.month === 12 && w.rows >= TALL && s.place === 'land' && !s.wipe
  const top = w.month === 12 && w.rows >= TALL ? 4 : 1
  const behind = (place: Place) => view(place, w.columns, w.rows * 2, weather, s.tick, top)

  const c = s.wipe ? wipe(behind(s.place), behind(s.from), 1 - s.wipe / (WIPE + 1), s.place !== 'land') : behind(s.place)
  const floor = c.height - GROUND + 1
  const at = (x: number, way: Way): Brush => ({ c, x, way, floor })
  const me = at(s.x, s.phase === 'walk' ? s.way : s.facing)
  const mine: Actor = { skin: w.skin, shade: 0 }
  const foot = (x: number) => Math.floor(Math.abs(x) / 2) % 2

  for (const f of s.leaving) clawd(at(f.x, f.way), f.who, { step: foot(f.x), look: 1 })

  const lift = s.hop > 0 ? 3 - Math.abs((s.hop % 6) - 3) : 0
  if (s.phase === 'play' && !s.hop) ACTS[s.act]!.draw(s.t, { tick: s.tick, ...weather, top: floor - 1, me, mine, friends: s.friends.map(f => ({ b: at(f.x, f.way), who: f.who })) })
  else {
    clawd(me, mine, { step: s.phase === 'walk' ? foot(s.x) : 0, look: 1, lift, isBlinking: s.tick % 41 < 2, front: s.phase === 'gather' && s.tick % 8 < 4 ? 'up' : 'down' })
    for (const f of s.friends) clawd(at(f.x, f.way), f.who, { step: foot(f.x), look: 1 })
    if (s.hop) for (const [x, y] of [[7, 9], [9, 9], [7, 8], [8, 8], [9, 8], [8, 7]] as const) spot(me, x, y + lift, 'r')
  }
  if (hasGarland) garland(c, s.tick, scenery('land', w.columns, w.rows * 2, weather))

  return rows(c)
}
