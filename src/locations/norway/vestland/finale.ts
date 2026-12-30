import * as T from 'three'
import { paint } from '@/engine/bake'
import type { P2 } from '@/engine/kit'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { spell, type Pen } from '@/engine/letters'
import { show as light } from '@/engine/lights'
import { defineFinale, type Cue, type Shot } from '@/engine/party'
import { away } from '@/engine/stagecraft'
import { doll, limb, many, show, type Country } from './parts'

const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
/** The letters that the usual alphabet does not have, or that a glacier would write rounder. */
const PAD = 0.05, ICE_PEN: Record<string, [wide: number, draw: Pen]> = Object.fromEntries(Object.entries({
  V: [0.76, [[[0, 1], [0.38, 0], [0.76, 1]]]], E: [0.55, [[[0.55, 1], [0, 1], [0, 0], [0.55, 0]], [[0, 0.52], [0.47, 0.52]]]], T: [0.72, [[[0, 1], [0.72, 1]], [[0.36, 1], [0.36, 0]]]],
  A: [0.8, [[[0, 0], [0.4, 1], [0.8, 0]], [[0.15, 0.31], [0.65, 0.31]]]], L: [0.52, [[[0, 1], [0, 0], [0.52, 0]]]], N: [0.7, [[[0, 0], [0, 1], [0.7, 0], [0.7, 1]]]],
} as Record<string, [number, [number, number][][]]>).map(([c, [wide, lines]]) => [c, [wide + 2 * PAD, (p) => lines.map((l) => p(...l.map(([x, y]): [number, number] => [x + PAD, y])))]]))
const RX = 26.95, RZ = 19.4 // as large as the map
const HALF = 0.5 // half a fjord

const noise = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), a = ramp(x - i, 0, 1), b = ramp(z - j, 0, 1); return lerp(lerp(dice(i, j), dice(i + 1, j), a), lerp(dice(i, j + 1), dice(i + 1, j + 1), a), b) }
/** Sharp tops with soft valleys. */
const ridges = (x: number, z: number) => 1 - Math.abs(2 * noise(x, z) - 1)

