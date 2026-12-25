import { arc, at, blinks, box, burst, clawd, line, path, say, seg, sweat, words, zigzag } from '../actor'
import type { Act } from '../actor'
import { put, spot } from '../canvas'
import type { Brush } from '../canvas'

const NOTES = ['♪', '♫', '♩']
const INKS = ['#ffd54a', '#ff8fb1', '#8fd3ff', '#b6f08a']

const guitar = (b: Brush, strum: number) => {
  put(b, -2, 1, ['.rrr..', 'rrkrr.', 'rrrrr.', '.rrr..'])
  line(b, 2, 3, 8, 6, 'n')
  spot(b, 9, 6, 'B')
  spot(b, 9, 7, 'B')
  spot(b, 0, 2 + strum, 'w')
}

export const concert: Act = {
  friends: [20, -20], back: 28, front: 28, ticks: 340, place: 'stage', isWork: true,
  draw: (t, { me, mine, friends, top }) => {
    const [bass, drums] = [friends[0]!, friends[1]!]
    const isPlaying = t >= 40 && t < 268
    const isSolo = t >= 140 && t < 220
    const isFinal = t >= 270
    const beat = Math.floor(t / 5)
    const leap = isSolo ? arc(seg(t % 40, 8, 32), Math.min(4, top - 8)) : t >= 256 && t < 276 ? arc(seg(t, 256, 276), Math.min(4, top - 8)) : 0

    // the drummer behind his kit
    clawd(drums.b, drums.who, { isSitting: true, lift: 2, look: 1, front: isPlaying && beat % 2 ? 'up' : 'out', back: isPlaying && beat % 2 === 0 ? 'up' : 'down', eyes: isFinal ? 'happy' : undefined })
    put(drums.b, -1, 0, ['.wwwwwww.', 'rrrrrrrrr', 'rrrwwwrrr', 'rrrrrrrrr', '.K.....K.'])
    line(drums.b, 10, 0, 10, 4, 'l')
    line(drums.b, 8, 5, 12, 5, isPlaying && t % 10 < 3 ? 'Y' : 'y')
    // the guitarist
    clawd(bass.b, bass.who, { look: 1, lift: isPlaying && beat % 2 ? 1 : 0, front: 'out', isBlinking: blinks(t + 9), eyes: isSolo || isFinal ? 'happy' : undefined, step: isPlaying ? beat % 2 : 0 })
    guitar(bass.b, isPlaying ? beat % 2 : 0)

    // and him: the singer, then the hero of the solo
    const front = at(me, path(t, [[140, 0], [158, 4], [204, 4], [220, 0]]))
    clawd(front, mine, {
      lift: Math.round(leap) + (isPlaying && !isSolo && beat % 2 ? 1 : 0), step: isPlaying ? beat % 2 : 0, look: isSolo ? 1 : 0,
      front: isSolo || isFinal ? 'out' : isPlaying && beat % 8 < 4 ? 'up' : 'out', back: isFinal ? 'up' : 'down',
      eyes: isSolo || (isFinal && t > 290) ? 'happy' : undefined, mouth: isPlaying ? (beat % 2 ? 'open' : undefined) : isFinal ? 'grin' : undefined, isBlinking: blinks(t),
    })
    if (isSolo) guitar(at(front, 0), t % 4 < 2 ? 1 : 0)
    else {
      // the microphone, dropped at the end
      const drop = seg(t, 296, 308)
      const bounce = t >= 308 && t < 320 ? arc(seg(t, 308, 320), 2) : 0
      if (t < 296) {
        line(me, 8, 0, 8, 3, 'l')
        put(at(me, 7), 0, 4, ['KK', 'KK'])
      } else put(at(me, 7 + drop * 3), 0, Math.round((1 - drop * drop) * 4 + bounce), drop < 1 ? ['KK', 'KK'] : ['KKll'])
    }
    if (t >= 14 && t < 40) words(me, 0, Math.min(top - 1, 11), String(3 - Math.floor((t - 14) / 9)) + '...', '#fff2a8')
    if (isPlaying)
      for (let i = 0; i < (isSolo ? 7 : 4); i++) {
        const rise = (t / 3 + i * 3.1) % 10
        say(me, -26 + ((i * 17) % 53) + Math.sin(rise) * 1.5, 4 + rise, NOTES[i % 3]!, INKS[i % 4]!)
      }
    // fire at both ends of the stage for the solo
    if (isSolo && t % 40 >= 20)
      for (const x of [-9, 12]) for (let up = 0; up < Math.min(9, (t % 40) - 19); up++) line(me, x + (up + t) % 2, up, x + 2 - ((up + t) % 3 === 0 ? 1 : 0), up, up > 4 ? 'f' : 'y')
    if (isFinal) {
      for (let i = 0; i < 26; i++) spot(me, -27 + ((i * 23) % 55), top - (((t - 270) / 3 + i * 5) % (top + 1)), 'ryPcj'[i % 5]!)
      if (t >= 308) words(me, 0, Math.min(top, 12), 'THANK YOU!', '#fff2a8')
    }
    if (t >= 308 && t < 316) burst(me, 11, 1, t - 308, 'wvv', 6)
  },
}

