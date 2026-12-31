// What a finished place looks like on the map around it: a flag by day, and light in its windows by night. Until then its windows stay dark.
import * as T from 'three'
import { bake } from './bake'
import { TAU, lerp, ramp } from './ease'
import { shine, type Kit } from './kit'

/** How long it takes to hoist a flag, and how long after arriving somebody starts: the camera has to get there first. */
const HOIST = 1.6, WAIT = 0.9
const CLOTH = { w: 0.5, h: 0.34 }

export class Awake {
  /** 0 is asleep, 1 is wide awake. Below 0 it is about to begin. */
  private k = -WAIT / HOIST
  private done = false
  private lights: T.MeshStandardMaterial[] = []
  private halos: T.Object3D[] = []
  private cloth?: T.Mesh
  private camp?: T.Group
  private mast = { low: 0, high: 0 }

  /** `yaw` is the opening view of the map in degrees: the wind blows across it, so that no flag is seen edge-on. */
  constructor(private kit: Kit, private door: T.Group, private yaw = 0) { this.take(door) }

  /** `flag` is the address of a picture. */
  set(done: boolean, flag?: string) {
    if (done === this.done) return
    this.done = done
    if (done) { this.k = -WAIT / HOIST; if (!this.camp) this.build(flag) }
  }
  /** How far it has woken up: 0 is not finished. */
  get on() { return this.done ? ramp(this.k, 0, 1) : 0 }
  update(night: number, t: number, dt: number) {
    if (this.done) this.k = Math.min(1, this.k + dt / HOIST)
    const { on } = this
    for (const m of this.lights) shine(m, night * on)
    for (const h of this.halos) h.visible = on > 0.5
    if (!this.camp || !this.cloth) return
    this.camp.visible = this.done
    // Flags come down at sunset, in Norway (snl.no/flaggregler_-_Norge) and in Sweden. At the foot of the pole somebody folds it.
    const up = on * (1 - ramp(night, 0, 0.8)), { cloth, mast } = this
    cloth.visible = up > 0.01
    cloth.scale.y = ramp(up, 0, 0.2) || 0.001
    cloth.position.y = lerp(mast.low, mast.high, up)
    cloth.rotation.y = 0.16 * Math.sin(t * 1.7 + this.door.position.x * 3) + 0.07 * Math.sin(t * 4.1 + this.door.position.z)
  }

  /** From now on these lights belong to this place, and not to the map. */
  private take(o: T.Object3D) {
    const own = new Map<T.Material, T.MeshStandardMaterial>()
    o.traverse((c) => {
      if (c instanceof T.Sprite) return void this.halos.push(c)
      if (!(c instanceof T.Mesh) || !(c.material as T.Material).userData.strength) return
      const m = c.material as T.MeshStandardMaterial
      if (!own.has(m)) { const mine = m.clone(); mine.userData = m.userData; own.set(m, mine); this.lights.push(mine) }
      c.material = own.get(m)!
    })
  }

  /** The pole and a few lanterns, on whatever the little model stands on. */
  private build(flag?: string) {
    const { kit, door } = this, root = door.parent!, ray = new T.Raycaster(), from = new T.Vector3(), down = new T.Vector3(0, -1, 0), solid: T.Mesh[] = []
    door.traverse((o) => { if (o instanceof T.Mesh) solid.push(o) })
    root.updateWorldMatrix(true, true)
    const camp = (this.camp = kit.live(root, ...door.position.toArray())), turn = (this.yaw * Math.PI) / 180
    camp.userData.door = door.userData.door
    camp.rotation.y = turn
    /** How high the model is at a spot, seen from the camp. */
    const height = (x: number, z: number) => {
      ray.set(from.set(x, 9, z).applyAxisAngle(new T.Vector3(0, 1, 0), turn).add(door.position), down)
      const hit = ray.intersectObjects(solid, false)[0]
      return hit ? hit.point.y - door.position.y : null
    }
    /** The edge of the model in a direction: a step in from where it ends. */
    const edge = (a: number) => {
      for (let r = 1.1; r > 0.2; r -= 0.04) if (height(Math.cos(a) * r, Math.sin(a) * r) !== null) { const x = Math.cos(a) * (r - 0.06), z = Math.sin(a) * (r - 0.06); return { a, x, z, y: height(x, z) ?? 0 } }
      return { a, x: Math.cos(a) * 0.3, z: Math.sin(a) * 0.3, y: 0 }
    }
    // On the right, where the wind takes the flag away from the model, and low, not on a roof.
    const pole = [0, 0.25, -0.25, 0.5, -0.5, 0.75].map(edge).sort((p, q) => p.y + Math.abs(p.a) * 0.1 - q.y - Math.abs(q.a) * 0.1)[0]
    // Nothing but roofs: then it stands in the grass beside them.
    if (pole.y > 0.4) { const k = 1 + 0.14 / Math.hypot(pole.x, pole.z); pole.x *= k; pole.z *= k; pole.y = 0 }
    const tall = new T.Box3().setFromObject(door).max.y - door.position.y, h = Math.max(pole.y + 0.62, Math.min(1.25, tall * 0.95))
    kit.rod(camp, '#f2efe8', [pole.x, pole.y - 0.03, pole.z], [pole.x, h, pole.z], 0.017)
    kit.ball(camp, '#e2b04a', 0.032, pole.x, h + 0.01, pole.z)
    for (let i = 0; i < 6; i++) {
      const p = edge(((i + 0.5) / 6) * TAU)
      if (p.y > 0.4) continue
      kit.rod(camp, '#33394a', [p.x, p.y - 0.02, p.z], [p.x, p.y + 0.11, p.z], 0.011)
      kit.ball(camp, kit.glow('#ffd58a', '#fff3d6', 1.8), 0.042, p.x, p.y + 0.13, p.z)
    }
    kit.halo(camp, '#ff9c48', 2.4, 0, Math.max(0.4, tall * 0.55), 0, { strength: 0.65 })
    const cloth = (this.cloth = kit.mesh(kit.live(camp, pole.x, 0, pole.z), new T.PlaneGeometry(CLOTH.w, CLOTH.h).translate(CLOTH.w / 2 + 0.015, -CLOTH.h / 2, 0), paint(flag)))
    cloth.userData.live = cloth.userData.keep = true
    this.mast = { low: Math.min(h, pole.y + CLOTH.h + 0.04), high: h - 0.02 }
    this.take(camp)
    bake(camp)
    cloth.castShadow = true
  }
}

/** The picture of a flag as cloth. Drawn by hand, because not every browser takes an SVG as it is. */
function paint(src?: string) {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: T.DoubleSide })
  if (!src || typeof document === 'undefined') return m
  const a = document.createElement('canvas'), img = new Image()
  a.width = 220; a.height = 150
  m.map = new T.CanvasTexture(a)
  m.map.colorSpace = T.SRGBColorSpace
  m.map.anisotropy = 4
  img.onload = () => { a.getContext('2d')!.drawImage(img, 0, 0, a.width, a.height); m.map!.needsUpdate = true }
  img.src = src
  return m
}
