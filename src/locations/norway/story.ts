// What the longer celebrations of the country share: the national song as Nordraak wrote it, a thousand homes, people from close by and from far away, and the seasons.
import * as T from 'three'
import { dice } from '@/engine/ease'
import { coat } from '@/engine/landscape'
import type { Kit } from '@/engine/kit'
import type { Cue, Stagehand } from '@/engine/party'
import type { Voice } from '@/engine/sound'
import { V, away, crowd, mould } from '@/engine/stagecraft'
import { spell, type Pen } from '@/engine/letters'
import { BLUE, RED, TAU, WHITE, atlas, land, score, sea, seaward, isTall } from './stage'

/** "Ja, vi elsker dette landet", all twenty bars in Rikard Nordraak's own setting for four voices: https://commons.wikimedia.org/wiki/File:Ja,_vi_elsker.svg (public domain, he died in 1866). The Storting has asked for tune and words to be left as they are, so nobody varies a note here: play bars of it, but play them right, and never as a joke. */
const VOICES = [
  ['71:1.5 69:.5 68 66', '64 66 68 69', '71:1.5 73:.5 71 69', '68:2', '73:1.5 71:.5 69 68', '66 68 69 71', '71:1.5 73:.5 73 75', '76:2', '76:1.5 76:.5 75:.75 75:.25 73:.75 73:.25', '71:2 68:2', '73:1.5 73:.5 71 71', '69:2 r:1 71:.75 71:.25', '71 73 73 75', '75:2 76:2', '76:1.5 76:.5 75 76', '78:2 r:1 78:.75 78:.25', '78 80 81 80', '78:2 76:1 75:.75 73:.25', '71:1.75 73:.25 73 75', '76:3'],
  ['', '', '68:1.5 69:.5 66 66', '', '', '66 68 69 69', '68:1.5 68:.5 69 69', '68:2', '73:1.5 73:.5 71:.75 71:.25 68:.75 68:.25', '68:2 r:2', '69:1.5 69:.5 68 68', 'r:3 69:.75 69:.25', '68 68 69 69', '71:2 71:2', '73:1.5 73:.5 71 71', '73:2 r:1 75:.75 76:.25', '75 76 75 76', '76 75 r:2', 'r:3 71', '71:3'],
  ['59:1.5 57:.5 56 54', '52 51 52 52', '52:1.5 52:.5 52:.5 51:.5 49:.5 51:.5', '52:2', '61:1.5 59:.5 57 56', '54 53 54 54', '52:1.5 52:.5 54 54', '52:2', '56:1.5 56:.5 56:.75 56:.25 52:.75 52:.25', '51:2 52:2', '52:1.5 52:.5 53 53', '54:2 r:1 54:.75 54:.25', '52 52 54 54', '56:2 56:2', '57:1.5 57:.5 57 56', '57:2 r:1 59:.75 60:.25', '61 59 61 59', '61 59 59 57:.75 56:.25', '54:.75 56:.25 57:.75 56:.25 57 54', '56:3'],
  ['47:1.5 45:.5 44 42', '52 47 52 49', '47:1.5 45:.5 47 47', '40:2', '49:1.5 47:.5 45 44', '54 49 54 51', '52:1.5 49:.5 45 47', '40:2', '49:1.5 49:.5 44:.75 44:.25 49:.75 49:.25', '44:2 49:2', '45:1.5 45:.5 49 49', '42:2 r:1 51:.75 51:.25', '40 40 42 42', '44:2 44:2', '45:1.5 45:.5 45 44', '42:2 r:1 47:.75 46:.25', '45 44 42 44', '45:2 44 42:.75 40:.25', '51:.75 52:.25 54:.75 52:.25 54 47', '40:3'],
]
/** The seconds from the start of bar `first` to the start of bar `bar`. */
export const bars = (bpm: number, n: number) => (n * 240) / bpm
/** Bars `first` to `last` of the national song. `loud(bar)` is how full it is played, from 0 to 1. */
export function anthem(stage: Stagehand, from: number, bpm: number, [first, last]: [number, number], loud: (bar: number) => number = () => 1): Cue[] {
  const one = (voice: Voice, line: number, vol: number, up = 0) => VOICES[line].slice(first - 1, last).flatMap((bar, i) => { const l = loud(first + i); return bar && l > 0 ? score(stage, from + bars(bpm, i), bpm, 4, [{ voice, vol: vol * l, up, bars: [bar] }]) : [] })
  return [...one('organ', 0, 0.07), ...one('organ', 1, 0.03), ...one('organ', 2, 0.036), ...one('organ', 3, 0.045), ...one('brass', 0, 0.05), ...one('brass', 2, 0.022), ...one('brass', 3, 0.036), ...VOICES[0].slice(first - 1, last).flatMap((bar, i) => (loud(first + i) > 0.85 ? score(stage, from + bars(bpm, i), bpm, 4, [{ voice: 'glass', vol: 0.028, up: 12, bars: [bar] }]) : []))]
}

