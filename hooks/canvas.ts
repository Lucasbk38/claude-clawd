/** One colour a pixel, two pixels a cell: the upper and the lower half. Glyphs go over them. */
export type Canvas = { width: number; height: number; pixels: string[]; glyphs: Map<number, { char: string; color: string }> }
export type Run = { text: string; color?: string; paper?: string }

export const PALETTE: Record<string, string> = {
  // Clawd's oranges
  o: '#f08a3c', h: '#ffa65c', s: '#d06c26', O: '#f5a03f', H: '#ffbd66', S: '#d8801f', q: '#e8743a', Q: '#fa9057', z: '#c45a24', e: '#26130a',
  r: '#e03c31', R: '#a82a22', w: '#f7f4ec', W: '#cfd6e0', b: '#9a6636', B: '#6e4522', y: '#ffd54a', Y: '#fff2a8', g: '#4caf50', G: '#2e7d3a',
  u: '#4a90d9', U: '#2f6db0', p: '#a56be0', P: '#ff8fb1', k: '#23202b', K: '#45404f', l: '#8a9099', L: '#5b616b', f: '#ff6a1f',
  // the other scenes' colours
  n: '#e8bd7c', N: '#b9854c', v: '#c8d2dc', V: '#909cae', c: '#8fe6ff', j: '#a6e86a', m: '#3b4a8c', M: '#6d3f9c', x: '#4a352a', X: '#6b4d3b',
}

export const canvas = (width: number, height: number, fill: string): Canvas =>
  ({ width, height, pixels: new Array<string>(width * height).fill(fill), glyphs: new Map() })

export const dot = (c: Canvas, x: number, y: number, color: string) => {
  if (x >= 0 && x < c.width && y >= 0 && y < c.height) c.pixels[y * c.width + x] = color
}

/** The canvas as rows of cells, neighbours of one style joined. */
export const rows = (c: Canvas): Run[][] => {
  const out: Run[][] = []
  for (let row = 0; row < c.height / 2; row++) {
    const line: Run[] = []
    for (let x = 0; x < c.width; x++) {
      const above = c.pixels[row * 2 * c.width + x]!
      const under = c.pixels[(row * 2 + 1) * c.width + x]!
      const glyph = c.glyphs.get(row * c.width + x)
      const cell: Run = glyph ? { text: glyph.char, color: glyph.color, paper: under }
        : above === under ? { text: ' ', paper: above } : { text: '▀', color: above, paper: under }
      const last = line[line.length - 1]
      if (last && last.paper === cell.paper && (last.color === cell.color || cell.text === ' ')) last.text += cell.text
      else line.push(cell)
    }
    out.push(line)
  }

  return out
}

/** Draws around a point of the ground; facing left, everything is mirrored. */
export type Brush = { c: Canvas; x: number; way: 1 | -1; floor: number }

/** Pixel rows whose lowest is `up` above the ground, the first column at `dx`; a space or a dot leaves what is under. */
export const put = (b: Brush, dx: number, up: number, art: readonly string[], swap: Record<string, string> = {}) => {
  art.forEach((line, i) => {
    const y = b.floor - 1 - up - (art.length - 1 - i)
    ;[...line].forEach((ink, j) => {
      const color = PALETTE[swap[ink] ?? ink]
      if (color) dot(b.c, b.x + (dx + j) * b.way, y, color)
    })
  })
}

export const spot = (b: Brush, dx: number, up: number, ink: string) =>
  dot(b.c, b.x + Math.round(dx) * b.way, b.floor - 1 - Math.round(up), PALETTE[ink]!)
