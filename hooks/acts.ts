import { put, spot } from './canvas'
import type { Brush } from './canvas'
import { SKINS } from './skins'

export type Actor = { skin: string; shade: number }
type Pose = {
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
}
export type Stage = { tick: number; isWinter: boolean; me: Brush; mine: Actor; friends: { b: Brush; who: Actor }[] }
export type Act = {
  /** Where friends stand, from Clawd; they face him. */
  friends: readonly number[]
  /** Columns needed behind him and in front of him. */
  back: number
  front: number
  /** Ticks it lasts. */
  ticks: number
  isWork?: boolean
  winterOnly?: boolean
  draw: (t: number, s: Stage) => void
}

export const HALF = 5
const BODY = ['.hhhhhhhhh.', '.ooooooooo.', '.ooooooooo.', '.ooooooooo.', '.ooooooooo.', '.sssssssss.']
const FEET = [['.s.s...s.s.'], ['..s.s.s.s..']]
/** Shades of orange, so that friends are told apart. */
const SHADES: Record<string, string>[] = [{}, { o: 'O', h: 'H', s: 'S' }, { o: 'q', h: 'Q', s: 'z' }]
const ARM = { down: 3, out: 4, up: 6 }

export const clawd = (b: Brush, who: Actor, pose: Pose = {}) => {
  const swap = SHADES[who.shade % SHADES.length]!
  const lift = pose.lift ?? 0
  const legs = pose.isSitting ? 0 : 1
  const up = lift + legs

  if (legs) put(b, -HALF, lift, FEET[pose.step ?? 0]!, swap)
  put(b, -HALF, up, BODY, swap)
  const look = pose.look ?? 0
  for (const x of [-2 + look, 2 + look]) {
    if (!pose.isBlinking) spot(b, x, up + 4, 'e')
    spot(b, x, up + 3, pose.isBlinking ? 's' : 'e')
  }
  const front = ARM[pose.front ?? 'down'] - 1 + up
  const back = ARM[pose.back ?? 'down'] - 1 + up
  put(b, HALF, front, ['o'], swap)
  if (pose.front === 'out') put(b, HALF + 1, front, ['o'], swap)
  put(b, -HALF, back, ['o'], swap)

  const skin = SKINS[who.skin] ?? {}
  if (skin.face) put(b, -HALF, up + BODY.length - skin.face.length, skin.face)
  if (skin.hat) put(b, -HALF, up + BODY.length, skin.hat)
}

const blinks = (t: number) => t % 37 < 2
const zigzag = (t: number, most: number) => Math.abs((t % (2 * most)) - most)

const say = (b: Brush, dx: number, up: number, char: string, color: string) => {
  const x = b.x + Math.round(dx) * b.way
  const row = Math.floor((b.floor - 1 - Math.round(up)) / 2)
  if (x >= 0 && x < b.c.width && row >= 0) b.c.glyphs.set(row * b.c.width + x, { char, color })
}

const thinks = (b: Brush, t: number) => {
  const n = Math.floor(t / 5) % 4
  for (let i = 0; i < n; i++) spot(b, 6 + i * 2, 10, 'w')
}

const read: Act = {
  friends: [], back: 6, front: 13, ticks: 260,
  draw: (t, { me, mine }) => {
    const turn = t % 40
    clawd(me, mine, { isSitting: true, front: 'out', look: turn < 6 ? 0 : Math.floor(turn / 6) % 2 ? 1 : 0, isBlinking: blinks(t) })
    put(me, 6, 1, ['wwwwBwwww', 'wllwBwllw', 'wwwwBwwww', 'wllwBwlww', 'uuuuuuuuu'])
    // the page goes over from right to left
    if (turn < 6) put(me, 6, 3, [['.......YY', '......YY.', '.....YY..'], ['......Y..', '......Y..', '.....YY..'], ['....Y....', '....Y....', '....Y....'], ['..Y......', '..Y......', '..YY.....'], ['YY.......', '.YY......', '..YY.....'], ['.........']][turn]!)
  },
}

const CODE = ['ppp.yyyy', '.gggg.uu', '.uu.PPPP', '..yyy...', '.gg.uuuu', 'pp......', '........', 'uuuu.ggg', '.PPP.yy.', '..ggggg.', '.pp.....']

