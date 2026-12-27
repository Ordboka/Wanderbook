// Letters as strokes of a pen, for shows that write a name with something better than a font.
import * as T from 'three'
import type { Stagehand } from './party'

const { PI } = Math, UP = new T.Vector3(0, 1, 0)
type Pen = (p: (...points: [x: number, y: number][]) => T.Path) => T.Path[]
/** An arc of an ellipse, in degrees. */
const arc = (p: T.Path, x: number, y: number, rx: number, ry: number, from: number, to: number) => p.absellipse(x, y, rx, ry, (from * PI) / 180, (to * PI) / 180, to < from) as T.Path

/** How wide each letter is, and its strokes. All are 1 high. O and S start at the bottom, L at the top, so that one long line can join them up. */
const LETTERS: Record<string, [wide: number, draw: Pen]> = {
  B: [0.6, (p) => [arc(arc(p([0, 0], [0, 1], [0.3, 1]), 0.3, 0.76, 0.26, 0.24, 90, -90), 0.3, 0.26, 0.3, 0.26, 90, -90).lineTo(0, 0) as T.Path]],
  D: [0.68, (p) => [arc(p([0, 0], [0, 1], [0.24, 1]), 0.24, 0.5, 0.44, 0.5, 90, -90).lineTo(0, 0) as T.Path]],
  E: [0.55, (p) => [p([0.55, 1], [0, 1], [0, 0], [0.55, 0]), p([0.13, 0.52], [0.48, 0.52])]],
  G: [0.72, (p) => [arc(p(), 0.38, 0.5, 0.38, 0.5, 50, 325).lineTo(0.72, 0.46).lineTo(0.44, 0.46) as T.Path]],
  H: [0.62, (p) => [p([0, 0], [0, 1]), p([0.12, 0.52], [0.5, 0.52]), p([0.62, 1], [0.62, 0])]],
  I: [0.02, (p) => [p([0.01, 0], [0.01, 1])]],
  L: [0.52, (p) => [p([0, 1], [0, 0], [0.52, 0])]],
  M: [0.84, (p) => [p([0, 0], [0, 1], [0.42, 0.32], [0.84, 1], [0.84, 0])]],
  N: [0.66, (p) => [p([0, 0], [0, 1], [0.66, 0], [0.66, 1])]],
  O: [0.76, (p) => [arc(p(), 0.38, 0.5, 0.38, 0.5, -90, 270)]],
  R: [0.6, (p) => [arc(p([0, 0], [0, 1], [0.3, 1]), 0.3, 0.74, 0.28, 0.26, 90, -90).lineTo(0.12, 0.48) as T.Path, p([0.3, 0.42], [0.6, 0])]],
  S: [0.6, (p) => [arc(arc(p(), 0.3, 0.265, 0.3, 0.265, 205, 450), 0.3, 0.765, 0.28, 0.235, 270, 35)]],
  T: [0.66, (p) => [p([0, 1], [0.66, 1]), p([0.33, 0.88], [0.33, 0])]],
  Ø: [0.76, (p) => [arc(p(), 0.38, 0.5, 0.38, 0.5, -90, 270), p([-0.04, -0.1], [0.8, 1.1])]],
}
const GAP = 0.26

export interface Stroke { letter: number; long: number; /** Where the pen is after a part `k` of the stroke, and which way it goes. Seen from the middle of the word, 1 letter high. */ at(k: number): T.Vector2; way(k: number): T.Vector2 }

/** A word in the air, as big as the picture has room for, and turned to the audience. Call `lay` before `put`: the camera may have moved. */
export function spell(word: string, { sky, facing, reach }: Pick<Stagehand, 'sky' | 'facing' | 'reach'>) {
  const strokes: Stroke[] = [], drawn: [number, number, T.Path][] = []
  let x = 0
  ;[...word].forEach((c, i) => {
    const [wide, draw] = LETTERS[c]
    for (const path of draw((...pts) => { const p = new T.Path(); pts.forEach(([a, b], k) => (k ? p.lineTo(a, b) : p.moveTo(a, b))); return p })) drawn.push([i, x, path])
    x += wide + GAP
  })
  const wide = x - GAP
  for (const [letter, left, path] of drawn) strokes.push({ letter, long: path.getLength(), at: (k) => { const v = path.getPointAt(k); return v.set(v.x + left - wide / 2, v.y - 0.5) }, way: (k) => path.getTangentAt(k) })
  const middle = new T.Vector3(), right = new T.Vector3(), rise = new T.Vector3(), front = new T.Vector3()
  return {
    strokes, wide, middle, right, rise, front, size: 1, yaw: 0,
    /** `y` is how high in the sky, `tall` the most a letter may be, and `lean` how far the word lies down, away from the audience: 0 stands up, 1 lies flat. */
    lay(y = 0.5, tall = 0.42, lean = 0) {
      const a = sky(-1, y), b = sky(1, y)
      this.size = Math.min(reach * tall, (b.distanceTo(a) * 0.94) / wide)
      this.yaw = facing()
      middle.lerpVectors(a, b, 0.5)
      right.copy(b).sub(a).normalize()
      front.crossVectors(right, UP)
      rise.copy(UP).multiplyScalar(Math.cos((lean * PI) / 2)).addScaledVector(front, -Math.sin((lean * PI) / 2))
      return this
    },
    put(p: { x: number; y: number }, out = new T.Vector3()) { return out.copy(middle).addScaledVector(right, p.x * this.size).addScaledVector(rise, p.y * this.size) },
  }
}
/** The strokes as separate dots, about `gap` apart: where each one goes, and the angle of the stroke there. In the order you read them. */
export const dots = (strokes: Stroke[], gap: number) => strokes.flatMap((s) => { const n = Math.max(1, Math.round(s.long / gap)); return Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n, p = s.at(k), w = s.way(k); return { x: p.x, y: p.y, turn: Math.atan2(w.y, w.x), letter: s.letter } }) })
