/** What the hooks module hands the drawing. */
export type ClawdProps = {
  skin: string
  isWorking: boolean
  /** The scene that suits the tool Claude used last. */
  hint: string
  /** The scene the person asked for; `n` tells one ask from the next. */
  asked: Asked
  month: number
  day: number
  hour: number
}
export type Asked = { act: string; n: number }

declare module 'claude-code' {
  interface PluginState {
    clawd: {
      /** A skin's name, or auto: by the season. */
      choice: string
      isHidden: boolean
      hint: string
      asked: Asked
    }
  }
}
