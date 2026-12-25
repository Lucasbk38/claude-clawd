import { arc, at, blinks, box, burst, clawd, figures, line, path, say, seg, sweat, turned, words, zigzag } from '../actor'
import type { Act, Actor } from '../actor'
import { put, spot } from '../canvas'
import type { Brush } from '../canvas'

const PINE = ['..g..', '.gGG.', '..g..', '.gGG.', 'gggGG', '..b..']

export const ski: Act = {
  friends: [], back: 15, front: 42, ticks: 300, place: 'slope', isWork: true,
  draw: (t, { me, mine, top }) => {
    const steep = top > 10 ? 0.16 : 0.03
    // the run under him: high behind, flat in front
    const ground = (dx: number) => Math.min(5, Math.max(0, (26 - dx) * steep))
    for (let x = -14; x <= 40; x++) {
      const high = Math.round(ground(x))
      // its surface is a blue line, so that it stands out from the snow behind
      for (let up = -1; up < high; up++) spot(me, x, up, up === high - 1 ? 'v' : (x + up * 3) % 11 ? 'w' : 'W')
    }
    // he has skied this far: the world has slid past by as much
    const gone = path(t, [[28, 0], [60, 30], [150, 146], [200, 196], [222, 204]])
    const where = path(t, [[0, 0], [24, -6], [60, -4], [130, 0], [186, 11], [216, 16], [262, 16], [296, 0]])
    // trees and gates come from the front and leave behind
    for (const [from, isGate] of [[40, false], [66, true], [96, true], [126, true], [152, false], [228, false]] as const) {
      const x = from - gone
      if (x > 38 || x < -11) continue
      const base = Math.round(ground(x))
      if (isGate) {
        line(me, x, base, x, base + 6, 'w')
        box(me, x + 1, x + 3, base + 4, base + 6, from % 60 === 6 ? 'r' : 'u')
      } else put(at(me, x - 2), 0, base, PINE)
    }
    const flip = seg(t, 162, 192)
    const air = t > 162 && t < 192 ? arc(flip, Math.min(3, top - 9)) : 0
    const x = Math.round(where)
    const high = Math.round(ground(x) + air)
    // the kicker, coming under him for the jump
    const kick = 164 - gone
    if (kick > -8 && kick < 30) put(at(me, kick), 0, Math.round(ground(kick)), ['.....ww', '...wwWW', '.wwWWWW'])
    const isRunning = t >= 28 && t < 200
    const isDone = t >= 216
    const isBuried = t >= 222 && t < 250
    const skier = (b: Brush, up: number) => {
      clawd(b, mine, {
        isSitting: true, lift: up + 1, look: 1, mouth: isDone && !isBuried ? 'grin' : air ? 'open' : undefined,
        eyes: isBuried ? 'wide' : isDone ? 'happy' : undefined, front: isDone && !isBuried ? 'up' : 'out', back: air || (isDone && !isBuried) ? 'up' : 'down', isBlinking: blinks(t),
      })
      // the skis lie along the slope
      const tilt = air ? 0 : Math.round((ground(x - 6) - ground(x + 7)) / 2)
      // short ones while he turns over, so that they stay in the strip
      const [tail, tip] = air ? [-4, 5] : [-6, 7]
      line(b, tail, up + tilt, tip, up - tilt, 'r')
      spot(b, tip + 1, up - tilt + 1, 'r')
      if (t < 216 && !air) line(b, 7, up + 4, isRunning ? 2 : 8, up + 1, 'k')
    }
    if (air) turned(me.way > 0 ? at(me, x) : at(me, x), Math.floor(flip * 4.001), high, b => skier(b, 0))
    else skier(at(me, x), high)
    if (isRunning && !air) for (let i = 0; i < 4; i++) spot(me, x - 6 - ((t + i * 2) % 4), ground(x - 9) + (i % 3), 'w')
    if (t > 190 && t < 196) burst(me, x + 3, 1, t - 190, 'wWW', 6)
    // the stop: a fan of snow, which comes back down on him
    if (t >= 198 && t < 224)
      for (let i = 0; i < 16; i++) {
        const p = seg(t, 198 + (i % 5) * 2, 214 + (i % 5) * 2)
        if (p > 0 && p < 1) spot(me, x + 7 + p * (6 + (i % 7)), arc(p, 3 + (i % 5)) + (i % 2), i % 3 ? 'w' : 'W')
      }
    if (isBuried) {
      const fall = seg(t, 222, 229)
      const off = seg(t, 238, 250)
      const up = Math.round(high + 7 + (1 - fall) * 3 - off * 6)
      if (off < 0.5) put(at(me, x), -5, up, ['...wwww...', '.wwwwwwww.', 'wwwwwwwwwww'])
      else burst(me, x, high + 4, t - 244, 'wWW', 6)
    }
    if (t >= 252 && t < 270) say(me, x + 7, 10, '♥', '#ff5f7a')
  },
}

