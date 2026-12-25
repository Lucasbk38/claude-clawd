import { arc, at, blinks, box, burst, clawd, emerge, figures, line, path, say, seg, sweat, words, zigzag } from '../actor'
import type { Act, Stage } from '../actor'
import { put, spot } from '../canvas'
import type { Brush } from '../canvas'

const ENEMY = ['...jjj...', '..jcccj..', '.MMMMMMM.', 'MpMpMpMpM', '..M...M..']
const MOTHER = ['......rrrr......', '....ppcccpp.....', '...ppppppppp....', '.MMMMMMMMMMMMMM.', 'MMyMMyMMyMMyMMyM', '.MMMMMMMMMMMMMM.', '...KKK....KKK...']

export const space: Act = {
  friends: [], back: 16, front: 43, ticks: 360, place: 'space', isWork: true,
  draw: (t, { me, mine, top }) => {
    const roof = Math.max(2, top - 8)
    // his height: up to take off, then dodging, and down again
    const fly = path(t, [[20, 0], [44, 2], [70, roof], [96, 1], [124, roof - 1], [150, 1], [180, 3], [226, roof], [252, 1], [320, 2], [344, 0]])
    const drift = path(t, [[20, 0], [60, -4], [320, -4], [344, 0]])
    const isWon = t >= 306
    const ship = at(me, drift)
    const up = Math.round(fly)

    clawd(ship, mine, { isSitting: true, lift: up + 2, look: 1, front: isWon ? 'up' : 'out', eyes: isWon && t < 344 ? 'happy' : undefined, mouth: isWon ? 'grin' : undefined, isBlinking: blinks(t) })
    // the hull around him, and its flames
    put(ship, -8, up, ['.rr..............', '.rrvvvvvvvvvvv...', 'vvvvuuvvuuvvuuvv.', '.VVVVVVVVVVVVVVVV', '..LL.......LL....'].slice(0, 5))
    if (t > 16 && t < 350) put(at(ship, -12), 0, up + 1, t % 4 < 2 ? ['.fyy', 'ffyw', '.fyy'] : ['..fy', '.fyw', '..fy'])

    // three of theirs, one after the other: in from the right, shot, gone
    for (const [from, hit, high, rest] of [[40, 90, roof, 27], [78, 134, 1, 31], [118, 178, roof - 1, 24]] as const) {
      if (t < from) continue
      const x = path(t, [[from, 34], [from + 36, rest]])
      const bob = Math.round(high + 2 + Math.sin((t - from) / 9) * 1.5)
      if (t < hit) put(at(me, x), 0, bob, ENEMY)
      else {
        burst(me, x + 4, bob + 2, t - hit, 'wyfrr', 14, 0.6)
        burst(me, x + 5, bob + 1, t - hit - 3, 'Yfr', 11, 0.5)
      }
      // their shots come at him
      for (let shot = from + 40; shot < hit - 6; shot += 22) {
        const bx = x - (t - shot) * 3
        if (t >= shot && bx > -12) line(me, bx, bob + 1, bx + 2, bob + 1, 'j')
      }
      // and his, which end where it dies
      for (const age of [t - (hit - 5)]) {
        if (age >= 0 && age < 5) {
          const nose = drift + 10
          line(me, nose + ((x + 1 - nose) * age) / 5, up + 3 + ((bob + 2 - up - 3) * age) / 5, nose + ((x + 1 - nose) * (age + 1)) / 5, up + 3 + ((bob + 2 - up - 3) * (age + 1)) / 5, 'r')
        }
      }
    }
    // the big one
    if (t >= 180 && t < 286) {
      // it comes down out of the dark
      const x = 27
      const mup = Math.round(path(t, [[180, top + 2], [226, 2]]) + Math.sin(t / 17))
      const isHit = t >= 254 && t % 4 < 2
      put(at(me, x), 0, mup, MOTHER, isHit ? { M: 'w', p: 'w' } : {})
      if (t >= 226 && t < 250) {
        const charge = t < 236
        if (charge) burst(me, x, mup + 3, (t - 226) % 5, 'wj', 6)
        else for (let bx = -12; bx < x; bx++) {
          spot(me, bx, mup + 3, 'j')
          if (t % 2) spot(me, bx, mup + 2, 'G')
        }
        if (charge) words(me, drift, Math.min(top, up + 11), '!', '#fff2a8')
      }
      for (const shot of [252, 260, 268, 276]) {
        const bx = drift + 10 + (t - shot) * 4
        if (t >= shot && bx < x + 4) line(me, bx, up + 3, bx + 3, up + 3, 'r')
        if (bx >= x + 4 && bx < x + 24) burst(me, x + 5, mup + 3, Math.floor((bx - x - 4) / 4), 'wyf', 5)
      }
      if (t >= 226) sweat(ship, t)
    }
    if (t >= 286 && t < 312)
      for (const [dx, du, late] of [[34, 5, 0], [29, 3, 3], [36, 3, 6], [31, 7, 9], [34, 2, 12]] as const) burst(me, dx, du, t - 286 - late, 'wYyfr', 13, 0.6)
    if (t >= 312 && t < 344) words(me, 30, Math.min(top, 10), 'BOOM!', '#ffd54a')
  },
}

