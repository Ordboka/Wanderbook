// The map answers every tap, also where nothing is hidden: water ripples, birds leave a tree, snow puffs. It is for fun and counts for
// nothing. So that nobody takes it for a find it is small, soft and over in two seconds, the camera stays where it is, and there is no card.
import * as T from 'three'
import { bake } from './bake'
import { TAU, boing, hold, hop, lerp, part, pop, ramp } from './ease'
import { makeKit } from './kit'
import type { Sound } from './sound'
import type { Burst, Sparks } from './sparks'
import type { Tapped, What } from './tapped'

/** What there is to answer with. */
export interface Hand {
  sound: Sound
  /** Not on a globe: there they would fall sideways. */
  sparks?: Sparks
  dark: boolean
  /** For whoever asked for less movement: nobody flies or jumps. */
  calm: boolean
  camera: T.Camera
  /** How high the scene is at a spot, seen from above. */
  top(x: number, z: number): number
  /** On a globe up is away from the middle. */
  round: boolean
}
/** Somebody who can come on stage. `pose` is for every moment `k` from 0 to 1. */
interface Actor { g: T.Object3D; seconds: number; pose(k: number, t: number): void }
interface Jump { o: T.Object3D; t: number; what: What; high: number; y: number; q: T.Quaternion }

const PENTATONIC = [72, 74, 76, 79, 81, 84], SPLASH = ['#ffffff', '#d8f1f6', '#a9dbe8']
const any = <V>(list: readonly V[]) => list[Math.floor(Math.random() * list.length)]
const kit = makeKit(), UP = new T.Vector3(0, 1, 0), v = new T.Vector3(), q = new T.Quaternion(), box = new T.Box3()

