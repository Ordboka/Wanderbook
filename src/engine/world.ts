// Builds one place: the diorama, its secrets and its doors to the places inside it.
// Knows nothing about the screen, so the tests can build every place without a browser.
import * as T from 'three'
import type { LocationInfo, Reward, SceneDef, SightInfo } from '@/core/types'
import { Awake } from './awake'
import { bake } from './bake'
import { readBeyond, type Ground, type NextDoor } from './beyond'
import { makeKit, type Kit } from './kit'
import type { Stop } from '@/core/voyage'
import type { Chart, Journey, Route } from './journey'
import { Party, type Light, type Finale } from './party'
import { Sparks } from './sparks'
import { lerp, ramp } from './ease'
import type { Sound } from './sound'
import { surroundings } from './surroundings'
import { corner, type Touches } from './touches'

export interface Show {
  /** How long the show lasts. */
  seconds: number
  /** Pose everything for second `t`. play(0) must be the resting pose; it is also called at the end. */
  play(t: number, dt: number): void
  /** One-off moments: sounds, sparks. Fired once each time the show passes them, in any order you list them. */
  cues?: [at: number, run: () => void][]
  /** Runs while nothing is playing. A little movement here is how "easy" secrets give themselves away. */
  idle?(t: number, dt: number): void
  /** Only answers at this time of day. */
  when?: 'day' | 'night'
  /** What the visitor is told if they tap it at the wrong time. */
  otherwise?: string
  /** How close the camera comes: 1 stays put, .5 halves the distance. */
  focus?: number
  /** Where the camera looks: a point relative to the target, or something to follow. Default: the target's own origin. */
  look?: [x: number, y: number, z: number] | T.Object3D
  /** The camera walks around it: [second, degrees from the opening view, pitch, how much of the usual distance (1)], in order. For what has two sides worth seeing. A single stop holds one angle: for flat things, which the automatic angle may show edge-on. A visitor who turns the view takes over. */
  walk?: [at: number, turn: number, pitch: number, near?: number][]
  /** Which second makes the best picture for the Wanderbook. */
  photo?: number
  /** Sits out the show for a complete place, where everything plays at once. For what hides the others, needs their spot, or is no story for a party. */
  solo?: boolean
}
/** What a sight does when somebody reads about it. It never says no, so it has no `when`. */
export type Act = Omit<Show, 'when' | 'otherwise'>
/** Where a walk is at second `t`. `cut` jumps from stop to stop, for people who would rather not see things swing. */
export function walkAt(walk: NonNullable<Show['walk']>, t: number, cut = false): { turn: number; pitch: number; near: number } {
  const next = walk.findIndex(([at]) => at > t), [a, turn, pitch, near = 1] = walk[next < 0 ? walk.length - 1 : Math.max(0, next - 1)]
  if (next < 1 || cut) return { turn, pitch, near }
  const [b, turn2, pitch2, near2 = 1] = walk[next], k = ramp(t, a, b)
  return { turn: lerp(turn, turn2, k), pitch: lerp(pitch, pitch2, k), near: lerp(near, near2, k) }
}
/** Whole turns to forget when the camera goes home from `turn` degrees away. Up to three quarters round it goes back the way it came, because that way is known to be clear. After that, home is just ahead. */
export const wholeTurns = (turn: number) => Math.trunc((turn + Math.sign(turn) * 90) / 360) * 360
export interface Running { id: string; show: Show; target: T.Object3D; t: number; cue: number; quiet?: boolean }
export interface Door { path: string; info: LocationInfo; group: T.Group; top: number; /** Of a place with a model here, not of a country or a continent. */ awake?: Awake }

export interface Sight { id: string; info: SightInfo | Reward; at: T.Vector3; size: [w: number, d: number]; on?: T.Object3D }

/** Builds the model of a place that stands on its parent's map. Keep it within about 1 unit. */
export type Landmark = (kit: Kit, group: T.Group) => void
export interface Child { path: string; info: LocationInfo; landmark?: Landmark }