const ROCKET = ['....r....', '...rrr...', '..rrrrr..', '..wwwww..', '..wcccw..', '..wcccw..', '..wwwww..', '..wwwww..', '.rwwwwwr.', 'rrwwwwwrr', 'rr.KKK.rr']

export const rocket: Act = {
  friends: [], back: 10, front: 33, ticks: 320, isWork: true,
  draw: (t, { me, mine, top }) => {
    const pad = 18
    const isFizzled = t >= 110 && t < 176
    const isBlast = t >= 176
    const climb = isBlast ? Math.round(seg(t, 180, 232) ** 2 * (top + 4)) : 0
    const shake = (t >= 92 && t < 112) || (t >= 168 && t < 182) ? (t % 2 ? 1 : 0) : 0
    const isSooty = t >= 180
    const walk = path(t, [[116, 0], [138, 6], [172, 6], [184, -2], [300, 0]])

    line(me, pad - 7, 0, pad + 7, 0, 'L')
    if (climb < top) put(at(me, pad + shake), -4, 1 + climb, ROCKET)
    if (isBlast && climb > 0 && climb < top + 2)
      for (let up = 0; up <= Math.min(climb, 4); up++) line(me, pad - 2 + (up + t) % 2, up, pad + 2 - ((up + t) % 2), up, up < 2 ? 'y' : 'f')
    if (t >= 178 && t < 250)
      for (let i = 0; i < 8; i++) {
        const age = seg(t, 178 + i * 2, 228 + i * 2)
        if (age > 0 && age < 1) put(at(me, pad + (i % 2 ? 1 : -1) * age * 11), -1, Math.round(age * (i % 4)), age < 0.6 ? ['.vv.', 'vvvv'] : ['.V.V'])
      }
    // the countdown
    if (t >= 30 && t < 108) figures(me, -8, Math.min(8, top - 4), String(3 - Math.floor((t - 30) / 26)))
    if (isFizzled) {
      spot(me, pad - 2 + ((t >> 2) % 3), 0, 'v')
      if (t < 150) say(me, 7, 10, '?', '#fff2a8')
    }
    const b = at(me, walk)
    const isBlown = t >= 180 && t < 240
    clawd(b, mine, {
      look: 1, step: (t >= 116 && t < 138) || (t >= 184 && t < 200) ? Math.floor(t / 4) % 2 : 0, isSooty,
      front: t < 30 ? 'out' : t >= 254 ? 'up' : 'down', back: t >= 254 && t < 300 && t % 12 < 6 ? 'up' : 'down',
      eyes: isBlown ? undefined : t >= 254 ? 'happy' : t >= 90 && t < 110 ? 'wide' : undefined, mouth: t >= 254 && !isSooty ? 'grin' : undefined,
      isBlinking: blinks(t) || (t >= 214 && t % 12 < 2),
    })
    // the button on its post
    if (t < 110) {
      line(me, 8, 0, 8, 2, 'l')
      put(at(me, 7), 0, 3, [t >= 22 && t < 34 ? 'RRR' : 'rrr'])
    }
    if (t >= 154 && t < 172) words(me, walk, Math.min(top, 12), '...', '#fff2a8')
    if (t >= 180 && t < 196) burst(me, walk + 8, 4, t - 180, 'wyfr', 15)
    // high above, it bursts into fireworks
    for (const [from, dx, ink] of [[236, pad - 10, 'wPP'], [250, pad + 7, 'wyy'], [262, pad - 2, 'wcc'], [276, pad + 1, 'wjj']] as const) burst(me, dx, top - 3, t - from, ink, 12)
    if (t >= 262) words(me, walk - 1, Math.min(top, 12), 'wow', '#fff2a8')
  },
}

