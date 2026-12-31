// The cast of the celebration: a sun with a face, hands and an appetite, buns in dark chocolate, and people who can run with one over their heads.
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { TAU, dice, lerp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { V } from '@/engine/stagecraft'

// ---------- the sun ----------
/** How it feels. Everything is 0 to 1 unless it says otherwise. */
export interface Mood {
  /** 0 is November, 1 is full. */ fat: number
  /** How far the eyelids are down. */ lid: number
  /** Where it looks: right and up, -1 to 1. */ look: [number, number]
  /** -1 is cross, 1 begs. */ brow: number
  open: number; /** How wide the mouth is, in the size of the sun. */ wide: number
  /** The corners of the mouth, -1 to 1. */ smile: number
  /** Something in the left and in the right cheek. */ cheeks: [number, number]
  blush: number; nose: number
}
const PALE = new T.Color('#e9dfae'), GOLD = new T.Color('#ffc62e'), WAN = new T.Color('#b9a878'), HOT = new T.Color('#ff8a1c')
const FACE = `uniform float fat,lid,brow,gape,wide,smile,blush,nose;uniform vec2 look,puff;uniform vec3 core,edge;varying vec3 vP,vNo;
float sq(float x){return x*x;}
float inside(float d){float w=min(fwidth(d),.03)+1e-4;return 1.-smoothstep(-w,w,d);}
vec3 face(){
  vec3 n=normalize(vNo),p=vP;float f=clamp(n.z,0.,1.),up=dot(n,normalize(vec3(-.35,.75,.55)));
  vec3 c=mix(edge,core,smoothstep(.1,.85,f))*(.86+.2*up);c=mix(c,vec3(1.,.97,.8),smoothstep(.86,1.,up)*.35*fat);
  if(p.z<0.)return c;
  vec2 q=p.xy;float a=abs(q.x),s=sign(q.x),thin=1.-fat;
  c=mix(c,edge*.62,thin*.75*exp(-sq((a-.5)*4.2)-sq((q.y+.2)*3.1)));
  c=mix(c,vec3(1.,.42,.2),blush*.75*exp(-sq((a-.56)*5.5)-sq((q.y+.1)*7.5)));
  vec3 ink=mix(vec3(.24,.17,.13),vec3(.3,.1,.03),fat),skin=c;
  // Eyes, with something to say.
  vec2 e=vec2(a-.31,q.y-.2),r=mix(vec2(.19,.215),vec2(.165,.2),fat);float ey=length(e/r)-1.,line=r.y*(1.-2.*lid)-e.x*.12*brow;
  c=mix(c,skin*.6,(1.-smoothstep(0.,.3,ey))*mix(.75,.35,fat));
  c=mix(c,vec3(1.,.99,.95),inside(ey));
  vec2 k=vec2(q.x-s*.31,e.y)-look*vec2(.075,.08);float pu=length(k)-.1;c=mix(c,vec3(.13,.07,.06),inside(max(pu,ey)));c=mix(c,vec3(1.),inside(length(k-vec2(-.035,.04))-.03)*step(ey,0.));
  float shut=inside(max(ey-.04,line-e.y));c=mix(c,skin*.86,shut);c=mix(c,ink,inside(max(abs(e.y-line+.02*(1.-sq(e.x/r.x)))-.016,ey-.06))*step(.02,lid));
  c=mix(c,skin*.66,thin*inside(abs(length((e+vec2(0.,.05))/vec2(.2,.26))-1.)-.05)*step(e.y,-.13));
  float b=abs(q.y-(.52+.03*fat+.13*brow*(.31-a)*3.+.05*(1.-sq((a-.31)/.2))))-.026;c=mix(c,ink,inside(max(b,abs(a-.31)-.17)));
  // A nose that can smell a bakery.
  vec2 m=(q-vec2(0.,.015-.02*nose))/vec2(.085+.03*nose,.07);float no=length(m)-1.;c=mix(c,skin*.8,(1.-smoothstep(0.,.35,no)));c=mix(c,mix(skin,vec3(1.,.62,.25),.55*fat)*1.05,inside(no));
  // The mouth.
  float w=wide*(1.-.15*gape),x=q.x/w,bow=smile*.17*(x*x-.45),h=(.022+.33*gape*wide/.45)*sqrt(max(0.,1.-x*x)),my=q.y+.34+.06*gape-bow,mo=max(abs(my)-h,abs(q.x)-w);
  c=mix(c,ink,inside(mo-.022));c=mix(c,vec3(.36,.05,.05),inside(mo+.004)*step(.03,gape));
  float to=length(vec2(q.x/(w*.72),(my+h*.95)/(h*.95+.001)))-1.;c=mix(c,vec3(.93,.33,.27),inside(max(to,mo+.012))*step(.12,gape));
  return c;
}`
/** Round about 1 wide and high; `g` is where its middle is. */
export function hungrySun(kit: Kit, parent: T.Object3D) {
  const g = kit.live(parent), head = kit.live(g), u = { fat: { value: 0 }, lid: { value: 0 }, brow: { value: 0 }, gape: { value: 0 }, wide: { value: 0.3 }, smile: { value: 0 }, blush: { value: 0 }, nose: { value: 0 }, look: { value: new T.Vector2() }, puff: { value: new T.Vector2() }, core: { value: new T.Color() }, edge: { value: new T.Color() } }
  const keep = <M extends T.Mesh>(m: M, p: T.Object3D) => { m.userData.keep = m.userData.ghost = m.userData.live = true; m.frustumCulled = false; p.add(m); return m }
  /** It shines by itself, but it is round. */
  const skin = (face: boolean) => { const m = new T.MeshBasicMaterial(); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vNo;uniform float gape,fat;uniform vec2 puff;').replace('#include <begin_vertex>', `vec3 transformed=position,no=normal;
#ifdef USE_INSTANCING
no=mat3(instanceMatrix)*no;
#endif
vP=position;vNo=normalize(normalMatrix*no);${face ? 'if(position.z>-.2){float a=abs(position.x),m=(a-.55)*3.6,l=(position.y+.26)*3.4,b=exp(-m*m-l*l);transformed*=1.+b*(.26*(position.x<0.?puff.x:puff.y)-.17*(1.-fat));}transformed.y-=.2*gape*smoothstep(0.,-1.,position.y);' : ''}`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FACE}`).replace('#include <color_fragment>', face ? 'diffuseColor.rgb=face();' : '{vec3 n=normalize(vNo);diffuseColor.rgb=mix(edge,core,smoothstep(.1,.8,n.z))*(.86+.2*dot(n,normalize(vec3(-.35,.75,.55))));}')
  }; m.customProgramCacheKey = () => `troms sun ${face}`; return m }
  const limbs = skin(false); keep(new T.Mesh(new T.SphereGeometry(1, 56, 40), skin(true)), head)
  const N = 18, cone = new T.ConeGeometry(0.12, 1, 5).translate(0, 0.5, 0), rays = keep(new T.InstancedMesh(cone, limbs, N), head); rays.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const shine = kit.halo(g, '#ffb347', 1, 0, 0, 0, { always: true, strength: 0.6 })
  const finger = (a: number, l: number) => new T.CapsuleGeometry(0.075, l, 3, 7).translate(0, l / 2 + 0.12, 0).rotateZ(a), palm = mergeGeometries([new T.SphereGeometry(0.17, 12, 9).scale(1, 1, 0.62), finger(0.42, 0.15), finger(0, 0.19), finger(-0.42, 0.15), finger(1.45, 0.1)].map((x) => x.toNonIndexed()))
  const hands = [-1, 1].map((s) => { const h = kit.live(parent), m = keep(new T.Mesh(palm, limbs), h); m.scale.x = s; const arm = keep(new T.Mesh(new T.CylinderGeometry(0.075, 0.1, 1, 8, 1, true).translate(0, 0.5, 0), limbs), parent); return { h, arm, s } })
  const m = new T.Matrix4(), p = V(), d = V(), q = new T.Quaternion(), e = new T.Euler(), UP = V(0, 1), s3 = V(), from = V(), size = { x: 1, y: 1 }
  return {
    g, head, hands, size,
    /** `r` is how big, and `wag` a clock for the rays. */
    pose(o: Mood, r: number, wag: number) {
      const f = Math.min(1.1, Math.max(0, o.fat)), k = Math.min(1, f); u.fat.value = k; u.lid.value = o.lid; u.look.value.set(...o.look); u.brow.value = o.brow; u.gape.value = o.open; u.wide.value = o.wide; u.smile.value = o.smile; u.puff.value.set(...o.cheeks); u.blush.value = o.blush; u.nose.value = o.nose
      u.core.value.lerpColors(PALE, GOLD, k); u.edge.value.lerpColors(WAN, HOT, k); size.x = r * lerp(0.5, 1.12, f); size.y = r * lerp(0.98, 1.0, f); head.scale.set(size.x, size.y, r * lerp(0.7, 1, k))
      // Rays hang down like wet hair until it has had something.
      for (let i = 0; i < N; i++) { const a = (i / N) * TAU + 0.1, limp = (1 - k) * 0.95; d.set(Math.cos(a), Math.sin(a), 0); p.copy(d).multiplyScalar(0.95).setZ(-0.12); d.y -= limp * 1.5; d.x += 0.2 * Math.sin(wag * 2.3 + i) * (0.3 + 0.7 * (1 - k)); d.normalize(); q.setFromUnitVectors(UP, d); rays.setMatrixAt(i, m.compose(p, q, s3.set(lerp(0.7, 1.25, k), lerp(0.2, 0.36, k) * (1 + 0.16 * Math.sin(wag * 5 + i * 2.4)) * (i % 2 ? 0.75 : 1.1), 0.6))) } rays.instanceMatrix.needsUpdate = true
      shine.scale.setScalar(r * lerp(3.2, 5.2, k)); (shine.material as T.SpriteMaterial).opacity = lerp(0.3, 0.75, k)
    },
    /** Puts a hand somewhere, with the fingers to `turn` (radians to the left of up), and an arm behind it. */
    hand(i: number, at: T.Vector3, turn: number, r: number, tilt = 0) { const { h, arm, s } = hands[i]; h.position.copy(at); h.quaternion.copy(g.quaternion).multiply(q.setFromEuler(e.set(tilt, 0, turn))); h.scale.setScalar(r); g.updateMatrix(); from.set(s * size.x * 0.9, -size.y * 0.2, -0.15 * r).applyMatrix4(g.matrix); d.subVectors(at, from); const l = d.length(); arm.position.copy(from); arm.quaternion.setFromUnitVectors(UP, d.normalize()); arm.scale.set(r, l, r) },
  }
}

