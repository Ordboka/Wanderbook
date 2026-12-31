import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { coat } from '@/engine/landscape'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, steer } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { ground } from '../ground'
import { clear, glade, shot, timing, tops, toss, written, type Look } from '../stage'

export const title = 'One slice for everybody'
const WIDE: Look = { target: [-1.8, 0.4, -2.6], side: 0, pitch: 48, near: 0.7 }
/** Where people wait with a piece of bread, one for every slice. */
const TABLES: P2[] = [[-13.6, -1.2], [-11.2, 0.6], [-9.2, 2.4], [-8.6, -1.2], [-6.2, 1.4], [-4.6, 4.2], [-3.4, 0.8], [-0.9, 5.6], [2.4, 1.2], [7.2, 3.6], [9.8, 0.8], [11.6, 3.2]]

export default defineFinale({
  text: 'The cheese slicer was invented by Thor Bjørklund, a carpenter from Fåberg at Lillehammer. It annoyed him how hard it is to cut cheese neatly with a knife, so in 1925 he patented something that works like his plane. His company has since made over 50 million.',
  source: 'https://no.wikipedia.org/wiki/Ostehøvel',

  // From above the hills of Innlandet are as brown as brown cheese, and a carpenter has just invented something. He planes the name out of them, twelve slices, and each lands on somebody's bread down in the valleys. Nobody has thought of him. So he takes one more, of the ground he stands on.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), floor = land.floor; clear(stage)
    const GO = 1.3, DONE = 10.3, SIGH = 11.9, IDEA = 12.9, CUT = 13.5, LOOSE = 14.15, LAND = 15.5, BITE = 16.45, END = 19.3
    const name = written(stage, floor, WIDE, { at: [-3, -8.4], wide: 25, tall: 1.2 }), { far, when } = timing(name.line.long, GO, DONE), top = tops(stage, floor), S = name.strokes
    const u = { page: name.page, far: { value: 0 }, brown: { value: 0 } }
    // Heath becomes cheese, and where he has been it is cut: paler, with fine lines along it, and an edge.
    coat(stage, u, `${name.glsl}float on=step(k.g,far),heath=step(c.g*1.35,c.r)*step(.055,c.g)*(1.-step(.36,c.g)),cut=on*(1.-smoothstep(.086,.093,k.r)),edge=on*(1.-smoothstep(.1,.125,k.r));
      c.rgb=mix(c.rgb,vec3(.40,.165,.05)*(.86+.28*ns(at.xz*2.)),heath);c.a=heath*brown*.85;
      c.rgb=mix(c.rgb,vec3(.16,.05,.012),edge);c.a=max(c.a,edge*.85);c.rgb=mix(c.rgb,vec3(.93,.63,.29)*(.95+.08*sin(k.r*260.)),cut);c.a=max(c.a,cut);glow=cut*.12;`, (x, z) => z < 9 && Math.hypot(x, z) < 24.9)

    // ---------- the slicer and its inventor ----------
    const K = 1.08, tool = kit.live(root), steel = '#c9d2d8'; tool.scale.setScalar(K); kit.cut(tool, steel, [[-0.42, -0.3], [0.22, -0.2], [0.34, -0.06], [0.34, 0.06], [0.22, 0.2], [-0.42, 0.3]], 0.025, 0, 0.03, 0).rotation.x = -Math.PI / 2; kit.box(tool, '#5d666d', 0.05, 0.012, 0.44, -0.18, 0.042, 0); kit.box(tool, '#eef3f5', 0.03, 0.05, 0.46, -0.14, 0.03, 0).rotation.z = 0.5
    kit.rod(tool, steel, [0.3, 0.04, 0], [0.62, 0.2, 0], 0.03); kit.rod(tool, '#8a5a34', [0.6, 0.19, 0], [1.2, 0.36, 0], 0.062); kit.ball(tool, '#8a5a34', 0.066, 1.2, 0.36, 0)
    const rider = kit.live(root), man = doll(kit, rider, '#3f6694', { trousers: '#3a3f4c', hat: '#6b5a44', hair: '#a98a5a' }), hands = [-1, 1].map((s) => limb(kit, man, '#3f6694', s)); kit.box(man, '#7d5636', 0.13, 0.17, 0.02, 0, 0.15, 0.1).rotation.x = -0.22; rider.scale.setScalar(1.15)
    /** A piece of bread, seen from above: crust and crumb. */
    const loaf = (g: T.Object3D, k: number) => { const line: P2[] = [[-0.4, 0.3], [0.4, 0.3], [0.41, -0.05], [0.47, -0.2], [0.36, -0.36], [0, -0.42], [-0.36, -0.36], [-0.47, -0.2], [-0.41, -0.05]]; kit.area(g, '#a5672f', line.map(([x, z]): P2 => [x * k, z * k]), { y: 0, h: 0.06 * k }); kit.area(g, '#f3dcae', line.map(([x, z]): P2 => [x * k * 0.89, z * k * 0.88]), { y: 0.06 * k, h: 0.012 * k }) }
    const mine = kit.live(hands[0], -0.02, -0.2, 0.05); loaf(mine, 0.36); const bit = kit.live(hands[0], -0.02, -0.21, 0.03); kit.box(bit, '#a5622c', 0.13, 0.02, 0.1).rotation.x = 1.2

    // ---------- twelve slices, and who gets them ----------
    const strokes = S.map((s, i) => ({ from: when(name.line.starts[i]), to: when(name.line.starts[i] + s.long), long: s.long, end: name.put(s.at(1).x, s.at(1).y).add(V(0, 0.3, 0)) })), FLY = 1.25, taken: P2[] = []
    // A slice rolled up: a spiral, with its axis along z.
    const roll = (() => { const p: number[] = [], ix: number[] = [], M = 64; for (let i = 0; i <= M; i++) { const a = (i / M) * TAU * 3, r = 0.3 + 0.7 * (i / M); for (const z of [-1, 1]) p.push(Math.cos(a) * r, Math.sin(a) * r, z); if (i < M) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } const o = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)).setIndex(ix); o.computeVertexNormals(); const c = new Float32Array(p.length); for (let i = 0; i < c.length; i += 3) new T.Color(i % 6 ? '#e2ad68' : '#a5622c').toArray(c, i); return o.setAttribute('color', new T.BufferAttribute(c, 3)) })()
    const rolls = crowd(root, roll, S.length, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: T.DoubleSide })); rolls.mesh.castShadow = true
    const COATS = ['#c8553c', '#3f78b5', '#e2a93a', '#7a5a9a', '#4f8a5a', '#d8708a'], HAIR = ['#d9b36a', '#6d4630', '#a5623a', '#e6e2dc']
    const tables = TABLES.map(([x, z], i) => { const [a, b] = glade(x, z, 0.46, top, taken); taken.push([a, b]); const y = Math.max(floor(a, b), floor(a - 0.3, b + 0.2), floor(a + 0.3, b + 0.2), floor(a, b - 0.1)) + 0.02, plate = kit.live(root, a, y, b + 0.2); kit.disk(plate, '#ffffff', 0.42, 0.03, 0, 0, 0, 0.5, 26); const bread = kit.live(plate, 0, 0.03, 0); loaf(bread, 0.82); const slice = kit.live(bread, 0, 0.062, 0); kit.box(slice, '#a5622c', 0.52, 0.02, 0.4, 0, 0, -0.03).rotation.y = 0.12 * (dice(i) - 0.5)
      const g = doll(kit, root, COATS[i % 6], { hair: HAIR[i % 4], skirt: i % 3 === 1 ? '#5a4a6e' : undefined }), arms = [-1, 1].map((s) => limb(kit, g, COATS[i % 6], s)); g.position.set(a, floor(a, b - 0.3), b - 0.3); g.scale.setScalar(0.9); return { slice, g, arms, y0: g.position.y, to: V(a, y + 0.12, b + 0.2) } })

    // ---------- the last one ----------
    const L = S[S.length - 1], z0 = L.at(1), z1 = L.at(0.93), EDGE = name.put(z0.x, z0.y), before = name.put(z1.x, z1.y), DOWN = EDGE.clone().sub(before).setY(0).normalize(), side = V(-DOWN.z, 0, DOWN.x), [nx, nz] = glade(2.3, -3.2, 0.85, top), NET = V(nx, floor(nx, nz) + 0.3, nz)
    const slab = kit.live(root), whole = kit.live(slab), bitten = kit.live(slab); kit.box(whole, '#a5622c', 1.15, 0.045, 0.74); kit.box(whole, '#e2ad68', 1.17, 0.02, 0.76, 0, 0.012, 0); { const bite: P2[] = [[-0.58, -0.37], [0.58, -0.37], [0.58, 0.03], [0.47, 0.06], [0.42, 0.15], [0.31, 0.16], [0.25, 0.25], [0.15, 0.27], [0.12, 0.37], [-0.58, 0.37]]; kit.area(bitten, '#a5622c', bite, { y: 0, h: 0.045 }) }
    const big = kit.live(root); loaf(big, 1.75); const crew = [0, 1, 2, 3].map((i) => { const a = 0.785 + (i * Math.PI) / 2, x = NET.x + Math.cos(a) * 0.86, z = NET.z + Math.sin(a) * 0.78, g = doll(kit, root, COATS[(i + 2) % 6], { hair: HAIR[i], skirt: i % 2 ? '#3f5f9a' : undefined }), arms = [-1, 1].map((s) => limb(kit, g, COATS[(i + 2) % 6], s)); g.position.set(x, floor(x, z), z); g.rotation.y = Math.atan2(NET.x - x, NET.z - z); g.scale.setScalar(0.9); return { g, arms, y: g.position.y } })

    const p = V(), v = V(), w = V(), q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler(), a = V(), b = V(), YES = V(0, 1, 0)
    const spot = (d: number, out = V()) => { name.line.at(d, w); return name.put(w.x, w.y, w.z, out) }, foot = EDGE.clone().addScaledVector(side, 0.62).addScaledVector(DOWN, 0.1); { const [x, z] = glade(foot.x, foot.z, 0.14, top); if (Math.hypot(x - foot.x, z - foot.z) < 0.5) foot.set(x, 0, z) } foot.y = floor(foot.x, foot.z)
    const jaunty = '69:.5 72:.5 76:1 74:.5 72:.5 71:1 67:.5 71:.5 74:1 72:.5 71:.5 69:1 65:.5 69:.5 72:1 71:.5 69:.5 68:1 64:.5 68:.5 71:1 69:2', near: [number, number, number] = [EDGE.x + 0.1, EDGE.y + 0.3, EDGE.z + 0.1]
    return {
      seconds: END,
      cues: [
        ...strokes.flatMap(({ from, to }, i): Cue[] => [[from, () => { sound.hiss({ from: 700 + 60 * i, to: 2300 + 90 * i, dur: Math.max(0.2, to - from), vol: 0.14 }); sound.note(45 + (i % 4) * 2, { voice: 'wood', dur: 0.2, vol: 0.16 }) }], [to + FLY, () => sound.note([57, 60, 64, 62, 65, 69, 67, 71, 74, 72, 76, 81][i], { voice: 'wood', dur: 0.2, vol: 0.18 })]]),
        [GO, () => sound.tune(jaunty, { bpm: 158, voice: 'brass', vol: 0.045 })], [DONE + FLY, () => sound.tune('76:.5 81:1.5', { bpm: 200, voice: 'glass', vol: 0.09 })], [SIGH, () => { sound.note(57, { voice: 'brass', dur: 0.25, vol: 0.09 }); sound.note(56, { voice: 'brass', dur: 0.6, vol: 0.09, delay: 0.3 }) }], [IDEA, () => sound.tune('76:.5 88:1', { bpm: 260, voice: 'glass', vol: 0.12 })],
        [CUT, () => sound.hiss({ from: 500, to: 2600, dur: LOOSE - CUT, vol: 0.18 })], [LOOSE, () => { sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.28 }); sound.glide(900, 330, { dur: LAND - LOOSE, vol: 0.07 }); sound.hiss({ from: 2200, to: 900, dur: LAND - LOOSE, vol: 0.07 }) }], [LAND, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.32 }); sound.hiss({ from: 700, to: 200, dur: 0.3, vol: 0.18 }); sparks.burst(NET.clone().add(V(0, 0.15, 0)), { n: 26, colors: ['#f3dcae', '#a5672f', '#e8c48a'], up: 1.1, speed: 1.1, size: 0.035 }) }],
        ...beat(BITE, 0.16, 5, (i) => sound.hiss({ from: 1500 - 150 * i, to: 700, dur: 0.07, vol: 0.12 })), [BITE + 0.8, () => { sound.tune('76:.5 81:.5 85:.5 88:2', { bpm: 240, voice: 'brass', vol: 0.09 }); perform('racer') }], chord(sound, BITE + 0.8, [45, 57, 61, 64, 69], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: 58, pitch: 22, near: 0.09, target: [...spot(0).add(V(0.2, 0.3, 0)).toArray()] as [number, number, number] }, ...follow((t) => spot(far(t)), GO + 0.1, GO + 1.9, (t) => ({ turn: lerp(58, 14, ramp(t, GO, GO + 1.9)), pitch: lerp(23, 38, part(t, GO, GO + 1.9)), near: lerp(0.1, 0.24, part(t, GO, GO + 1.9)), off: [0.2, 0.2, 0.4] })), shot(GO + 3.6, WIDE), shot(SIGH - 0.7, WIDE),
        { at: SIGH + 0.3, turn: 22, pitch: 30, near: 0.08, target: near }, { at: LOOSE - 0.1, turn: 20, pitch: 32, near: 0.085, target: near }, { at: LOOSE + 0.55, turn: 16, pitch: 34, near: 0.16, target: [lerp(EDGE.x, NET.x, 0.55), 1, lerp(EDGE.z, NET.z, 0.55)] }, { at: LAND, turn: 12, pitch: 30, near: 0.1, target: [NET.x, NET.y + 0.2, NET.z] }, { at: LAND + 0.7, turn: 8, pitch: 28, near: 0.082, target: [NET.x, NET.y + 0.22, NET.z] }, { at: BITE + 0.9, turn: 8, pitch: 28, near: 0.082, target: [NET.x, NET.y + 0.22, NET.z] }, shot(END - 0.7, WIDE), shot(END, WIDE),
      ],
      light: (t) => ({ night: 0, ...SUNRISE, much: 0.45 * hold(t, 0, 1, END - 0.8, END) }),
      play(t) {
        const d = far(t); u.far.value = d + 0.01; u.brown.value = hold(t, 0, 0.9, END - 0.5, END + 0.4); const now = strokes.findLastIndex((s) => s.from <= t), on = now >= 0 && t < strokes[now].to ? 1 : 0

        // ---------- the tool: along the pen, and at the end once more, a little further ----------
        const off = ramp(t, DONE, DONE + 0.4), again = ramp(t, IDEA + 0.15, IDEA + 0.45), cut = part(t, CUT, LOOSE); name.line.at(d, w); name.line.way(d, 0.09, v); name.put(w.x - v.x * 0.08, w.y - v.y * 0.08, w.z, a); name.put(w.x + v.x * 0.08, w.y + v.y * 0.08, w.z, b); v.subVectors(b, a); if (v.lengthSq() < 1e-6) v.set(0, 0, 1); v.y *= 0.7
        spot(d, tool.position); tool.position.y += 0.03 + 0.012 * Math.sin(t * 60) * on; if (t > DONE) { tool.position.copy(EDGE).addScaledVector(DOWN, 1.05 * cut); tool.position.y = floor(tool.position.x, tool.position.z) + 0.05 + 0.18 * again * (1 - cut); v.copy(DOWN).setY(-0.15) } steer(tool.quaternion, v); tool.updateMatrixWorld(true)

        // ---------- he rides on it, gets off, and gets on again ----------
        const sit = p.set(0.1, 0.04, 0).applyMatrix4(tool.matrixWorld), fly = part(t, LOOSE, LAND), hopOn = part(t, IDEA + 0.2, CUT - 0.05), home = hop(t, DONE + 0.05, DONE + 0.45); q.copy(tool.quaternion).multiply(q2.setFromAxisAngle(YES, Math.PI / 2))
        // On the slab he cuts he goes down by air.
        const slid = V().copy(EDGE).addScaledVector(DOWN, 0.5); slid.y = floor(slid.x, slid.z) + 0.05; const settle = 0.09 * boing(t, LAND, 13, 4), lands = NET.clone().add(V(0, 0.13 - settle, 0)); slab.visible = t > CUT; slab.scale.set(Math.max(0.02, cut), 1, 1); if (t < LOOSE) { slab.position.copy(EDGE).addScaledVector(DOWN, 0.5 * cut); slab.position.y = floor(slab.position.x, slab.position.z) + 0.045 } else toss(slid, lands, fly, 0.85, slab.position)
        steer(slab.quaternion, v.copy(DOWN).setY(t < LOOSE ? -0.15 : lerp(0.35, -0.35, fly) * (fly < 1 ? 1 : 0))); if (fly > 0) slab.quaternion.slerp(q2.setFromAxisAngle(YES, 0), ramp(fly, 0.4, 1)); slab.rotateX(0.18 * Math.sin(fly * 14) * (1 - fly)); whole.visible = t < BITE; bitten.visible = !whole.visible
        if (t < DONE) { rider.position.copy(sit); rider.quaternion.copy(q) } else if (t < CUT) { rider.position.lerpVectors(sit, foot, off * (1 - hopOn)); rider.position.y += 0.3 * home + 0.35 * hop(hopOn, 0, 1); rider.quaternion.copy(q).slerp(q2.setFromEuler(e.set(0, 0.25, 0)), off * (1 - hopOn)) } else if (t < LOOSE - 0.05) { rider.position.copy(slab.position); rider.position.y += 0.05; rider.quaternion.copy(q) } else { rider.position.copy(slab.position).add(v.set(fly >= 1 ? 0.1 : 0, 0.045, 0)); rider.position.y += 0.2 * hop(t, LAND, LAND + 0.4); rider.quaternion.copy(slab.quaternion).multiply(q2.setFromAxisAngle(YES, lerp(Math.PI / 2, 0.55, ramp(fly, 0.4, 1)))) }
        const down = ramp(t, LOOSE - 0.05, LOOSE + 0.15), sad = hold(t, SIGH, SIGH + 0.3, IDEA - 0.1, IDEA), munch = hold(t, BITE - 0.25, BITE, END, END + 1); man.children.slice(0, 2).forEach((o) => { o.rotation.x = -1.5 * down; o.position.y = 0.13 * down; o.position.z = 0.02 * down }); man.position.y = -0.12 * down; man.rotation.set(-0.2 * on + 0.3 * sad + 0.16 * munch + 0.05 * Math.sin(t * 20) * munch - 0.25 * hold(t, CUT, CUT + 0.1, LOOSE, LOOSE + 0.2), 0, 0.05 * Math.sin(t * 7) * sad)
        bit.visible = t > BITE - 0.05 && t < BITE + 0.8; mine.visible = t > DONE + 0.5 && t < CUT + 0.1; hands[0].rotation.x = t < DONE ? -1.5 : t < CUT ? -1.05 - 0.35 * sad : lerp(-1.4 - 1.5 * hold(t, LOOSE, LOOSE + 0.2, LAND, LAND + 0.3), -2.0 + 0.12 * Math.sin(t * 22), munch); hands[1].rotation.x = t < DONE ? -1.6 + 0.15 * Math.sin(t * 16) : t < CUT ? -0.2 - 2.6 * hold(t, IDEA - 0.05, IDEA + 0.05, IDEA + 0.2, IDEA + 0.4) : lerp(-1.4 - 1.5 * hold(t, LOOSE, LOOSE + 0.2, LAND, LAND + 0.3), -2.6 * hold(t, BITE + 0.8, BITE + 1, END, END + 1), munch); if (t > DONE + 0.5) mine.rotation.x = -hands[0].rotation.x

        // ---------- the slices ----------
        strokes.forEach(({ from, to, long, end }, i) => {
          const grow = part(t, from + 0.02, to), f = part(t, to, to + FLY), full = 0.15 + 0.07 * Math.sqrt(long), { to: aim, slice, arms, g } = tables[i], ate = part(t, to + FLY, to + FLY + 0.25), W = lerp(0.27, 0.2, f)
          if (f <= 0) { p.set(-0.24, 0.07 + full * Math.sqrt(grow) / K, 0).applyMatrix4(tool.matrixWorld); q.copy(tool.quaternion).multiply(q2.setFromAxisAngle(V(0, 0, 1), grow * 9)); v.setScalar(full * Math.sqrt(grow)); v.z = grow > 0 ? W : 0.001; if (grow <= 0) v.setScalar(0.001) }
          else { toss(end, aim, f, 1.7 + 0.5 * dice(i), p); q.setFromEuler(e.set(0, -0.3 * f, -9 * f)); const r = full * lerp(1, 0.62, f) * (f < 1 ? 1 : 0.001); v.set(r, r, f < 1 ? W : 0.001) }
          rolls.put(i, p, q, v); slice.visible = ate > 0; slice.scale.set(Math.max(0.05, pop(ate)), 1, 1); const want = hold(t, to - 0.4, to, to + FLY, to + FLY + 0.2), joy = hold(t, to + FLY, to + FLY + 0.15, to + FLY + 0.9, to + FLY + 1.2) + hold(t, BITE + 0.8, BITE + 1, END, END + 1); arms.forEach((o, s) => (o.rotation.x = -0.25 - 1.6 * want - 2.4 * joy + 0.25 * Math.sin(t * 13 + s * 2) * joy)); g.position.y = tables[i].y0 + 0.08 * joy * Math.abs(Math.sin(t * 9 + i))
        }); rolls.send()
        big.position.copy(NET).add(V(0, -settle, 0)); crew.forEach(({ g, arms, y }, i) => { const cheer = hold(t, BITE + 0.8, BITE + 1, END, END + 1) * (i % 2); g.position.y = y - 0.35 * Math.max(0, settle) + 0.05 * Math.abs(Math.sin(t * 9 + i)) * cheer; arms.forEach((o) => (o.rotation.x = -1.45 - 1.2 * cheer)) })
      },
    }
  },
})