const COW = ['..........w.w', '..........www', 'kwwkkwwwwwwew', '.wwkkwwwkwwPP', '.wwwwwwkkww..', '..wwPPwwww...', '..k.k...k.k..']
const SAUCER = ['.....cccc.....', '....cwwccc....', '...vvvvvvvv...', 'vvyvvyvvyvvyvv', '..VVVVVVVVVV..']

export const ufo: Act = {
  friends: [], back: 8, front: 40, ticks: 340, isWork: true,
  draw: (t, { me, mine, top }) => {
    const spotX = 24
    const roof = Math.max(7, top - 4)
    const x = path(t, [[20, 40], [58, spotX], [136, spotX], [160, 34], [176, 34], [200, spotX], [268, spotX], [300, 34]])
    const high = path(t, [[20, top + 2], [58, roof], [136, roof], [160, top + 3], [176, top + 3], [200, roof], [268, roof], [300, top + 3]])
    const isLifting = t >= 66 && t < 134
    const isLowering = t >= 206 && t < 264
    const isAway = t >= 134 && t < 206
    const cow = isLifting ? Math.round(seg(t, 76, 128) * (roof - 1)) : isLowering ? Math.round((1 - seg(t, 212, 258)) * (roof - 1)) : 0

    if (isLifting || isLowering)
      for (let up = 0; up < roof; up++) {
        const wide = Math.round(4 + (1 - up / roof) * 4)
        for (let dx = -wide; dx <= wide; dx++) if ((dx + up + t) % 3 === 0) spot(me, spotX + dx, up, Math.abs(dx) === wide ? 'y' : 'Y')
      }
    if (!isAway) {
      const swing = cow > 0 ? Math.round(Math.sin(t / 7)) : 0
      // what is inside the saucer no longer shows
      const inside = (art: string[], up: number) => art.slice(Math.max(0, up + art.length - Math.round(high) - 1))
      put(at(me, spotX + swing), -6, cow, inside(COW, cow))
      // it comes back changed
      if (t >= 206) {
        put(at(me, spotX + swing), 3, cow + 4, inside(['kkkkk', '.k.k.'], cow + 4))
        put(at(me, spotX + swing), 3, cow + 7, inside(['.y.', '.p.', 'ppp'], cow + 7))
      }
    }
    if (high < top + 3) {
      put(at(me, x), -7, Math.round(high), SAUCER)
      for (let i = 0; i < 4; i++) spot(me, x - 6 + ((Math.floor(t / 3) + i * 3) % 13), high + 1, 'r')
    }
    const isShocked = (t >= 66 && t < 150) || (t >= 206 && t < 230)
    clawd(me, mine, {
      look: 1, eyes: isShocked ? 'wide' : t >= 290 ? 'happy' : undefined, mouth: isShocked ? 'open' : t >= 290 ? 'grin' : undefined,
      front: t >= 100 && t < 150 && t % 12 < 6 ? 'up' : t >= 296 ? 'up' : 'down', lift: t >= 66 && t < 76 ? arc(seg(t, 66, 76), 2) : 0, isBlinking: blinks(t),
    })
    if (t < 20 || (t >= 176 && t < 190)) say(me, 34 - 20, 8, '♪', '#ffd54a')
    if (t >= 66 && t < 100) say(me, 7, 9, '!', '#fff2a8')
    if (t >= 150 && t < 176) words(me, 8, Math.min(top, 10), '...', '#fff2a8')
    if (t >= 264 && t < 290) say(me, 7, 9, '?', '#fff2a8')
    if (t >= 290) say(me, 9 + Math.sin(t / 6), 8 + ((t / 10) % 4), '♥', '#ff5f7a')
    if (t < 66) words(me, spotX + 9, 9, t % 40 < 24 ? 'moo' : '', '#fff2a8')
    if (t >= 300) words(me, spotX - 1, Math.min(top, 10), 'MOO.', '#fff2a8')
  },
}

