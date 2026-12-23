import { expect, test } from 'claude-code/testing'

const strip = (over: Record<string, unknown> = {}) => ({
  plugin: 'clawd', surface: 'terminal', component: 'AbovePrompt', requestId: 'b1',
  props: { hasSurvey: false, isCollapsed: false, isWorking: true, maxRows: 20, bodyColumns: 90, scroll: { offset: 0, bodyRows: 20 }, view: {}, ...over },
}) as any

const say = (args: string) => ({ command: 'clawd', args, origin: { kind: 'composer' }, presentation: {} }) as any

const base = (on: any) => {
  const kept = new Map<string, unknown>()
  on('clock.now', () => ({ value: new Date(2026, 11, 23, 12).getTime() }))
  on('store.get', ($: any, e: any) => ({ value: kept.get(e.key) }))
  on('store.set', ($: any, e: any) => { kept.set(e.key, e.value); return { value: undefined } })
  on('ui.render', { component: 'AbovePrompt' }, ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
}
const drawn = async (ui: any) => ((await ui.find({ type: 'Client' })) as any)?.props

test('he has his strip above the prompt, dressed as asked; off hides him', async ($, on) => {
  base(on)
  const ui = await $.ui.mount(strip())
  expect([(await drawn(ui)).width, (await drawn(ui)).height].join()).toBe('90,8')
  await $.command.run(say('santa'))
  expect((await drawn(ui)).props.skin).toBe('santa')
  await $.command.run(say('chess'))
  expect((await drawn(ui)).props.asked).toEqual({ act: 'chess', n: 1 })
  await $.command.run(say('off'))
  expect(await drawn(ui)).toBe(undefined)
  await ui.unmount()
})

test('an unknown word lists outfits and scenes; a narrow window has no Clawd, a low one a lower strip', async ($, on) => {
  base(on)
  const { text } = (await $.command.run(say('toaster'))) as any
  expect(text).toContain('reindeer')
  expect(text).toContain('campfire')
  const narrow = await $.ui.mount(strip({ bodyColumns: 20 }))
  expect(await drawn(narrow)).toBe(undefined)
  await narrow.unmount()
  const low = await $.ui.mount(strip({ maxRows: 7 }))
  expect((await drawn(low)).height).toBe(6)
  await low.unmount()
})