const RABBIT = ['.w.w..', '.P.P..', '.www..', 'wwewP.', 'wwwww.', '.w..ww']
const HAT = ['KKKKKKKKKKK', '..KKKKKKK..', '..rrrrrrr..', '..KKKKKKK..', '..KKKKKKK..']

export const magic: Act = {
  friends: [], back: 14, front: 34, ticks: 320, place: 'stage', isWork: true,
  draw: (t, { me, mine, top }) => {
    const wizard = { ...mine, skin: 'wizard' }
    const table = 16
    box(me, table - 6, table + 6, 2, 2, 'M')
    line(me, table - 6, 1, table + 6, 1, 'p')
    for (const x of [table - 5, table + 5]) line(me, x, 0, x, 1, 'M')
    const taps = (from: number) => t >= from && t < from + 16
    const isTap = taps(16) || taps(84) || taps(180)
    const isSock = t >= 40 && t < 76
    const isOne = t >= 108
    const isMany = t >= 196
    // out of the hat comes the wrong thing first
    if (isSock) put(at(me, table - 2), 0, Math.round(path(t, [[40, 2], [52, 7], [64, 7], [76, 2]])), ['.rr', '.ww', '.rr', 'rrr'])
    const out = Math.round(path(t, [[100, 0], [116, 7]]))
    if (t >= 100 && t < 136) put(at(me, table - 3), 0, out + 1, RABBIT)
    put(at(me, table - 5), 0, 3, HAT)
    // it hops down, then there are three, and one more
    if (t >= 136) {
      const p = seg(t, 136, 160)
      const hop = t >= 164 ? Math.abs(Math.sin(t / 7)) * 2 : arc(p, 4)
      put(at(me, table + p * 10), -3, Math.round(hop + (1 - p) * 8), RABBIT)
    }
    if (isMany) {
      const p = seg(t, 196, 224)
      put(at(me, table - p * 8), -3, Math.round(arc(p, 5) + (1 - p) * 7 + (p === 1 ? Math.abs(Math.sin(t / 6 + 2)) * 2 : 0)), RABBIT)
      const q = seg(t, 214, 240)
      if (t >= 214) put(at(me, table + q * 2), -3, Math.round(arc(q, 3) + (1 - q) * 8 + (q === 1 ? 3 : 0)), RABBIT)
    }
    const isOnHead = t >= 252
    clawd(me, wizard, {
      look: 1, front: isTap ? 'out' : isOne && !isMany ? 'up' : 'down', back: (isOne && t < 180) ? 'up' : 'down',
      eyes: isSock ? 'wide' : isOne && t < 180 ? 'happy' : isOnHead && t > 280 ? 'happy' : isOnHead ? 'wide' : undefined,
      mouth: isOne && t < 180 ? 'grin' : isOnHead && t < 280 ? 'open' : undefined, isBlinking: blinks(t),
    })
    if (isTap) {
      const up = 8 - (Math.floor(t / 4) % 2) * 2
      line(me, 6, 4, 11, up, 'k')
      spot(me, 12, up, 'w')
      for (let i = 0; i < 5; i++) spot(me, 12 + ((t * 3 + i * 5) % 9), 8 + ((t + i * 3) % Math.max(2, top - 8)), i % 2 ? 'y' : 'c')
    }
    if (isOnHead) {
      const p = seg(t, 252, 272)
      // the last one lands where the hat was
      put(at(me, path(t, [[252, 14], [272, 0]])), -3, Math.round(arc(p, 3) + 7 - (1 - p) * 4), RABBIT)
    }
    if (isSock && t < 76) say(me, 7, 9, '?', '#fff2a8')
    if (isMany && !isOnHead) sweat(me, t)
    if (t >= 108 && t < 140) words(me, table, Math.min(top, 13), 'ta-da!', '#fff2a8')
    if (t >= 286) words(me, table, Math.min(top, 11), 'ta... da?', '#fff2a8')
  },
}
