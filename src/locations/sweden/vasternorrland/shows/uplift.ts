import * as T from 'three'
import { boing, dice, hold, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { flag, home } from '../../shared'
import { ground } from '../ground'
import { skule } from '../models'
import { HOUSE, NAME, UP, YAW, county, folk, hush, plot, repaint, shift } from '../stage'

export const title = 'Four boathouses and one rising coast'

export default defineFinale({
  text: 'The High Coast and the Finnish islands across the water are where people first noticed, and then worked out, that land can rise. Since the last Ice Age it has come up 800 metres in all. Anybody with a boathouse could have told them.',
  source: 'https://whc.unesco.org/en/list/898/',

  // The sea comes up over the whole county, as high as it was when the ice left, and a man builds a boathouse on the shore of Skuleberget. Then the land rises. His son has to build further down, and so does his. Valleys, forests and towns come out of the water, and at last the name, as islands with a cap. The fourth has understood something.
  show(stage) {
    const { kit, root, sound, sparks, target } = stage, land = ground(), END = 19.4; hush(stage)
    /** How high the sea stands, and when it falls. */
    const SEA = [1.23, 0.5, 0.165, 0.05, 0], FALLS = [[2.6, 3.7], [5.2, 6.9], [8.6, 10.8], [15, 16]] as const, FLOOD = 1.05
    const level = (t: number) => (t < FLOOD ? SEA[0] * ramp(t, 0, FLOOD) : FALLS.reduce((y, [a, b], i) => y + (SEA[i + 1] - SEA[i]) * ramp(t, a, b), SEA[0]))
    /** When a spot at this height is dry again. */
    const dry = (y: number) => { if (y > SEA[0]) return -1; for (let t = FLOOD; t < END; t += 0.05) if (level(t) < y) return t; return 11 }

    /** Where each boathouse stands on Skuleberget and below it: x, how high its floor is, and z. The boats lie to the left of them. */
    const LOTS = [[-0.12, 1.26, 0.5], [0.34, 0.55, 0.68], [-0.1, 0.225, 1.3], [0.55, 0.12, 2.55]] as const, s0 = land.spot('uplift'), hill = plot(stage, V(s0.x, 0, s0.z)), { g, aim } = hill, taken = [hill.out(-0.1, 0, 1.3), hill.out(-0.4, 0, 1.4), hill.out(0.2, 0, 1.4)]

    // ---------- the sea, and a county that comes out of it ----------
    const tide = kit.live(root), H = 1.4; kit.disk(tide, kit.water('#2f7a96', '#9ad0d8'), 17.97, H, 0, -H, 0, 17.97, 96)
    const map = county(stage), clock = { value: 0 }, towers = (['jump', 'mill', 'harnosand'] as const).map(land.spot), foot = (x: number, z: number, y: number) => Math.min(y, towers.find((s) => Math.hypot(s.x - x, s.z - z) < 0.75)?.y ?? y)
    // The church, the mill and the ski jump are of many pieces, and each comes up in one go.
    repaint(stage, map, clock, { uniforms: { towers: { value: towers.map((s) => V(s.x, s.z, dry(s.y) + 0.6)) } }, off: map.each((o) => { if (o.kind === HOUSE && taken.some((p) => Math.hypot(p.x - o.x, p.z - o.z) < 0.5)) return 99; const t = dry(foot(o.x, o.z, o.y)); return t < 0 ? -1 : t + (o.kind === HOUSE ? 1 : 0.2) + (foot(o.x, o.z, 9) < 9 ? 0.4 : 0.9 * dice(o.x, o.z)) }), head: 'uniform vec3 towers[3];', shape: 'if(kind>.5)for(int i=0;i<3;i++)if(distance(home.xy,towers[i].xy)<.75)off=towers[i].z;if(off>0.){float k=clamp((clock-off)/.5,0.,1.);float j=k-1.;k=1.+2.7*j*j*j+1.7*j*j;p.y-=1.5*(1.-k)*smoothstep(0.,.9,clock);}' })
    for (const [id, a] of [['elk', 3.9], ['bridge', 9.4], ['stone', 7], ['stamp', 7.6], ['herring', 8.3]] as const) shift(root, target(id), () => { const t = clock.value; return -1.9 * ramp(t, 0.1, 0.9) * (1 - pop(part(t, a, a + 0.9))) })

    // ---------- the name: mountains with a cap, under water until their time comes ----------
    const name = onLand(stage, NAME, () => 0, { at: [8.75, 8.7], wide: 10, yaw: YAW }), lines = name.strokes.flatMap((s) => { const n = Math.max(2, Math.ceil(s.long / 0.03)), dot = s.long < 0.1; return Array.from({ length: n + 1 }, (_, i) => s.at(i / n)).map((p) => ({ x: p.x, y: p.y, fat: dot ? 1.45 : 1 })) })
    const dirt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), tone = new T.Color(), RED = ['#b4705c', '#c07e68', '#a5695a'], pick = (a: string[], i: number) => a[Math.floor(dice(i, 7) * a.length) % a.length], paint = (h: number, i: number) => (h > 0.19 ? pick(['#5f8f4a', '#6b9c50', '#74a656'], i) : h < 0.035 ? pick(['#ecd9b0', '#e6cfa2'], i) : Math.abs(h - 0.13) < 0.02 ? '#e4c9ae' : pick(RED, i))
    // Buckets, or it takes a second to find out how far everything is from the nearest stroke.
    const box = new Map<string, typeof lines>(), key = (x: number, y: number) => `${Math.floor(x / 0.3)},${Math.floor(y / 0.3)}`; for (const p of lines) { const k = key(p.x, p.y); box.set(k, [...(box.get(k) ?? []), p]) }
    const peak = (x: number, y: number) => { let d = 9; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of box.get(key(x + a * 0.3, y + b * 0.3)) ?? []) d = Math.min(d, Math.hypot(p.x - x, p.y - y) / p.fat); return d }
    const tall = (x: number, y: number) => { const k = peak(x, y) + 0.012 * (dice(Math.round(x * 40), Math.round(y * 40)) - 0.5); return k < 0.04 ? 0.25 : k < 0.105 ? lerp(0.25, 0, (k - 0.04) / 0.065) : -4 * (k - 0.105) }, isle = kit.live(root)
    { const W = name.wide / 2 + 0.3, D = 1.55, Q = 0.036, nx = Math.ceil((2 * W) / Q), nz = Math.ceil((2 * D) / Q), pos: number[] = [], col: number[] = [], at = (i: number, j: number) => { const x = -W + i * Q, y = D - j * Q, p = name.put(x, y); return [p.x, tall(x, y), p.z] }; let n = 0
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]; if (c.every((v) => v[1] < -0.25)) continue; for (const f of [[0, 1, 2], [2, 1, 3]]) { const h = (c[f[0]][1] + c[f[1]][1] + c[f[2]][1]) / 3; tone.set(paint(h, n++)); for (const k of f) { pos.push(...c[k]); col.push(tone.r, tone.g, tone.b) } } }
      const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new T.Mesh(geo, dirt); m.userData.keep = m.userData.ghost = true; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; isle.add(m) }
    // Trees on the caps, where the waves never came.
    const tree = mould((q) => { kit.disk(q, '#6b4a35', 0.05, 0.2, 0, 0, 0, 0.05, 6); for (let i = 0; i < 3; i++) kit.cone(q, ['#2c5f48', '#326a4e', '#3b7657'][i], 0.26 - i * 0.06, 0.4, 0, 0.14 + i * 0.22, 0, 7) }), spots = name.strokes.flatMap((s, k) => { const n = s.long < 0.1 ? 1 : Math.round(s.long / 0.17); return Array.from({ length: n }, (_, i) => { const p = s.at(n === 1 ? 0.5 : (i + 0.5) / n); return { p: name.put(p.x + 0.02 * (dice(i, k) - 0.5), p.y).setY(0.23), h: 0.12 + 0.05 * dice(i, k + 9), at: 9 + ((p.x + name.wide / 2) / name.wide) * 2.1 + 0.4 * dice(i, k + 3) } }) }), wood = crowd(isle, tree, spots.length)

    // ---------- four men with the same nose, four boats, and four boathouses ----------
    const rock = (x: number, z: number) => { const p = hill.out(x, 0, z); return Math.max(land.floor(p.x, p.z), s0.y + skule(p.x - s0.x, p.z - s0.z)) }, SIZE = 0.62
    const CREW = [['#7a6a58', '#e6e2da'], ['#3f6f9a', '#a9a29a'], ['#5f8f58', '#6d4630'], ['#e0a93a', '#e2c069']] as const, BOATS = ['#8a5a34', '#f4efe3', '#3f78b5', '#c8402f']
    const BUILT = [1.5, 3.9, 7.3, 11.9]
    const lots = CREW.map(([coat, hair], i) => {
      const [x, y, z] = LOTS[i], o = kit.live(g, x, y, z), h = kit.live(o), b = kit.live(g), man = folk(kit, o, coat, { hair, hat: ['#4a4a44', '#2f3f5f', '#7a5236', '#c8402f'][i], trousers: '#3f4654' }, 0.7); o.scale.setScalar(SIZE)
      home(kit, h, 'falu', 0, 0, { w: 0.34, d: 0.34, h: 0.24, i: 0 }); kit.box(h, '#3a2a26', 0.2, 0.19, 0.02, 0, 0, 0.171); for (const s of [-1, 1]) kit.box(h, '#7d2c22', 0.1, 0.19, 0.012, s * 0.15, 0, 0.2).rotation.y = s * -0.5
      // It stands on posts, as they do. Where the shore was steep they are rather long.
      if (i < 3) { kit.box(o, '#a9835a', 0.86, 0.025, 0.56, 0.1, -0.025, 0.04); for (const px of [-0.28, 0.1, 0.48]) for (const pz of [-0.18, 0.26]) { const deep = Math.max(0.05, (y - rock(x + px * SIZE, z + pz * SIZE)) / SIZE + 0.05); kit.rod(o, '#7d5c3e', [px, -0.02, pz], [px, -deep, pz], 0.018) } }
      const hull = kit.boat(b, 0, 0, { color: BOATS[i], len: 0.42, cabin: '' }); hull.rotation.y = -Math.PI / 2; kit.box(b, '#c9975c', 0.1, 0.012, 0.05, 0, 0.045, 0); b.scale.setScalar(SIZE)
      const mallet = kit.live(man.arms[1], 0.02, -0.18, 0); kit.rod(mallet, '#8a6a4c', [0, 0, 0], [0, -0.02, 0.17], 0.012); kit.box(mallet, '#4a4f57', 0.045, 0.09, 0.05, 0, -0.06, 0.17)
      return { o, h, b, man, mallet, i, x, y, z, built: BUILT[i], born: BUILT[i] - 0.45 }
    }), last = lots[3], raft = kit.live(last.o)
    // The fourth one's idea.
    for (let i = 0; i < 7; i++) { const r = kit.disk(raft, ['#a9794c', '#96683f', '#b58a5a'][i % 3], 0.055, 0.86, -0.27 + i * 0.12, -0.075, 0, 0.055, 9); r.rotation.x = Math.PI / 2; r.position.z = -0.4 } kit.box(raft, '#c9975c', 0.84, 0.025, 0.72, 0.09, -0.025, 0.03); flag(kit, raft, 0.42, 0, -0.26, 0.62)

    const q = new T.Quaternion(), ALL: [number, number, number] = [6, 0, 5.2], knock = (at: number, n: number): Cue[] => beat(at, 0.17, n, (i) => sound.note(i % 2 ? 72 : 69, { voice: 'wood', dur: 0.06, vol: 0.14 }))
    const rumble = ([a, b]: readonly [number, number], i: number): Cue[] => [[a, () => { sound.glide(38, 72 + i * 5, { dur: b - a + 0.3, type: 'sawtooth', vol: 0.1 }); sound.hiss({ from: 1800, to: 300, dur: b - a + 0.5, vol: 0.2 }) }], [b - 0.1, () => sound.note(31 + i * 2, { voice: 'organ', dur: 1.2, vol: 0.12 })]]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 250, to: 1500, dur: 1.1, vol: 0.22 })], ...FALLS.flatMap(rumble), ...lots.flatMap(({ built }) => knock(built, 6)),
        // The same tune for every generation, a little higher each time.
        ...[1.55, 4, 7.2].map((at, i): Cue => [at, () => sound.tune(['60:.5 64:.5 67:1 65:.5 64:.5 62:1', '62:.5 65:.5 69:1 67:.5 65:.5 64:1', '64:.5 67:.5 71:1 69:.5 67:.5 65:1'][i], { bpm: 200, voice: 'brass', vol: 0.055 })]), ...[3.3, 6.2, 10.4].map((at): Cue => [at, () => sound.tune('58:.5 57:1', { bpm: 200, voice: 'brass', vol: 0.05 })]),
        ...beat(9, 0.12, 18, (i) => sound.note([72, 76, 79, 84][i % 4] + [0, 2, 4, 5, 7][Math.floor(i / 4)], { voice: 'glass', dur: 0.3, vol: 0.045 })), [12, () => sound.tune('65:.5 69:.5 72:1 71:.5 69:.5 67:1 72:1.5', { bpm: 190, voice: 'brass', vol: 0.06 })],
        [15.9, () => { sound.hiss({ from: 900, to: 300, dur: 0.5, vol: 0.14 }); sparks.burst(hill.out(last.x, 0.05, last.z + 0.3), { n: 26, colors: ['#ffffff', '#dff4f7'], up: 0.9, speed: 0.7, size: 0.025 }) }], [16.4, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 210, voice: 'brass', vol: 0.07 }) }], chord(sound, 16.4, [48, 55, 60, 64, 67], { dur: 2.4 }),
      ],
      shots: [
        { at: 0, turn: 0, pitch: 42, near: 0.9, target: [2.6, 0, 1.4] }, { at: 0.45, turn: 0, pitch: 42, near: 0.88, target: [2.6, 0, 1.4] }, { at: 1.5, turn: 4, pitch: 26, near: 0.16, target: aim(0, 1.2, 0.3) }, { at: 2.4, turn: 4, pitch: 24, near: 0.13, target: aim(0, 1.25, 0.3) }, { at: 3.7, turn: 4, pitch: 26, near: 0.2, target: aim(0.1, 0.9, 0.5) }, { at: 5, turn: 3, pitch: 28, near: 0.21, target: aim(0.1, 0.8, 0.5) },
        { at: 6.5, turn: 0, pitch: 40, near: 0.6, target: [5, 0, 2.4] }, { at: 9.4, turn: 0, pitch: 47, near: 0.55, target: ALL }, { at: 11, turn: 0, pitch: 47, near: 0.54, target: ALL }, { at: 12.4, turn: 6, pitch: 22, near: 0.17, target: aim(0.15, 0.55, 1.6) }, { at: 16.2, turn: 6, pitch: 22, near: 0.165, target: aim(0.15, 0.55, 1.6) }, { at: 17.7, turn: 0, pitch: 46, near: 0.54, target: ALL }, { at: END, turn: 0, pitch: 45, near: 0.55, target: ALL },
      ],
      light: (t) => ({ night: 0, sky: ['#5fa8dc', '#e4f3f8'], sun: '#fff1d2', much: 0.7 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        clock.value = t; const sea = level(t); tide.visible = sea > 0.004; tide.position.y = sea; isle.visible = t > 7
        spots.forEach((s, i) => wood.put(i, s.p, q.setFromAxisAngle(UP, i), s.h * pop(part(t, s.at, s.at + 0.5)) * 1.4)); wood.send()
        for (const { o, h, b, man, mallet, i, x, y, z, built, born } of lots) {
          const up = pop(part(t, built, built + 0.95)), free = i === 3, come = ramp(t, born - 0.3, born + 0.35), hammer = hold(t, built - 0.1, built, built + 1, built + 1.15), falls = i < 3 ? FALLS[i][0] + 0.5 : 99, look = ramp(t, falls, falls + 0.4)
          h.visible = up > 0.01; h.scale.set(1, Math.max(0.01, up), 1); o.visible = b.visible = come > 0.01
          // He comes rowing, and his boat lies in the water until there is no water.
          const lie = V(x - 0.34, 0, z + 0.12), ground0 = rock(lie.x, lie.z), float = sea + 0.01 * Math.sin(t * 3 + i); b.position.set(lie.x - 0.9 * (1 - come), Math.max(float, i < 3 ? ground0 + 0.02 : 0), lie.z + 0.9 * (1 - come)); b.rotation.set(0, 0.15 * Math.sin(i * 3), i < 3 ? 0.32 * ramp(ground0 - sea, 0, 0.1) : 0.03 * Math.sin(t * 2))
          if (free) { o.position.y = y - 0.05 + sea + 0.008 * Math.sin(t * 2.4) + 0.03 * boing(t, 15.9, 9, 2.4); o.rotation.z = 0.03 * Math.sin(t * 1.9) + 0.07 * boing(t, 15.6, 8, 2) } else o.scale.setScalar(SIZE * Math.max(0.01, pop(part(t, born, born + 0.4))))
          man.g.position.set(lerp(0.32, 0.36, look), 0.05 * Math.abs(Math.sin(t * 12)) * hold(t, falls + 0.3, falls + 0.4, falls + 0.9, falls + 1), lerp(0.16, 0.22, look)); man.g.rotation.y = lerp(-1.6, 0.05 + 0.25 * Math.sin(t * 0.8 + i), Math.max(look, ramp(t, built + 1.1, built + 1.4))); mallet.visible = t < built + 1.2
          // Three who shake their fists at the sea, and one who waves.
          const fist = hold(t, falls + 0.1, falls + 0.4, falls + 1.6, falls + 1.9) + (free ? 0 : hold(t, 15.2 + i * 0.15, 15.5 + i * 0.15, 16.9, 17.2)); man.arms[1].rotation.x = -1.2 - 0.7 * hammer * Math.max(0, Math.sin((t - built) * 18.5)) + 1.1 * ramp(t, built + 1.15, built + 1.45) - (2.3 + 0.35 * Math.sin(t * 20)) * fist; man.arms[0].rotation.x = -0.1 - 2.5 * (free ? hold(t, 16.2, 16.5, END - 0.4, END) : 0)
        }
      },
    }
  },
})
