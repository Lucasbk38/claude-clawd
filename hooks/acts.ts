import type { Act } from './actor'
import * as adventure from './scenes/adventure'
import * as classic from './scenes/classic'
import * as food from './scenes/food'
import * as show from './scenes/show'
import * as sport from './scenes/sport'

export { clawd, HALF } from './actor'
export type { Act, Actor, Place, Stage } from './actor'

const { read, code, fight, build, chess, campfire, ball, dance, fish, shovel, sleep } = classic
const { ski, football, tennis, surf, skate, kart, boxing } = sport
const { raclette, fondue, pizza, plant } = food
const { space, rocket, ufo, dino, pirate } = adventure
const { concert, magic } = show

/** The scenes by theme, as the help lists them. */
export const GROUPS: Record<string, Record<string, Act>> = {
  Work: { code, fight, build, read },
  Sport: { ski, football, tennis, surf, skate, kart, boxing, ball },
  Food: { raclette, fondue, pizza, campfire },
  Adventure: { space, rocket, ufo, dino, pirate },
  Show: { concert, magic, dance },
  Quiet: { chess, fish, plant, shovel, sleep },
}

export const ACTS: Record<string, Act> = Object.assign({}, ...Object.values(GROUPS))

/** What he does while Claude uses a tool. */
export const actOf = (tool: string): string =>
  /Read|Grep|Glob|Search|Fetch/.test(tool) ? 'read' : /Edit|Write/.test(tool) ? 'build' : 'code'
