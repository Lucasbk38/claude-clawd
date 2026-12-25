import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Asked, ClawdProps } from '../types'
import { ACTS, actOf, GROUPS } from './acts'
import { LOW, TALL } from './scene'
import { SKINS, skinAt } from './skins'

const choice = atom({ plugin: 'clawd', key: 'choice' } as const, 'auto')
const isHidden = atom({ plugin: 'clawd', key: 'isHidden' } as const, false)
const hint = atom({ plugin: 'clawd', key: 'hint' } as const, 'code')
const asked = atom({ plugin: 'clawd', key: 'asked' } as const, { act: 'read', n: 0 } as Asked)

const MIN_COLUMNS = 30
/** Rows left to the prompt's own bands before he takes his tall strip. */
const ROOMY = 12
const SCENES = Object.entries(GROUPS).map(([theme, acts]) => `  ${theme}: ${Object.keys(acts).join(', ')}`).join('\n')
const HELP = `Scenes (/clawd <name>):\n${SCENES}\nOutfits: auto, ${Object.keys(SKINS).join(', ')}.\nHide him with /clawd off.`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    const kept = await $.store.get('choice')
    const hidden = await $.store.get('isHidden')

    if (typeof kept === 'string') await update($, choice, () => (kept === 'auto' || SKINS[kept] ? kept : 'auto'))
    await update($, isHidden, () => hidden === true)
    await $.command.register({ name: 'clawd', description: 'Clawd above the prompt: /clawd santa dresses him, /clawd chess plays a scene, /clawd off; alone, it lists them' })

    return started
  })

  on('command.run', { command: 'clawd' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()

    if (word === 'off' || word === 'on') {
      await $.store.set('isHidden', word === 'off')
      await update($, isHidden, () => word === 'off')

      return { text: word === 'off' ? 'Clawd went home. /clawd on calls him back.' : 'Clawd is back.' }
    }
    if (ACTS[word]) {
      await update($, asked, old => ({ act: word, n: old.n + 1 }))

      return { text: `Next scene: ${word}.` }
    }
    if (word !== 'auto' && !SKINS[word]) return { text: HELP }

    await $.store.set('choice', word)
    await $.store.set('isHidden', false)
    await update($, choice, () => word)
    await update($, isHidden, () => false)

    return { text: word === 'auto' ? 'Clawd dresses by the season.' : `Clawd wears: ${word}.` }
  })

  on('tool.call', async ($, e, next) => {
    const suits = actOf(e.tool)

    if ((await read($, hint)) !== suits) await update($, hint, () => suits)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const { bodyColumns, maxRows, hasSurvey, isWorking } = e.props

    if (e.surface !== 'terminal' || hasSurvey || bodyColumns < MIN_COLUMNS || maxRows < LOW || (await read($, isHidden))) return next(e)

    const { Client } = $.ui.resolve(e)
    const now = await $.clock.now()
    const date = new Date(now)
    const props: ClawdProps = {
      skin: skinAt(await read($, choice), now),
      isWorking,
      hint: await read($, hint),
      asked: await read($, asked),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
    }

    return <Client key="strip" module="./clawd.tsx" props={props} width={bodyColumns} height={maxRows >= ROOMY ? TALL : LOW} />
  })
}