/** Plays a part from grieg.ts. `when(beat)` is the time of a beat. */
export function roll({ sound }: Pick<Stagehand, 'sound'>, when: (beat: number) => number, notes: string, parts: { voice: Voice; vol: number; up?: number }[]): Cue[] {
  return notes.split(' ').map((s): Cue => { const [b, list] = s.split('='), at = when(+b); return [at, () => { for (const x of list.split(',')) { const [n, long] = x.split(':').map(Number); for (const { voice, vol, up = 0 } of parts) sound.note(n + up, { voice, vol, dur: Math.max(0.12, when(+b + long) - at) }) } }] })
}

/** Where people live, and how many of them. */
export const TOWNS: [lat: number, lon: number, big: number][] = [[70.66, 23.68, 1], [69.97, 23.27, 2], [69.73, 30.05, 1], [70.37, 31.1, 1], [69.47, 25.51, 1], [69.65, 18.96, 4], [68.8, 16.54, 2], [68.44, 17.43, 2], [68.23, 14.57, 1], [67.28, 14.4, 4], [66.31, 14.14, 2], [65.84, 13.19, 1], [65.47, 12.21, 1], [64.47, 11.5, 1], [64.01, 11.5, 2], [63.43, 10.4, 8], [63.11, 7.73, 2], [62.74, 7.16, 2], [62.47, 6.15, 3], [61.6, 5.03, 1], [61.45, 5.85, 1], [61.12, 10.47, 3], [60.79, 11.07, 4], [60.39, 5.32, 9], [60.63, 6.42, 1], [59.91, 10.75, 14], [59.74, 10.2, 5], [59.41, 5.27, 3], [59.21, 9.61, 4], [59.27, 10.41, 4], [59.22, 10.93, 5], [58.97, 5.73, 8], [58.46, 8.77, 3], [58.15, 8.0, 5], [62.57, 11.38, 1], [61.88, 9.1, 1], [60.7, 8.95, 1], [59.88, 8.59, 1], [60.19, 12.0, 1], [59.57, 9.26, 1]]
export interface Spot { p: T.Vector3; /** How far along the country, from the south (0) to the north. */ g: number; seed: number }
export const along = (x: number, z: number) => (seaward(x, z)[0] + 25) / 46
/** `n` spots on dry land around the real towns, with as much room between them as a house of `room` needs. */
export function homes(n: number, room = 0.26): Spot[] {
  const { floor, locate, of } = land(), out: Spot[] = [], all = TOWNS.reduce((s, t) => s + t[2] + 1, 0)
  TOWNS.forEach(([lat, lon, big], i) => {
    const c = locate(lat, lon), want = Math.round((n * (big + 1)) / all); let got = 0
    for (let k = 0; got < want && k < want * 14 + 60; k++) { const r = room * 0.72 * Math.sqrt(k + 0.4), a = k * 2.39996 + i, x = c.x + r * Math.cos(a), z = c.z + r * Math.sin(a), y = floor(x, z); if (y < 0.03 || y > 0.85 || !of(x, z) || Math.abs(floor(x + 0.12, z) - y) > 0.13 || out.some((o) => Math.hypot(o.p.x - x, o.p.z - z) < room * 0.8)) continue; out.push({ p: V(x, y, z), g: along(x, z), seed: dice(i, k) }); got++ }
  })
  return out
}
const PAINT = ['#b5342c', '#f4efe2', '#e2b04a', '#b5342c', '#f7f4ec', '#8a5a3c', '#7f9aa8']
/** A house on every spot, with its light and with a flagpole. */
export function village(kit: Kit, root: T.Object3D, spots: Spot[], size = 1, roofs = '#7d5a52') {
  const n = spots.length, wall = crowd(root, mould((g) => { kit.box(g, '#ffffff', 0.2, 0.15, 0.15, 0, -0.03, 0) }), n), roof = crowd(root, mould((g) => { const r = kit.mesh(g, new T.CylinderGeometry(0.115, 0.115, 0.23, 3, 1), roofs, 0, 0.155, 0); r.rotation.set(0, 0, Math.PI / 2); r.scale.set(0.8, 1, 1); r.rotation.x = -Math.PI / 2; kit.box(g, '#7a5a50', 0.03, 0.08, 0.03, 0.05, 0.2, 0) }), n)
  const pane = crowd(root, mould((g) => { for (const x of [-0.05, 0.05]) for (const z of [-0.078, 0.078]) kit.box(g, '#ffffff', 0.05, 0.05, 0.006, x, 0.04, z); for (const s of [-1, 1]) kit.box(g, '#ffffff', 0.006, 0.05, 0.05, s * 0.103, 0.04, 0) }), n, new T.MeshBasicMaterial({ vertexColors: true })), blob = crowd(root, new T.CircleGeometry(0.34, 14).rotateX(-Math.PI / 2), n, new T.MeshBasicMaterial({ color: '#ff9a30', transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending }))
  const q = new T.Quaternion(), up = V(0, 1, 0), p = V(), turn = spots.map((s) => dice(s.seed * 97, 3) * TAU); spots.forEach((s, i) => { wall.tint(i, PAINT[Math.floor(s.seed * PAINT.length)]); pane.tint(i, dice(i, 9) < 0.7 ? '#ffd27a' : '#fff0c0') })
  return {
    n, wall, pane,
    /** `up` lets the house grow, `lit` lights the windows, and `glow` the snow around it. */
    put(i: number, size1: number, lit: number, glow = lit) { q.setFromAxisAngle(up, turn[i]); const s = size1 * size * (0.85 + 0.35 * spots[i].seed); wall.put(i, spots[i].p, q, s); roof.put(i, spots[i].p, q, s); pane.put(i, spots[i].p, q, lit > 0.01 ? s * (0.9 + 0.1 * lit) : 0); blob.put(i, p.copy(spots[i].p).setY(spots[i].p.y + 0.05), q, s * glow) },
    send() { wall.send(); roof.send(); pane.send(); blob.send() },
    show(on: boolean) { wall.mesh.visible = roof.mesh.visible = pane.mesh.visible = blob.mesh.visible = on },
  }
}
/** Flags on poles, one for every spot. `put(i, how high it hangs, t)`. */
export function poles(kit: Kit, root: T.Object3D, n: number) {
  const pole = crowd(root, mould((g) => { kit.rod(g, '#f7f5ee', [0, -0.05, 0], [0, 0.62, 0], 0.009); kit.ball(g, '#e8b33a', 0.018, 0, 0.63, 0) }), n), W = 0.32, H = (W * 16) / 22
  const cloth = crowd(root, mould((g) => { const y = -H / 2; kit.box(g, RED, W, H, 0.008, W / 2, y, 0); kit.box(g, WHITE, W, H * 0.25, 0.012, W / 2, y + H * 0.375, 0); kit.box(g, WHITE, W * 0.18, H, 0.012, W * 0.36, y, 0); kit.box(g, BLUE, W, H * 0.125, 0.016, W / 2, y + H * 0.4375, 0); kit.box(g, BLUE, W * 0.09, H, 0.016, W * 0.36, y, 0) }), n, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: '#ffffff', emissiveIntensity: 0.06 })), q = new T.Quaternion(), e = new T.Euler(), a = V()
  return { put(i: number, p: T.Vector3, size: number, high: number, t: number, yaw = 0) { pole.put(i, p, q.identity(), size); cloth.put(i, a.set(p.x, p.y + (0.12 + 0.4 * high) * size, p.z), q.setFromEuler(e.set(0, yaw + 0.35 * Math.sin(t * 2.6 + i * 1.7), 0.06 * Math.sin(t * 4 + i))), high > 0 ? size : 0) }, send() { pole.send(); cloth.send() }, show(on: boolean) { pole.mesh.visible = cloth.mesh.visible = on } }
}
/** People from far away: a coat and a head each. */
export function many(kit: Kit, root: T.Object3D, n: number, hat?: string) {
  const coats = crowd(root, mould((g) => { kit.cone(g, '#ffffff', 0.12, 0.34, 0, 0, 0, 7) }), n), heads = crowd(root, mould((g) => { kit.mesh(g, new T.IcosahedronGeometry(0.08, 1), '#f0c09a', 0, 0.36, 0); if (hat) { kit.disk(g, hat, 0.115, 0.014, 0, 0.4, 0, 0.115, 9); kit.disk(g, hat, 0.075, 0.08, 0, 0.41, 0, 0.065, 9) } else kit.mesh(g, new T.IcosahedronGeometry(0.083, 1), '#a8743c', -0.02, 0.385, 0) }), n), q = new T.Quaternion(), e = new T.Euler()
  return { n, coats, put(i: number, p: T.Vector3, yaw: number, size: number, sway = 0) { q.setFromEuler(e.set(0, yaw, sway)); coats.put(i, p, q, size); heads.put(i, p, q, size) }, tint: coats.tint, send() { coats.send(); heads.send() }, show(on: boolean) { coats.mesh.visible = heads.mesh.visible = on } }
}
export interface Outfit { coat: string; trousers?: string; hair?: string; size?: number; skirt?: string; cap?: string; brim?: string; scarf?: string; beard?: string; bun?: boolean; pack?: string; apron?: string }
/** Somebody to look at from close by. Faces +z, 0.5 tall times `size`. */
export function somebody(kit: Kit, p: T.Object3D, { coat, trousers = '#3a4660', hair = '#8a5a34', size = 1, skirt, cap, brim, scarf, beard, bun, pack, apron }: Outfit) {
  const who = kit.person(p, 0, 0, 0, { coat, trousers, hair, size })
  if (skirt) { kit.lathe(who.g, skirt, [[0, 0], [0.135, 0], [0.12, 0.08], [0.082, 0.2], [0, 0.21]], 0, 0.05, 0, 14); if (apron) kit.box(who.g, apron, 0.1, 0.16, 0.012, 0, 0.07, 0.118).rotation.x = -0.2 }
  if (cap) { kit.ball(who.head, cap, 0.096, 0, 0.1, -0.008, 0.078); kit.ring(who.head, cap, 0.082, 0.018, 0, 0.09, 0).rotation.x = Math.PI / 2; kit.ball(who.head, '#ffffff', 0.024, 0, 0.18, 0) }
  if (brim) { kit.disk(who.head, brim, 0.135, 0.016, 0, 0.105, 0, 0.135, 16); kit.disk(who.head, brim, 0.085, 0.085, 0, 0.115, 0, 0.078, 14) }
  if (scarf) { const s = kit.ring(who.g, scarf, 0.062, 0.026, 0, 0.352, 0); s.rotation.x = Math.PI / 2; kit.box(who.g, scarf, 0.045, 0.13, 0.02, 0.035, 0.22, 0.085) }
  if (beard) kit.ball(who.head, beard, 0.062, 0, 0.005, 0.045, 0.06, 0.045)
  if (bun) kit.ball(who.head, hair, 0.042, 0, 0.12, -0.095)
  if (pack) { kit.box(who.g, pack, 0.13, 0.17, 0.08, 0, 0.17, -0.12); kit.box(who.g, '#e8d9b0', 0.14, 0.035, 0.06, 0, 0.345, -0.12); for (const s of [-1, 1]) kit.rod(who.g, '#5a3a2a', [s * 0.05, 0.33, -0.07], [s * 0.055, 0.2, 0.085], 0.009) }
  return who
}
export type Somebody = ReturnType<typeof somebody>