const SKULL = ['....nnnnnnn..', '..nnnnnnnnnnn', '.nnnnkknnnnnn', 'nnnnnkknnnnnn', 'nnnnnnnnnnnnn', 'NNnnnnnnnnn..', '.w.w.w.Nnnn..']
const JAW = ['.w.w.w.nnn...', 'nnnnnnnnnn...', '.NNNNNNNN....']
const BONE = ['w...w', 'wwwww', 'w...w']

export const dino: Act = {
  friends: [], back: 14, front: 36, ticks: 320, isWork: true,
  draw: (t, { me, mine, top }) => {
    const hole = 14
    const isDigging = t < 84
    const rise = Math.round(path(t, [[124, -10], [172, Math.min(4, top - 9)]]))
    const isAlive = t >= 180
    const jaw = isAlive && t < 214 ? (t % 16 < 9 ? 2 : 0) : t >= 248 && t < 268 ? (t % 6 < 3 ? 2 : 0) : 0

    // the heap he digs
    const heap = Math.round(seg(t, 6, 80) * 4)
    for (let up = 0; up < heap; up++) line(me, hole + 13 + up, up, hole + 21 - up, up, up === heap - 1 ? 'b' : 'B')
    line(me, hole - 4, -1, hole + 10, -1, 'k')
    if (t >= 124) {
      const x = hole - 1
      emerge(at(me, x), 0, rise + 3 + jaw, SKULL)
      emerge(at(me, x), 0, rise, JAW)
      if (rise >= 0) line(me, x + 10, rise, x + 11, rise + 3 + jaw, 'n')
      if (isAlive) {
        spot(me, x + 5, rise + 3 + jaw + 4, t >= 252 ? 'y' : 'r')
        spot(me, x + 6, rise + 3 + jaw + 3, t >= 252 ? 'y' : 'r')
      }
    }
    const jump = t >= 186 && t < 200 ? arc(seg(t, 186, 200), 4) : 0
    const back = path(t, [[184, 0], [202, -7], [224, -7], [244, 0]])
    const b = at(me, back)
    const isScared = t >= 182 && t < 224
    const isThrowing = t >= 224 && t < 240
    clawd(b, mine, {
      look: 1, lift: jump, front: isDigging ? (t % 14 < 7 ? 'down' : 'out') : isThrowing ? 'up' : t >= 90 && t < 122 ? (t % 6 < 3 ? 'out' : 'down') : 'down',
      back: isScared ? 'up' : 'down', eyes: isScared ? 'wide' : t >= 268 ? 'happy' : undefined, mouth: isScared ? 'open' : t >= 268 ? 'grin' : undefined, isBlinking: blinks(t),
    })
    if (isDigging) {
      put(at(me, 7), 0, t % 14 < 7 ? 0 : 3, ['b....', '.bb..', '...LL', '...LL'])
      const p = (t % 14) / 14
      if (p > 0.5) put(at(me, 11 + (p - 0.5) * 24), 0, Math.round(arc(p - 0.5, 8) + 2), ['bB'])
    }
    // the bone, found, brushed, and in the end given back
    if (t >= 84 && t < 224) {
      const up = Math.round(path(t, [[84, 0], [96, 3], [118, 3], [128, 0]]))
      if (t < 128) put(at(me, 9), 0, up, BONE)
      else put(at(me, -13), 0, 0, BONE)
      if (t >= 90 && t < 118) {
        put(at(me, 8 + (t % 6 < 3 ? 0 : 3)), 0, up + 3, ['.bb', 'yy.'])
        spot(me, 9 + ((t * 3) % 6), up + 3 + (t % 3), 'w')
      }
      if (t >= 98 && t < 122) words(me, 11, Math.min(top, 11), '!', '#fff2a8')
    }
    if (isThrowing || (t >= 240 && t < 248)) {
      const p = seg(t, 228, 248)
      put(at(me, 6 + p * 12), 0, Math.round(5 + arc(p, 4) - p * 2), t % 6 < 3 ? BONE : ['ww.', '.w.', '.w.', '.ww'])
    }
    if (isAlive && t < 214) words(me, 6, Math.min(top, 12), 'RAAAR!', '#ff8a5c')
    if (t >= 248 && t < 272) words(me, 6, Math.min(top, 12), 'crunch', '#fff2a8')
    if (t >= 272) for (let i = 0; i < 2; i++) say(me, 7 + i * 5 + Math.sin(t / 6 + i), 8 + ((t / 9 + i * 2) % 4), '♥', '#ff5f7a')
    if (t >= 182 && t < 214) sweat(b, t)
  },
}