const GOAL_AT = 38
export const football: Act = {
  friends: [18, 33], back: 8, front: 48, ticks: 300, place: 'pitch', isWork: true,
  draw: (t, { me, mine, friends, top }) => {
    const [defender, keeper] = [friends[0]!, friends[1]!]
    const tall = Math.min(10, top)
    // the goal and its net, which bulges when the ball gets there
    const hit = t >= 150 && t < 172 ? Math.round(arc(seg(t, 150, 172), 2)) : 0
    for (let x = GOAL_AT + 1; x <= GOAL_AT + 8; x++)
      for (let up = 0; up < tall; up++) if ((x + up) % 2 === 0) spot(me, x + (up > 3 && x > GOAL_AT + 4 ? hit : 0), up, 'V')
    line(me, GOAL_AT, 0, GOAL_AT, tall, 'w')
    line(me, GOAL_AT, tall, GOAL_AT + 8, tall, 'w')

    const x = path(t, [[30, 0], [62, 6], [78, 8], [104, 20], [160, 20], [180, 14], [250, 6], [290, 0]])
    const over = seg(t, 80, 104)
    const lift = t > 80 && t < 104 ? arc(over, Math.min(7, top - 5)) : t > 185 && t < 250 ? zigzag(t, 4) / 2 : 0
    const isGoal = t >= 152 && t < 260
    const isKicking = t >= 126 && t < 134

    // the defender runs in and slides under the jump
    const slide = path(t, [[50, 0], [80, 6], [96, 16], [200, 16], [240, 0]])
    const isDown = t >= 84 && t < 190
    clawd(at(defender.b, slide), defender.who, { isSitting: isDown, look: 1, front: isDown ? 'up' : 'out', eyes: t >= 96 && t < 150 ? 'dizzy' : undefined, step: Math.floor(t / 4) % 2, isBlinking: isGoal || blinks(t + 9) })
    if (t >= 88 && t < 108) burst(at(defender.b, slide - 4), 0, 0, (t - 88) % 8, 'wnn', 8)

    // the keeper dives the wrong way of the ball
    const dive = seg(t, 138, 156)
    const back = seg(t, 200, 214)
    const flat = dive > 0.3 && back < 0.7
    const gloves = (b: Brush) => clawd(b, keeper.who, { look: 1, front: 'up', back: 'up', eyes: isGoal ? 'wide' : undefined, step: t < 126 ? Math.floor(t / 6) % 2 : 0 })
    if (flat) turned(keeper.b, -1, Math.round(arc(dive, 3) + (dive >= 1 ? -2 : 0)), gloves)
    else gloves(keeper.b)

    const shooter = at(me, x)
    clawd(shooter, mine, {
      lift, step: Math.floor(t / 4) % 2, look: 1, front: isGoal ? 'up' : isKicking ? 'out' : 'down', back: isGoal || (lift > 1 && !isGoal) ? 'up' : 'down',
      eyes: isGoal ? 'happy' : undefined, mouth: isGoal ? 'open' : undefined, isBlinking: blinks(t),
    })
    if (isKicking) box(shooter, 5, 7, 1, 1, 's')

    // the ball: juggled, dribbled, lobbed over him, then shot
    let bx = x + 8
    let bu = 0
    if (t < 28) bu = arc((t % 14) / 14, 5)
    else if (t >= 76 && t < 106) {
      bx = path(t, [[76, x + 8], [106, 28]])
      bu = arc(seg(t, 76, 106), Math.min(9, top - 2))
    } else if (t >= 106 && t < 130) bx = path(t, [[106, 28], [130, 27]])
    else if (t >= 130) {
      const p = seg(t, 130, 152)
      bx = 27 + p * 17
      bu = p < 1 ? p * (tall - 3) + arc(p, 2) : Math.max(0, tall - 3 - (t - 152) * (t - 152) * 0.08)
    }
    if (t >= 62 && t < 76) {
      bx = path(t, [[62, x + 8], [70, x + 12], [76, x + 8]])
    }
    put(at(me, bx), -1, Math.round(bu), ['ww.', 'wkw', '.ww'])
    if (isGoal && t < 240 && Math.floor(t / 6) % 3 !== 2) words(me, 24, top - 1, 'G O A L !', '#fff2a8')
    if (isGoal) for (let i = 0; i < 14; i++) spot(me, 2 + ((i * 7) % 34), top - (((t - 150) / 3 + i * 3) % top), 'ryPcj'[i % 5]!)
  },
}

