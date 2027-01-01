import * as T from 'three'

export interface Burst { n?: number; colors?: string[]; speed?: number; up?: number; gravity?: number; life?: number; size?: number; spread?: number }
interface Bit { p: T.Vector3; v: T.Vector3; age: number; life: number; gravity: number; size: number }

/** Confetti, splashes, feathers, steam: one pool of little balls per scene. */
export class Sparks {
  private bits: Bit[] = []
  private next = 0
  private at = new T.Matrix4()
  readonly mesh: T.InstancedMesh
  /** During a rehearsal nothing flies. */
  off = false
  constructor(private max = 260) {
    this.mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ roughness: 0.7, emissive: '#ffffff', emissiveIntensity: 0.12 }), max)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
    const none = new T.Matrix4().makeScale(0, 0, 0), white = new T.Color('#fff')
    for (let i = 0; i < max; i++) { this.mesh.setMatrixAt(i, none); this.mesh.setColorAt(i, white) }
  }
  burst(at: T.Vector3 | [number, number, number], { n = 24, colors = ['#ffd76a', '#ff8f6b', '#fff6dd'], speed = 1.6, up = 1.6, gravity = 4, life = 1.1, size = 0.05, spread = 0.1 }: Burst = {}) {
    if (this.off) return
    const from = Array.isArray(at) ? new T.Vector3(...at) : at, c = new T.Color()
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = speed * Math.sqrt(Math.random()), k = this.next
      this.next = (k + 1) % this.max
      this.bits[k] = {
        p: from.clone().add(new T.Vector3((Math.random() - 0.5) * 2 * spread, (Math.random() - 0.5) * spread, (Math.random() - 0.5) * 2 * spread)),
        v: new T.Vector3(Math.cos(a) * s, up * (0.6 + 0.7 * Math.random()), Math.sin(a) * s),
        age: 0, life: life * (0.6 + 0.6 * Math.random()), gravity, size: size * (0.6 + 0.8 * Math.random()),
      }
      this.mesh.setColorAt(k, c.set(colors[i % colors.length]))
    }
    this.mesh.instanceColor!.needsUpdate = true
  }
  update(dt: number) {
    let count = 0
    this.bits.forEach((b, k) => {
      if (b.age > b.life) return
      b.age += dt
      b.v.y -= b.gravity * dt
      b.p.addScaledVector(b.v, dt)
      const s = b.age > b.life ? 0 : b.size * Math.sin(Math.PI * Math.min(1, 0.25 + (0.75 * b.age) / b.life))
      this.mesh.setMatrixAt(k, this.at.makeScale(s, s, s).setPosition(b.p))
      if (b.age <= b.life) count = k + 1
    })
    if (count) this.mesh.instanceMatrix.needsUpdate = true
    this.mesh.count = count
    if (!count && this.bits.length) {
      this.bits.length = 0
      this.next = 0
    }
  }
}