const code: Act = {
  friends: [], back: 6, front: 18, ticks: 240, isWork: true,
  draw: (t, { me, mine }) => {
    const first = Math.floor(t / 16)
    put(me, 7, 0, ['BBBBBBBBBBB', '.B.......B.'])
    put(me, 8, 2, ['LLLLLLLLLL', 'LkkkkkkkkL', 'LkkkkkkkkL', 'LkkkkkkkkL', 'LkkkkkkkkL', 'LLLLLLLLLL'])
    for (let i = 0; i < 4; i++) {
      const line = CODE[(first + i) % CODE.length]!
      put(me, 9, 6 - i, [i === 3 ? line.slice(0, Math.floor((t % 16) / 2)) + (t % 6 < 3 ? 'w' : '') : line])
    }
    clawd(me, mine, { front: t % 4 < 2 ? 'out' : 'down', back: 'down', look: 1, isBlinking: blinks(t) })
  },
}

const BUGS: Record<string, string>[] = [{}, { g: 'p', G: 'k' }, { g: 'r', G: 'R' }]
const BUG = [['g...g..', '.ggggG.', 'wkggGgG', 'gggGggg', '.k.k.k.'], ['.g.g...', '.ggggG.', 'wkggGgG', 'gggGggg', 'k.k.k..']]

const fight: Act = {
  friends: [], back: 10, front: 34, ticks: 240, isWork: true,
  draw: (t, { me, mine }) => {
    const n = Math.floor(t / 60)
    const at = t % 60
    const swap = BUGS[n % BUGS.length]!
    const isHit = at >= 34
    const lunge = at >= 28 && at < 40

    if (!isHit) put(me, Math.max(9, 32 - at), at > 26 && at < 31 ? 2 : 0, BUG[Math.floor(at / 3) % 2]!, swap)
    else if (at < 46) {
      const d = at - 33
      for (let i = 0; i < 9; i++) {
        const angle = (i / 9) * Math.PI * 2
        spot(me, 12 + Math.cos(angle) * d * 1.1, Math.max(0, 3 + Math.sin(angle) * d * 0.6), d < 4 ? 'Y' : i % 2 ? 'y' : 'f')
      }
    }
    const hero: Brush = lunge ? { ...me, x: me.x + 2 * me.way } : me
    const isWinning = at >= 46
    clawd(hero, mine, { look: 1, front: at < 28 || isWinning ? 'up' : 'out', back: isWinning ? 'up' : 'down', lift: isWinning ? Math.floor(zigzag(at, 3)) : 0, step: at < 28 ? Math.floor(at / 6) % 2 : 0 })
    // the sword: raised, then swept down
    const up = isWinning ? Math.floor(zigzag(at, 3)) : 0
    if (at < 30 || isWinning) put(hero, 5, 7 + up, ['.W', '.W', '.W', 'yyy'].slice(0, 4))
    else if (at < 33) put(hero, 7, 5, ['...W', '..W.', '.W..', 'y...'])
    else put(hero, 7, 4, ['y.....', 'yWWWWW', 'y.....'])
    if (at >= 31 && at < 34) for (let i = 0; i < 5; i++) spot(hero, 9 + i, 10 - i * i * 0.35, 'w')
  },
}

const TABLE = ['BbBbBbBbBbB', 'BBBBBBBBBBB', '....BBB....', '...BBBBB...']
/** Where each side's pieces are after each move; the column is on the board, 0 to 10. */
const GAME: { white: number[]; black: number[] }[] = [
  { white: [0, 1, 2, 3], black: [7, 8, 9, 10] }, { white: [0, 1, 2, 4], black: [7, 8, 9, 10] }, { white: [0, 1, 2, 4], black: [6, 8, 9, 10] },
  { white: [0, 1, 3, 4], black: [6, 8, 9, 10] }, { white: [0, 1, 3], black: [4, 8, 9, 10] }, { white: [0, 1, 4], black: [8, 9, 10] },
  { white: [0, 1, 4], black: [6, 9, 10] }, { white: [0, 1, 6], black: [9, 10] }, { white: [0, 1, 6], black: [8, 10] }, { white: [0, 1, 8], black: [10] },
]
const MOVE = 30

const chess: Act = {
  friends: [24], back: 6, front: 30, ticks: MOVE * GAME.length + 40,
  draw: (t, { me, mine, friends }) => {
    const n = Math.min(Math.floor(t / MOVE), GAME.length - 1)
    const isOver = t >= MOVE * GAME.length
    const isMyTurn = n % 2 === 0
    const at = t % MOVE
    const isMoving = !isOver && n < GAME.length - 1 && at > MOVE - 8
    const hop = isOver ? zigzag(t, 3) : 0
    const board = GAME[n]!
    const friend = friends[0]!

    put(me, 7, 0, TABLE)
    for (const x of board.white) put(me, 7 + x, 4, x % 3 === 0 ? ['w', 'w'] : ['w'])
    for (const x of board.black) put(me, 7 + x, 4, x % 3 === 1 ? ['r', 'r'] : ['r'])
    clawd(me, mine, { isSitting: !isOver, lift: hop, look: 1, front: isOver ? 'up' : isMoving && isMyTurn ? 'out' : 'down', back: isOver ? 'up' : 'down', isBlinking: blinks(t) })
    clawd(friend.b, friend.who, { isSitting: true, look: 1, front: isMoving && !isMyTurn ? 'out' : 'down', isBlinking: isOver || blinks(t + 11) })
    if (!isOver && !isMoving) thinks(isMyTurn ? me : friend.b, at)
  },
}