/** A racket: a ring on a handle, held out from the hand at (x, u). */
const racket = (b: Brush, x: number, u: number) => {
  spot(b, x, u, 'b')
  put(at(b, x), 0, u + 1, ['.rr.', 'rwwr', 'rwwr', '.rr.'])
}
const NEAR = 10
const FAR = 30
/** Each stroke: when it is hit, how long it flies, how high, and whose it is. */
const RALLY = [[20, 26, 6], [46, 24, 7], [70, 21, 4], [91, 19, 6], [110, 17, 3], [127, 16, 5], [143, 15, 3], [158, 26, 9]] as const

export const tennis: Act = {
  friends: [40], back: 8, front: 50, ticks: 260, place: 'pitch', isWork: true,
  draw: (t, { me, mine, friends, top }) => {
    const friend = friends[0]!
    const cap = top - 4
    // the net
    for (let up = 0; up < 4; up++) spot(me, 20, up, up === 3 ? 'w' : 'v')
    spot(me, 20, 4, 'w')
    const smash = seg(t, 176, 196)
    const isWon = t >= 212

    let bx: number = NEAR
    let bu = 3
    const n = RALLY.findIndex(([from, long]) => t >= from && t < from + long)
    if (n >= 0) {
      const [from, long, high] = RALLY[n]!
      const p = (t - from) / long
      const isMine = n % 2 === 0
      bx = isMine ? NEAR + (FAR - NEAR) * p : FAR - (FAR - NEAR) * p
      // the last one is a high lob, which he meets in the air
      bu = n === RALLY.length - 1 ? 3 + arc(p, Math.min(high, cap)) + p * 5 : 3 + arc(p, Math.min(high, cap))
    } else if (t >= 184 && t < 196) {
      const p = seg(t, 184, 196)
      bx = NEAR + p * 20
      bu = Math.max(0, 8 * (1 - p))
    } else if (t >= 196) {
      const p = seg(t, 196, 224)
      bx = 30 + p * 14
      bu = arc(p, 5) * (1 - p)
    }
    const jump = t >= 170 && t < 200 ? arc(seg(t, 170, 200), Math.min(5, top - 7)) : isWon ? zigzag(t, 3) : 0
    const myTurn = RALLY.some(([from, long], i) => i % 2 === 0 && t >= from - 3 && t < from + 6)
    const hisTurn = RALLY.some(([from], i) => i % 2 === 1 && t >= from - 3 && t < from + 6)
    const isSmashing = t >= 180 && t < 192
    const hurry = t > 127 && t < 200

    clawd(me, mine, { lift: jump, look: 1, front: isWon || (t >= 170 && t < 184) ? 'up' : 'out', back: isWon ? 'up' : 'down', eyes: isWon ? 'happy' : undefined, mouth: isSmashing ? 'open' : isWon ? 'grin' : undefined, isBlinking: blinks(t) })
    const hand = Math.round(jump) + (isSmashing ? 4 : t >= 170 && t < 180 ? 7 : myTurn ? 4 : 3)
    racket(me, 7, Math.min(hand, top - 5))
    if (hurry && !isWon) sweat(me, t)

    const lunge = t >= 188 ? path(t, [[188, 0], [200, 4], [240, 4], [256, 0]]) : 0
    const isBeaten = t >= 196 && t < 244
    clawd(at(friend.b, -lunge), friend.who, { isSitting: isBeaten, look: 1, front: 'out', eyes: isBeaten ? 'dizzy' : hurry ? 'wide' : undefined, step: Math.floor(t / 5) % 2, isBlinking: blinks(t + 13) })
    if (!isBeaten) racket(at(friend.b, -lunge), 7, hisTurn ? 4 : 2)
    else put(at(friend.b, -lunge), 7, 0, ['rrrr..', 'rwwrbb', 'rrrr..'])

    put(at(me, bx), 0, Math.round(bu), ['yy', 'yy'])
    if (smash > 0 && smash < 1 && t >= 184) for (let i = 1; i < 4; i++) spot(me, bx - i * 1.6, bu + i * 0.7, 'Y')
    if (t >= 196 && t < 204) burst(me, 30, 0, t - 196, 'wYY', 8)
    if (isWon) figures(me, 20, top - 5, '15-0')
  },
}

