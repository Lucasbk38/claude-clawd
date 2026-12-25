import { expect, test } from 'claude-code/testing'

import { ACTS, GROUPS } from '../hooks/acts'
import type { Stage } from '../hooks/acts'
import { canvas } from '../hooks/canvas'
import { choices, LOW, picture, START, step, TALL, WIPE } from '../hooks/scene'
import type { Scene, World } from '../hooks/scene'

const world = (over: Partial<World> = {}): World =>
  ({ columns: 100, rows: TALL, skin: 'santa', isWorking: false, hint: 'code', asked: { act: 'read', n: 0 }, month: 6, day: 23, hour: 12, ...over })
const dice = (seed = 7) => {
  let n = seed

  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
const NEW = ['ski', 'raclette', 'fondue', 'football', 'space', 'tennis', 'surf', 'rocket', 'concert', 'ufo', 'pizza', 'skate', 'magic', 'dino', 'kart', 'pirate', 'boxing', 'plant']

test('the new scenes exist, play all year and during work too, and are listed once', () => {
  for (const name of NEW) expect([name, ACTS[name]?.isWork, ACTS[name]?.winterOnly ?? false].join()).toBe([name, true, false].join())
  const listed = Object.values(GROUPS).flatMap(group => Object.keys(group))
  expect(listed.sort().join()).toBe(Object.keys(ACTS).sort().join())
  expect(new Set(Object.values(ACTS).map(act => act.place ?? 'land')).size).toBe(7)
})

test('a scene comes back only after most of the others', () => {
  for (const isWorking of [false, true]) {
    const random = dice()
    const w = world({ isWorking, hint: 'code' })
    const shown: string[] = []
    let s: Scene = START
    while (shown.length < 200) {
      s = step({ ...s, idle: 0 }, w, random)
      if (s.phase === 'play') s = { ...s, t: 100_000 }
      if (s.seen.length && s.seen[s.seen.length - 1] !== shown[shown.length - 1]) shown.push(s.seen[s.seen.length - 1]!)
    }
    const most = Math.floor(choices(w).length * 0.6)
    shown.forEach((name, i) => {
      if (isWorking && name === w.hint) return
      const before = shown.lastIndexOf(name, i - 1)
      if (i && before >= 0) expect([name, i - before > most].join()).toBe(name + ',true')
    })
  }
})

test('the place changes with a wipe of a few ticks, both ways', () => {
  const random = dice()
  let w = world({ asked: { act: 'space', n: 1 } })
  let s: Scene = step({ ...START, x: 40 }, world(), random)
  s = step({ ...s, place: 'land', wipe: 0 }, w, random)
  expect([s.place, s.from, s.wipe].join()).toBe(['space', 'land', WIPE].join())
  const half = () => JSON.stringify(picture({ ...s, wipe: Math.floor(WIPE / 2), leaving: [], x: 50 }, w))
  expect(half()).not.toBe(JSON.stringify(picture({ ...s, wipe: 0, leaving: [], x: 50 }, w)))
  for (let i = 0; i < WIPE; i++) s = step(s, w, random)
  expect(s.wipe).toBe(0)
  w = world({ asked: { act: 'chess', n: 2 } })
  s = step(s, w, random)
  expect([s.place, s.from, s.wipe].join()).toBe(['land', 'space', WIPE].join())
})

// one test a scene: drawing all of them takes longer than a test may
for (const [name, act] of Object.entries(ACTS))
  test(`${name} draws at every tick and size, both ways, and stays inside the columns it asks for`, () => {
    const wide = 200
    const mid = 100
    const problems: string[] = []
    for (const rows of [LOW, TALL])
      for (const way of [1, -1] as const) {
        let left = 0
        let right = 0
        let bad = 0
        for (let t = 0; t < Math.min(act.ticks, 700); t++) {
          const c = canvas(wide, rows * 2, '')
          const floor = c.height - 2
          const stage: Stage = {
            tick: t, isWinter: t % 2 === 0, sky: 'day', top: floor - 1, me: { c, x: mid, way, floor }, mine: { skin: 'santa', shade: 0 },
            friends: act.friends.map((dx, i) => ({ b: { c, x: mid + dx * way, way: (dx > 0 ? -way : way) as 1 | -1, floor }, who: { skin: 'elf', shade: i + 1 } })),
          }
          act.draw(t, stage)
          const seen = (x: number) => {
            left = Math.max(left, (mid - x) * way)
            right = Math.max(right, (x - mid) * way)
          }
          c.pixels.forEach((color, i) => {
            if (color === '') return
            if (!color) bad += 1
            seen(i % wide)
          })
          for (const at of c.glyphs.keys()) seen(at % wide)
        }
        const found = [bad, Math.max(0, left - act.back), Math.max(0, right - act.front)]
        if (found.some(n => n)) problems.push([name, rows, way, ...found].join())
      }
    expect(problems).toEqual([])
  })

test('every scene can be asked for, at any width where it fits, and narrow windows keep some', () => {
  const tooWide = Object.entries(ACTS).filter(([, act]) => act.back + act.front >= 60).map(([name, act]) => [name, act.back + act.front].join())
  expect(tooWide).toEqual([])
  for (const columns of [31, 40]) expect(choices(world({ columns })).length).toBeGreaterThan(1)
})