export type Pages = Map<string, [lat: number, lon: number] | undefined>

/** Services available to the active scene only. */
export interface Visit {
  camera: T.Camera
  light: Light
  view(target?: T.Vector3, distance?: number, pitch?: number): void
  found(id: string): boolean
  when(id: string): Date | undefined
  busy(): boolean
  go(path: string): void
}
type LocalPanel = (visit: Visit) => HTMLElement

/** What a scene's build() gets to work with. */
export interface World3D<K extends string = string> {
  /** Mounted only on arrival. Scouting, baking and photos do not create UI. */
  panel(make: LocalPanel): void
  kit: Kit
  root: T.Group
  sound: Sound
  sparks: Sparks
  /** 0 by day, 1 by night. */
  night(): number
  /** Has the visitor had the show for finding everything here? */
  won(): boolean
  /** How far a place on this map has woken up, by folder: 0 until everything in it is found, then on to 1 (see awake.ts). */
  awake(folder: string): number
  /** Hide a secret. Tapping `target` (or anything inside it) starts the show. */
  secret(id: K, target: T.Object3D, show: Show): void
  /** Pin a sight from location.ts to an object, for sights that move. Its marker floats `top` above it. */
  sight(id: string, on: T.Object3D, top?: number): void
  /** Bring a sight from location.ts to life: the show plays when somebody reads about it. Tapping `target` works too. */
  act(id: string, target: T.Object3D, show: Act): void
  /** Runs every frame. */
  every(f: (t: number, dt: number) => void): void
  /** Teach this map where real coordinates are, so places inside it only need `coords`. */
  locate(f: (lat: number, lon: number) => T.Vector3): void
  /** Which country this ground is in, by its ISO code. Pointing at it shows the name in the language of the visitor. */
  country(f: (x: number, z: number) => string | undefined): void
  /** A sign for something that has no page yet. What it looks like is in ui/continents.ts. */
  label(id: string, at: T.Vector3): void
  /** This map also shows some of the places next door: ground that is not our `own`. Tapping it goes there. Needs `locate`, or `outskirts` for a neighbourhood. */
  beyond(ground: Ground): void
  /** Which way every ship and train in voyages.ts goes on this map, by its id. */
  routes(all: Record<string, Route>): void
  /** The same on a map that a journey only crosses, or where it calls at a few of the ports (see `over` in core/voyage.ts). */
  waters(id: string, chart: Chart): void
  /** The places inside this one that have a page, by folder, and where they are. A map can colour in what is ready. */
  pages: Pages
}

/** What can be seen of an object: the middle of its top, and its width and depth. */
function outline(target: T.Object3D): { top: T.Vector3; size: [number, number] } | null {
  const box = new T.Box3(), v = new T.Vector3()
  target.updateWorldMatrix(true, true)
  target.traverseVisible((o) => {
    if (!(o instanceof T.Mesh) || Math.abs(o.matrixWorld.determinant()) < 1e-9) return // props that are waiting are often scaled to nothing
    const p = o.geometry.attributes.position
    for (let i = 0; i < p.count; i++) box.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld))
  })
  if (box.isEmpty()) return null
  const mid = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3())
  return { top: mid.setY(box.max.y), size: [size.x, size.z] }
}