/** A wave, from the sand up: foam on its crest. */
const sea = (b: Brush, from: number, to: number, surface: (dx: number) => number) => {
  for (let x = from; x <= to; x++) {
    const high = Math.round(surface(x))
    for (let up = -1; up <= high; up++) spot(b, x, up, up === high ? ((x + high) % 3 ? 'c' : 'w') : up > high - 2 ? 'u' : 'U')
  }
}

export const surf: Act = {
  friends: [], back: 12, front: 42, ticks: 300, place: 'sea', isWork: true,
  draw: (t, { me, mine, top }) => {
    const swell = path(t, [[0, 0], [40, 1], [190, 1], [230, 0]]) * (top > 10 ? 3 : 1)
    const surface = (dx: number) => swell * (1 + Math.sin(dx / 6 + t / 7) * 0.45) - (swell ? 0 : 1)
    const isMet = t >= 196
    const fin = path(t, [[80, 40], [130, 28], [170, 15], [196, 15]])
    const high = Math.round(Math.max(0, surface(0)))
    const board = t < 236 ? high : 0
    const isScared = t >= 110 && t < 196

    clawd(me, mine, {
      lift: board + (t >= 60 && t < 76 ? arc(seg(t, 60, 76), 2) : 0), look: 1, isBlinking: blinks(t),
      eyes: isScared ? 'wide' : t >= 226 ? 'happy' : undefined, mouth: isScared ? 'open' : t >= 214 ? 'grin' : undefined,
      front: isScared ? (t % 8 < 4 ? 'up' : 'out') : 'out', back: t >= 40 && t < 196 ? 'up' : 'down',
    })
    line(me, -7, board - 1, 7, board - 1, 'y')
    spot(me, 8, board, 'y')
    spot(me, -8, board, 'r')
    sea(me, -12, 8, dx => Math.min(surface(dx), board - 2))
    sea(me, 9, 42, surface)
    if (isScared) {
      sweat(me, t)
      if (t < 150) say(me, 7, Math.min(top, 12), '!', '#fff2a8')
    }
    if (t >= 80 && t < 196) put(at(me, fin), -2, Math.round(surface(fin)), ['....l', '...ll', '..lll', '.llLL', 'llLLL'])
    if (isMet) {
      // the fin was a friend's hat all along
      const rise = path(t, [[196, -8], [214, 0]])
      const friend: Actor = { skin: 'classic', shade: 1 }
      const b: Brush = { ...at(me, 17), way: -me.way as 1 | -1 }
      clawd(b, friend, { lift: rise + Math.max(0, t >= 214 && t < 246 ? zigzag(t, 4) / 2 : 0), isSitting: rise < 0, look: 1, front: t >= 214 && t < 262 ? 'up' : 'down', eyes: t >= 214 ? 'happy' : undefined, mouth: t >= 214 ? 'grin' : undefined })
      put(b, -2, 7 + Math.round(rise + (t >= 214 && t < 246 ? zigzag(t, 4) / 2 : 0)) - (rise < 0 ? 1 : 0), ['l....', 'll...', 'lll..', 'llLL.', 'llLLL'])
      sea(me, 11, 25, dx => Math.max(0, surface(dx) - (rise >= 0 ? 1 : 0)))
      if (t < 206) burst(me, 16, 2, t - 197, 'wcc', 9)
      if (t >= 232 && t < 280) say(me, 8 + Math.sin(t / 5), 7 + seg(t, 232, 280) * 4, '♥', '#ff5f7a')
    }
  },
}

