import * as T from 'three'
import type { P2 } from '@/engine/kit'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { spell, type Pen } from '@/engine/letters'
import { show as light } from '@/engine/lights'
import { defineFinale, type Cue, type Shot } from '@/engine/party'
import { doll, limb, many, show } from './parts'

const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
/** The letters that the usual alphabet does not have, or that a glacier would write rounder. */
const PAD = 0.05, ICE_PEN: Record<string, [wide: number, draw: Pen]> = Object.fromEntries(Object.entries({
  V: [0.76, [[[0, 1], [0.38, 0], [0.76, 1]]]], E: [0.55, [[[0.55, 1], [0, 1], [0, 0], [0.55, 0]], [[0, 0.52], [0.47, 0.52]]]], T: [0.72, [[[0, 1], [0.72, 1]], [[0.36, 1], [0.36, 0]]]],
  A: [0.8, [[[0, 0], [0.4, 1], [0.8, 0]], [[0.15, 0.31], [0.65, 0.31]]]], L: [0.52, [[[0, 1], [0, 0], [0.52, 0]]]], N: [0.7, [[[0, 0], [0, 1], [0.7, 0], [0.7, 1]]]],
} as Record<string, [number, [number, number][][]]>).map(([c, [wide, lines]]) => [c, [wide + 2 * PAD, (p) => lines.map((l) => p(...l.map(([x, y]): [number, number] => [x + PAD, y])))]]))
const RX = 26.7, RZ = 19.2, UP = 3.5 // the old country is as large as the map, and lies this high above it
const HALF = 0.5 // half a fjord

const noise = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), a = ramp(x - i, 0, 1), b = ramp(z - j, 0, 1); return lerp(lerp(dice(i, j), dice(i + 1, j), a), lerp(dice(i, j + 1), dice(i + 1, j + 1), a), b) }
/** Sharp tops with soft valleys. */
const ridges = (x: number, z: number) => 1 - Math.abs(2 * noise(x, z) - 1)

