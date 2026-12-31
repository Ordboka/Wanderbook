// The show when a place is complete. Each big place tells a story of its own, in its finale.ts. There is no
// common recipe on purpose. Everywhere else, everything you found comes out for one last curtain call.
import * as T from 'three'
import type { View } from '@/core/types'
import { bake } from './bake'
import { hold, lerp, part, ramp } from './ease'
import { Fireworks } from './fireworks'
import type { Kit } from './kit'
import type { Sound } from './sound'
import type { Sparks } from './sparks'
import type { World } from './world'

export type Cue = [at: number, run: () => void]
/** Compared with the opening view of the place: `turn` 0 and `near` 1 are the same. */
export interface Shot { at: number; turn?: number; pitch?: number; near?: number; target?: View['target'] }
/** `night` 0 is day, 1 is night, and left out it stays as the visitor has it. `much` is how far the sky has turned into the colours of `sky` and `sun`. */
export interface Light { night?: number; sky?: [zenith: string, horizon: string]; sun?: string; much?: number; dim?: number }
export interface Turn {
  seconds: number
  /** Pose everything for second `t`. Runs from 0 to `seconds`. */
  play?(t: number): void
  cues?: Cue[]
  shots?: Shot[]
  light?(t: number): Light
}
/** What a finale.ts gets to work with. */
export interface Stagehand {
  kit: Kit
  /** Only there during the show. */
  root: T.Group
  sound: Sound
  /** Splashes, dust, confetti. */
  sparks: Sparks
  /** Lights in the dark. */
  works: Fireworks
  /** How far the island stretches. */
  reach: number
  doors: World['doors']
  /** Real coordinates to a point on the ground, if the scene can `locate`. */
  locate(lat: number, lon: number): T.Vector3
  /** A point in the sky as the audience sees it: x from -1 to 1, and y from 0 (just above the island) to 1. */
  sky(x: number, y: number): T.Vector3
  /** The rotation.y that turns something facing +z towards the audience. */
  facing(): number
  /** The object behind a secret or sight, to know where it stands. */
  target(id: string): T.Object3D
  /** Let secrets and sights of this place do their thing, without their sound. No names: all of them, except the ones marked `solo`. */
  perform(...ids: string[]): void
}
export interface Finale {
  /** On the card afterwards: a few words about what that was. */
  text?: string
  source?: string
  show(s: Stagehand): Turn
}
export const defineFinale = (f: Finale) => f
export const SUNRISE = { sky: ['#5b6fb5', '#ffb27a'] as [string, string], sun: '#ffb070' }

/** Everything that was found here and goes together plays at once, in golden light, while the camera walks around the island. */
const curtainCall = (longest: number): Finale => ({
  show({ sound, perform }) {
    const seconds = Math.min(12, Math.max(8, longest)) + 0.5
    const bars = ['60:1 64:.5 67:.5 72:1 67:1', '62:1 65:.5 69:.5 74:1 69:1', '64:1 67:.5 72:.5 76:1 72:1', '65:1 69:.5 72:.5 77:1 72:1', '67:1 71:.5 74:.5 79:1 74:1']
    return {
      seconds,
      cues: [[0.4, () => perform()], ...bars.map((bar, i): Cue => [0.4 + i * 1.5, () => { if (0.4 + i * 1.5 < seconds - 2) sound.tune(bar, { bpm: 160, voice: 'glass', vol: 0.08 }) }]), [seconds - 1.6, () => sound.complete()]],
      shots: [{ at: 0, pitch: 34 }, { at: seconds * 0.5, turn: 180, pitch: 27, near: 0.8 }, { at: seconds - 0.3, turn: 360, pitch: 34 }],
      light: (t) => ({ night: 0.3 * hold(t, 0, 1.5, seconds - 1.5, seconds), ...SUNRISE, much: 0.75 * hold(t, 0, 1.5, seconds - 1.5, seconds) }),
    }
  },
})

export class Party {
  t = 0
  seconds = 0
  over = true
  light: Light = {}
  /** The visitor turned the map. From then on the camera is theirs. */
  free = false
  shot: Required<Omit<Shot, 'at' | 'target'>> & { target: T.Vector3 | null; close: number } = { turn: 0, pitch: 14, near: 1, target: null, close: 0 }
  /** Told by the stage: where the camera is, what is in the middle, and how far the picture reaches there, to the side and up. */
  screen = { yaw: 0, w: 20, h: 12, x: 0, z: 0 }
  readonly root = new T.Group()
  readonly works = new Fireworks()
  private turn?: Turn
  private cues: Cue[] = []
  private cue = 0

  constructor(private world: World, private finale: Finale | undefined, private sound: Sound) {
    this.root.userData.live = true
    this.root.visible = false
  }

  start() {
    this.stop()
    const { world, sound, root, works } = this, reach = Math.max(8, world.kit.land.reach)
    // Built the first time, kept for the next.
    if (!this.turn) {
      const ids = world.cast, longest = Math.max(...ids.map((id) => (world.shows.get(id) ?? world.acts.get(id))!.show.seconds))
      this.turn = (this.finale ?? curtainCall(longest)).show({
        kit: world.kit, root, sound, sparks: world.sparks, works, reach, doors: world.doors,
        locate: (a, b) => world.where(a, b),
        sky: (x, y) => {
          const { yaw, w, h, x: cx, z: cz } = this.screen, low = reach * 0.4, high = Math.max(low + reach * 0.45, Math.min(h, reach * 1.25)), side = Math.min(w * 0.86, reach * 1.25) * x
          return new T.Vector3(cx + Math.cos(yaw) * side, lerp(low, high, y), cz - Math.sin(yaw) * side)
        },
        facing: () => this.screen.yaw,
        target: (id) => (world.acts.get(id) ?? world.shows.get(id))!.target,
        perform: (...some) => (some.length ? some : ids).forEach((id) => world.encore(id)),
      })
      bake(root)
      root.add(works.mesh)
    }
    this.cues = [...(this.turn.cues ?? [])].sort((a, b) => a[0] - b[0])
    this.seconds = this.turn.seconds
    this.over = false
    this.pose()
    root.visible = true
  }

  update(dt: number) {
    if (this.over) return
    this.t = Math.min(this.seconds, this.t + dt)
    this.works.update(dt)
    while (this.cue < this.cues.length && this.t >= this.cues[this.cue][0]) this.cues[this.cue++][1]()
    this.pose()
    if (this.t >= this.seconds) this.stop()
  }
  private pose() {
    const { t } = this, turn = this.turn!
    turn.play?.(t)
    this.light = turn.light?.(t) ?? {}
    const s = turn.shots ?? [{ at: 0 }], i = Math.max(0, s.findLastIndex((a) => a.at <= t)), a = s[i], b = s[i + 1] ?? a, k = b === a ? 0 : ramp(part(t, a.at, b.at), 0, 1)
    const from = a.target ?? b.target, to = b.target ?? a.target
    this.shot = {
      turn: lerp(a.turn ?? 0, b.turn ?? 0, k), pitch: lerp(a.pitch ?? 13, b.pitch ?? 13, k), near: lerp(a.near ?? 1, b.near ?? 1, k),
      target: from && to ? new T.Vector3(...from).lerp(new T.Vector3(...to), k) : null, close: lerp(a.target ? 1 : 0, b.target ? 1 : 0, k),
    }
  }
  /** Ends the show, wherever it is, and tidies up. */
  stop() {
    this.cues = []
    this.cue = this.t = 0
    this.free = false
    this.over = true
    this.root.visible = false
    this.works.clear()
  }
}