/** Birds that take off: up first, and then away. */
function flock(color: string, n: number, size: number): Actor {
  const g = new T.Group(), birds = Array.from({ length: n }, () => kit.gull(g, 0, 0, 0, size, color))
  return { g, seconds: 2.4, pose(k, t) {
    birds.forEach((b, i) => {
      const late = i * 0.09, s = Math.max(0, t - late), a = (i - (n - 1) / 2) * 0.5, far = 0.9 * s ** 1.9
      b.position.set(Math.cos(a) * far + (i % 2) * 0.12, 0.05 + 1.5 * s - 0.12 * s * s, Math.sin(a) * far)
      b.rotation.set(0, -a, 0.35 * (1 - k))
      b.scale.setScalar(size * hold(k, late / 2.4, late / 2.4 + 0.07, 0.7, 1))
      b.flap(t * 26 + i)
    })
  } }
}
/** A head that comes up out of the ground, looks around and is gone again. */
function peek(snow: boolean): Actor {
  const g = new T.Group(), heap = kit.live(g), it = kit.live(g), fur = snow ? '#fbfdff' : '#4a3f42', earth = snow ? '#f3f8fb' : '#8a6446'
  kit.ball(heap, earth, 0.2, 0, 0, 0, 0.055); kit.ball(heap, earth, 0.07, 0.17, 0.01, 0.1); kit.ball(heap, earth, 0.06, -0.18, 0.01, 0.06)
  kit.ball(it, fur, 0.085, 0, 0, 0, 0.13)
  for (const s of [-1, 1]) {
    kit.ball(it, '#1f1a20', 0.012, s * 0.035, 0.05, 0.074)
    if (snow) { const ear = kit.live(it, s * 0.035, 0.1, 0); kit.ball(ear, fur, 0.022, 0, 0.07, 0, 0.085, 0.014); kit.ball(ear, '#2b2430', 0.014, 0, 0.145, 0, 0.016, 0.012); ear.rotation.z = -s * 0.16 }
    else kit.ball(it, '#e9a9a0', 0.028, s * 0.09, -0.02, 0.06, 0.018)
  }
  kit.ball(it, snow ? '#3a2f33' : '#f0a9a4', 0.018, 0, 0.015, 0.09)
  return { g, seconds: 2, pose(k, t) { heap.scale.setScalar(Math.max(0.001, hold(k, 0, 0.1, 0.88, 1))); it.position.y = lerp(-0.3, 0.1, hold(k, 0.08, 0.2, 0.78, 0.9)); it.rotation.y = 0.7 * Math.sin(ramp(t, 0.5, 1.4) * TAU) } }
}
/** Everybody who can come, and how to make them. They are kept, because the same spot gets tapped again and again. */
const CAST = {
  ripple(): Actor {
    const g = new T.Group(), rings = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(0.89, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); g.add(m); return m })
    return { g, seconds: 1.5, pose(_, t) { rings.forEach((m, i) => { const k = part(t, i * 0.2, 1 + i * 0.2); m.scale.setScalar(Math.max(0.001, (1 - (1 - k) ** 2) * (1 - i * 0.2))); m.material.opacity = 0.75 * (1 - k) * +(k > 0) }) } }
  },
  fish(): Actor {
    const g = new T.Group(), fish = kit.live(g)
    kit.ball(fish, '#9fb6c4', 0.17, 0, 0, 0, 0.055, 0.04); kit.ball(fish, '#eef4f6', 0.13, 0.01, -0.02, 0, 0.04, 0.034)
    kit.cut(fish, '#7f98a8', [[-0.13, 0], [-0.27, 0.085], [-0.23, 0], [-0.27, -0.085]], 0.014)
    return { g, seconds: 1, pose(k, t) { const s = part(t, 0.1, 0.85); fish.visible = s > 0 && s < 1; fish.position.set(lerp(-0.34, 0.34, s), 0.46 * hop(s, 0, 1) - 0.08, 0); fish.rotation.set(0, 0.2 * Math.sin(k * 30), lerp(1.15, -1.15, s)) } }
  },
  songbirds: () => flock('#6d5846', 4, 0.6),
  gulls: () => flock('#ffffff', 2, 0.9),
  pigeons: () => flock('#8d96a8', 4, 0.65),
  mole: () => peek(false),
  hare: () => peek(true),
  flowers(): Actor {
    const g = new T.Group(), all = Array.from({ length: 6 }, (_, i) => {
      const f = kit.live(g), h = 0.13 + 0.06 * ((i * 3) % 4) / 3, c = ['#f4f0ff', '#f6c843', '#e0628a', '#7f8fe0', '#ffffff', '#ef8a4a'][i]
      kit.rod(f, '#5d9a4a', [0, -0.06, 0], [0, h, 0], 0.008)
      for (let k = 0; k < 5; k++) kit.ball(f, c, 0.026, Math.cos((k / 5) * TAU) * 0.032, h, Math.sin((k / 5) * TAU) * 0.032, 0.012)
      kit.ball(f, i === 1 ? '#c9812e' : '#f8d24c', 0.018, 0, h + 0.008, 0)
      return f
    })
    return { g, seconds: 2.2, pose(k, t) { all.forEach((f, i) => { f.scale.setScalar(Math.max(0.001, pop(part(t, i * 0.06, 0.35 + i * 0.06)) * (1 - ramp(k, 0.8, 1)))); f.rotation.z = 0.12 * Math.sin(t * 5 + i) }) } }
  },
  butterfly(): Actor {
    const g = new T.Group(), it = kit.live(g), wings = [-1, 1].map((s) => { const w = kit.live(it); kit.ball(w, '#f0a030', 0.05, 0.025, 0, s * 0.055, 0.005, 0.055); kit.ball(w, '#f6d36a', 0.036, -0.035, 0, s * 0.045, 0.005, 0.042); return w })
    kit.ball(it, '#3a2b2b', 0.05, 0, 0, 0, 0.011, 0.011)
    return { g, seconds: 2.4, pose(k, t) {
      const a = t * 3.4
      it.position.set(Math.sin(a) * 0.3 * ramp(t, 0, 0.5) + k * k * 1.3, 0.05 + 0.75 * k + 0.07 * Math.sin(t * 9), (1 - Math.cos(a)) * 0.22)
      it.rotation.y = -Math.atan2(Math.sin(a) * 0.22, Math.cos(a) * 0.3 + 0.2)
      it.scale.setScalar(Math.max(0.001, 1.3 * hold(k, 0, 0.06, 0.85, 1)))
      wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * (0.5 + 0.75 * Math.sin(t * 24))))
    } }
  },
  fireflies(): Actor {
    const g = new T.Group(), all = Array.from({ length: 7 }, () => kit.ball(kit.live(g), kit.lit('#ffe97a'), 0.022).parent!)
    return { g, seconds: 2.6, pose(k, t) { all.forEach((f, i) => { const a = i * 2.4 + t * 0.7, r = 0.12 + 0.3 * k + 0.05 * i; f.position.set(Math.cos(a) * r, 0.08 + k * (0.45 + 0.09 * i), Math.sin(a) * r); f.scale.setScalar(Math.max(0.001, hold(k, 0, 0.12, 0.7, 1) * (0.55 + 0.45 * Math.sin(t * 7 + i * 2)))) }) } }
  },
  lamp(): Actor {
    const g = new T.Group(), light = kit.halo(g, '#ffc870', 1, 0, 0, 0, { always: true, strength: 0.9 })
    return { g, seconds: 1.8, pose(k) { light.scale.setScalar(Math.max(0.001, 1.1 * hold(k, 0, 0.06, 0.75, 1))) } }
  },
  geese(): Actor {
    const g = new T.Group(), all = Array.from({ length: 5 }, () => kit.gull(g, 0, 0, 0, 1, '#8a8378'))
    return { g, seconds: 3, pose(k, t) { all.forEach((b, i) => { const row = Math.ceil(i / 2), s = i % 2 ? 1 : -1; b.position.set(t * 1.7 - row * 0.45, t * 0.22 + s * row * 0.24, 0); b.rotation.x = 0.5; b.scale.setScalar(Math.max(0.001, 0.8 * hold(k, 0, 0.12, 0.75, 1))); b.flap(t * 11 + i) }) } }
  },
  plane(): Actor {
    const g = new T.Group(), it = kit.live(g)
    for (const s of [-1, 1]) { const w = kit.cut(it, s > 0 ? '#ffffff' : '#e6ecf2', [[0.3, 0], [-0.2, 0], [-0.2, 0.17]], 0.008); w.rotation.x = s * 1.35; const keel = kit.cut(it, '#d5dde6', [[0.3, 0], [-0.2, 0], [-0.2, -0.08]], 0.008); keel.rotation.x = s * 0.1 }
    // Straight on, once around, and on again.
    return { g, seconds: 2.8, pose(k, t) { const a = ramp(t, 0.5, 1.5) * TAU; it.position.set(t * 1.1 + Math.sin(a) * 0.5, (1 - Math.cos(a)) * 0.5 - 0.1 * k, 0); it.rotation.set(0.5, 0, a - 0.08); it.scale.setScalar(Math.max(0.001, 1.2 * hold(k, 0, 0.08, 0.8, 1))) } }
  },
  star(): Actor {
    const g = new T.Group(), tail = kit.live(g), head = kit.live(g)
    kit.cone(tail, kit.lit('#fff6d8'), 0.035, 1, 0, 0, 0, 6)
    kit.ball(head, kit.lit('#ffffff'), 0.05)
    tail.rotation.z = -1.25
    return { g, seconds: 0.9, pose(k) { const at = -4.5 * k; head.position.set(at, at * 0.33, 0); tail.position.copy(head.position); tail.scale.set(1, Math.max(0.001, 2.2 * hold(k, 0, 0.35, 0.55, 1)), 1); head.scale.setScalar(Math.max(0.001, hold(k, 0, 0.1, 0.7, 1))) } }
  },
}
type Role = keyof typeof CAST