const HOUSE = ['.....rr.....', '....rrrr....', '...rrrrrr...', '..rrrrrrrr..', '.rrrrrrrrrr.', '..bbbbbbbb..', '..byybbkkb..', '..byybbkkb..', '..bbbbbkkb..']
const SNOWMAN = ['...kkkk...', '...kkkk...', '..kkkkkk..', '...wwww...', '..wkwkww..', '..wwwfff..', '..rrrrrr..', '.wwwwwwww.', '.wwwkwwww.', '.wwwwwwww.']

const build: Act = {
  friends: [], back: 6, front: 21, ticks: 200, isWork: true,
  draw: (t, { me, mine, isWinter }) => {
    const plan = isWinter ? SNOWMAN : HOUSE
    const done = Math.min(plan.length, Math.floor(t / 16))
    const isDone = done === plan.length
    const isDown = t % 8 < 3

    put(me, 9, 0, plan.slice(plan.length - done))
    const hop = isDone ? zigzag(t, 3) : 0
    clawd(me, mine, { look: 1, front: isDone ? 'up' : isDown ? 'out' : 'up', back: isDone ? 'up' : 'down', lift: hop, isBlinking: blinks(t) })
    if (isDone) return
    if (isDown) {
      put(me, 7, 3, ['..LL', 'bbLL', '..LL'])
      if (t % 8 === 0) for (const [x, y] of [[12, 6], [13, 3], [11, 7]] as const) spot(me, x, y, 'Y')
    } else put(me, 5, 7, ['LLL', '.b.', '.b.'])
  },
}

const FISH = ['u.uuu.', 'uuuukU', 'U.UUU.']

const fish: Act = {
  friends: [], back: 6, front: 27, ticks: 300,
  draw: (t, { me, mine, isWinter }) => {
    const at = t % 100
    const isBiting = at > 60 && at < 70
    const isCaught = at >= 70 && at < 90
    for (let x = 10; x < 26; x++) {
      const isEdge = x === 10 || x === 25
      spot(me, x, -1, isEdge ? (isWinter ? 'W' : 'G') : (x + Math.floor(t / 5)) % 6 === 0 ? 'W' : 'u')
      if (!isEdge) spot(me, x, -2, 'U')
    }
    clawd(me, mine, { isSitting: !isCaught, look: 1, front: isCaught ? 'up' : 'out', isBlinking: blinks(t) && !isBiting })
    const tip = isCaught ? 12 : 9
    for (let i = 0; i <= 10; i++) spot(me, 7 + i, 4 + (i / 10) * (tip - 4), 'b')
    const end = isCaught ? Math.min(8, (at - 70)) : 0
    for (let up = end; up < tip; up++) spot(me, 18, up, 'W')
    if (isCaught) put(me, 16, end, at % 4 < 2 ? FISH : FISH.map(l => [...l].reverse().join('')))
    else spot(me, 18, isBiting && t % 4 < 2 ? -1 : 0, 'r')
  },
}

const FLAMES = [['...f...', '..ffy..', '.ffyyf.', '.fyYYf.'], ['..f....', '..ff.f.', '.fyyff.', '.fYYyf.'], ['....f..', '.f.ff..', '.ffyyf.', '.fyYyf.']]

const campfire: Act = {
  friends: [24], back: 6, front: 30, ticks: 320,
  draw: (t, { me, mine, friends }) => {
    const friend = friends[0]!
    put(me, 9, 1, FLAMES[Math.floor(t / 3) % FLAMES.length]!)
    put(me, 9, 0, ['bBbBbBb'])
    for (let i = 0; i < 3; i++) {
      const rise = (t / 2 + i * 5) % 14
      if (rise > 4) spot(me, 12 + Math.sin(rise + i * 2) * 2, rise, i % 2 ? 'y' : 'f')
    }
    clawd(me, mine, { isSitting: true, look: 1, front: 'out', isBlinking: blinks(t) })
    clawd(friend.b, friend.who, { isSitting: true, look: Math.floor(t / 40) % 2, front: 'out', isBlinking: blinks(t + 17) })
    // marshmallows
    for (const b of [me, friend.b]) {
      put(b, 7, 4, ['bb'])
      put(b, 9, 4, [t > 200 ? 'bb' : 'ww', t > 200 ? 'BB' : 'WW'])
    }
  },
}

