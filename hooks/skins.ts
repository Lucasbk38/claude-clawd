/** An outfit, on Clawd's 11 columns: `hat` stands on his head, `face` covers him from the head down; a dot leaves what is under. */
export type Skin = { hat?: readonly string[]; face?: readonly string[] }

export const SKINS: Record<string, Skin> = {
  classic: {},
  santa: { hat: ['....rrrr...', '...rrrrrrr.', '..rrrrrr.ww', '.wwwwwwwww.'] },
  reindeer: { hat: ['b.b.....b.b', 'bbb.....bbb', '..bb...bb..'], face: ['', '', '.....r.....', '.....r.....'] },
  snow: { hat: ['.....w.....', '...uuuuu...', '..uuuuuuu..', '.wwwwwwwww.'], face: ['', '', '', '.rrrrrrrrr.', '.......rr..'] },
  elf: { hat: ['......gg.y.', '....gggggg.', '..ggggggg..', '.rrrrrrrrr.'] },
  tree: { hat: ['.....y.....', '....ggg....', '...grggg...', '..gggggyg..'], face: ['.ggyggggrg.'] },
  scarf: { hat: ['.PP.....PP.', '.PPPPPPPPP.'], face: ['', '', '', '.gggwggwgg.', '..gg.......'] },
  party: { hat: ['.....y.....', '....PPP....', '....yyy....', '...PPPPP...'] },
  witch: { hat: ['.....pp....', '....ppp....', '...yyyyy...', '.ppppppppp.'] },
  pumpkin: { hat: ['.....gg....', '.....g.....'], face: ['.osoososoo.'] },
  wizard: { hat: ['.....u.....', '....uuu....', '...uuyuu...', '..uuuuuuu..'] },
  crown: { hat: ['.y..y.y..y.', '.yyyyyyyyy.', '.yryyuyyry.'] },
  pirate: { hat: ['...kkkkk...', '..kkkwkkk..', '.kkkkkkkkk.'], face: ['', '......kkkk.', '......kkk..'] },
  cowboy: { hat: ['...bbbbb...', '...bbbbb...', '...BBBBB...', 'bbbbbbbbbbb'] },
  chef: { hat: ['..wwwwwww..', '..wwwwwww..', '...wwwww...', '...WWWWW...'] },
  graduate: { hat: ['.kkkkkkkkk.', '...kkkkk.y.', '.........y.'] },
  headphones: { hat: ['..KKKKKKK..', '.K.......K.'], face: ['K.........K', 'rr.......rr', 'rr.......rr'] },
  sunglasses: { face: ['', '.kkkkkkkkk.', '..kkk.kkk..'] },
  flower: { hat: ['.......P...', '......PyP..', '.......P...'] },
}

const EVERYDAY = ['classic', 'headphones', 'wizard', 'crown', 'cowboy', 'pirate', 'chef', 'graduate']
const HALF_HOUR = 30 * 60_000

/** The outfits of a day; month counts from 1. */
export const seasonal = (month: number, day: number): string[] => {
  if ((month === 12 && day === 31) || (month === 1 && day === 1)) return ['party']
  if (month === 12) return ['santa', 'reindeer', 'snow', 'elf', 'tree', 'scarf']
  if (month === 1 || month === 2) return ['snow', 'scarf', ...EVERYDAY]
  if (month === 10 && day >= 15) return ['witch', 'pumpkin']
  if (month >= 3 && month <= 5) return ['flower', ...EVERYDAY]
  if (month >= 6 && month <= 8) return ['sunglasses', ...EVERYDAY]

  return EVERYDAY
}

/** The outfit to wear now: the chosen one, else one of the season's, a new one each half hour. */
export const skinAt = (choice: string, now: number): string => {
  if (SKINS[choice]) return choice
  const date = new Date(now)
  const list = seasonal(date.getMonth() + 1, date.getDate())

  return list[Math.floor(now / HALF_HOUR) % list.length] ?? 'classic'
}

/** What a friend wears: another outfit of the same season. */
export const friendSkin = (mine: string, month: number, day: number, n: number): string => {
  const list = seasonal(month, day).filter(name => name !== mine)

  return list[n % list.length] ?? 'classic'
}