export class World {
  panel?: LocalPanel
  readonly weather: Light = {}
  readonly root = new T.Group()
  readonly kit = makeKit()
  readonly sparks = new Sparks()
  readonly doors: Door[] = []
  readonly sights: Sight[] = []
  readonly labels: { id: string; at: T.Vector3 }[] = []
  /** The places next door, as far as they can be seen from here. */
  readonly neighbours: (Child & { spots: T.Vector3[] })[] = []
  /** Which country this is, on a map with more than one. */
  country: (x: number, z: number) => string | undefined = () => undefined
  /** Which neighbour's ground this is. */
  whose: (x: number, z: number) => string | undefined = () => undefined
  readonly shows = new Map<string, { show: Show; target: T.Object3D }>()
  readonly acts = new Map<string, { show: Show; target: T.Object3D }>()
  readonly running: Running[] = []
  /** The show for when everything here is found. */
  party?: Party
  /** The ways of the journeys on this map. */
  readonly routes = new Map<string, Route>()
  readonly charts = new Map<string, Chart>()
  /** While the visitor is on board a ship. */
  journey?: Journey
  /** How high the ground is, as far as the scene has told (see `beyond`). */
  ground: (x: number, z: number) => number = () => 0
  private playing?: Finale
  night = 0
  won = false
  time = 0
  private frames: ((t: number, dt: number) => void)[] = []
  private find?: (lat: number, lon: number) => T.Vector3
  /** True while an encore runs: sixteen shows at once are a feast for the eyes only. */
  private hush = false

  constructor(public info: LocationInfo, def: SceneDef, children: Child[], private loud: Sound, { around, lines }: NextDoor = { around: [], lines: [] }, readonly touches: Touches = {}) {
    const sights: Record<string, SightInfo | Reward> = { ...info.sights, ...info.rewards }
    let ground: Ground | undefined
    const out = def.outside && { wide: 1.27, ...def.outside }
    if (out) this.kit.land.wide = out.wide
    const sound = new Proxy(loud, { get: (o, k: keyof Sound) => (this.hush && typeof o[k] === 'function' ? () => {} : o[k]) })
    const inOrder = (show: Show) => ({ ...show, cues: [...(show.cues ?? [])].sort((a, b) => a[0] - b[0]) })
    const tools: World3D = {
      panel: (make) => { this.panel = make },
      kit: this.kit,
      root: this.root,
      sound,
      sparks: this.sparks,
      night: () => this.night,
      won: () => this.won,
      awake: (folder) => this.doors.find((d) => d.path.endsWith(`/${folder}`))?.awake?.on ?? 0,
      secret: (id, target, show) => {
        if (!(id in info.secrets)) throw new Error(`"${id}" is not in this place's location.ts`)
        if (this.shows.has(id)) throw new Error(`"${id}" is hidden twice`)
        target.userData.live = true
        target.userData.secret = id
        this.shows.set(id, { show: inOrder(show), target })
      },
      act: (id, target, show) => {
        if (!sights[id]) throw new Error(`"${id}" is not among the sights in this place's location.ts`)
        if (this.acts.has(id)) throw new Error(`"${id}" has two acts`)
        target.userData.live = true
        target.userData.sight = id
        this.acts.set(id, { show: inOrder(show), target })
      },
      sight: (id, on, top = 1) => {
        const sight = sights[id]
        if (!sight) throw new Error(`"${id}" is not among the sights in this place's location.ts`)
        on.userData.live = true
        on.userData.sight = id
        this.sights.push({ id, info: sight, at: new T.Vector3(0, top, 0), size: [0, 0], on })
      },
      every: (f) => this.frames.push(f),
      locate: (f) => (this.find = f),
      country: (f) => (this.country = f),
      label: (id, at) => this.labels.push({ id, at }),
      beyond: (g) => (ground = g),
      waters: (id, chart) => void this.charts.set(id, chart),
      routes: (all) => { for (const [id, route] of Object.entries(all)) this.routes.set(id, route) },
      pages: new Map(children.map((c) => [c.path.slice(c.path.lastIndexOf('/') + 1), c.info.coords])),
    }
    try {
      def.build(tools)
      const sheet = this.root.children.find((o) => o.userData.folded === false), built = new Set(this.root.children)
      if (out) ground = surroundings(this.kit, this.root, out, def.north)
      if (ground) this.ground = ground.height
      for (const child of children) this.door(child, !!def.globe, def.view?.yaw)
      for (const { show } of [...this.shows.values(), ...this.acts.values()]) show.play(0, 0)
      for (const [id, sight] of Object.entries(sights)) {
        if (this.sights.some((s) => s.id === id)) continue
        const act = this.acts.get(id), own = !sight.at && !sight.coords && act ? outline(act.target) : null
        const at = sight.at ? new T.Vector3(sight.at[0], sight.at[2], sight.at[1]) : sight.coords && this.find ? this.find(...sight.coords) : own?.top
        if (!at) throw new Error(`The sight "${id}" needs a place: at, coords, an act(), or sight() in the scene`)
        this.sights.push({ id, info: sight, at, size: sight.size ?? own?.size ?? [1.5, 1.5] })
      }
      if (ground && around.length) {
        if (!this.find && !ground.whose) throw new Error('beyond() needs locate(), to know where the neighbours are')
        const { height } = ground, { neighbours, whose, draw } = readBeyond(around, ground, this.find ?? (() => new T.Vector3()), this.kit)
        draw(this.kit, this.root, lines)
        this.whose = whose
        this.neighbours.push(...neighbours.map(({ spots, ...n }) => ({ ...n, spots: spots.map(([x, z]) => new T.Vector3(x, height(x, z) + 0.3, z)) })))
      }
      // The land around goes away together with the map it belongs to.
      if (sheet) sheet.add(...this.root.children.filter((o) => !built.has(o)))
      if (touches.under || touches.build) {
        const c = corner(tools, def.view, this.root)
        touches.under?.(c)
        touches.build?.(c)
      }
      bake(this.root)
      this.root.add(this.sparks.mesh)
      this.kit.setNight(0)
    } catch (error) {
      this.dispose()
      throw error
    }
  }

