import * as T from 'three'
import { TAU } from './ease'

export type Shell = 'ball' | 'willow'
export interface Bang { n?: number; r?: number; colors?: string[]; kind?: Shell; life?: number; size?: number; delay?: number }

/**
 * Lights in the dark: trails, sparks and bursts. Everything about a light is decided
 * when it is launched, and the graphics card works out where it is. Thousands of them cost next to nothing.
 */
export class Fireworks {
  readonly mesh: T.Points<T.BufferGeometry, T.ShaderMaterial>
  private from: T.BufferAttribute
  private aim: T.BufferAttribute
  private hue: T.BufferAttribute
  private span: T.BufferAttribute
  private next = 0
  private now = { value: 0 }
  constructor(private max = 14000) {
    const g = new T.BufferGeometry(), add = (name: string, size: number) => { const a = new T.BufferAttribute(new Float32Array(max * size), size).setUsage(T.DynamicDrawUsage); g.setAttribute(name, a); return a }
    this.from = add('position', 3)
    this.aim = add('aim', 3)
    this.hue = add('hue', 3)
    this.span = add('span', 4) // born, life, size, how far it falls
    const tall = { value: 600 }
    this.mesh = new T.Points(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { now: this.now, tall },
      vertexShader: `attribute vec3 aim,hue;attribute vec4 span;uniform float now,tall;varying vec3 c;
        void main(){
          float age=now-span.x,k=age/max(span.y,.001);
          if(age<0.||k>=1.||span.y<=0.){gl_Position=vec4(0.,0.,2.,1.);gl_PointSize=0.;c=vec3(0.);return;}
          vec3 p=position+aim*(1.-exp(-4.*age));
          p.y-=span.w*k*k;
          vec4 e=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*e;
          gl_PointSize=clamp(span.z*tall*.5*projectionMatrix[1][1]/-e.z,1.5,60.);
          float glint=.82+.18*sin(age*17.+span.x*90.+position.x*31.+aim.x*57.+aim.y*23.);
          c=hue*glint*(1.-smoothstep(.62,1.,k))*(1.+exp(-age*7.));
        }`,
      fragmentShader: `varying vec3 c;
        void main(){
          float d=length(gl_PointCoord-.5)*2.,a=1.-smoothstep(.35,1.,d);
          gl_FragColor=vec4(c*1.15+dot(c,vec3(.33))*.16*(1.-smoothstep(0.,.4,d)),a);
          #include <colorspace_fragment>
        }`,
    }))
    this.mesh.frustumCulled = false
    this.mesh.userData.ghost = true
    this.mesh.renderOrder = 5
    const px = new T.Vector2()
    this.mesh.onBeforeRender = (r) => { tall.value = r.getDrawingBufferSize(px).y }
  }

  update(dt: number) { this.now.value += dt }
  /** Everything out, at once. */
  clear() {
    this.span.array.fill(0)
    this.span.needsUpdate = true
    this.now.value = this.next = 0
  }
  private light(from: T.Vector3, aim: T.Vector3, c: T.Color, delay: number, life: number, size: number, fall: number) {
    const k = this.next
    this.next = (k + 1) % this.max
    this.from.setXYZ(k, from.x, from.y, from.z)
    this.aim.setXYZ(k, aim.x, aim.y, aim.z)
    this.hue.setXYZ(k, c.r, c.g, c.b)
    this.span.setXYZW(k, this.now.value + delay, life, size, fall)
  }
  private sent() { for (const a of [this.from, this.aim, this.hue, this.span]) a.needsUpdate = true }

  /** A tail of sparks from the ground to where something is about to open. It takes `rise` seconds. */
  rocket(a: T.Vector3, b: T.Vector3, { color = '#ffd9a0', rise = 0.9, delay = 0, size = 0.2 } = {}) {
    const c = new T.Color(color), n = 46, at = new T.Vector3(), aim = new T.Vector3()
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1)
      at.lerpVectors(a, b, 1 - (1 - k) ** 1.7) // fast at first, slower towards the top
      aim.set(Math.random() - 0.5, -0.6 * Math.random(), Math.random() - 0.5).multiplyScalar(size * 2.4)
      this.light(at, aim, c, delay + k * rise, 0.35 + 0.35 * Math.random(), size * (0.7 + 0.6 * Math.random()), size * 2)
    }
    this.sent()
  }
  burst(at: T.Vector3, { n = 150, r = 4, colors = ['#ffd76a', '#ff8f6b', '#fff6dd'], kind = 'ball', life = 1.9, size = 0.26, delay = 0 }: Bang = {}) {
    const paint = colors.map((v) => new T.Color(v)), aim = new T.Vector3()
    for (let i = 0; i < n; i++) {
      const y = Math.random() * 2 - 1, a = Math.random() * TAU, flat = Math.sqrt(1 - y * y)
      let c = paint[i % paint.length], far = r * (0.86 + 0.2 * Math.random())
      aim.set(Math.cos(a) * flat, y, Math.sin(a) * flat)
      if (kind === 'ball' && i % 3 === 0) { far *= 0.5; c = paint[(i + 1) % paint.length] } // a second colour in the heart of it
      aim.multiplyScalar(far)
      const long = life * (kind === 'willow' ? 1.5 : 1) * (0.75 + 0.35 * Math.random()), big = size * (0.8 + 0.5 * Math.random()), fall = r * (kind === 'willow' ? 1.3 : 0.35)
      // Two smaller lights follow close behind, which makes a streak.
      for (let e = 0; e < 3; e++) this.light(at, aim, c, delay + e * (kind === 'willow' ? 0.09 : 0.055), long - e * 0.1, big * (1 - e * 0.27), fall)
    }
    this.sent()
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose() }
}