export default defineFinale({
  text: 'The fjords are the work of ice. Glaciers came, dug and went, again and again, and carried away some 35,000 cubic kilometres of rock from western Norway. Then the sea ran in. The people with the cameras came last.',
  source: 'https://www.fjords.com/en/western-norwegian-fjords/fjord-guide/what-is-a-fjord/',

  // Tourists come for the fjords, and get to see how they are made. The ice grows out of the real glaciers and covers the real map. What comes out from under it is the same country with other fjords, and the T is the Sognefjord.
  // Then it snows again. This time the boat does not wait, and what the second ice age leaves behind is Vestland as we know it.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const LOOK = 2.8, SNOW = 3.3, COLD = 5.9, BARE = COLD + 0.4, MELT = 7.5, WRITTEN = 9.9, SEA = 12, GREEN = 12.7, FLASH = 13.8, AGAIN = 14.8, BACK = 16.7, HOME = 18, END = 19.8
    const tall = typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8, word = spell(tall ? 'VEST\nLAND' : 'VESTLAND', { sky, facing, reach }, ICE_PEN), map = root.parent!, { height, metres, own, tint, glaciers, plate, express } = map.userData.country as Country

    // ---------- where the letters lie ----------
    // On a wide screen the name is read from the sea in the west. On a tall one north is up, and it takes two lines.
    const size = tall ? 6.4 : 4.9, long = tall ? 1.18 : 1.6, page = (p: { x: number; y: number }): P2 => (tall ? [-p.y * size * long, -3 - p.x * size] : [p.x * size, 3.4 - p.y * size * long])
    const lines = word.strokes.map((s) => { const n = Math.max(2, Math.ceil(s.long / 0.1)); return Array.from({ length: n + 1 }, (_, i) => page(s.at(i / n))) }), ends = lines.flat(), X = ends.map((p) => p[0]), Z = ends.map((p) => p[1]), box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]
    /** Roughly the coast, islands and all. The ice stops a little way out. */
    const shore = (x: number) => 11.3 + 0.35 * Math.sin(x * 0.55 + 1) + 0.25 * Math.sin(x * 1.3) - 0.006 * x * x
    /** Where the letters open to the sea. The T does it where the Sognefjord does, and the D where the Hardangerfjord does. */
    const T0 = tall ? word.strokes.findIndex((s) => s.letter === 5) : word.strokes.findIndex((s) => s.letter === 3) + 1, door = tall ? page({ x: word.strokes[T0].at(1).x - 0.52, y: word.strokes[T0].at(1).y }) : page(word.strokes[T0].at(1)), tip = tall ? page(word.strokes[0].at(0)) : page(word.strokes[0].at(0.5)), foot = page(word.strokes.at(-1)!.at(0))
    const way: P2[] = tall ? [door, [door[0] + 0.2, 11], [9.5, 13.2]] : [door, [-3.1, 9.6], [-2.5, 10.8], [-1.6, 11.9], [-0.5, 13]], mouths: P2[][] = [way, tall ? [tip, [tip[0], 12]] : [tip, [tip[0] - 0.2, 9.4], [-16.4, 11.6]], ...(tall ? [] : [[foot, [14.6, 9]] as P2[]])]
    const apart = (x: number, z: number, [a, b]: P2, [c, d]: P2) => { const u = c - a, v = d - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - k * u, z - b - k * v) }
    const boxed = lines.map((l) => { const xs = l.map((p) => p[0]), zs = l.map((p) => p[1]); return { l, x0: Math.min(...xs) - 3, x1: Math.max(...xs) + 3, z0: Math.min(...zs) - 3, z1: Math.max(...zs) + 3 } })
    const near = (x: number, z: number) => {
      let d = 9; for (const { l, x0, x1, z0, z1 } of boxed) if (x > x0 && x < x1 && z > z0 && z < z1) for (let i = 1; i < l.length; i++) { if (Math.abs(l[i][0] - x) > 4 || Math.abs(l[i][1] - z) > 4) continue; d = Math.min(d, apart(x, z, l[i - 1], l[i])) }
      for (const m of mouths) for (let i = 1; i < m.length; i++) d = Math.min(d, apart(x, z, m[i - 1], m[i]) + (m === way ? -0.12 : 0.12)) // the boat needs room in the bend
      return d
    }

    // ---------- the ground, before and after ----------
    const out = (x: number, z: number) => Math.hypot(x / RX, z / RZ), cold = (x: number, z: number) => shore(x) - z + 0.9 * noise(x * 0.5, 7) + 13 * Math.max(...glaciers.map((g) => Math.exp(-(((x - g.x) ** 2 + (z - g.z) ** 2) / 20)))) // the higher, the sooner there is ice
    /** The real ground, with the name dug out of it. Between the letters the real fjords are filled in, or nobody could read a word. */
    const after = (x: number, z: number, d: number) => {
      const bank = (d - HALF) * 1.1
      const w = (1 - ramp(Math.hypot(Math.max(0, box[0] - x, x - box[1]), Math.max(0, box[2] - z, z - box[3])), 0.3, 1.7)) * (1 - ramp(out(x, z), 0.86, 0.97)), real = height(x, z), y = lerp(real, Math.max(real, 0.3 + 0.35 * noise(x * 0.6, z * 0.6)), w)
      if (bank < 0.1) return Math.max(-0.55, Math.min(bank, y)) // straight through the waterline, for a clean edge
      return y < 0.1 ? y : 0.1 + ramp(d, HALF + 0.24, HALF + 1) * (y - 0.1 + 0.75 * w * ridges(x * 0.5, z * 0.5 + 3) ** 2)
    }
    const CELL = 0.245, nx = Math.ceil(RX / CELL), nz = Math.ceil(RZ / CELL), row = 2 * nx + 1
    const spots = Array.from({ length: row * (2 * nz + 1) }, (_, k) => {
      const i = (k % row) - nx, j = Math.floor(k / row) - nz; let x = (i + 0.36 * (dice(i, j) - 0.5)) * CELL, z = (j + 0.36 * (dice(j, i) - 0.5)) * CELL
      const o = out(x, z); if (o > 1) { x /= o; z /= o } return { x, z, o, a: height(x, z), b: o > 1.03 ? 0 : after(x, z, near(x, z)), i: cold(x, z) }
    })
    const pos: number[] = [], info: number[] = [], tone: number[] = [], dug: number[] = [], grown: number[] = [], bare: number[] = [], when: number[] = [], c = new T.Color(), stone = new T.Color()
    for (let j = 0; j < 2 * nz; j++) for (let i = 0; i < 2 * nx; i++) { const k = j * row + i; for (const f of (i + j) % 2 ? [[k, k + row, k + 1], [k + 1, k + row, k + row + 1]] : [[k, k + row, k + row + 1], [k, k + row + 1, k + 1]]) {
      if (f.every((m) => spots[m].o > 1)) continue
      const q = dice(i * 2 + f[1], j), [p, r, s] = f.map((m) => spots[m]), flat = Math.abs((r.x - p.x) * (s.z - p.z) - (r.z - p.z) * (s.x - p.x)); if (flat < 1e-6) continue
      for (const m of [p, r, s]) { pos.push(m.x, 0, m.z); info.push(m.a, m.b, m.i, m.o); tone.push(q) }
      if (Math.max(p.b, r.b, s.b) <= 0) continue
      // The colours of the real map, by the same rules. Straight from under the ice there is only rock, and snow on the tops.
      const x = (p.x + r.x + s.x) / 3, z = (p.z + r.z + s.z) / 3, y = (p.b + r.b + s.b) / 3, m = Math.max(metres(x, z), (y - 0.1) * 1050), steep = Math.hypot((r.b - p.b) * (s.z - p.z) - (r.z - p.z) * (s.b - p.b), (r.x - p.x) * (s.b - p.b) - (r.b - p.b) * (s.x - p.x)) / flat
      c.set(Math.min(p.b, r.b, s.b) < 0 && y < 0.09 ? '#d8d0ae' : tint(m, steep, q, x, z)); stone.set(m > 1250 && steep < 1.9 ? '#f1f5f8' : ['#8b9197', '#7c838a', '#969b9f'][Math.floor(q * 3)])
      const t = Math.min(1, Math.max(0, (shore(x) - z) * 0.03 + 0.15 * q)); for (const m of [p, r, s]) { dug.push(m.x, m.b, m.z); grown.push(c.r, c.g, c.b); bare.push(stone.r, stone.g, stone.b); when.push(t) }
    } }
    const u = { front: { value: 60 }, level: { value: 4 }, carve: { value: 0 }, green: { value: 0 } }
    const land = kit.live(root), sheet = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('info', new T.Float32BufferAttribute(info, 4)).setAttribute('tone', new T.Float32BufferAttribute(tone, 1))
    const glacier = light(land, new T.Mesh(sheet, new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: u,
      vertexShader: `attribute vec4 info;attribute float tone;uniform float front,level,carve;varying vec3 w;varying float ice,far,dot1;
        void main(){float land=mix(info.x,info.y,carve),q=info.z-front,top=q>0.?min(3.6*sqrt(q/(q+7.))+.25+.8*max(0.,info.x),level+.1*sin(position.x*1.7+position.z*.6)*min(1.,level)):-1.4;
          top=mix(top,min(top,land+.15),smoothstep(.94,1.,info.w));ice=top-land;far=info.z;dot1=tone;vec3 p=vec3(position.x,max(land,top),position.z);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 w;varying float ice,far,dot1;
        void main(){if(w.y<-.3||ice<.03)discard;vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.y<0.)n=-n;float sun=max(0.,dot(n,normalize(vec3(-.55,.75,.45))));
          float blue=smoothstep(.95,.55,n.y),crack=smoothstep(.9,.985,sin(far*2.6+sin(w.x*.8)*1.4+sin(w.x*2.9+far)*.35)*.5+.5)*smoothstep(-.1,.6,sin(w.x*.55+far*.8));
          vec3 c=mix(vec3(.91,.96,1.),vec3(.52,.79,.92),max(blue,crack*.45))*(.95+.05*dot1);
          gl_FragColor=vec4(c*(.56+.56*sun)*mix(vec3(.93,.97,1.06),vec3(1.02,1.01,.98),sun),1.);}`,
    })))
    const skin = paint.clone(); skin.onBeforeCompile = (s) => {
      s.uniforms.green = u.green
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bare;attribute float when;uniform float green;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb=mix(bare,vColor.rgb,smoothstep(when,when+.12,green*1.15));')
    }
    const carved = new T.Mesh(kit.colored(dug, grown).setAttribute('bare', new T.Float32BufferAttribute(bare, 3)).setAttribute('when', new T.Float32BufferAttribute(when, 1)), skin); carved.userData.keep = true; carved.receiveShadow = carved.castShadow = true; land.add(carved)

    // ---------- what makes room ----------
    // Under the ice the map is changed for the other one. The rock and the sea stay, and so does every sight that has the same ground under its feet afterwards. Not Telavåg: a memorial is no scenery for a party.
    let under = false; const hidden = () => under, stay: P2[] = []
    away(root, express)
    for (const o of map.children) {
      if (o === root || o === express) continue
      if (o instanceof T.Mesh) { const g = o.geometry as T.BufferGeometry; g.computeBoundingBox(); if (!(g.boundingBox!.max.y < 0.05 && g.boundingBox!.max.x > 15)) away(root, o, hidden); continue }
      if (o.getObjectById(plate.id)) continue
      const { x, y, z } = o.position, rooted = (o.userData.sight || o.userData.secret || o.userData.door) && o.userData.sight !== 'telavag' && o.userData.secret !== 'telavag' && y < 2.9 && [0, 1, 2, 3, 4, 5, 6, 7, 8].every((i) => { const a = x + (i ? Math.cos(i * 0.785) : 0), b = z + (i ? Math.sin(i * 0.785) : 0); return near(a, b) > HALF + 0.15 && Math.abs(after(a, b, near(a, b)) - height(a, b)) < 0.12 })
      if (rooted) stay.push([x, z]); else if (o.userData.live) away(root, o, hidden)
    }

    // ---------- people move in ----------
    const homes: [number, number, number][] = [], woods: [number, number, number, number][] = []
    for (let i = 0; i < 9000 && (homes.length < 40 || woods.length < 700); i++) {
      const x = (dice(i, 1) - 0.5) * 2 * RX, z = (dice(i, 2) - 0.5) * 2 * RZ; if (out(x, z) > 0.93 || height(x, z) < 0.05 || !own(x, z) || stay.some(([a, b]) => Math.hypot(a - x, b - z) < 1.35)) continue
      const d = near(x, z); if (d > HALF + 0.2 && d < HALF + 0.42 && homes.length < 40 && homes.every(([a, b]) => Math.hypot(a - x, b - z) > 1.5) && way.every(([a, b]) => Math.hypot(a - x, b - z) > 1.25)) homes.push([x, z, d])
      else if (d > HALF + 0.75 && woods.length < 700) { const y = after(x, z, d); if (y < 0.95) woods.push([x, y, z, 0.6 + 0.5 * dice(i, 4)]) }
    }
    const towns = [0, 1, 2, 3].map((k) => { const g = kit.live(land); homes.forEach(([x, z, d], i) => { if (i % 4 === k) kit.house(g, ['#fbf8ef', '#c8452f', '#fbf8ef', '#ecc65a'][(i >> 2) % 4], x, z, { w: 0.27, d: 0.33, h: 0.24, y: after(x, z, d) - 0.05, turn: dice(i, 6) * 3, chimney: false, roof: ['#8a4c3a', '#5f6b78'][i % 2] }) }); return g })
    const forest = many(land, new T.ConeGeometry(0.17, 0.52, 6).translate(0, 0.24, 0), new T.MeshStandardMaterial({ color: '#2f7048', roughness: 1, flatShading: true }), woods.length), m4 = new T.Matrix4()

    // ---------- the boat ----------
    const boat = kit.live(land), hull = kit.live(boat); kit.boat(hull, 0, 0, { len: 2.5, color: '#f7f4ec', cabin: '' }); kit.box(hull, '#c8372d', 1.62, 0.09, 0.8, -0.18, 0.2, 0); kit.box(hull, '#fbf8ef', 1.35, 0.3, 0.62, -0.22, 0.29, 0); kit.box(hull, kit.window, 1.22, 0.12, 0.635, -0.22, 0.4, 0); kit.box(hull, '#e9e5da', 1.5, 0.05, 0.74, -0.2, 0.59, 0)
    for (const s of [-1, 1]) { kit.rod(hull, '#ffffff', [-0.93, 0.8, s * 0.35], [0.53, 0.8, s * 0.35], 0.014); for (let i = 0; i < 6; i++) kit.rod(hull, '#ffffff', [-0.93 + i * 0.292, 0.62, s * 0.35], [-0.93 + i * 0.292, 0.8, s * 0.35], 0.012); const b = kit.sign(hull, 'FJORD TOURS', 0.2, -0.22, 0.1, s * 0.418, { bg: '#c8372d', ink: '#ffffff', font: '700 84px Helvetica, Arial, sans-serif' }); if (s < 0) b.rotation.y = Math.PI }
    { const b = kit.sign(hull, 'FJORD TOURS', 0.17, -1.03, 0.36, 0, { bg: '#c8372d', ink: '#ffffff', font: '700 84px Helvetica, Arial, sans-serif' }); b.rotation.y = -Math.PI / 2; b.position.x = -0.91; b.scale.setScalar(0.62) }
    kit.flag(hull, -1.12, 0.3, 0, { h: 0.75 })
    const guests = Array.from({ length: 8 }, (_, i) => {
      const coat = ['#ffc928', '#e2453a', '#3f9fe0', '#ff8a2e', '#5fae5a', '#c76ab0', '#f4f1ea', '#2f6fa8'][i], d = doll(kit, hull, coat, { hair: ['#6d4630', '#2b2024', '#e0b04a', '#8a4a24'][i % 4], hat: i % 3 === 1 ? '#fff6df' : undefined, skirt: i % 4 === 2 ? '#33405a' : undefined, trousers: '#33405a' }), arms = [-1, 1].map((s) => limb(kit, d, coat, s)), cam = kit.live(d, 0, 0.42, 0.14), beard = kit.live(d, 0, 0.395, 0.055), cap = kit.live(d, 0, 0.5, -0.01)
      kit.box(cam, '#22242e', 0.11, 0.075, 0.05, 0, -0.03, 0); kit.disk(cam, '#5a6472', 0.026, 0.04, 0, 0.005, 0.02).rotation.x = Math.PI / 2; const flash = kit.live(cam, 0, 0.05, 0.05); kit.halo(flash, '#ffffff', 2.2, 0, 0, 0, { always: true, strength: 1 }); kit.ball(flash, kit.lit('#ffffff'), 0.05)
      kit.cone(beard, '#f1f4f6', 0.075, 0.27, 0, -0.27, 0.01, 8).rotation.x = Math.PI; beard.children[0].position.y = 0; kit.ball(cap, '#ffffff', 0.1, 0, 0.02, 0, 0.055); d.position.set(-0.78 + (i >> 1) * 0.36, 0.62, i % 2 ? 0.17 : -0.17); return { d, arms, cam, beard, cap, flash }
    })
    const ice = kit.live(hull); for (let i = 0; i < 12; i++) kit.ball(ice, '#ffffff', 0.16, -0.95 + i * 0.145, 0.6, i % 2 ? 0.3 : -0.3, 0.06); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const q = kit.cone(ice, '#d3ecf6', 0.028, 0.2 + 0.12 * dice(i, s), -0.88 + i * 0.17, 0.6, s * 0.37, 5); q.rotation.x = Math.PI }
    const flakes = many(root, new T.IcosahedronGeometry(0.05, 0), new T.MeshBasicMaterial({ color: '#ffffff' }), 260)

    // The boat comes in from the open sea and waits outside the coast. In the end it goes up the fjord, and a good deal quicker out again.
    const WAIT = tall ? V(9.6, 0, 14) : V(1.1, 0, 14), STUCK = tall ? V(9.8, 0, 15.6) : V(1.8, 0, 15.5), FAR = STUCK.clone().lerp(WAIT, -1.7), [mx, mz] = door, inside = way.map(([x, z]) => V(x, 0, z)).reverse(), course = new T.CatmullRomCurve3([STUCK, WAIT, ...inside, tall ? V(mx, 0, mz - size * 0.3) : V(mx, 0, mz - size * long * 0.62)], false, 'centripetal'), aim = V(0, 0, 0)
    const home = new T.CatmullRomCurve3([STUCK, STUCK.clone().lerp(WAIT, 0.35), V(STUCK.x + 1.4, 0, STUCK.z - 0.4), V(STUCK.x + 2, 0, STUCK.z + 1), V(STUCK.x + 2, 0, tall ? 18 : 19)], false, 'centripetal'), bow = Math.atan2(STUCK.z - WAIT.z, WAIT.x - STUCK.x)
    const cam: [number, number, number] = [WAIT.x, 0.9, WAIT.z - 0.5], aft: [number, number, number] = [STUCK.x, 0.75, STUCK.z - 0.1], back = tall ? -90 : 0, wide: [number, number, number] = tall ? [0, 0, -1] : [0, 0, 3.2]
    const shots: Shot[] = [
      { at: 0, turn: 0, pitch: tall ? 55 : 44, near: 1 }, { at: 2.2, turn: back + 38, pitch: 17, near: 0.14, target: cam }, { at: SNOW, turn: back + 42, pitch: 15, near: 0.12, target: cam }, { at: COLD - 1, turn: back + 26, pitch: 24, near: 0.3, target: [WAIT.x, 1, WAIT.z - 2] }, { at: COLD + 0.7, turn: back + 46, pitch: 13, near: 0.09, target: aft }, { at: MELT - 0.2, turn: back + 46, pitch: 14, near: 0.085, target: aft },
      { at: WRITTEN, turn: 0, pitch: 64, near: tall ? 1.02 : 0.8, target: wide }, { at: BACK, turn: 0, pitch: 62, near: tall ? 1 : 0.8, target: wide }, { at: END, turn: 0, pitch: tall ? 55 : 44, near: 1, target: [0, 0, 1] },
    ]

    const shutter = (at: number): Cue => [at, () => { sound.hiss({ from: 5200, to: 3000, dur: 0.05, vol: 0.12 }); sound.note(96, { voice: 'wood', dur: 0.03, vol: 0.07, delay: 0.05 }) }]
    const horn = (at: number, vol: number): Cue => [at, () => { sound.note(50, { voice: 'brass', dur: 0.7, vol }); sound.note(57, { voice: 'brass', dur: 0.7, vol: vol * 0.7 }) }]
    const CLICKS = [...Array.from({ length: 6 }, (_, i) => 1.7 + i * 0.19), ...Array.from({ length: 12 }, (_, i) => FLASH - 0.5 + i * 0.13)]
    return {
      seconds: END,
      cues: [
        [0.5, () => sound.tune('67:.5 72:.5 76:.5 79:.5 76:.5 72:.5 74:.5 71:.5', { bpm: 230, voice: 'wood', vol: 0.15 })],
        [SNOW, () => sound.note(91, { voice: 'glass', dur: 1, vol: 0.12 })], [SNOW + 0.4, () => sound.hiss({ from: 260, to: 900, dur: 4.4, vol: 0.17 })], [SNOW + 0.7, () => { sound.glide(40, 58, { dur: 3, type: 'sawtooth', vol: 0.09 }); [38, 45].forEach((n) => sound.note(n, { voice: 'organ', dur: 3.4, vol: 0.06 })) }],
        [COLD - 0.1, () => { sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.34 }); sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.2 }) }],
        ...Array.from({ length: 9 }, (_, i): Cue => [COLD + 0.25 + i * 0.16, () => sound.note(i % 2 ? 79 : 84, { voice: 'wood', dur: 0.04, vol: 0.13 })]), // a long wait, quickly
        ...Array.from({ length: 16 }, (_, i): Cue => [MELT + i * 0.18, () => sound.note([62, 66, 69, 74, 78, 81, 86, 81][i % 8] + (i > 7 ? 5 : 0), { voice: 'glass', dur: 0.5, vol: 0.08 })]), [MELT, () => [50, 57, 62].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.8, vol: 0.05 }))],
        [WRITTEN + 0.1, () => { sound.hiss({ from: 300, to: 1500, dur: 2.4, vol: 0.2 }); [55, 62, 67].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.4, vol: 0.055 })) }], ...Array.from({ length: 8 }, (_, i): Cue => [WRITTEN + 0.3 + i * 0.26, () => sound.note([67, 71, 74, 79, 83, 86, 91, 95][i], { voice: 'glass', dur: 0.8, vol: 0.1 })]),
        [SEA, () => { sound.tune('74:.5 78:.5 81:.5 86:1.5 83:.5 81:2', { bpm: 170, voice: 'brass', vol: 0.09 }); [50, 57, 62, 66].forEach((n) => sound.note(n, { voice: 'organ', dur: 3, vol: 0.05 })) }], horn(SEA + 1.35, 0.13), horn(SEA + 2.1, 0.06), horn(SEA + 2.8, 0.03), // the mountains answer
        ...CLICKS.map(shutter), 
        // One more flake. The horn is quicker than the ice.
        [AGAIN, () => sound.note(91, { voice: 'glass', dur: 1, vol: 0.12 })], horn(AGAIN + 0.35, 0.12), [AGAIN + 0.5, () => { sound.hiss({ from: 300, to: 1000, dur: BACK - AGAIN - 0.4, vol: 0.18 }); sound.glide(44, 62, { dur: 1.5, type: 'sawtooth', vol: 0.08 }) }], [BACK - 0.1, () => sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.3 })],
        ...Array.from({ length: 8 }, (_, i): Cue => [BACK + 0.15 + i * 0.16, () => sound.note([62, 66, 69, 74, 78, 81, 86, 90][i], { voice: 'glass', dur: 0.6, vol: 0.09 })]), [HOME - 0.2, () => perform()], [HOME + 0.5, () => { [50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.6, vol: 0.05 })); sound.tune('74:.5 81:.5 86:1.5', { bpm: 210, voice: 'glass', vol: 0.12 }) }],
      ],
      shots,
      light: (t) => ({ night: 0, sky: ['#7f9dbb', '#e9f1f6'], sun: '#dfeaff', much: 0.85 * Math.max(hold(t, SNOW, COLD, MELT + 1, SEA), hold(t, AGAIN, BACK - 0.6, BACK, HOME)), dim: 0.9 }),
      play(t) {
        const first = t < BACK - 1.6 && t < SEA + 1, come = first ? part(t, SNOW + 0.2, COLD) : part(t, AGAIN + 0.3, BACK - 0.1), go = first ? ramp(t, WRITTEN + 0.1, SEA) : ramp(t, BACK, HOME + 0.6)
        under = t > BARE && t < BACK; carved.visible = under; u.carve.value = under ? 1 : 0; glacier.visible = come > 0 && go < 1
        u.front.value = go > 0 ? lerp(-2.4, 48, go ** 1.25) : lerp(27, -2.4, come ** 0.75); u.level.value = first ? lerp(4, 0.3, ramp(t, MELT - 0.2, WRITTEN - 0.2)) : 4; u.green.value = part(t, WRITTEN + 0.9, GREEN)
        const lives = (k: number) => pop(part(t, SEA - 0.5 + k * 0.2, SEA + 0.1 + k * 0.2)); towns.forEach((g, i) => { const k = lives(i); g.visible = under && k > 0.02; g.scale.y = Math.max(0.01, k) })
        forest.visible = under; woods.forEach(([x, y, z, s], i) => { const w = WRITTEN + 1.2 + (shore(x) - z) * 0.07 + 0.4 * dice(i, 8), k = Math.max(0.001, s * part(t, w, w + 0.5)); forest.setMatrixAt(i, m4.makeScale(k, k, k).setPosition(x, y, z)) }); forest.instanceMatrix.needsUpdate = true

        // Afloat, shoved out by the ice, at last in, and this time out before it comes.
        const sail = ramp(t, SEA - 1.2, FLASH + 0.5) * (1 - ramp(t, AGAIN + 0.35, BACK - 0.25)), leave = ramp(t, BACK + 0.4, END - 0.3)
        if (leave > 0) { home.getPointAt(leave, boat.position); home.getTangentAt(leave, aim); boat.rotation.y = Math.atan2(-aim.z, aim.x) } else if (sail > 0) { course.getPointAt(sail, boat.position); course.getTangentAt(sail, aim); boat.rotation.y = Math.atan2(-aim.z, aim.x) } else { boat.position.lerpVectors(FAR, WAIT, 1 - (1 - part(t, 0, 2.3)) ** 1.8).lerp(STUCK, ramp(t, COLD - 0.75, COLD + 0.05)); boat.rotation.y = bow }
        const frozen = hold(t, COLD - 0.2, COLD, MELT + 1, MELT + 2); hull.position.y = 0.02 + 0.03 * Math.sin(t * 2.6) * (1 - frozen); hull.rotation.set(0.03 * Math.sin(t * 2.1) * (1 - frozen) + 0.1 * frozen, 0, 0.05 * frozen); boat.scale.setScalar(0.8 * Math.max(0.01, 1 - ramp(leave, 0.88, 1)))
        show(ice, hold(t, SNOW + 1.2, COLD, MELT + 1.2, WRITTEN + 1))
        guests.forEach(({ d, arms, cam, beard, cap, flash }, i) => {
          // Cameras up, cameras down, a look around, a look up, a long shiver. And then all the pictures at once.
          const ready = hold(t, 0.5, 0.9, LOOK + i * 0.05, LOOK + 0.3 + i * 0.05) + hold(t, SEA - 0.8, SEA - 0.3, AGAIN, AGAIN + 0.3), look = hold(t, LOOK + 0.2, LOOK + 0.5, SNOW, SNOW + 0.3), cold = hold(t, SNOW + 0.9, SNOW + 1.4, MELT + 0.6, MELT + 1.4)
          d.rotation.set(-0.22 * hold(t, SNOW, SNOW + 0.3, SNOW + 0.8, SNOW + 1.1), lerp(Math.PI / 2 + (i % 2 ? -0.2 : 0.2), -0.65 + 0.35 * (dice(i, 3) - 0.5), Math.min(1, look + cold)), 0.05 * Math.sin(t * 38 + i) * cold); d.position.y = 0.62 + (t > FLASH - 0.6 && t < AGAIN ? 0.06 * Math.abs(Math.sin(t * 9 + i)) : 0)
          arms.forEach((a) => (a.rotation.x = -2.25 * ready - 1.15 * cold)); cam.position.set(0, lerp(0.27, 0.455, ready), lerp(0.12, 0.15, ready)); const age = ramp(t, COLD + 0.2, MELT - 0.5); show(beard, age); beard.scale.y = Math.max(0.01, age * 1.1); show(cap, hold(t, SNOW + 1.3, COLD, MELT + 1, WRITTEN) + hold(t, AGAIN + 0.6, BACK, HOME, END))
          const f = CLICKS.reduce((s, c, k) => (k % 8 === i ? s + hop(t, c, c + 0.16) : s), 0); show(flash, f, 1.6)
        })
        const again = t > SEA, storm = Math.max(hold(t, SNOW, COLD - 0.6, MELT - 0.4, MELT + 0.9), hold(t, AGAIN, AGAIN + 0.8, BACK, HOME)), [w, h, d] = again ? [40, 9, 24] : [13, 4.6, 10], x0 = again ? 0 : WAIT.x, z0 = again ? 3 : WAIT.z + 1.5, big = again ? 2 : 1 // the first time round the boat, then over all the land
        for (let i = 0; i < 260; i++) { const first = i === 0 ? hold(t, SNOW, SNOW + 0.05, SNOW + 0.8, SNOW + 0.9) : 0, k = (t * (0.3 + 0.15 * dice(i, 2)) + dice(i, 3)) % 1, s = Math.max(0.001, (i / 260 < storm ? 1 : first) * (0.6 + 0.8 * dice(i, 6)) * big); flakes.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(x0 + (dice(i, 1) - 0.5) * w + 1.6 * k, h * (1 - k), z0 + (dice(i, 5) - 0.5) * d)) } flakes.instanceMatrix.needsUpdate = true
      },
    }
  },
})
