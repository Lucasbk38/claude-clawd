import type { ClientModule } from 'claude-code'

import type { ClawdProps } from '../types'
import { hopped, isAsleep, picture, START, step, still } from './scene'
import type { Scene } from './scene'

const TICK = 100
const NAP_TICKS = 5

// The clock's listener outlives the call that started it: it reads the props of the latest one here.
const latest = new WeakMap<object, ClawdProps>()

const Stage: ClientModule<ClawdProps, Scene> = (props, surface) => {
  const { Box, Text } = surface.elements
  const world = () => ({ ...(latest.get(surface) ?? props), columns: surface.columns, rows: surface.rows })

  latest.set(surface, props)

  if (surface.state === undefined) {
    let beat = 0

    surface.setState(START)
    surface.every(TICK, () => {
      const s = surface.state ?? START
      beat += 1

      if (!surface.isWindowFocused || surface.columns === 0) return
      if (surface.isMotionReduced) {
        if (s.x < 0) surface.setState(still(world()))
        return
      }
      if (isAsleep(s) && !latest.get(surface)?.isWorking && beat % NAP_TICKS) return
      surface.setState(step(s, world(), Math.random))
    })
    surface.onPointer(e => {
      if (e.type === 'down') surface.setState(hopped(surface.state ?? START))
    })
  }
  if (surface.columns === 0 || surface.rows === 0) return <Box />

  return (
    <Box flexDirection="column">
      {picture(surface.state ?? START, world()).map((row, y) => (
        <Text key={String(y)} wrap="truncate">
          {row.map((r, i) => (
            <Text key={String(i)} color={r.color} backgroundColor={r.paper}>{r.text}</Text>
          ))}
        </Text>
      ))}
    </Box>
  )
}

export default Stage