const CHEST = ['.bbbbbbbbb.', 'bbbbbbbbbbb', 'yyyyyyyyyyy', 'bbbbyyybbbb', 'bbbbyKybbbb', 'BBBBBBBBBBB']
const OPEN = ['bbbbbbbbbbb', 'BBBBBBBBBBB', '...........', '.yYyyyYyyy.', 'yyyYyycyyYy', 'bbbbyKybbbb', 'BBBBBBBBBBB']

export const pirate: Act = {
  friends: [], back: 10, front: 36, ticks: 320, place: 'sea', isWork: true,
  draw: (t, { me, mine, top }: Stage) => {
    const captain = { ...mine, skin: 'pirate' }
    const x = path(t, [[30, 0], [70, 14], [288, 14], [314, 0]])
    const isReading = t < 30
    const isDigging = t >= 74 && t < 132
    const rise = Math.round(path(t, [[120, -6], [156, 0]]))
    const isOpen = t >= 178
    const b = at(me, x)

    // the cross on the sand
    if (t < 120) for (const [dx, du] of [[-2, -1], [0, 0], [2, -1], [-2, 1], [2, 1]] as const) spot(me, 26 + dx, du - 1, 'r')
    if (t >= 120) {
      emerge(at(me, 21), 0, rise, isOpen ? OPEN : CHEST)
      line(me, 19, -1, 34, -1, 'N')
    }
    if (isOpen)
      for (let i = 0; i < 7; i++) {
        const fall = (t + i * 7) % 22
        const p = fall / 22
        if (t < 240) spot(me, 26 + (i - 3) * 2.2 * (0.4 + p), 4 + arc(p, 3 + (i % 3)), fall % 4 < 2 ? 'y' : 'Y')
      }
    const isShut = t >= 262
    clawd(b, captain, {
      look: 1, step: (t >= 30 && t < 70) ? Math.floor(t / 5) % 2 : 0,
      front: isDigging ? (t % 14 < 7 ? 'down' : 'out') : isReading ? 'out' : isOpen && !isShut ? 'up' : 'down',
      back: isOpen && t < 240 ? 'up' : 'down', eyes: t >= 182 && t < 240 ? 'happy' : t >= 244 && t < 280 ? 'wide' : t >= 296 ? 'happy' : undefined,
      mouth: (t >= 182 && t < 240) || t >= 296 ? 'grin' : undefined, lift: t >= 196 && t < 236 ? zigzag(t, 4) : 0, isBlinking: blinks(t),
    })
    if (isReading) {
      put(at(b, 8), 0, 2, ['NnnnnnnN', 'NnkknnnN', 'NnnnkrnN', 'NnnnrknN', 'NNNNNNNN'])
      if (t > 16) say(b, 12, 9, '!', '#fff2a8')
    }
    if (isDigging) {
      put(at(b, 7), 0, t % 14 < 7 ? 0 : 3, ['b....', '.bb..', '...LL', '...LL'])
      const p = (t % 14) / 14
      if (p > 0.5) put(at(b, 11 + (p - 0.5) * 16), 0, Math.round(arc(p - 0.5, 8) + 1), ['nN'])
    }
    // a parrot takes the crown
    if (t >= 206) {
      const px = path(t, [[206, 36], [236, 25], [250, 25], [284, x]])
      const up = Math.round(path(t, [[206, top], [236, 6], [250, 7], [284, Math.min(9, top - 3)]]))
      const flap = t >= 284 ? 1 : Math.floor(t / 3) % 2
      put(at(me, px), -3, up, flap ? ['..rr..', '.rrewy', 'urrryy', 'uur...', 'u.y...'] : ['urr...', '.urew.', '..rryy', '..r...', '..y...'])
      if (t >= 240) put(at(me, px), -2, up + 5, ['y.y.y', 'yyyyy'])
      if (t >= 248 && t < 262) words(me, px, Math.min(top, up + 8), 'coco!', '#fff2a8')
    }
    if (t >= 244 && t < 282) say(b, 7, 10, '?', '#fff2a8')
    if (t >= 296) say(b, 8, 9, '♪', '#ffd54a')
    if (t >= 156 && t < 180) words(me, 26, Math.min(top, 10), '!', '#fff2a8')
    if (t >= 178 && t < 190) burst(me, 26, 5, t - 178, 'wYy', 12)
  },
}