// ---------- buns ----------
const tinted = (g: T.BufferGeometry, color: (x: number, y: number, z: number) => string) => { const p = g.attributes.position, c = new T.Color(), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(color(p.getX(i), p.getY(i), p.getZ(i))).toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g }
const lathe = (line: [number, number][], n: number, phi = TAU) => new T.LatheGeometry(line.map(([x, y]) => new T.Vector2(x, y)), n, 0, phi)
const SIDE: [number, number][] = [[0.001, 0], [0.62, 0.02], [0.93, 0.2], [1, 0.44], [0.98, 0.56], [0.86, 0.86], [0.56, 1.1], [0.24, 1.19], [0.001, 1.21]]
const BAKED = '#d98a2c', BAND = '#f8dda0', TOP = '#ffc93a', CHOC = '#2e130b', tone = (_x: number, y: number) => (y > 0.8 ? TOP : y > 0.4 && y < 0.6 ? BAND : BAKED)
/** 1 is half as wide as the bun. It stands on its underside. */
export const bun = (n = 11) => tinted(lathe(SIDE, n), tone)
/** What it wears in the dark: chocolate that has run down the sides. */
export function coat(n = 14) { const g = lathe(SIDE.slice(1).map(([x, y]) => [x * 1.07, y * 1.05]), n), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.3) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) + 0.17 * (0.5 + 0.5 * Math.sin(a * 5 + 0.6)) + 0.02) } g.computeVertexNormals(); return tinted(g, () => CHOC) }
/** Half a bun, with custard: the round side to +x, and the open one to -x. */
export function half() {
  const outline = [...SIDE.map(([x, y]) => new T.Vector2(x, y)), ...[...SIDE].reverse().map(([x, y]) => new T.Vector2(-x, y))], egg = new T.Shape(); egg.absellipse(0, 0.6, 0.56, 0.34, 0, TAU)
  const flat = (s: T.Shape, z: number, c: string) => tinted(new T.ShapeGeometry(s).translate(0, 0, z).rotateY(-Math.PI / 2), () => c)
  return mergeGeometries([tinted(lathe(SIDE, 14, Math.PI), tone), flat(new T.Shape(outline), 0, '#fff0c4'), flat(egg, 0.012, '#ffd21f')].map((g) => (g.index ? g.toNonIndexed() : g)))
}

