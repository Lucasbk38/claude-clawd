import { arc, at, blinks, box, burst, clawd, line, path, say, seg, sweat, words, zigzag } from '../actor'
import type { Act } from '../actor'
import { put, spot } from '../canvas'
import type { Brush } from '../canvas'

const table = (b: Brush, from: number, to: number, high: number, ink = 'b') => {
  line(b, from, high, to, high, ink)
  line(b, from, high - 1, to, high - 1, 'B')
  for (const x of [from + 1, to - 1]) for (let up = 0; up < high - 1; up++) spot(b, x, up, 'B')
}

const steam = (b: Brush, x: number, up: number, t: number, n = 3) => {
  for (let i = 0; i < n; i++) {
    const rise = (t / 4 + i * 2.7) % 6
    spot(b, x + i * 3 + Math.sin(rise + i) * 1.2, up + rise, rise > 4 ? 'V' : 'v')
  }
}

export const raclette: Act = {
  friends: [34], back: 8, front: 40, ticks: 320, place: 'inside', isWork: true,
  draw: (t, { me, mine, friends, top }) => {
    const friend = friends[0]!
    table(me, 7, 27, 2)
    // the half wheel under its heater
    const scraped = seg(t, 80, 104)
    const melt = seg(t, 20, 70) * (1 - scraped)
    const cheese = t < 104 ? 0 : 1
    line(me, 23, 3, 23, 8, 'L')
    line(me, 15, 8, 23, 8, 'K')
    line(me, 15, 9, 23, 9, 'K')
    for (let x = 15; x <= 21; x++) spot(me, x, 7, t < 80 && (x + Math.floor(t / 3)) % 3 ? 'f' : 'r')
    box(me, 15, 22, 3, 5 - cheese, 'y')
    line(me, 15, 3, 22, 3, 'N')
    line(me, 22, 3, 22, 5 - cheese, 'N')
    if (melt > 0) {
      for (let x = 15; x <= 21; x++) spot(me, x, 5 - cheese, (x + Math.floor(t / 4)) % 4 ? 'Y' : 'w')
      for (let up = 4; up > 4 - melt * 3; up--) spot(me, 14, up, 'Y')
      steam(me, 16, 6, t, 2)
    }
    // the potatoes, Clawd's then the friend's
    const covered = t >= 96
    for (const [from, isMine] of [[8, true], [24, false]] as const) {
      line(me, from - 1, 3, from + 4, 3, 'w')
      const eaten = isMine && t >= 150
      if (!eaten) put(at(me, from), 0, 4, ['nn', 'nN'])
      put(at(me, from), 2, 4, ['nn', 'Nn'])
      if (covered && isMine && !eaten) line(me, from, 6, from + 3, 6, 'y')
      if (covered && isMine) spot(me, from + 3, 5, 'y')
    }
    // the scrape: the melted top slides over the potatoes
    if (scraped > 0 && scraped < 1) {
      const x = 16 - scraped * 7
      line(me, x, 6, x + 4, 6, 'Y')
      line(me, x + 1, 7, x + 5, 7, 'v')
      spot(me, x + 6, 7, 'b')
    }
    const isScraping = t >= 72 && t < 108
    const bite = t >= 130 && t < 150
    const isMm = t >= 150 && t < 200
    const isPulling = t >= 206 && t < 286
    const isSnapped = t >= 270

    clawd(me, mine, {
      look: 1, front: isScraping || bite || (isPulling && t < 270) ? 'out' : 'down', eyes: isMm || t >= 290 ? 'happy' : undefined,
      mouth: bite ? 'open' : isMm || t >= 286 ? 'grin' : undefined, lift: isMm ? zigzag(t, 6) / 4 : 0, isBlinking: blinks(t),
    })
    if (bite) {
      const p = seg(t, 130, 146)
      put(at(me, path(t, [[130, 8], [146, 1]])), 0, Math.round(4 - p * 2), ['yy', 'nn'])
      line(me, 7, 4, 8 - p * 5, 4 - p * 2, 'v')
    }
    if (isMm) say(me, 6, 9 + seg(t, 150, 200) * 3, '♥', '#ff5f7a')
    const isHit = isSnapped && t < 320
    clawd(friend.b, friend.who, {
      look: 1, front: isPulling && t < 270 ? 'out' : t > 110 && t < 200 && t % 24 < 8 ? 'up' : 'down',
      eyes: isHit && t >= 280 ? 'wide' : t > 160 && t < 200 ? 'happy' : undefined, mouth: t > 170 && t < 200 && t % 8 < 4 ? 'open' : isPulling && t > 240 ? 'open' : undefined, isBlinking: blinks(t + 9),
    })
    // the string of cheese, stretched by both until it gives
    if (isPulling) {
      const apart = seg(t, 212, 262)
      const left = path(t, [[206, 9], [262, 7]])
      const right = path(t, [[206, 14], [262, 28]])
      const high = Math.min(top - 1, 5 + apart * 5)
      line(me, 6, 4, left, high, 'v')
      line(me, 28, 4, right, high, 'v')
      if (!isSnapped) {
        const sag = 3 * (1 - apart)
        for (let x = Math.round(left); x <= right; x++) {
          const p = (x - left) / Math.max(1, right - left)
          const up = high - arc(p, sag)
          spot(me, x, up, 'y')
          if (apart < 0.5 || p < 0.15 || p > 0.85) spot(me, x, up - 1, 'Y')
        }
        put(at(me, 11), 0, 3, ['yy'])
        if (t > 250) words(me, 17, Math.min(top, 12), '!', '#fff2a8')
      }
    }
    if (isSnapped) {
      const fly = seg(t, 270, 279)
      if (fly < 1) line(me, 17 + fly * 13, 8 - arc(fly, 1), 21 + fly * 13, 8, 'y')
      else {
        put(friend.b, -3, 6, ['.yyyyy.', 'yyYyyyy', '.y..y.y'])
        if (t < 288) burst(friend.b, 0, 8, t - 279, 'yyY', 8)
      }
      line(me, 8, 6, 8, 3 + Math.sin(t / 3), 'y')
    }
    if (t >= 290) words(me, 6, Math.min(top, 12), 'ha ha!', '#fff2a8')
  },
}