export const skate: Act = {
  friends: [], back: 16, front: 34, ticks: 280, isWork: true,
  draw: (t, { me, mine, top }) => {
    // the quarter pipe
    const ramp = (dx: number) => (dx < 17 ? 0 : Math.round(((dx - 17) / 11) ** 2 * 6))
    for (let x = 17; x <= 28; x++) {
      for (let up = 0; up < ramp(x); up++) spot(me, x, up, up === ramp(x) - 1 ? 'v' : 'l')
      spot(me, x, -1, 'L')
    }
    line(me, 29, 0, 29, 6, 'b')
    const x = path(t, [[0, 0], [20, -8], [34, -8], [64, 19], [78, 14], [96, 0], [120, -8], [136, -8], [176, 6], [250, 6], [276, 0]])
    const flip = seg(t, 62, 90)
    const air = t > 62 && t < 90 ? arc(flip, Math.min(4, top - 8)) : 0
    const onRamp = t <= 62 ? ramp(x + 4) : t < 90 ? (1 - flip) * ramp(23) : 0
    const up = Math.round(air + onRamp)
    const ollie = t >= 148 && t < 168 ? arc(seg(t, 148, 168), 4) : 0
    const isFallen = t >= 176 && t < 250
    const rider = (b: Brush, high: number) => clawd(b, mine, {
      lift: high + 1, look: 1, front: air || ollie ? 'up' : 'out', back: air || ollie ? 'up' : 'down',
      eyes: t >= 96 && t < 130 ? 'happy' : undefined, mouth: air || (t >= 100 && t < 128) ? 'grin' : undefined, isBlinking: blinks(t),
    })
    const deck = (b: Brush, high: number) => {
      line(b, -6, high, 6, high, 'r')
      spot(b, -7, high + 1, 'r')
      spot(b, 7, high + 1, 'r')
      spot(b, -4, high - 1, 'k')
      spot(b, 4, high - 1, 'k')
    }
    const here = at(me, x)
    if (isFallen) {
      // the board goes on without him, comes back and gets him
      const roll = path(t, [[176, 0], [202, 19], [214, 20], [236, 5], [250, 0]])
      const board = at(me, x + roll)
      deck(board, t < 212 ? ramp(x + roll + 4) + 1 : 1 + ramp(x + roll))
      clawd(here, mine, { isSitting: true, eyes: t >= 236 ? 'dizzy' : 'wide', mouth: t >= 236 ? 'open' : undefined, front: 'down' })
      for (let i = 0; i < 3; i++) {
        const angle = t / 4 + (i * Math.PI * 2) / 3
        say(here, Math.cos(angle) * 6, Math.min(top, 8 + Math.sin(angle) * 1.5), '*', '#ffd54a')
      }
      if (t >= 234 && t < 242) burst(here, 6, 2, t - 234, 'wyy', 8)

      return
    }
    // in the air he turns about while the board flips under him
    const isOver = air > 0 && Math.floor(flip * 8) % 2 === 1
    rider(air && Math.floor(flip * 4) % 2 ? { ...here, way: -here.way as 1 | -1 } : here, up + Math.round(ollie))
    deck(here, up + Math.round(ollie) - (air ? 1 : 0))
    if (isOver) for (const x of [-4, 4]) spot(here, x, up, 'k')
    if (t >= 90 && t < 98) burst(here, 6, 0, t - 90, 'wYY', 7)
    if (t >= 98 && t < 126) words(here, 0, top, 'yeah!', '#fff2a8')
    if (t >= 250) say(here, 7, 10, '♪', '#ffd54a')
  },
}