export default defineFinale({
  text: 'The fjords are the work of ice. Glaciers came, dug and went, again and again, and carried away some 35,000 cubic kilometres of rock from western Norway. Then the sea ran in. The people with the cameras came last.',
  source: 'https://www.fjords.com/en/western-norwegian-fjords/fjord-guide/what-is-a-fjord/',

  // A boat full of tourists arrives an ice age too early. They wait. The ice digs, melts, and the sea runs into what it wrote.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const BUMP = 2.7, SNOW = 3.7, COLD = 6.6, MELT = 8.7, WRITTEN = 11.6, SEA = 14, GREEN = 14.8, FLASH = 16.3, HOME = 17.3, END = 19.6
    const tall = typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8, word = spell(tall ? 'VEST\nLAND' : 'VESTLAND', { sky, facing, reach }, ICE_PEN)

    // ---------- where the letters lie ----------
    // On a wide screen the name is read from the sea in the west. On a tall one north is up, and it takes two lines.
    const size = tall ? 7.2 : 5.25, long = tall ? 1.18 : 1.5, page = (p: { x: number; y: number }): P2 => (tall ? [-p.y * size * long, -3 - p.x * size] : [p.x * size, -2.6 - p.y * size * long])
    const lines = word.strokes.map((s) => { const n = Math.max(2, Math.ceil(s.long / 0.1)); return Array.from({ length: n + 1 }, (_, i) => page(s.at(i / n))) }), ends = lines.flat(), low = Math.max(...ends.map((p) => p[1])), COAST = low + (tall ? 1 : 2.1)
    const shore = (x: number) => COAST + 0.45 * Math.sin(x * 0.55 + 1) + 0.3 * Math.sin(x * 1.3) - 0.0012 * x * x
    /** The open end of a fjord: from the letter straight out to sea. */
    const T0 = tall ? word.strokes.findIndex((s) => s.letter === 5) : word.strokes.findIndex((s) => s.letter === 3) + 1, door = tall ? page({ x: word.strokes[T0].at(1).x - 0.52, y: word.strokes[T0].at(1).y }) : page(word.strokes[T0].at(1)), tip = tall ? page(word.strokes[0].at(0)) : page({ x: word.strokes[0].at(0.5).x, y: word.strokes[0].at(0.5).y })
    const mouths = [door, tip, ...(tall ? [] : [page(word.strokes.find((s) => s.letter === 6)!.at(0))])]
    const apart = (x: number, z: number, [a, b]: P2, [c, d]: P2) => { const u = c - a, v = d - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - k * u, z - b - k * v) }
    const boxed = lines.map((l) => { const xs = l.map((p) => p[0]), zs = l.map((p) => p[1]); return { l, x0: Math.min(...xs) - 3, x1: Math.max(...xs) + 3, z0: Math.min(...zs) - 3, z1: Math.max(...zs) + 3 } })
    const near = (x: number, z: number) => {
      let d = 9; for (const { l, x0, x1, z0, z1 } of boxed) if (x > x0 && x < x1 && z > z0 && z < z1) for (let i = 1; i < l.length; i++) { if (Math.abs(l[i][0] - x) > 4 || Math.abs(l[i][1] - z) > 4) continue; d = Math.min(d, apart(x, z, l[i - 1], l[i])) }
      for (const m of mouths) d = Math.min(d, apart(x, z, m, [m[0] + 0.25 * Math.sin(z * 1.4), COAST + 3]) + 0.17)
      return d
    }

    // ---------- the ground, before and after ----------
    const out = (x: number, z: number) => Math.hypot(x / RX, z / RZ), before = (x: number, z: number) => { const i = shore(x) - z; return i < 0 ? Math.max(-0.6, i * 0.5) : 0.75 * ramp(i, 0, 1.6) + (0.75 * noise(x * 0.22 + 5, z * 0.22) + 0.25 * noise(x * 0.6, z * 0.6)) * ramp(i, 0.4, 4) }
    const after = (x: number, z: number, d: number) => {
      const i = shore(x) - z; if (i < 0) return Math.max(-0.6, i * 0.5)
      const bank = (d - HALF) * 1.1; if (bank < 0.1) return Math.max(-0.55, bank) // straight through the waterline, for a clean edge
      const wall = ramp(d, HALF + 0.24, HALF + 1.15), high = 0.95 + 1.75 * ridges(x * 0.42, z * 0.42 + 3) ** 2 + 0.55 * noise(x * 1.1, z * 1.1)
      return 0.1 + wall * high * ramp(i, 0.1, 2.6) * (0.35 + 0.65 * (1 - ramp(out(x, z), 0.86, 1)))
    }
    const CELL = 0.245, nx = Math.ceil(RX / CELL), nz = Math.ceil(RZ / CELL), row = 2 * nx + 1
    const spots = Array.from({ length: row * (2 * nz + 1) }, (_, k) => {
      const i = (k % row) - nx, j = Math.floor(k / row) - nz; let x = (i + 0.36 * (dice(i, j) - 0.5)) * CELL, z = (j + 0.36 * (dice(j, i) - 0.5)) * CELL
      const o = out(x, z); if (o > 1) { x /= o; z /= o } return { x, z, o, a: before(x, z), b: o > 1.03 ? 0 : after(x, z, near(x, z)), i: shore(x) - z + 0.9 * noise(x * 0.5, 7) }
    })
    const pos: number[] = [], info: number[] = [], tone: number[] = []
    for (let j = 0; j < 2 * nz; j++) for (let i = 0; i < 2 * nx; i++) { const k = j * row + i; for (const f of (i + j) % 2 ? [[k, k + row, k + 1], [k + 1, k + row, k + row + 1]] : [[k, k + row, k + row + 1], [k, k + row + 1, k + 1]]) { if (f.every((m) => spots[m].o > 1)) continue; const c = dice(i * 2 + f[1], j); for (const m of f) { const s = spots[m]; pos.push(s.x, 0, s.z); info.push(s.a, s.b, s.i); tone.push(c) } } }
    const u = { front: { value: 60 }, level: { value: 4 }, carve: { value: 0 }, green: { value: 0 }, cold: { value: 0 } }
    const land = Object.assign(kit.live(root), { name: 'old country' }), sea = kit.live(land), ground = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('info', new T.Float32BufferAttribute(info, 3)).setAttribute('tone', new T.Float32BufferAttribute(tone, 1))
    light(land, new T.Mesh(ground, new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: u,
      vertexShader: `attribute vec3 info;attribute float tone;uniform float front,level,carve;varying vec3 w;varying float ice,dry,far,dot1;
        void main(){float land=mix(info.x,info.y,carve),q=info.z-front,top=q>0.?min(3.6*sqrt(q/(q+7.))+.25,level+.1*sin(position.x*1.7+position.z*.6)*min(1.,level)):-1.4;
          ice=top-land;dry=land;far=info.z;dot1=tone;vec3 p=vec3(position.x,max(land,top),position.z);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float front,carve,green,cold;varying vec3 w;varying float ice,dry,far,dot1;
        void main(){if(w.y<-.3)discard;vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.y<0.)n=-n;float sun=max(0.,dot(n,normalize(vec3(-.55,.75,.45)))),flat1=n.y;
          vec3 grass=mix(vec3(.47,.71,.33),vec3(.58,.79,.40),dot1),rock=mix(vec3(.40,.43,.47),vec3(.54,.57,.60),dot1),snow=mix(vec3(.93,.96,.99),vec3(1.),dot1);
          float alive=mix(1.,step(far*.055+.12*dot1,green*1.6),step(.5,carve));
          vec3 c=mix(rock,grass,alive*smoothstep(.42,.62,flat1)*(1.-step(.5,carve)*smoothstep(1.35,1.75,dry+.4*dot1)));
          c=mix(c,snow,step(.5,carve)*step(2.0+.3*dot1,dry)*smoothstep(.45,.6,flat1));
          c=mix(c,vec3(.86,.83,.70),(1.-smoothstep(.03,.1,dry))*alive);
          c=mix(c,snow,cold*(1.-step(.5,carve))*smoothstep(.55,.8,flat1));
          float blue=smoothstep(.95,.55,flat1),crack=smoothstep(.9,.985,sin(far*2.6+sin(w.x*.8)*1.4+sin(w.x*2.9+far)*.35)*.5+.5)*smoothstep(-.1,.6,sin(w.x*.55+far*.8));
          vec3 cold1=mix(vec3(.91,.96,1.),vec3(.52,.79,.92),max(blue,crack*.45))*(.95+.05*dot1);
          c=mix(c,cold1,smoothstep(0.,.05,ice));
          gl_FragColor=vec4(c*(.56+.56*sun)*mix(vec3(.93,.97,1.06),vec3(1.02,1.01,.98),sun),1.);}`,
    })))
    const skirt: number[] = [], skin: number[] = [], c = new T.Color(); for (let i = 0; i < 90; i++) { const [a, b] = [i, i + 1].map((k) => { const q = (k / 90) * Math.PI * 2; return [Math.cos(q) * RX, Math.sin(q) * RZ] }), wet = a[1] > shore(a[0]) - 0.5; for (const [y0, y1, col] of wet ? [[-0.01, -4.5, '#3f8fb5']] as const : [[1.0, -1.2, '#7d6248'], [-1.2, -4.5, '#6d747c']] as const) { c.set(col).multiplyScalar(0.9 + 0.2 * dice(i, y1)); for (const [p, y] of [[a, y0], [b, y0], [a, y1], [b, y0], [b, y1], [a, y1]] as const) { skirt.push(p[0] * 0.998, y, p[1] * 0.998); skin.push(c.r, c.g, c.b) } } }
    const wall = light(land, new T.Mesh(kit.colored(skirt, skin), new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide })))
    const water = light(sea, new T.Mesh(new T.CircleGeometry(1, 90).rotateX(-Math.PI / 2).scale(RX, 1, RZ), kit.water('#1a78ab', '#7fd0e2'))); water.receiveShadow = true

    // ---------- people move in ----------
    const homes: [number, number, number][] = [], woods: [number, number, number, number][] = []
    for (let i = 0; i < 5200 && (homes.length < 34 || woods.length < 420); i++) {
      const x = (dice(i, 1) - 0.5) * 2 * RX, z = (dice(i, 2) - 0.5) * 2 * RZ; if (out(x, z) > 0.93 || shore(x) - z < 0.5) continue
      const d = near(x, z); if (d > HALF + 0.2 && d < HALF + 0.42 && homes.length < 34 && homes.every(([a, b]) => Math.hypot(a - x, b - z) > 1.5) && mouths.every((m) => Math.abs(m[0] - x) > 0.9 || z < m[1])) homes.push([x, z, d])
      else if (d > HALF + 0.75 && woods.length < 420) { const y = after(x, z, d); if (y < 1.7) woods.push([x, y, z, 0.7 + 0.6 * dice(i, 4)]) }
    }
    const towns = [0, 1, 2, 3].map((k) => { const g = kit.live(land); homes.forEach(([x, z, d], i) => { if (i % 4 === k) kit.house(g, ['#fbf8ef', '#c8452f', '#fbf8ef', '#ecc65a'][(i >> 2) % 4], x, z, { w: 0.34, d: 0.4, h: 0.3, y: after(x, z, d) - 0.05, turn: dice(i, 6) * 3, chimney: false, roof: ['#8a4c3a', '#5f6b78'][i % 2] }) }); return g })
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

    // The boat comes in from the open sea, waits in front of the coast, and in the end goes up the fjord.
    const [mx, mz] = door, WAIT = V(mx, 0, shore(mx) + 1.15), STUCK = V(mx, 0, WAIT.z + 1.7), course = new T.CatmullRomCurve3(tall ? [STUCK, V(mx, 0, COAST), V(mx, 0, mz + 0.5), V(mx, 0, mz - size * 0.3)] : [STUCK, V(mx + 0.1, 0, COAST), V(mx, 0, mz), V(mx, 0, mz - size * long * 0.62)]), aim = V(0, 0, 0)
    const cam: [number, number, number] = [mx, UP + 0.9, WAIT.z - 0.5], aft: [number, number, number] = [mx, UP + 0.75, STUCK.z - 0.1], back = tall ? -90 : 0, wide: [number, number, number] = tall ? [0, UP, 0] : [0, UP, -2.2]
    const shots: Shot[] = [
      { at: 0, turn: 0, pitch: tall ? 55 : 44, near: 1 }, { at: 2.4, turn: back + 46, pitch: 14, near: 0.125, target: cam }, { at: SNOW, turn: back + 50, pitch: 12, near: 0.105, target: cam }, { at: COLD - 0.6, turn: back + 34, pitch: 16, near: 0.19, target: [mx, UP + 1, WAIT.z] }, { at: COLD + 0.7, turn: back + 48, pitch: 12, near: 0.085, target: aft }, { at: MELT - 0.2, turn: back + 48, pitch: 13, near: 0.08, target: aft },
      { at: WRITTEN, turn: 0, pitch: 66, near: tall ? 1.02 : 0.83, target: wide }, { at: HOME, turn: 0, pitch: 67, near: tall ? 1 : 0.8, target: wide }, { at: END, turn: 0, pitch: tall ? 55 : 44, near: 1, target: [0, 0, 1] },
    ]

    const shutter = (at: number): Cue => [at, () => { sound.hiss({ from: 5200, to: 3000, dur: 0.05, vol: 0.12 }); sound.note(96, { voice: 'wood', dur: 0.03, vol: 0.07, delay: 0.05 }) }]
    const horn = (at: number, vol: number): Cue => [at, () => { sound.note(50, { voice: 'brass', dur: 0.7, vol }); sound.note(57, { voice: 'brass', dur: 0.7, vol: vol * 0.7 }) }]
    const CLICKS = Array.from({ length: 12 }, (_, i) => FLASH - 0.5 + i * 0.13)
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.glide(120, 420, { dur: 1.7, type: 'triangle', vol: 0.07 })], [0.5, () => sound.tune('67:.5 72:.5 76:.5 79:.5 76:.5 72:.5 74:.5 71:.5', { bpm: 230, voice: 'wood', vol: 0.15 })],
        [BUMP, () => { sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.32 }); sparks.burst(root.localToWorld(V(mx, UP + 0.1, WAIT.z - 1.2)), { n: 16, colors: ['#ffffff', '#a9ddec'], up: 1, speed: 0.6, size: 0.05 }) }], [BUMP + 0.45, () => sound.tune('60:.5 59:.5 58:1', { bpm: 165, voice: 'brass', vol: 0.09 })],
        [SNOW, () => sound.note(91, { voice: 'glass', dur: 1, vol: 0.12 })], [SNOW + 0.4, () => sound.hiss({ from: 260, to: 900, dur: 4.4, vol: 0.17 })], [SNOW + 0.7, () => { sound.glide(40, 58, { dur: 3, type: 'sawtooth', vol: 0.09 }); [38, 45].forEach((n) => sound.note(n, { voice: 'organ', dur: 3.4, vol: 0.06 })) }],
        [COLD - 0.1, () => { sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.34 }); sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.2 }) }],
        ...Array.from({ length: 12 }, (_, i): Cue => [COLD + 0.25 + i * 0.16, () => sound.note(i % 2 ? 79 : 84, { voice: 'wood', dur: 0.04, vol: 0.13 })]), // a long wait, quickly
        ...Array.from({ length: 16 }, (_, i): Cue => [MELT + i * 0.18, () => sound.note([62, 66, 69, 74, 78, 81, 86, 81][i % 8] + (i > 7 ? 5 : 0), { voice: 'glass', dur: 0.5, vol: 0.08 })]), [MELT, () => [50, 57, 62].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.8, vol: 0.05 }))],
        [WRITTEN + 0.1, () => { sound.hiss({ from: 300, to: 1500, dur: 2.4, vol: 0.2 }); [55, 62, 67].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.4, vol: 0.055 })) }], ...Array.from({ length: 8 }, (_, i): Cue => [WRITTEN + 0.3 + i * 0.26, () => sound.note([67, 71, 74, 79, 83, 86, 91, 95][i], { voice: 'glass', dur: 0.8, vol: 0.1 })]),
        [SEA, () => { sound.tune('74:.5 78:.5 81:.5 86:1.5 83:.5 81:2', { bpm: 170, voice: 'brass', vol: 0.09 }); [50, 57, 62, 66].forEach((n) => sound.note(n, { voice: 'organ', dur: 3, vol: 0.05 })) }], horn(SEA + 1.35, 0.13), horn(SEA + 2.1, 0.06), horn(SEA + 2.8, 0.03), // the mountains answer
        ...CLICKS.map(shutter), [HOME, () => { perform(); sound.hiss({ from: 900, to: 300, dur: 1.4, vol: 0.12 }) }], [HOME + 0.9, () => { [50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.6, vol: 0.05 })); sound.tune('74:.5 81:.5 86:1.5', { bpm: 210, voice: 'glass', vol: 0.12 }) }],
      ],
      shots,
      light: (t) => ({ night: 0, sky: ['#7f9dbb', '#e9f1f6'], sun: '#dfeaff', much: 0.85 * hold(t, SNOW, COLD, MELT + 1, SEA), dim: 0.9 }),
      play(t) {
        const rise = ramp(t, 0, 1.7) * (1 - ramp(t, HOME, END - 0.35)); land.position.y = lerp(-2.6, UP, rise); land.visible = rise > 0.004; wall.scale.y = Math.max(0.01, (land.position.y + 0.3) / 4.5)
        const come = part(t, SNOW + 0.3, COLD), go = ramp(t, WRITTEN + 0.1, SEA); u.front.value = go > 0 ? lerp(-2.4, 40, go ** 1.25) : lerp(40, -2.4, come ** 0.6); u.level.value = lerp(4, 0.3, ramp(t, MELT - 0.2, WRITTEN - 0.2)); u.carve.value = t > COLD + 0.4 ? 1 : 0; u.green.value = part(t, WRITTEN + 0.9, GREEN); u.cold.value = ramp(t, SNOW + 0.6, SNOW + 2)
        const lives = (k: number) => pop(part(t, SEA - 0.5 + k * 0.2, SEA + 0.1 + k * 0.2)); towns.forEach((g, i) => { const k = lives(i); g.visible = k > 0.02; g.scale.y = Math.max(0.01, k) })
        woods.forEach(([x, y, z, s], i) => { const w = WRITTEN + 1.1 + (shore(x) - z) * 0.05 + 0.4 * dice(i, 8), k = Math.max(0.001, s * part(t, w, w + 0.5)); forest.setMatrixAt(i, m4.makeScale(k, k, k).setPosition(x, y, z)) }); forest.instanceMatrix.needsUpdate = true

        // Afloat, stuck, shoved out by the ice, and at last in.
        const sail = part(t, SEA - 1.1, FLASH + 0.4);
        if (sail > 0) { const k = ramp(sail, 0, 1); course.getPointAt(k, boat.position); course.getTangentAt(Math.min(0.999, k), aim); boat.rotation.y = Math.atan2(-aim.z, aim.x) } else { const k = 1 - (1 - part(t, 0.2, BUMP)) ** 1.6; boat.position.set(mx, 0, lerp(WAIT.z + 7, WAIT.z, k)); boat.position.lerp(STUCK, ramp(t, COLD - 0.75, COLD + 0.05)); boat.rotation.y = Math.PI / 2 }
        const frozen = hold(t, COLD - 0.2, COLD, MELT + 1, MELT + 2); hull.position.y = 0.02 + 0.03 * Math.sin(t * 2.6) * (1 - frozen); hull.rotation.set(0.03 * Math.sin(t * 2.1) * (1 - frozen) + 0.1 * frozen, 0, 0.06 * boing(t, BUMP, 11, 3) + 0.05 * frozen); boat.scale.setScalar(tall ? 0.95 : 0.9)
        show(ice, hold(t, SNOW + 1.2, COLD, MELT + 1.2, WRITTEN + 1))
        guests.forEach(({ d, arms, cam, beard, cap, flash }, i) => {
          // Cameras up, cameras down, a look around, a look up, a long shiver. And then all the pictures at once.
          const ready = hold(t, 0.5, 0.9, BUMP + 0.3 + i * 0.05, BUMP + 0.6 + i * 0.05) + ramp(t, SEA - 0.8, SEA - 0.3), look = hold(t, BUMP + 0.5, BUMP + 0.8, SNOW, SNOW + 0.3), cold = hold(t, SNOW + 0.9, SNOW + 1.4, MELT + 0.6, MELT + 1.4)
          d.rotation.set(-0.22 * hold(t, SNOW, SNOW + 0.3, SNOW + 0.8, SNOW + 1.1), lerp(Math.PI / 2 + (i % 2 ? -0.2 : 0.2), -0.65 + 0.35 * (dice(i, 3) - 0.5), Math.min(1, look + cold)), 0.05 * Math.sin(t * 38 + i) * cold); d.position.y = 0.62 + 0.09 * hop(t, BUMP, BUMP + 0.3) + (t > FLASH - 0.6 && t < HOME ? 0.06 * Math.abs(Math.sin(t * 9 + i)) : 0)
          arms.forEach((a) => (a.rotation.x = -2.25 * ready - 1.15 * cold)); cam.position.set(0, lerp(0.27, 0.455, ready), lerp(0.12, 0.15, ready)); const age = ramp(t, COLD + 0.2, MELT - 0.5); show(beard, age); beard.scale.y = Math.max(0.01, age * 1.1); show(cap, hold(t, SNOW + 1.3, COLD, MELT + 1, WRITTEN))
          const f = CLICKS.reduce((s, c, k) => (k % 8 === i ? s + hop(t, c, c + 0.16) : s), 0); show(flash, f, 1.6)
        })
        const storm = hold(t, SNOW, COLD - 0.6, MELT - 0.4, MELT + 0.9); for (let i = 0; i < 260; i++) { const first = i === 0 ? hold(t, SNOW, SNOW + 0.05, SNOW + 0.8, SNOW + 0.9) : 0, k = (t * (0.3 + 0.15 * dice(i, 2)) + dice(i, 3)) % 1, s = Math.max(0.001, (i / 260 < storm ? 1 : first) * (0.6 + 0.8 * dice(i, 6))); flakes.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(mx + (dice(i, 1) - 0.5) * 13 + 1.6 * k, UP + 4.6 * (1 - k), WAIT.z + 1.5 + (dice(i, 5) - 0.5) * 10)) } flakes.instanceMatrix.needsUpdate = true
      },
    }
  },
})