export const fondue: Act = {
  friends: [30], back: 8, front: 36, ticks: 300, place: 'inside', isWork: true,
  draw: (t, { me, mine, friends, top }) => {
    const friend = friends[0]!
    table(me, 7, 23, 1)
    for (let x = 12; x <= 18; x++) spot(me, x, 2, (x + Math.floor(t / 2)) % 3 ? 'f' : 'y')
    // the pot
    box(me, 10, 20, 3, 5, 'r')
    line(me, 11, 3, 19, 3, 'R')
    line(me, 20, 5, 22, 5, 'K')
    line(me, 10, 6, 20, 6, 'y')
    for (let i = 0; i < 3; i++) spot(me, 11 + ((Math.floor(t / 6) * 3 + i * 4) % 9), 6, 'Y')
    steam(me, 12, 8, t, 3)

    const isLost = t >= 100
    const isPulled = t >= 100 && t < 190
    const isLaughing = t >= 124 && t < 190
    const fishing = t >= 190 && t < 232
    const isFound = t >= 232
    const stir = (phase: number) => [Math.round(Math.cos(t / 6 + phase) * 2), Math.round(Math.sin(t / 6 + phase))] as const

    // Clawd's fork, then the friend's
    const [sx, su] = stir(0)
    const lifted = path(t, [[84, 0], [100, 1], [190, 1], [204, 0], [222, 0], [236, 1]])
    const eating = path(t, [[248, 0], [266, 1]])
    const tipX = Math.round(13 + sx * (1 - lifted) - eating * 11)
    const tipU = Math.round(6 + su * (1 - lifted) + lifted * Math.min(4, top - 7) - eating * (top > 10 ? 8 : 6))
    const laughs = isLaughing ? Math.floor(t / 3) % 2 : 0
    clawd(me, mine, {
      look: 1, front: 'out', lift: t >= 268 ? zigzag(t, 4) / 2 : 0, eyes: t >= 101 && t < 124 ? 'wide' : t >= 256 ? 'happy' : undefined,
      mouth: t >= 101 && t < 124 ? 'open' : t >= 256 ? 'grin' : undefined, isBlinking: blinks(t),
    })
    line(me, 7, 4, tipX, tipU, 'w')
    if (t < 70 || (isFound && t < 266)) {
      put(at(me, tipX), 0, tipU - 1, ['nn', 'nn'])
      if (isFound) line(me, tipX, tipU - 1, tipX + 1, tipU - 2, 'y')
    }
    // the bread, left behind, bobbing
    if (t >= 70 && !isFound) put(at(me, 16), 0, 6 + (Math.floor(t / 7) % 2), ['nn', 'NN'])
    if (t >= 101 && t < 124) words(me, 6, Math.min(top, 12), '!', '#fff2a8')
    if (isLost && fishing) sweat(me, t)

    const his = stir(2.5)
    const drops = t >= 160 && t < 190
    clawd(friend.b, friend.who, { look: 1, front: 'out', lift: laughs, eyes: isLaughing && !drops ? 'happy' : drops && t > 170 ? 'wide' : undefined, mouth: isLaughing ? 'open' : undefined, isBlinking: blinks(t + 9) })
    const fx = 14 - his[0]
    const fu = 6 + his[1] + (drops ? 3 : 0)
    line(friend.b, 7, 4 + laughs, fx, fu, 'w')
    if (!drops && t < 244) put(at(friend.b, fx), 0, fu - 1, ['nn', 'nn'])
    else if (t >= 160 && t < 178) put(at(me, 18), 0, Math.round(Math.max(6, fu + arc(seg(t, 160, 178), 2) - seg(t, 160, 178) * 5)), ['nn', 'NN'])
    if (isLaughing) words(me, 23, Math.min(top, 12 - (Math.floor(t / 5) % 2)), 'ha ha', '#fff2a8')
    // and the spoon that saves the day
    if (fishing) {
      const dip = path(t, [[190, 9], [208, 4], [222, 4], [232, 8]])
      line(me, 6, 8, 15, dip + 2, 'v')
      put(at(me, 15), 0, Math.round(dip), ['v..v', '.vv.'])
    }
    if (t >= 232 && t < 240) burst(me, 14, 9, t - 232, 'wyy', 8)
    if (t >= 270) say(me, 6, 10, '♥', '#ff5f7a')
  },
}