// ---------- people ----------
/** Many small people in one draw, 0.5 high, who run, carry and cheer. They face +z. */
export function folk(parent: T.Object3D, n: number, coats: string[], hats: string[]) {
  const parts: T.BufferGeometry[] = [], add = (g: T.BufferGeometry, color: string, bone = 0, dress = 0) => { const f = g.index ? g.toNonIndexed() : g, c = f.attributes.position.count; tinted(f, () => color); f.setAttribute('bone', new T.BufferAttribute(Float32Array.from({ length: c * 2 }, (_, i) => (i % 2 ? dress : bone)), 2)); parts.push(f) }
  for (const s of [-1, 1]) { add(new T.BoxGeometry(0.07, 0.19, 0.085).translate(s * 0.046, 0.095, 0), '#2f3850', s < 0 ? 1 : 2); add(new T.CylinderGeometry(0.03, 0.034, 0.17, 5).translate(s * 0.105, 0.245, 0), '#ffffff', s < 0 ? 3 : 4, 1); add(new T.IcosahedronGeometry(0.036).translate(s * 0.105, 0.145, 0), '#3a2f3a', s < 0 ? 3 : 4); add(new T.BoxGeometry(0.02, 0.026, 0.01).translate(s * 0.034, 0.44, 0.085), '#241d2b') }
  add(lathe([[0.112, 0.13], [0.108, 0.22], [0.08, 0.33], [0.001, 0.36]], 8), '#ffffff', 0, 1); add(new T.TorusGeometry(0.066, 0.026, 4, 8).rotateX(Math.PI / 2).translate(0, 0.35, 0), '#ffffff', 0, 2); add(new T.IcosahedronGeometry(0.093, 1).translate(0, 0.43, 0), '#f0c09a'); add(lathe([[0.1, 0.455], [0.098, 0.5], [0.06, 0.55], [0.001, 0.565]], 8), '#ffffff', 0, 2); add(new T.IcosahedronGeometry(0.03).translate(0, 0.575, 0), '#f4f1ea')
  const shape = mergeGeometries(parts), act = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage), wear = new Float32Array(n * 3), cap = new Float32Array(n * 3), c = new T.Color()
  for (let i = 0; i < n; i++) { c.set(coats[Math.floor(dice(i, 3) * coats.length)]).toArray(wear, i * 3); c.set(hats[Math.floor(dice(i, 8) * hats.length)]).toArray(cap, i * 3) }
  shape.setAttribute('act', act); shape.setAttribute('wear', new T.InstancedBufferAttribute(wear, 3)); shape.setAttribute('cap', new T.InstancedBufferAttribute(cap, 3))
  const skin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
  skin.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 bone;attribute vec4 act;attribute vec3 wear,cap;vec2 sway(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}')
    .replace('#include <color_vertex>', '#include <color_vertex>\nif(bone.y>1.5)vColor.rgb*=cap;else if(bone.y>.5)vColor.rgb*=wear;').replace('#include <begin_vertex>', 'vec3 transformed=position;if(bone.x>.5){float side=mod(bone.x,2.)*2.-1.,a=side*act.y*sin(act.x);if(bone.x<2.5)transformed.yz=sway(transformed.yz-vec2(.19,0.),a)+vec2(.19,0.);else transformed.yz=sway(transformed.yz-vec2(.325,0.),act.z-a*(1.-min(1.,abs(act.z))))+vec2(.325,0.);}') }
  skin.customProgramCacheKey = () => 'troms folk'
  const mesh = new T.InstancedMesh(shape, skin, n), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), s3 = V(); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true; mesh.frustumCulled = false; parent.add(mesh)
  return {
    n, mesh,
    /** `step` is where in the walk, `stride` how long, `arms` 0 hanging and 1 up, `tip` leans forward. */
    put(i: number, p: T.Vector3, yaw: number, size: number, { step = 0, stride = 0, arms = 0, tip = 0, roll = 0 } = {}) { mesh.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(tip, yaw, roll)), s3.setScalar(Math.max(1e-4, size)))); act.setXYZW(i, step, stride, -2.95 * arms, 0) },
    send() { mesh.instanceMatrix.needsUpdate = act.needsUpdate = true },
  }
}