  private door({ path, info, landmark }: Child, round: boolean, yaw?: number) {
    const at = info.coords && this.find ? this.find(...info.coords) : info.pin ? new T.Vector3(info.pin[0], info.pin[2] ?? 0, info.pin[1]) : null
    if (!at) throw new Error(`${path} needs a pin (or coords, if its parent map has a locate function)`)
    const group = new T.Group()
    group.position.copy(at)
    if (round) group.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), at.clone().normalize())
    group.userData.live = true
    group.userData.door = path
    this.root.add(group)
    // A country is its own landmark: its sign lies right on it.
    if (landmark) landmark(this.kit, group)
    else if (info.kind !== 'country') { this.kit.rod(group, '#fff6e0', [0, 0, 0], [0, 0.7, 0], 0.04); this.kit.ball(group, '#e4553d', 0.2, 0, 0.8, 0) }
    const top = group.children.length ? new T.Box3().setFromObject(group).max.y - at.y : 0
    this.doors.push({ path, info, group, top, awake: info.kind === 'city' || info.kind === 'area' ? new Awake(this.kit, group, yaw) : undefined })
  }

  /** Starts a sight's act. Returns nothing if it has none, or is already at it. */
  perform(id: string): Running | undefined {
    const act = this.acts.get(id)
    if (!act || this.running.some((r) => r.id === id)) return
    const run = { id, ...act, t: 0, cue: 0 }
    this.running.push(run)
    return run
  }

  /** Starts a secret. Returns a refusal to show the visitor, or null if the show is on. */
  start(id: string): string | null {
    const found = this.shows.get(id)!
    if (this.running.some((r) => r.id === id)) return null
    const { show, target } = found, dark = this.night > 0.5
    if (show.when && (show.when === 'night') !== dark)
      return show.otherwise ?? (dark ? 'Fast asleep. Try again in daylight.' : 'Nothing happens. Maybe after dark?')
    this.running.push({ id, show, target, t: 0, cue: 0 })
    return null
  }

  /** Poses a show for second `t` without anybody noticing: no sounds, no sparks. */
  rehearse(show: Show, t: number) {
    this.hush = this.sparks.off = true
    try { show.play(t, 0) } finally { this.hush = this.sparks.off = false }
  }

  /** Real coordinates to a point on the ground. */
  where(lat: number, lon: number) {
    if (!this.find) throw new Error('This map does not know real coordinates: call locate() in its scene')
    return this.find(lat, lon)
  }
  /** The ship or train in the story of a secret or a sight, if there is one that can be boarded. */
  ride(id: string): T.Object3D | undefined {
    let found: T.Object3D | undefined
    ;(this.shows.get(id) ?? this.acts.get(id))?.target.traverse((o) => { if (o.userData.voyage) found ??= o })
    return found
  }
  /** How far a stop is from something on this map. Nothing if the stop is not on it, or if the map does not know real coordinates. */
  far({ at }: Stop, to: T.Object3D): number | undefined {
    if (!this.find) return
    const { x, z } = to.getWorldPosition(new T.Vector3()), v = this.find(...at)
    return this.kit.land.inside(v.x, v.z) ? Math.hypot(v.x - x, v.z - z) : undefined
  }
  /** Who joins in when everything here plays at once. */
  get cast() { return [...this.shows, ...this.acts].filter(([, { show }]) => !show.solo).map(([id]) => id) }
  /** One more time, at any hour, without a sound. */
  encore(id: string) {
    const found = this.shows.get(id) ?? this.acts.get(id)
    if (found && !this.running.some((r) => r.id === id)) this.running.push({ id, ...found, t: 0, cue: 0, quiet: true })
  }
  /** Forget the show, to try another one. */
  recast() { this.party?.stop(); this.party?.root.removeFromParent(); this.party?.root.traverse((o) => { if (o instanceof T.Mesh) o.geometry.dispose() }); this.party?.works.dispose(); this.party = undefined }
  /** Gets the show for a complete place going. `finale` is what its finale.ts says, if it has one. */
  celebrate(finale?: Finale) {
    // Only one at a time: each of them takes things off the map its own way.
    if (this.party && this.playing !== finale) this.recast()
    this.playing = finale
    this.party ??= new Party(this, finale, this.loud)
    if (!this.party.root.parent) this.root.add(this.party.root)
    return this.party
  }
  /** On board, or ashore again. The signs and models of the counties make room for the ports. */
  embark(journey?: Journey) {
    this.journey?.dispose()
    this.journey?.hide(false)
    this.journey = journey
    if (journey) this.root.add(journey.root)
    for (const o of [...this.doors.map((d) => d.group), ...this.root.children.filter((o) => o.userData.ashore)]) o.visible = !journey?.grand
  }
  /** Sends everybody from the encore back to their places. */
  rest() {
    for (const r of this.running.filter((r) => r.quiet)) { r.show.play(0, 0); this.running.splice(this.running.indexOf(r), 1) }
  }

  /** `real` is how long the frame really took. A slow device may slow a secret down, but not a show with music. */
  update(dt: number, real = dt) {
    this.time += dt
    this.party?.update(real)
    this.kit.setNight(this.night)
    for (const { awake } of this.doors) awake?.update(this.night, this.time, dt)
    for (const f of this.frames) f(this.time, dt)
    for (const [id, { show }] of [...this.shows, ...this.acts]) if (show.idle && !this.running.some((r) => r.id === id)) show.idle(this.time, dt)
    for (const r of [...this.running]) {
      r.t = Math.min(r.show.seconds, r.t + dt)
      const cues = r.show.cues ?? []
      this.hush = !!r.quiet
      while (r.cue < cues.length && r.t >= cues[r.cue][0]) cues[r.cue++][1]()
      const over = r.t >= r.show.seconds
      r.show.play(over ? 0 : r.t, dt)
      if (over) this.running.splice(this.running.indexOf(r), 1)
    }
    this.hush = false
    // Last, because the ship on the map that everybody else sees moves by itself.
    if (this.journey) { this.journey.update(dt); this.journey.hide(true) }
    this.sparks.update(dt)
  }

  dispose() {
    this.party?.works.dispose()
    this.root.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose()
      if (!(o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line)) return
      o.geometry.dispose()
      const m = o.material as T.MeshStandardMaterial
      m.map?.dispose()
      if (!m.vertexColors) m.dispose()
    })
  }
}