const WHEEL = ['.kk.', 'kvvk', '.kk.']
/** A small kart, its seat at the middle; `who` sits in it. */
const car = (b: Brush, who: Actor, ink: string, t: number, pose: Parameters<typeof clawd>[2], up = 0) => {
  clawd(b, who, { ...pose, isSitting: true, lift: up + 2 })
  box(b, -7, 7, up + 1, up + 3, ink)
  line(b, 8, up + 1, 9, up + 1, ink)
  spot(b, -8, up + 4, ink)
  spot(b, -8, up + 3, ink)
  line(b, -5, up + 2, 3, up + 2, 'w')
  put(b, -7, up - 1, WHEEL, t % 2 ? { v: 'w' } : {})
  put(b, 4, up - 1, WHEEL, t % 2 ? { v: 'w' } : {})
}

export const kart: Act = {
  friends: [], back: 27, front: 30, ticks: 300, isWork: true,
  draw: (t, { me, mine, top }) => {
    for (let x = -27; x <= 30; x++) {
      spot(me, x, 0, 'L')
      spot(me, x, -1, (x + t) % 8 < 4 ? 'w' : 'K')
      spot(me, x, -2, 'K')
    }
    for (let i = 0; i < 5; i++) {
      const x = 27 - ((t * 2 + i * 14) % 54)
      line(me, x, 1 + (i % 2) * 8, x + 3, 1 + (i % 2) * 8, 'w')
    }
    const rival: Actor = { skin: 'classic', shade: 2 }
    // the rival overtakes, drops a banana; later it meets its own
    const his = path(t, [[0, -18], [20, -18], [70, 19], [130, 20], [190, -8], [215, -12], [250, -18]])
    const banana = t < 82 ? 99 : t < 120 ? path(t, [[82, his - 10], [120, 1]]) : t < 170 ? 1 + (t - 120) * 0.02 : path(t, [[170, 2], [196, -7]])
    const isSpun = t >= 120 && t < 160
    const gone = seg(t, 196, 220)
    const isHisSpin = t >= 196 && t < 232
    const finish = path(t, [[228, 34], [262, -4], [285, -30]])
    if (finish < 29 && finish > -27)
      for (let up = 0; up <= Math.min(top, 11); up++)
        for (let dx = 0; dx < 2; dx++) spot(me, finish + dx, up, (up >> 1) % 2 === dx ? 'w' : 'k')
    const him: Brush = at(me, his)
    car(isHisSpin && t % 8 >= 4 ? { ...him, way: -me.way as 1 | -1 } : him, rival, 'u', t, { look: 1, eyes: isHisSpin ? 'dizzy' : t >= 82 && t < 112 ? 'happy' : undefined, mouth: t >= 82 && t < 112 ? 'grin' : undefined, front: t >= 76 && t < 86 ? 'up' : 'out' }, 1)
    const mineAt: Brush = isSpun && t % 10 >= 5 ? { ...me, way: -me.way as 1 | -1 } : me
    const isWon = t >= 262
    car(mineAt, mine, 'r', t, { look: 1, eyes: isSpun ? 'dizzy' : isWon ? 'happy' : undefined, mouth: isWon ? 'grin' : t >= 160 && t < 196 ? 'open' : undefined, front: isWon ? 'up' : 'out', back: isWon ? 'up' : 'down', isBlinking: blinks(t) }, isSpun ? Math.round(arc(seg(t, 120, 140), 2)) : 0)
    if (isSpun) say(me, 9, Math.min(top, 11), '!', '#fff2a8')
    if (t >= 82 && gone === 0 && !(t >= 120 && t < 160)) put(at(me, banana), -1, Math.round(t < 120 ? arc(seg(t, 82, 120), 4) : 0), ['y...b', 'yy.yy', '.yyy.'])
    if (isHisSpin) burst(me, -8, 2, (t - 196) % 12, 'yww', 10)
    if (isWon) words(me, 0, top, 'WIN!', '#fff2a8')
  },
}

