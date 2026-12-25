import { expect, test } from 'claude-code/testing'

import { ACTS, actOf } from '../hooks/acts'
import { PALETTE } from '../hooks/canvas'
import { choices, isAsleep, LOW, picture, START, step, TALL } from '../hooks/scene'
import type { Scene, World } from '../hooks/scene'
import { seasonal, SKINS, skinAt } from '../hooks/skins'

const world = (over: Partial<World> = {}): World =>
  ({ columns: 90, rows: TALL, skin: 'classic', isWorking: false, hint: 'code', asked: { act: 'read', n: 0 }, month: 12, day: 23, hour: 12, ...over })
/** The same numbers at each run. */
const dice = () => {
  let n = 7

  return () => (n = (n * 16807) % 2147483647) / 2147483647
}

test('every outfit fits his 11 columns and uses known colours', () => {
  for (const [name, skin] of Object.entries(SKINS))
    for (const line of [...(skin.hat ?? []), ...(skin.face ?? [])]) {
      if (line) expect([name, line.length].join()).toBe(name + ',11')
      for (const ink of line.replaceAll('.', '')) expect([name, ink, PALETTE[ink] !== undefined].join()).toBe([name, ink, true].join())
    }
})

test('each season has outfits that exist, December the festive ones', () => {
  for (let month = 1; month <= 12; month++)
    for (const day of [1, 15, 28, 31]) for (const name of seasonal(month, day)) expect(SKINS[name] !== undefined).toBe(true)
  expect(seasonal(12, 23)).toContain('reindeer')
  expect(seasonal(7, 1)).not.toContain('santa')
  expect(skinAt('pirate', 0)).toBe('pirate')
})

test('every frame fills the strip exactly, at any size, hour and season', () => {
  for (const [columns, rows, month, hour] of [[31, LOW, 12, 3], [90, TALL, 12, 17], [140, TALL, 7, 12], [60, LOW, 4, 23]] as const) {
    const random = dice()
    const w = world({ columns, rows, month, hour })
    let s = START
    for (let i = 0; i < 1500; i++) {
      s = step(s, { ...w, isWorking: i % 700 > 350 }, random)
      if (i % 7) continue
      const drawn = picture(s, w)
      expect(drawn.length).toBe(rows)
      for (const row of drawn) expect(row.reduce((n, r) => n + [...r.text].length, 0)).toBe(columns)
    }
  }
})

test('left alone he plays every leisure scene, at work the working ones', () => {
  const seen = (w: World) => {
    const random = dice()
    const acts = new Set<string>()
    let s = START
    for (let i = 0; i < 90_000; i++) {
      s = step({ ...s, idle: 0 }, w, random)
      if (s.phase === 'play') acts.add(s.act)
    }

    return [...acts].sort().join()
  }
  const all = Object.keys(ACTS).filter(name => name !== 'sleep').sort()
  expect(seen(world())).toBe(all.filter(name => !ACTS[name]!.isWorkOnly).join())
  expect(seen(world({ isWorking: true }))).toBe(all.filter(name => ACTS[name]!.isWork).join())
  expect(choices(world({ month: 7 })).includes('shovel')).toBe(false)
  expect(choices(world({ columns: 31 })).includes('chess')).toBe(false)
})

test('a friend walks in for chess, then leaves', () => {
  const random = dice()
  const w = world({ asked: { act: 'chess', n: 1 } })
  let s: Scene = START
  const phases: string[] = []
  for (let i = 0; i < 700 && !phases.includes('left'); i++) {
    s = step(s, w, random)
    if (s.act === 'chess' && s.phase !== 'walk') {
      expect(s.friends.length).toBe(1)
      if (!phases.includes(s.phase)) phases.push(s.phase)
    }
    if (phases.includes('play') && s.act !== 'chess' && s.leaving.length === 0) phases.push('left')
  }
  expect(phases.join()).toBe('gather,play,left')
})

test('he sleeps when Claude is idle for long, and wakes up with it', () => {
  const random = dice()
  let s = START
  for (let i = 0; i < 3500; i++) s = step(s, world(), random)
  expect(isAsleep(s)).toBe(true)
  expect(isAsleep(step(s, world({ isWorking: true }), random))).toBe(false)
})

test('the scene suits the tool, lights hang in December only', () => {
  expect(['Read', 'Edit', 'Bash'].map(actOf).join()).toBe('read,build,code')
  const text = (month: number) => picture({ ...START, x: 20 }, world({ month })).flat().map(r => r.text).join('')
  expect(text(12)).toContain('●')
  expect(text(7)).not.toContain('●')
  expect(ACTS.fight!.isWork).toBe(true)
})