const ball: Act = {
  friends: [30], back: 6, front: 36, ticks: 280,
  draw: (t, { me, mine, friends, isWinter }) => {
    const friend = friends[0]!
    const n = Math.floor(t / 20)
    const at = t % 20
    const isMine = n % 2 === 0
    const isSplat = isWinter && n % 3 === 2 && at > 14
    const p = Math.min(at / 14, 1)
    const from = isMine ? 6 : 24
    const to = isMine ? 24 : 6
    const x = from + (to - from) * p
    const up = 4 + Math.sin(p * Math.PI) * 6

    clawd(me, mine, { look: 1, front: isMine && at < 6 ? 'up' : 'out', back: 'down', lift: !isMine && at > 11 && at < 17 && !isSplat ? 1 : 0, isBlinking: !isMine && isSplat })
    clawd(friend.b, friend.who, { look: 1, front: !isMine && at < 6 ? 'up' : 'out', lift: isMine && at > 11 && at < 17 && !isSplat ? 1 : 0, isBlinking: isMine && isSplat })
    if (isSplat) put(isMine ? friend.b : me, -1, 3, ['.w.w', 'wwww', '.www', 'w..w'])
    else {
      const b: Brush = { ...me, x: me.x + Math.round(x) * me.way }
      put(b, 0, Math.round(up), isWinter ? ['ww', 'wW'] : ['yr', 'ry'])
    }
  },
}

const NOTES = ['♪', '♫', '♩']

const dance: Act = {
  friends: [15, -15], back: 21, front: 21, ticks: 200,
  draw: (t, { me, mine, friends }) => {
    const beat = Math.floor(t / 5)
    const everyone = [{ b: me, who: mine }, ...friends]
    everyone.forEach(({ b, who }, i) => {
      const isUp = (beat + i) % 2 === 0
      clawd({ ...b, x: b.x + (beat % 4 < 2 ? 0 : 1) }, who, { lift: isUp ? 1 : 0, step: beat % 2, front: isUp ? 'up' : 'down', back: isUp ? 'down' : 'up', look: (beat % 3) - 1 })
    })
    for (let i = 0; i < 4; i++) {
      const rise = (t / 4 + i * 3.5) % 13
      say(me, -18 + i * 12 + Math.sin(rise) * 1.5, 4 + rise, NOTES[i % NOTES.length]!, ['#ffd54a', '#ff8fb1', '#8fd3ff', '#b6f08a'][i]!)
    }
  },
}

const shovel: Act = {
  friends: [], back: 14, front: 22, ticks: 220, winterOnly: true,
  draw: (t, { me, mine }) => {
    const left = Math.max(0, 7 - Math.floor(t / 28))
    const at = t % 28
    for (let x = 0; x < 12; x++) {
      const tall = Math.round(left * Math.sin(((x + 1) / 13) * Math.PI))
      for (let up = 0; up < tall; up++) spot(me, 10 + x, up, up === tall - 1 ? 'w' : 'W')
    }
    const isLifting = at >= 12 && left > 0
    clawd(me, mine, { look: 1, front: isLifting ? 'up' : 'out', step: Math.floor(t / 7) % 2, isBlinking: blinks(t) })
    if (!isLifting) put(me, 6, 0, ['b.....', '.b....', '..b...', '...LLL', '....LL'])
    else put(me, 4, 7, ['LL....', 'LLb...', '...b..'].slice(0, 3))
    if (isLifting && at < 26) {
      const p = (at - 12) / 14
      put({ ...me, x: me.x + Math.round(4 - p * 17) * me.way }, 0, Math.round(8 + Math.sin(p * Math.PI) * 3 - p * 8), ['ww', 'wW'])
    }
  },
}

const sleep: Act = {
  friends: [], back: 6, front: 12, ticks: 100000,
  draw: (t, { me, mine }) => {
    clawd(me, mine, { isSitting: true, isBlinking: true })
    const n = Math.floor(t / 8)
    for (let i = 0; i < 3; i++) if (n % 4 > i) say(me, 6 + i * 2, 6 + i * 2, i === 2 ? 'Z' : 'z', '#e8ecff')
  },
}

export const ACTS: Record<string, Act> = { read, code, fight, build, chess, campfire, ball, dance, fish, shovel, sleep }

/** What he does while Claude uses a tool. */
export const actOf = (tool: string): string =>
  /Read|Grep|Glob|Search|Fetch/.test(tool) ? 'read' : /Edit|Write/.test(tool) ? 'build' : 'code'