export const boxing: Act = {
  friends: [], back: 17, front: 28, ticks: 300, place: 'inside', isWork: true,
  draw: (t, { me, mine, top }) => {
    const pivot = 16
    // the punches, each one harder than the one before
    const hits = [30, 62, 92, 118, 140]
    let swing = 0
    for (const [i, from] of hits.entries()) {
      const age = t - from
      if (age >= 0 && age < 40) swing = Math.sin(age / (5.5 - i * 0.4)) * (4 + i) * Math.max(0, 1 - age / 40)
    }
    // the last swing comes all the way back at him
    if (t >= 152) swing = path(t, [[152, 0], [168, 9], [186, -11], [204, 4], [222, -2], [240, 0]])
    const isKo = t >= 184 && t < 252
    const thrown = path(t, [[183, 0], [198, -9], [252, -9], [280, 0]])
    const punch = hits.some(from => t >= from - 3 && t < from + 3)
    const ball = pivot + swing
    const ballUp = 2 + Math.round((swing * swing) / 40)

    put(at(me, pivot), -3, 0, ['..LLL..', 'KKKKKKK'])
    line(me, pivot, 1, pivot + swing * 0.6, ballUp + 2, 'l')
    put(at(me, ball), -3, ballUp + 1, ['.rrrr.', 'rrrrrr', 'rrrrrr', 'RrrrrR', '.RRRR.'])
    if (t >= 156) {
      put(at(me, ball), -3, ballUp + 2, ['e..e', '.ee.'].slice(0, 1))
      spot(me, ball - 2, ballUp + 5, 'e')
      spot(me, ball + 1, ballUp + 5, 'e')
      line(me, ball - 2, ballUp + 3, ball + 1, ballUp + 3, 'w')
    }
    const b = at(me, thrown)
    const isUp = t >= 252
    if (isKo) {
      clawd(b, mine, { isSitting: true, eyes: 'dizzy', mouth: 'open' })
      for (let i = 0; i < 3; i++) {
        const angle = t / 4 + (i * Math.PI * 2) / 3
        say(b, Math.cos(angle) * 6, Math.min(top, 8 + Math.sin(angle) * 1.5), '*', '#ffd54a')
      }
      // the count
      if (t >= 204) figures(me, 6, Math.min(top - 4, 7), String(Math.min(3, 1 + Math.floor((t - 204) / 16))))
    } else clawd(b, mine, {
      look: 1, step: t < 152 ? Math.floor(t / 5) % 2 : 0, lift: t < 152 ? Math.floor(t / 5) % 2 : 0,
      front: punch ? 'out' : isUp ? 'down' : 'up', back: isUp ? 'down' : 'up', eyes: t >= 156 && t < 184 ? 'wide' : undefined, mouth: punch ? 'grin' : undefined, isBlinking: blinks(t),
    })
    if (!isKo) {
      put(b, punch ? 7 : 5, punch ? 3 : 4, ['rrr', 'rrR'])
      put(b, -8, 4, ['rrr', 'Rrr'])
    }
    if (t >= 156 && t < 184) say(b, 6, Math.min(top, 11), '!', '#fff2a8')
    for (const from of hits) if (t >= from && t < from + 6) burst(me, pivot - 4 + (t - from) * 0.2, 5, t - from, 'wYy', 6)
    if (t >= 183 && t < 193) burst(me, thrown + 6, 4, t - 183, 'wyf', 10)
    if (t >= 260) say(b, 7, 9, '♥', '#ff5f7a')
  },
}