export class Answers {
  readonly root = new T.Group()
  private idle = new Map<Role, Actor[]>()
  private busy: { role: Role; actor: Actor; t: number }[] = []
  private jumps: Jump[] = []
  /** How often each kind was tapped. The answers take turns, so that the next one can be another. */
  private turns = new Map<string, number>()

  /** Another place: everybody goes home. */
  clear() { for (const b of this.busy) this.home(b.role, b.actor); this.busy = []; this.jumps = []; this.turns.clear() }
  private home(role: Role, actor: Actor) { actor.g.removeFromParent(); this.idle.set(role, [...(this.idle.get(role) ?? []), actor]) }
  /** `size` is 1 from close by. From further off everybody is bigger, or nobody would see them. */
  private enter(role: Role, at: T.Vector3, turn: T.Quaternion, size: number) {
    let actor = this.idle.get(role)?.pop()
    if (!actor) { actor = CAST[role](); if (role !== 'ripple') bake(actor.g) }
    actor.g.position.copy(at)
    actor.g.quaternion.copy(turn)
    actor.g.scale.setScalar(size)
    actor.pose(0, 0)
    this.root.add(actor.g)
    this.busy.push({ role, actor, t: 0 })
  }

  give({ what, at, normal, color, who }: Tapped, { sound, sparks, dark, calm, camera, top, round }: Hand) {
    const size = T.MathUtils.clamp((camera.position.distanceTo(at) / 13) ** 0.85, 0.35, 2.6), n = this.turns.get(what) ?? 0
    this.turns.set(what, n + 1)
    const up = round ? v.copy(at).normalize().clone() : UP, upright = new T.Quaternion().setFromUnitVectors(UP, up)
    const spun = (turn = Math.random() * TAU) => upright.clone().multiply(q.setFromAxisAngle(UP, turn))
    // Whoever looks up looks at the visitor.
    const facing = () => spun(Math.atan2(camera.position.x - at.x, camera.position.z - at.z))
    const puff = (o: Burst, from = at) => sparks?.burst(from, { ...o, speed: (o.speed ?? 1) * size, up: (o.up ?? 1) * size, gravity: (o.gravity ?? 3) * size, size: (o.size ?? 0.05) * size, spread: (o.spread ?? 0.1) * size })
    const come = (role: Role, turn = spun(), from = at, big = size) => { if (!calm || role === 'ripple' || role === 'lamp' || role === 'flowers') this.enter(role, from, turn, big) }
    const own = `#${color.getHexString()}`, chirp = (delay = 0) => { const f = 2300 + Math.random() * 900; sound.glide(f, f * 1.35, { dur: 0.07, vol: 0.02, delay }); sound.glide(f * 1.2, f * 0.95, { dur: 0.08, vol: 0.02, delay: delay + 0.1 }) }
    const wings = () => { for (let i = 0; i < 5; i++) sound.hiss({ from: 1500, to: 700, dur: 0.07, vol: 0.035, delay: i * 0.075 }) }

    switch (what) {
      case 'water': {
        // The shore hides what goes past it. But a brook lies on top of its banks, and there the rings have to stay narrow.
        const level = round ? 0 : top(at.x, at.z), wet = (r: number) => Array.from({ length: 8 }, (_, i) => (i / 8) * TAU).every((a) => top(at.x + Math.cos(a) * r, at.z + Math.sin(a) * r) > level - 0.012)
        const wide = round ? 0.5 * size : [0.8, 0.6, 0.45, 0.3, 0.2].map((r) => r * size).find(wet) ?? 0.14 * size
        if (round || normal.y > 0.8) come('ripple', upright, v.copy(at).addScaledVector(up, 0.015 + 0.004 * size).clone(), wide)
        sound.glide(380, 950, { dur: 0.11, vol: 0.035 })
        sound.hiss({ from: 1300, to: 500, dur: 0.3, vol: 0.03 })
        if (n % 3 === 2 && !round && wide > 0.3 * size) { come('fish'); puff({ n: 9, colors: SPLASH, speed: 0.5, up: 1.1, life: 0.5, size: 0.028 }); sound.hiss({ from: 1800, to: 600, dur: 0.25, vol: 0.04, delay: 0.75 }) }
        else if (n % 7 === 4 && !dark && !round) { come('gulls'); sound.glide(1500, 1050, { dur: 0.16, vol: 0.018, delay: 0.1 }); sound.glide(1600, 1000, { dur: 0.2, vol: 0.018, delay: 0.32 }) }
        else puff({ n: 8, colors: SPLASH, speed: 0.45, up: 1.2, gravity: 4, life: 0.5, size: 0.03 })
        break
      }
      case 'tree':
        puff({ n: 9, colors: [own, own, dark ? '#3f5a48' : '#a8c46a'], speed: 0.6, up: 0.5, gravity: 1, life: 1.1, size: 0.035, spread: 0.22 })
        sound.hiss({ from: 3600, to: 1700, dur: 0.4, vol: 0.03 })
        if (dark) { come('fireflies'); if (n % 2 === 0) { sound.glide(400, 370, { dur: 0.22, vol: 0.045, delay: 0.15 }); sound.glide(390, 330, { dur: 0.45, vol: 0.045, delay: 0.5 }) } }
        else { come('songbirds'); wings(); chirp(0.2); if (n % 2) chirp(0.5) }
        break
      case 'grass': {
        const note = n % PENTATONIC.length
        sound.hiss({ from: 2600, to: 1500, dur: 0.18, vol: 0.02 })
        if (dark) { come('fireflies'); sound.note(PENTATONIC[note] + 12, { voice: 'glass', vol: 0.018, dur: 0.6 }); break }
        if (n % 5 === 3 && !round && normal.y > 0.85) { come('mole', facing()); puff({ n: 6, colors: ['#8a6446', '#6f4f38'], speed: 0.4, up: 0.8, life: 0.5, size: 0.028 }); sound.glide(240, 420, { dur: 0.12, vol: 0.03, delay: 0.2 }); break }
        if (n % 5 === 1) { come('butterfly'); sound.note(PENTATONIC[note] + 12, { voice: 'glass', vol: 0.02, dur: 0.3 }); break }
        this.meadow(at, normal, round ? size * 0.75 : size, spun(), calm, round ? undefined : top)
        ;[0, 2, 4].forEach((k, i) => sound.note(PENTATONIC[(note + k) % PENTATONIC.length], { voice: 'glass', vol: 0.022, dur: 0.3, delay: i * 0.07 }))
        break
      }
      case 'snow':
        puff({ n: 16, colors: ['#ffffff', '#eef6fb', '#dfeaf2'], speed: 0.7, up: 0.9, gravity: 1.7, life: 0.9, size: 0.05 })
        sound.hiss({ from: 900, to: 260, dur: 0.28, vol: 0.055 })
        if (n % 4 === 2 && !round && normal.y > 0.85) { come('hare', facing()); sound.glide(500, 760, { dur: 0.1, vol: 0.022, delay: 0.25 }) }
        break
      case 'rock':
        puff({ n: 14, colors: [own, '#8a8783', '#6f6b68', '#b5b0a8'], speed: 0.9, up: 1.2, gravity: 3.4, life: 1.1, size: 0.05 }, v.copy(at).addScaledVector(normal, 0.05).clone())
        // A few stones roll down, and the mountain answers.
        for (let i = 0; i < 4; i++) sound.note(52 - i * 2 + (i % 2) * 5, { voice: 'wood', vol: 0.04 / (1 + i * 0.5), dur: 0.09, delay: i * 0.09 })
        if (n % 3 === 1) for (let i = 0; i < 3; i++) sound.glide(640, 520, { dur: 0.18, vol: 0.022 / (1 + i * 1.3), delay: 0.45 + i * 0.32 })
        break
      case 'earth':
        puff({ n: 11, colors: [own, own, '#d9c39a'], speed: 0.6, up: 0.7, gravity: 2.2, life: 0.7, size: 0.035 })
        sound.hiss({ from: 700, to: 300, dur: 0.22, vol: 0.045 })
        break
      case 'street':
        if (dark || n % 3 === 1) { puff({ n: 6, colors: [own, '#d8d4ca'], speed: 0.5, up: 0.5, life: 0.5, size: 0.025 }); for (const delay of [0, 0.13]) sound.note(93, { vol: 0.02, dur: 0.3, delay }) } // somebody on a bicycle, out of sight
        else { come('pigeons'); wings(); puff({ n: 4, colors: ['#ffffff', '#b9c0cc'], speed: 0.4, up: 0.6, gravity: 0.7, life: 1, size: 0.022 }) }
        break
      case 'house': {
        for (const delay of n % 3 === 2 ? [0, 0.12, 0.24, 0.5] : [0, 0.16]) sound.note(50, { voice: 'wood', vol: 0.055, dur: 0.07, delay })
        if (dark) { come('lamp', upright, v.copy(at).addScaledVector(normal, 0.12 * size).clone(), Math.min(1, size)); break }
        // Smoke, from the roof above the wall that was tapped.
        const x = at.x - normal.x * 0.12, z = at.z - normal.z * 0.12, roof = Math.min(at.y + 3, Math.max(at.y, top(x, z)))
        for (let i = 0; i < 3; i++) puff({ n: 4, colors: ['#ffffff', '#e9e9ee', '#d8d9e0'], speed: 0.14, up: 0.6 + i * 0.22, gravity: -0.25, life: 1.3, size: 0.06, spread: 0.05 }, new T.Vector3(x, roof, z))
        break
      }
      case 'cloud':
        puff({ n: 14, colors: ['#bfe0f4', '#8fc4e6'], speed: 0.35, up: -0.2, gravity: 2.6, life: 1.1, size: 0.035, spread: 0.5 })
        for (let i = 0; i < 5; i++) sound.note(any(PENTATONIC) + 12, { voice: 'glass', vol: 0.014, dur: 0.15, delay: 0.1 + i * 0.09 })
        break
      case 'sky': {
        const flat = camera.quaternion.clone()
        if (dark) { this.enter('star', at, flat, size); sound.glide(2600, 900, { dur: 0.5, vol: 0.012 }); sound.note(91, { voice: 'glass', vol: 0.02, dur: 0.8, delay: 0.1 }) }
        else if (n % 2) { come('plane', flat); sound.hiss({ from: 1200, to: 2400, dur: 0.9, vol: 0.022, delay: 0.4 }) }
        else { come('geese', flat); for (const delay of [0.1, 0.38, 0.5]) sound.glide(430, 360, { type: 'sawtooth', dur: 0.13, vol: 0.014, delay }) }
        break
      }
      case 'person': sound.glide(260 + 90 * (n % 3), 420 + 90 * (n % 3), { type: 'triangle', dur: 0.16, vol: 0.05 }); break
      case 'bird': chirp(); chirp(0.25); break
      case 'car': for (const delay of [0, 0.17]) for (const k of [65, 69]) sound.note(k, { voice: 'brass', vol: 0.03, dur: 0.1, delay }); break
      case 'train': for (const delay of [0, 0.22]) sound.note(86, { vol: 0.035, dur: 0.4, delay }); break
      case 'boat': for (const k of [46, 53]) sound.note(k, { voice: 'brass', vol: 0.04, dur: 0.5 }); break
      case 'mover': sound.glide(200, 340, { dur: 0.12, vol: 0.05 }); sound.glide(320, 230, { dur: 0.14, vol: 0.035, delay: 0.16 }); break
      default:
        if (n % 3 === 1 && normal.y > 0.7 && !dark) { come('pigeons'); wings(); break } // most likely a roof
        puff({ n: 6, colors: [own, '#fff6e0'], speed: 0.6, up: 0.6, gravity: 2.5, life: 0.5, size: 0.025 }, v.copy(at).addScaledVector(normal, 0.03).clone())
        sound.note(57 + (n % 3) * 2, { voice: 'wood', vol: 0.05, dur: 0.1 })
    }
    if (who && !calm && !this.jumps.some((j) => j.o === who)) this.jumps.push({ o: who, t: 0, what, high: this.height(who), y: 0, q: new T.Quaternion() })
  }
  /** Flowers on a slope each stand on their own bit of it, and none of them in the sea or on a roof. */
  private meadow(at: T.Vector3, normal: T.Vector3, size: number, turn: T.Quaternion, calm: boolean, top?: Hand['top']) {
    this.enter('flowers', at, turn, size)
    const now = this.busy.at(-1)!, start = Math.random() * TAU
    now.actor.g.children.filter((f) => f.userData.live).forEach((f, i) => {
      const a = start + i * 2.4, r = 0.05 + 0.075 * i
      f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r)
      f.visible = true
      if (!top) return
      const { x, z } = v.copy(f.position).applyQuaternion(turn), slope = T.MathUtils.clamp(-(normal.x * x + normal.z * z) / Math.max(0.3, normal.y), -0.5, 0.5)
      f.position.y = (top(at.x + x * size, at.z + z * size) - at.y) / size
      f.visible = !i || Math.abs(f.position.y - slope) < 0.14
      if (!i) f.position.y = slope
    })
    if (calm) now.t = 0.4 // they are there already
  }
  /** How high somebody of this size jumps, in its own surroundings. */
  private height(o: T.Object3D) { box.setFromObject(o).getSize(v); const high = Math.min(0.22, 0.12 + v.y * 0.15, v.y * 0.6); return high / (o.parent?.getWorldScale(v).y || 1) }

  update(dt: number) {
    for (const b of [...this.busy]) {
      b.t += dt
      if (b.t >= b.actor.seconds) { this.busy.splice(this.busy.indexOf(b), 1); this.home(b.role, b.actor) } else b.actor.pose(b.t / b.actor.seconds, b.t)
    }
    for (const j of this.jumps) j.t += dt
    this.jumps = this.jumps.filter((j) => j.t < 0.9)
  }
  /** Lifts whoever jumps, only while the picture is drawn: where they really are is up to the scene. Call `land` right after. */
  lift() {
    for (const j of this.jumps) {
      j.y = j.o.position.y
      j.q.copy(j.o.quaternion)
      // What is on the water rolls, and what is on rails shakes.
      if (j.what === 'boat') { j.o.rotateX(0.22 * boing(j.t, 0, 14, 4)); j.o.position.y -= j.high * 0.3 * hop(j.t, 0, 0.3) }
      else if (j.what === 'train') j.o.rotateX(0.07 * boing(j.t, 0, 24, 5))
      else j.o.position.y += j.high * (hop(j.t, 0, 0.32) + 0.35 * hop(j.t, 0.32, 0.54))
    }
  }
  land() { for (const j of this.jumps) { j.o.position.y = j.y; j.o.quaternion.copy(j.q) } }
}