/** A disc of dough seen as it spins: now wide, now narrow. */
const dough = (b: Brush, x: number, up: number, t: number) => {
  const wide = 4 + Math.round(Math.abs(Math.sin(t / 3)) * 3)
  line(b, x - wide, up, x + wide, up, 'n')
  line(b, x - wide + 2, up + 1, x + wide - 2, up + 1, 'n')
  spot(b, x - wide + (t % wide) * 2, up, 'Y')
}

const PIZZA = ['...nnnnnnnnn...', '.nnyyrryyyrrnn.', 'nyyrryyygyyyyyn', 'NNyNNNyNNNNyNNN']

export const pizza: Act = {
  friends: [], back: 10, front: 16, ticks: 260, place: 'inside', isWork: true,
  draw: (t, { me, mine, top }) => {
    // bare head: a hat would hide the dough
    const cook = { ...mine, skin: 'classic' }
    const HAND = 8
    // two good throws, then one too high
    const throws = [[20, 44, 3], [50, 80, 5]] as const
    const flying = throws.find(([from, to]) => t >= from && t < to)
    const isUp = t >= 92 && t < 112
    const isStuck = t >= 112 && t < 168
    const isFalling = t >= 168 && t < 180
    const isWorn = t >= 180 && t < 236
    const ceiling = top - 1
    const isStartled = (t >= 108 && t < 130) || (t >= 160 && t < 180)

    clawd(me, cook, {
      front: isWorn ? 'down' : 'up', back: t < 130 ? 'up' : 'down', look: 0,
      eyes: isStartled ? 'wide' : t >= 236 ? 'happy' : undefined, mouth: t >= 236 ? 'grin' : isStartled ? 'open' : undefined,
      isBlinking: blinks(t) || (t >= 184 && t < 204), lift: t >= 236 ? zigzag(t, 4) / 2 : 0,
    })
    if (t < 92) {
      const high = flying ? arc(seg(t, flying[0], flying[1]), Math.min(flying[2], top - HAND - 1)) : 0
      dough(me, 0, Math.round(HAND + high), flying ? t : 0)
    }
    if (isUp) dough(me, 0, Math.round(HAND + seg(t, 92, 112) * (ceiling - HAND)), t)
    if (isStuck) {
      line(me, -5, ceiling, 5, ceiling, 'n')
      line(me, -3, ceiling + 1, 3, ceiling + 1, 'n')
      // it starts to sag, one drop at a time
      const sag = Math.floor(seg(t, 140, 168) * 3)
      for (let i = 1; i <= sag; i++) spot(me, -2, ceiling - i, 'n')
      if (t > 146) spot(me, 3, ceiling - Math.floor(((t - 146) / 3) % 4), 'r')
      if (t < 158) say(me, 8, 8, '?', '#fff2a8')
      else say(me, 8, 8, '!', '#fff2a8')
    }
    if (isFalling) {
      const p = seg(t, 168, 180)
      put(me, -7, Math.round(ceiling - p * p * (ceiling - 5)), PIZZA)
    }
    if (isWorn) {
      const slide = Math.round(seg(t, 204, 236) * 4)
      put(me, -7, 5 - slide, PIZZA)
      line(me, -6, 5 - slide, -6, 2 - slide, 'y')
      line(me, 5, 5 - slide, 5, 3 - slide, 'y')
      if (t < 188) burst(me, 0, 7, t - 180, 'wyn', 8)
    }
    if (t >= 236) {
      put(at(me, 7), 0, 3, ['nnnn', 'yry.', 'yy..'])
      say(me, 9, 9, '♥', '#ff5f7a')
      words(me, 0, Math.min(top, 12), 'mmm!', '#fff2a8')
    }
  },
}