/** The year on the real ground. `year` 0 is spring, 1 summer, 2 autumn, 3 winter and 4 spring again. `gold` lets the high places shine, from the south (`edge` 0) to the north (1), or the other way round with `dir` -1, and `wash` darkens fresh wet rock. */
export function seasons(stage: Stagehand) {
  const { map, uv } = atlas(), { floor } = land(), u = { map: { value: map }, year: { value: 1 }, much: { value: 1 }, gold: { value: 0 }, edge: { value: 2 }, wash: { value: 0 }, dir: { value: 1 } }
  const m = coat(stage, u, `vec4 m=texture2D(map,${uv});float n=ns(at.xz*2.3)*.6+ns(at.xz*7.)*.4,h=at.y+n*.35-.17,y=year+(n-.5)*.35-at.y*.12;
    vec3 green=mix(vec3(.13,.3,.07),vec3(.25,.42,.1),n),rock=mix(vec3(.3,.3,.29),vec3(.42,.42,.4),n),red=mix(vec3(.55,.13,.03),vec3(.8,.42,.05),n),snow=vec3(.86,.92,1.);
    vec3 fresh=mix(vec3(.3,.5,.12),vec3(.95,.62,.72),step(.72,ns(at.xz*9.))*step(h,.5));float fall=smoothstep(1.35,2.,y)*(1.-smoothstep(2.75,3.05,y)),white=smoothstep(2.6,3.05,y)*(1.-smoothstep(3.55,3.95,y)),sp=(1.-smoothstep(.4,.9,y))+smoothstep(3.6,4.,y);
    vec3 o=mix(green,fresh,clamp(sp,0.,1.));o=mix(o,red,fall);o=mix(o,rock,smoothstep(.55,.95,h));o=mix(o,snow,max(white,smoothstep(1.02,1.2,h)));o=mix(o,vec3(.12,.13,.14)+n*.09,wash);
    float on=m.a>.5?1.:.0;c=vec4(o,on*much);float up=gold*step(0.,(edge-m.g)*dir)*on;if(up>.0){float k=smoothstep(.12,.75,at.y+n*.2);c=mix(c,vec4(mix(vec3(.62,.36,.06),vec3(1.,.72,.2),k),1.),up*(.45+.5*k));glow=up*(.12+.75*k+.8*exp(-abs(edge-m.g)*26.));}`, (x, z) => Math.hypot(x, z) < 28 && floor(x, z) > 0)
  return { m, u }
}
/** The things that move about on the map today are gone while `when` says so. */
export function empty({ root }: Pick<Stagehand, 'root'>, when = () => true) { for (const o of [...(root.parent?.children ?? [])]) if (o !== root && o.userData.live) away(root, o, when) }
/** Flowers all over the country, and more of them wherever `extra` says. `grow(t, from, long)` lets them come up from the south to the north. */
export function meadow(kit: Kit, root: T.Object3D, n = 1300, extra: T.Vector3[] = []) {
  const { floor, of } = land(), all: { p: T.Vector3; s: number; g: number }[] = []; for (let i = 0; all.length < n && i < n * 8; i++) { const x = -21 + 38 * dice(i, 31), z = -21 + 38 * dice(i, 32), y = floor(x, z); if (y > 0.05 && y < 0.8 && of(x, z)) all.push({ p: V(x, y, z), s: 0.7 + 0.7 * dice(i, 33), g: 0.8 * along(x, z) + 0.2 * dice(i, 34) }) } extra.forEach((p, i) => all.push({ p, s: 0.8, g: 0.6 * dice(i, 43) }))
  const c = crowd(root, mould((g) => { kit.rod(g, '#4f8a3a', [0, 0, 0], [0, 0.17, 0], 0.012); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.mesh(g, new T.IcosahedronGeometry(0.042, 0), '#ffffff', 0.042 * Math.cos(a), 0.18, 0.042 * Math.sin(a)).scale.y = 0.42 } kit.mesh(g, new T.IcosahedronGeometry(0.03, 0), '#ffe07a', 0, 0.19, 0) }), all.length), q = new T.Quaternion(), e = new T.Euler(); all.forEach((_, i) => c.tint(i, ['#f28fb0', '#ffffff', '#b48af0', '#ffd24a', '#ff7a6a', '#7fb0f0'][i % 6]))
  return { grow(t: number, from: number, long: number, on = true) { c.mesh.visible = on && t > from; if (!c.mesh.visible) return; all.forEach((b, i) => { const k = Math.min(1, Math.max(0, (t - from - long * b.g) / 0.4)); c.put(i, b.p, q.setFromEuler(e.set(0.1 * Math.sin(t * 2 + i), i, 0.1 * Math.cos(t * 1.7 + i))), 1.25 * b.s * k * (1 + 0.5 * Math.sin(k * Math.PI))) }); c.send() } }
}
/** Northern lights over the whole country: curtains that hang along the coast. */
export function aurora(root: T.Object3D, colors: [string, string] = ['#38f0a0', '#b06cff']) {
  const u = { time: { value: 0 }, much: { value: 0 }, a: { value: new T.Color(colors[0]) }, b: { value: new T.Color(colors[1]) } }, mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 v;uniform float time;void main(){v=uv;vec3 w=position;float k=.9+.4*uv.y;w.x+=sin(uv.x*13.+time*.7)*k;w.z+=cos(uv.x*9.-time*.5)*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec2 v;uniform float time,much;uniform vec3 a,b;float h(float x){return fract(sin(x*91.7)*4375.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}void main(){float r=n(v.x*60.+time)*.5+n(v.x*150.-time*1.7)*.25+n(v.x*9.+time*.4)*.5;float e=smoothstep(0.,.06,v.y)*pow(1.-v.y,1.6)*sin(v.x*3.1416);gl_FragColor=vec4(mix(a,b,v.y*1.3)*e*r*much,1.);}' })
  const all = [0, 1, 2].map((k) => { const N = 120, pos: number[] = [], us: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { const p = sea(-21 + (i / N) * 42, 2 - k * 2.6 + Math.sin(i * 0.09 + k * 2) * 1.1); pos.push(p.x, 3.4 + k * 0.7, p.z, p.x, 7.6 + k * 1.2, p.z); us.push(i / N, 0, i / N, 1); if (i < N) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(us, 2)).setIndex(ix), m = new T.Mesh(g, mat); m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; m.renderOrder = 4; root.add(m); return m })
  return { set(t: number, much: number) { u.time.value = t; u.much.value = much; all.forEach((m) => (m.visible = much > 0.01)) } }
}

const MORE: Record<string, [wide: number, draw: Pen]> = { Æ: [1, (p) => [p([0, 0], [0.45, 1], [1, 1]), p([0.5, 1], [0.5, 0], [1, 0]), p([0.18, 0.36], [0.5, 0.36]), p([0.5, 0.52], [0.9, 0.52])]], Y: [0.66, (p) => [p([0, 1], [0.33, 0.48], [0.66, 1]), p([0.33, 0.4], [0.33, 0])]], ',': [0.06, (p) => [p([0.05, 0.05], [0, -0.16])]] }
export interface Line { words: string; from: number; to: number; /** The view it is read from: the same numbers as the shot. */ yaw: number; pitch: number; near: number; high?: number; target: T.Vector3 | [number, number, number]; /** How far below the middle of the picture, as an angle: 0.28 is the edge on a wide screen. */ down?: number; /** Dark letters, for on the snow. */ dark?: boolean }
/** The words of a song, line by line, floating on the water at the lower edge of the picture. A line is there all at once, when it is sung, and drifts off when the next one comes. `|` is where a phone may break it. */
export function lyrics(stage: Stagehand, lines: Line[]) {
  const tall = isTall(), white = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide }), dark = new T.MeshBasicMaterial({ color: '#0d2c48', transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }), ink = new T.MeshBasicMaterial({ color: '#14375c', side: T.DoubleSide }), pale = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false })
  const all = lines.map((l) => {
    const name = spell(l.words.toUpperCase().replace(/\s*\|\s*/g, tall ? '\n' : ' '), stage, MORE), far = tall ? 48 * (l.high ?? l.near * 0.95) : 48 * l.near, g = stage.kit.live(stage.root), a = (l.yaw * Math.PI) / 180, t = Array.isArray(l.target) ? l.target : l.target.toArray(), P = (l.pitch * Math.PI) / 180, A = P + (l.down ?? (tall ? 0.27 : 0.225)), high = t[1] + Math.sin(P) * far, back = Math.cos(P) * far - high / Math.tan(A), away1 = high / Math.sin(A)
    const size = Math.min((away1 * (tall ? 0.74 : 0.7)) / name.wide, away1 * (tall ? 0.062 : 0.032)); g.position.set(t[0] + Math.sin(a) * back, 0.06, t[2] + Math.cos(a) * back); g.rotation.set(-(A + Math.PI / 2) / 2, a, 0, 'YXZ'); g.scale.setScalar(size)
    const ribbon = (half: number, z: number, m: T.Material) => { const pos: number[] = [], ix: number[] = []; for (const s of name.strokes) { const n = Math.max(1, Math.ceil(s.long / 0.07)), first = pos.length / 3; for (let k = 0; k <= n; k++) { const p = s.at(k / n), w = s.way(k / n), e = k === 0 ? -half * 0.7 : k === n ? half * 0.7 : 0; for (const q of [-1, 1]) pos.push(p.x + w.x * e - w.y * half * q, p.y + w.y * e + w.x * half * q, z); if (k < n) { const i = first + k * 2; ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2) } } } const o = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix), m); o.userData.keep = o.userData.ghost = true; o.frustumCulled = false; g.add(o); return o }
    ribbon(0.165, -0.02, l.dark ? pale : dark).renderOrder = 5; ribbon(0.088, 0.02, l.dark ? ink : white).renderOrder = 6
    return { ...l, g, size, lift: 0.42 + 0.5 * (name.strokes.some((s) => s.at(0).y > 0.6) ? 1 : 0), y: g.position.y, tilt: g.rotation.x }
  })
  return { /** `level` is how high the water stands. */ at(t: number, level = 0) { for (const { g, size, y, tilt, from, to, lift } of all) { const k = Math.min(1, Math.max(0, (t - from) / 0.28)), gone = Math.min(1, Math.max(0, (t - to + 0.3) / 0.3)); g.visible = k > 0 && gone < 1; if (g.visible) { g.scale.setScalar(size * (0.7 + 0.3 * k * (2 - k)) * (1 - 0.25 * gone)); g.position.y = y + level + lift * size - 0.5 * size * gone + 0.05 * size * Math.sin(t * 1.9); g.rotation.x = tilt + 0.035 * Math.sin(t * 1.5) } } } }
}