const CAN = ['..uuu..', 'uuuuuuu', 'uuuuuu.', 'UUUUUU.']

export const plant: Act = {
  friends: [], back: 8, front: 30, ticks: 320, isWork: true,
  draw: (t, { me, mine, top }) => {
    const stem = 18
    const most = top - 4
    const high = Math.round(path(t, [[30, 0], [70, most * 0.3], [90, most * 0.3], [130, most * 0.7], [150, most * 0.7], [186, most]]))
    const isBloom = t >= 190
    const isHungry = t >= 214 && t < 270
    const isWatering = t < 186 && t % 60 >= 8 && t % 60 < 40

    put(at(me, stem), -4, 0, ['rrrrrrrrr', '.RRRRRRR.', '.RrrrrrR.'])
    const sway = (up: number) => Math.sin(up / 3 + t / 12) * (up / most) * 2
    for (let up = 3; up < 3 + high; up++) {
      spot(me, stem + sway(up), up, 'G')
      spot(me, stem + 1 + sway(up), up, 'g')
      if (up % 3 === 2) {
        const side = up % 2 ? -1 : 1
        line(me, stem + sway(up) + side, up, stem + sway(up) + side * 3, up + 1, 'g')
      }
    }
    // the head leans down to him, and snaps
    const lean = path(t, [[214, 0], [232, 10], [240, 10], [262, 0]])
    const hx = stem + sway(3 + high) - lean
    const hu = 3 + high - Math.round((lean / 10) * Math.max(0, high - 4))
    if (high > 0) line(me, stem + sway(3 + high), 3 + high, hx, hu, 'g')
    if (!isBloom) {
      if (high > most * 0.6) put(at(me, hx), -2, hu - 1, ['.PP.', 'gPPg', '.gg.'])
    } else if (isHungry) {
      const isOpen = t < 236
      put(at(me, hx), -3, hu - 2, isOpen ? ['PPPPPP.', 'Pwwww..', 'kk.....', 'Pwwww..', 'PPPPPP.'] : ['.PPPPP.', 'PPPPPPP', 'PwPwPwP', 'PPPPPPP', '.PPPPP.'])
    } else put(at(me, hx), -3, hu - 2, ['.PP.PP.', 'PPyyyPP', '.PyeyP.', 'PPyyyPP', '.PP.PP.'])

    const isCanGone = t >= 236 && t < 272
    const kiss = t >= 280
    clawd(me, mine, {
      look: 1, front: isWatering ? 'out' : isCanGone ? 'up' : 'down', back: isCanGone ? 'up' : 'down', lift: t >= 240 && t < 252 ? arc(seg(t, 240, 252), 3) : 0,
      eyes: isHungry ? 'wide' : kiss || (t >= 194 && t < 214) ? 'happy' : undefined, mouth: isHungry ? 'open' : kiss ? 'grin' : undefined, isBlinking: blinks(t),
    })
    if (!isCanGone && !isHungry && t < 272) {
      put(at(me, 7), 0, isWatering ? 4 : 1, CAN)
      line(me, 13, isWatering ? 6 : 4, 15, isWatering ? 6 : 6, 'u')
    }
    if (isWatering)
      for (let i = 0; i < 3; i++) {
        const fall = (t + i * 3) % 9
        spot(me, 15 + fall * 0.3, 6 - fall * 0.5, 'c')
      }
    if (isHungry && t < 232) put(at(me, 7 + seg(t, 220, 232) * 2), 0, 2, CAN)
    if (t >= 244 && t < 272) words(me, hx, Math.min(top, hu + 5), 'gulp', '#fff2a8')
    // then it spits the can back out, and is sorry
    if (t >= 272) {
      const p = seg(t, 272, 290)
      put(at(me, stem - 4 - p * 5), 0, Math.round(arc(p, 5) + (1 - p) * 6), CAN)
    }
    if (kiss) for (let i = 0; i < 2; i++) say(me, 8 + i * 4 + Math.sin(t / 6 + i), 8 + ((t / 8 + i * 2) % 4), '♥', '#ff5f7a')
    if (t >= 190 && t < 198) burst(me, stem, 3 + most, t - 190, 'wPy', 8)
  },
}
