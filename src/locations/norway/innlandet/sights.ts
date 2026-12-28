// What the big things on the map do when somebody reads about them.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import { doll, face, limb, show } from '../more-romsdal/parts'
import { ground } from './ground'
import { church, elk, fortress, jutul, skier } from './models'

export type Cue = [number, () => void]
export interface Spot { x: number; y: number; z: number }
export type Spots = Record<'racer' | 'birth' | 'farm' | 'fun' | 'thing' | 'dry' | 'elk' | 'stop' | 'sisters' | 'fort', Spot>
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret'>
interface Rails { run(cars: T.Object3D[], line: T.CatmullRomCurve3, d: number, back?: boolean): void; line: T.CatmullRomCurve3; hush(on: boolean): void; hill: [number, number] }
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

export function sights({ kit, root, sound, sparks, act }: Stage, at: Spots, { run, line, hush, hill }: Rails) {
  const { height, gorge } = ground()

  // ---------- Jutulhogget ----------
  {
    const [gx, gz] = gorge, site = kit.live(root, gx, 0, gz), cast = kit.live(site), thief = jutul(kit, cast, { size: 0.72 }), owner = jutul(kit, cast, { size: 0.78, coat: '#7a5a3c', beard: '#b5562f' }); owner.axe.visible = false
    const h = (x: number, z: number) => height(gx + x, gz + z), moon = kit.live(cast), wave = Array.from({ length: 11 }, (_, i) => { const w = kit.live(cast); kit.ball(w, i % 3 ? '#4aa3c7' : '#8fd0de', 0.17, 0, 0, 0, 0.13, 0.15); kit.ball(w, '#ffffff', 0.09, 0.08, 0.08, 0, 0.05, 0.1); return w })
    kit.ball(moon, kit.lit('#fff3c8'), 0.17); kit.halo(moon, '#fff0c0', 1.1, 0, 0, 0, { always: true, strength: 0.5 })
    for (const [x, z, s] of [[-1.1, 0.42, 0.1], [-0.4, 0.45, 0.08], [0.5, 0.5, 0.11], [1.0, -0.36, 0.09], [0.1, -0.45, 0.08]]) kit.ball(site, '#8b8983', s, x, h(x, z), z, s * 0.8)
    const chops = [0.9, 1.6, 2.3, 3.0, 3.7], where = (t: number) => lerp(1.15, -0.35, part(t, 0.5, 4))
    act('jutulhogget', site, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('38:1 41:1 38:1 43:1', { bpm: 150, voice: 'wood', vol: 0.16 })], ...chops.map((s): Cue => [s + 0.12, () => { sound.note(33, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.hiss({ from: 900, to: 200, dur: 0.25, vol: 0.2 }); sparks.burst(V(gx + where(s) - 0.35, 0.75, gz), { n: 22, colors: ['#8b8983', '#6f6d69', '#b6b2a8'], up: 2, speed: 1.3 }) }]), [4.7, () => sound.note(45, { voice: 'brass', dur: 0.6, vol: 0.14 })], [6.1, () => sound.tune('67:.5 66:.5 65:.5 64:1', { bpm: 200, voice: 'wood', vol: 0.12 })], [8.3, () => sound.hiss({ from: 200, to: 1100, dur: 2.4, vol: 0.26 })]],
      play(t) {
        // One of them digs for the river. The one who has it coughs politely. Then come the geologists' few days.
        cast.visible = t > 0; show(moon, hold(t, 0.1, 0.8, 7.4, 8)); moon.position.set(-1.3 + 0.12 * t, 2.7, -0.9)
        const x = where(t), out = hold(t, 0.05, 0.5, 7.1, 7.9); show(thief.g, out, 0.72); thief.g.position.set(x + 1.1 * ramp(t, 6.1, 7.8), h(x + 1.1 * ramp(t, 6.1, 7.8), 0) - 0.05, 0); thief.g.rotation.y = lerp(-Math.PI / 2, Math.PI / 2, ramp(t, 5.9, 6.4))
        let swing = -0.6; for (const s of chops) swing += -1.9 * hop(t, s - 0.45, s + 0.05) + 0.5 * hop(t, s, s + 0.3)
        const caught = ramp(t, 4.7, 5); thief.armR.rotation.x = lerp(swing, 0.75, caught); thief.armL.rotation.x = lerp(swing * 0.8, 0.4, caught); thief.head.rotation.x = 0.3 * hold(t, 5.1, 5.4, 6, 6.2); thief.g.position.y += 0.06 * Math.abs(Math.sin(t * 9)) * hold(t, 6.2, 6.4, 7.4, 7.8)
        show(owner.g, hold(t, 4.1, 4.6, 7.4, 8.1), 0.78); owner.g.position.set(-1.45, h(-1.45, 0.1) - 0.05, 0.1); owner.g.rotation.y = Math.PI / 2; owner.armL.rotation.z = -0.75; owner.armR.rotation.x = -1.4 * hold(t, 4.9, 5.2, 6.4, 6.8) + 0.25 * Math.sin(t * 13) * hold(t, 5.2, 5.3, 6.2, 6.4); owner.head.rotation.y = 0.12 * Math.sin(t * 6) * hold(t, 4.8, 5, 6.6, 7)
        wave.forEach((w, i) => { const k = part(t, 8.2 + i * 0.17, 9.8 + i * 0.17), u = lerp(-1.6, 1.75, k); w.visible = k > 0 && k < 1; w.position.set(u, Math.max(0.3, h(u, 0)) + 0.1 + 0.09 * Math.sin(t * 11 + i), 0.16 * Math.sin((gx + u) * 2.4) + 0.1 * (dice(i) - 0.5)); w.scale.setScalar(Math.max(0.01, 1.35 * Math.sin(k * Math.PI) ** 0.4)) })
      },
      focus: 0.095, look: [-0.1, 0.75, 0], walk: [[0, 8, 42]], photo: 5.3,
    })
  }

  // ---------- the big elk, and the other one ----------
  {
    const s = at.elk, site = kit.live(root, s.x, s.y, s.z), steel = new T.MeshStandardMaterial({ color: '#d5dfe6', roughness: 0.18, metalness: 0.35 }), shade = new T.MeshStandardMaterial({ color: '#aebcc8', roughness: 0.2, metalness: 0.4 })
    kit.disk(site, '#8b8f8c', 0.62, 0.1, 0, -0.05, 0, 0.5, 9); const giant = elk(kit, site, { size: 1.15, coat: steel, dark: shade, leg: shade, antler: steel }); giant.g.position.set(-0.02, 0.05, 0); giant.g.rotation.y = -0.55; giant.head.rotation.z = 0.12
    const cast = kit.live(site), mac = elk(kit, cast, { size: 1.08, coat: '#8a6a50', dark: '#6f5340', leg: '#7c6350', antler: '#c9b592' }), isle = kit.live(cast), maple = kit.live(cast), folk = [doll(kit, cast, '#2f4a6e'), doll(kit, cast, '#c8372d', { hair: '#d9b05a' })], arms = folk.map((f, i) => limb(kit, f, ['#2f4a6e', '#c8372d'][i], i ? 1 : -1))
    kit.disk(isle, '#c9b26a', 0.6, 0.2, 0, -0.16, 0, 0.55, 12); kit.rod(maple, '#f2efe8', [0, 0, 0], [0, 1.2, 0], 0.016); kit.box(maple, '#ffffff', 0.5, 0.3, 0.014, 0.26, 0.86, 0); for (const x of [0.07, 0.45]) kit.box(maple, '#d8202a', 0.13, 0.3, 0.02, x, 0.86, 0); kit.cut(maple, '#d8202a', [[0, -0.1], [0.03, -0.03], [0.1, -0.02], [0.07, 0.03], [0.04, 0.04], [0, 0.11], [-0.04, 0.04], [-0.07, 0.03], [-0.1, -0.02], [-0.03, -0.03]], 0.024, 0.26, 1.01, 0)
    act('bigelk', site, {
      seconds: 11,
      cues: [[0.3, () => sound.note(48, { voice: 'brass', dur: 0.7, vol: 0.12 })], [1.6, () => { sound.note(50, { voice: 'brass', dur: 0.7, vol: 0.12 }); sound.hiss({ from: 300, to: 900, dur: 0.6, vol: 0.12 }) }], [3.7, () => sound.glide(200, 720, { dur: 1.2, vol: 0.08 })], [5, () => { sound.tune('72:.5 76:.5 79:1', { bpm: 220, voice: 'brass', vol: 0.09 }); sparks.burst(V(s.x + 1.75, s.y + 2, s.z + 0.3), { n: 40, colors: ['#d8202a', '#ffffff'], up: 1.6, speed: 1.2 }) }], [7.6, () => sound.tune('60 64 67 72', { bpm: 260, voice: 'glass', vol: 0.12 })]],
      play(t) {
        // The rival arrives, is a little too short, goes away for antlers, and wins. Then the mayors shake hands.
        cast.visible = t > 0; const up = pop(part(t, 1.2, 1.9)) * (1 - ramp(t, 9.9, 10.6)), x = 1.75, z = 0.35, grow = pop(part(t, 3.7, 4.7))
        mac.g.visible = isle.visible = maple.visible = up > 0.01; isle.position.set(x, 0, z); isle.scale.setScalar(Math.max(0.01, up)); mac.g.position.set(x, 0.05, z); mac.g.scale.setScalar(1.08 * Math.max(0.01, up)); mac.g.rotation.y = Math.PI + 0.5; mac.antlers.scale.setScalar(lerp(0.62, 1.45, grow)); mac.head.rotation.z = 0.1 + 0.18 * hold(t, 2.2, 2.6, 3.3, 3.6) + 0.15 * grow; maple.position.set(x + 0.55, 0, z - 0.3); maple.scale.setScalar(Math.max(0.01, up)); maple.rotation.y = 0.1 * Math.sin(t * 3)
        giant.head.rotation.z = 0.12 - 0.2 * ramp(t, 4.7, 5.3) * (1 - ramp(t, 9.8, 10.5))
        folk.forEach((f, i) => { const k = ramp(t, 5.6 + i * 0.2, 7.2); show(f, hold(t, 5.4, 5.8, 9.7, 10.2), 0.82); f.position.set(lerp(i ? 1.7 : 0.15, i ? 1.06 : 0.78, k), 0.03 + 0.03 * Math.abs(Math.sin(t * 9)) * (1 - ramp(t, 7, 7.3)), 0.95); face(f, i ? -1 : 1, 0.35); arms[i].rotation.x = -1.35 * ramp(t, 7.1, 7.4) + 0.3 * Math.sin(t * 14) * hold(t, 7.4, 7.6, 9.3, 9.6) })
      },
      focus: 0.11, look: [0.8, 0.75, 0.2], walk: [[0, -6, 26]], photo: 5.4,
    })
  }

  // ---------- the railway, and who it belongs to ----------
  {
    // The point of the line nearest to the station.
    const long = line.getLength(), u0 = nearest(line, V(at.stop.x, 0, at.stop.z)), p0 = line.getPointAt(u0), way = line.getTangentAt(u0), D = u0 * long
    const site = kit.live(root, p0.x, height(p0.x, p0.z) + 0.05, p0.z); site.rotation.y = Math.atan2(-way.z, way.x) // +x is along the rails, going north
    kit.box(site, '#b9b2a6', 1.5, 0.08, 0.26, -0.55, -0.02, 0.3); kit.house(site, '#d9a441', -0.75, 0.62, { w: 0.42, d: 0.75, h: 0.36, turn: Math.PI / 2, roof: '#5b5f66', trim: '#8a3f2f' }); kit.house(site, '#d9a441', -0.1, 0.66, { w: 0.28, d: 0.34, h: 0.24, roof: '#5b5f66', trim: '#8a3f2f', chimney: false }); kit.lamp(site, 0.18, 0.4, 0, 0.5)
    const cars = [0, 1, 2].map((i) => { const c = kit.live(root); kit.box(c, '#c8372d', 0.5, 0.22, 0.2, 0, 0.05, 0); kit.box(c, '#f2ead8', 0.505, 0.035, 0.205, 0, 0.08, 0); kit.box(c, kit.window, 0.42, 0.07, 0.208, 0, 0.16, 0); kit.box(c, '#4d5260', 0.48, 0.025, 0.17, 0, 0.27, 0); if (!i) { kit.box(c, '#33405a', 0.02, 0.08, 0.15, 0.25, 0.15, 0); kit.box(c, kit.lit('#fff2b8'), 0.02, 0.035, 0.12, 0.255, 0.08, 0) } return c })
    const beast = elk(kit, site, { size: 0.68 }), guard = doll(kit, site, '#26324a', { hat: '#26324a' }), wag = limb(kit, guard, '#26324a', 1), flag = kit.live(wag, 0.02, -0.17, 0), puff = [0, 1, 2].map(() => { const q = kit.live(site); kit.ball(q, '#6d6f76', 0.1); return q }); kit.rod(flag, '#6b4a35', [0, 0, 0], [0, -0.22, 0], 0.01); kit.box(flag, '#d8202a', 0.14, 0.11, 0.01, 0.07, -0.24, 0)
    const STOP = D - 0.45, away = V(0.9, -0.02, 0.62)
    act('rorosline', site, {
      seconds: 13,
      cues: [[0.3, () => sound.glide(70, 100, { dur: 2, type: 'sawtooth', vol: 0.05 })], [2.3, () => { for (const d of [0, 0.35]) { sound.note(67, { voice: 'brass', dur: 0.25, vol: 0.1, delay: d }); sound.note(71, { voice: 'brass', dur: 0.25, vol: 0.08, delay: d }) } }], [2.8, () => sound.glide(1300, 700, { dur: 0.8, type: 'sawtooth', vol: 0.03 })], [5.4, () => sound.note(41, { voice: 'brass', dur: 0.9, vol: 0.1 })], [7.4, () => { sound.note(67, { voice: 'brass', dur: 0.2, vol: 0.1 }) }], [10, () => sound.glide(70, 140, { dur: 2.4, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        // The 14.02 is held up. The reason has antlers, and is thinking.
        const on = t > 0; cars.forEach((c) => (c.visible = on)); hush(on && t < 12.9); if (on) { const d = STOP - 3.4 * (1 - ramp(t, 0, 3.4) ** 0.8) + 4.2 * ramp(t, 10, 12.8) ** 1.4; run(cars, line, d); const k = hold(t, 0.02, 0.5, 12.2, 12.8); cars.forEach((c) => c.scale.setScalar(Math.max(0.01, k))) }
        const onto = ramp(t, 0.8, 2.3), off = ramp(t, 8.4, 9.9); const gone = ramp(t, 11.6, 12); beast.g.position.set(lerp(lerp(away.x, 0.42, onto), 0.8, off), away.y, lerp(lerp(away.z, 0.02, onto), -0.6, off)); if (gone === 1) beast.g.position.copy(away)
        beast.g.scale.setScalar(0.68 * Math.max(0.01, 1 - hold(t, 11.6, 12, 12.1, 12.7))); beast.g.rotation.y = gone === 1 ? 2.24 : lerp(lerp(2.24, 1.7, ramp(t, 1.9, 2.4)), 1.05, ramp(t, 8, 8.6)); beast.head.rotation.y = 0.9 * hold(t, 2.5, 3, 5.6, 6) + 0.7 * hold(t, 7, 7.3, 8, 8.4)
        const step = (on ? 1 : 0) * (hold(t, 0.8, 1, 2.2, 2.4) + hold(t, 8.4, 8.6, 9.7, 9.9)); beast.walk(t * 8, 0.5 * step)
        beast.head.rotation.z = 0.05 - 0.75 * hold(t, 3.8, 4.3, 5, 5.4) - 0.6 * hold(t, 6, 6.4, 7.2, 7.5) + (t > 2.5 && t < 8 ? 0.05 * Math.sin(t * 9) : 0)
        show(guard, hold(t, 3.8, 4.1, 9.3, 9.7), 0.8); guard.position.set(lerp(-0.7, -0.12, ramp(t, 4, 5.2)), 0.03, 0.24); face(guard, 1, -0.15); wag.rotation.x = -1.5 + 0.5 * Math.sin(t * 11) * hold(t, 5, 5.2, 8.6, 9); flag.rotation.x = 1.5
        puff.forEach((q, i) => { const k = (t * 1.1 + i / 3) % 1; show(q, on && t > 10 && t < 12.4 ? 1 - k : 0, 1); q.position.set(-0.5 + 3 * ramp(t, 10, 12.8) ** 1.4 - k * 0.4, 0.4 + k * 0.6, 0) })
      },
      focus: 0.09, look: [0.05, 0.35, 0.1], photo: 6.6,
    })
  }

  // ---------- two sisters, two churches ----------
  {
    const s = at.sisters, site = kit.live(root, s.x, s.y, s.z), big = church(kit, site, 0.12, -0.52, 1.05, 0.72), small = church(kit, site, 0.12, 0.5, 0.85, 0.55)
    kit.area(site, '#b8c06a', [[-1.05, -1], [0.95, -1.05], [1.1, 0], [0.9, 1.05], [-0.95, 1]], { y: -0.02, h: 0.035 }); for (let i = 0; i < 12; i++) kit.box(site, '#a9a59b', 0.05, 0.1, 0.025, -0.35 + 0.18 * (i % 6), 0, i < 6 ? -0.04 : 0.06); kit.tree(site, 0.85, -0.9, 0.7, 0, '#e0b03c'); kit.tree(site, 0.9, 0.86, 0.6, 0, '#d99a34')
    const cast = kit.live(site), sisters = [['#7a2f4a', '#e9dcc0'], ['#2f5a7a', '#e9dcc0']].map(([c, scarf]) => doll(kit, cast, c, { skirt: c, scarf })), rings = [big, small].map((_, i) => { const q = kit.live(cast, 0.18, [0.95, 0.74][i], [-0.52, 0.5][i]); for (const r of [0.2, 0.32]) { const m = kit.ring(q, kit.lit(i ? '#9fd0e8' : '#f0b45c'), r, 0.014); m.rotation.x = Math.PI / 2 } return q })
    const doors = [[-0.46, -0.52], [-0.36, 0.5]], bells: Cue[] = [4.4, 5.2, 6.0].flatMap((q, i): Cue[] => [[q, () => sound.note(57 + i, { voice: 'glass', dur: 1.2, vol: 0.2 })], [q + 0.4, () => sound.note(62 + i, { voice: 'glass', dur: 1, vol: 0.22 })]])
    act('sisterchurch', site, {
      seconds: 12,
      cues: [[0.6, () => sound.tune('76:.5 77:.5 r:.5 74:.5 73:.5', { bpm: 280, voice: 'wood', vol: 0.12 })], ...bells, [7.6, () => { sound.note(57, { voice: 'glass', dur: 2, vol: 0.18 }); sound.note(64, { voice: 'glass', dur: 2, vol: 0.18 }) }], [8.6, () => { sound.note(57, { voice: 'glass', dur: 2, vol: 0.18 }); sound.note(61, { voice: 'glass', dur: 2, vol: 0.16 }); sound.note(64, { voice: 'glass', dur: 2, vol: 0.16 }) }]],
      play(t) {
        // They turn their backs, each goes to her own church, and the bells carry on the quarrel. In the end the bells agree first.
        cast.visible = t > 0
        sisters.forEach((d, i) => {
          const g = i ? 1 : -1, go = ramp(t, 2, 3.7), back = ramp(t, 8.6, 10), [dx, dz] = doors[i], k = go * (1 - back * 0.55); show(d, t < 3.8 ? hold(t, 0.05, 0.4, 3.5, 3.8) : hold(t, 8.3, 8.6, 11.4, 11.8), 0.8)
          d.position.set(lerp(-0.86, dx - 0.04, k), 0.02 + 0.05 * Math.abs(Math.sin(t * 16)) * hold(t, 0.5, 0.6, 1.4, 1.6) + 0.02 * Math.abs(Math.sin(t * 10)) * hold(t, 2, 2.2, 3.5, 3.7), lerp(g * 0.13, dz, k))
          d.rotation.y = t < 1.3 ? (i ? Math.PI : 0) : t < 2 ? (i ? 0 : Math.PI) : t < 8.4 ? lerp(i ? 0 : Math.PI, Math.PI / 2, ramp(t, 2.6, 3.4)) : (i ? Math.PI : 0) - (i ? 0.5 : -0.5) * (1 - back); d.rotation.x = -0.12 * hold(t, 1.3, 1.5, 3, 3.4)
          ;[big, small][i].door.rotation.y = 1.7 * (hold(t, 2.9, 3.3, 3.8, 4.1) + hold(t, 8, 8.3, 10.8, 11.3))
        })
        rings.forEach((q, i) => { let k = 0; for (const [at] of bells.filter((_, n) => n % 2 === i)) k = Math.max(k, t > at && t < at + 0.7 ? (t - at) / 0.7 : 0); for (const at of [7.6, 8.6]) if (t > at && t < at + 0.9) k = (t - at) / 0.9; show(q, k ? 0.4 + 1.5 * k : 0) })
      },
      focus: 0.095, look: [-0.25, 0.4, 0], walk: [[0, -42, 30]], photo: 1.7,
    })
  }

  // ---------- three hundred years on watch ----------
  {
    const s = at.fort, site = kit.live(root, s.x, s.y + 0.12, s.z), walls = kit.group(site); walls.scale.setScalar(0.72); fortress(kit, walls); kit.ball(site, '#8fae5c', 1.05, 0, -0.36, 0, 0.34)
    const Y = 0.21, guard = doll(kit, site, '#2f5a9e', { hat: '#26222b', tall: true, trousers: '#f2ead8' }), arm = limb(kit, guard, '#2f5a9e', 1), glass = kit.live(arm, 0.02, -0.18, 0), beard = kit.live(guard, 0, 0.4, 0.07); guard.scale.setScalar(0.95); kit.rod(glass, '#d9a83e', [0, 0.06, 0], [0, -0.17, 0], 0.024); kit.lathe(beard, '#efece4', [[0, -0.6], [0.05, -0.4], [0.075, 0], [0, 0.02]], 0, 0, 0, 8)
    kit.box(site, '#4a4650', 0.3, 0.05, 0.05, 0.18, Y + 0.05, 0.62).rotation.y = -1.2
    const years = ['1682', '1750', '1814', '1905', '2005'].map((y) => { const g = kit.live(site, -0.42, Y + 0.02, 0.6); kit.rod(g, '#6b4a35', [0, 0, -0.02], [0, 0.42, -0.02], 0.02); kit.box(g, '#6b4a35', 0.54, 0.24, 0.03, 0, 0.32, -0.02); kit.sign(g, y, 0.2, 0, 0.44, 0.0); return g }), swedes = ['#f4cf3a', '#2f66b0', '#f4cf3a'].map((c, i) => { const d = doll(kit, site, c, { trousers: '#2f66b0', hair: '#e3c266' }); if (i < 2) { kit.box(d, '#22242e', 0.1, 0.07, 0.05, 0, 0.27, 0.1) } else { kit.cone(d, '#d9a45c', 0.03, 0.1, 0.1, 0.22, 0.12, 6).rotation.x = Math.PI; kit.ball(d, '#ffd9e2', 0.045, 0.1, 0.25, 0.12) } return d })
    const when = [0, 1.5, 2.9, 4.3, 5.7]
    act('kongsvinger', site, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('60:1 60:.5 60:.5 64:1 60:1', { bpm: 210, voice: 'wood', vol: 0.12 })], ...when.slice(1).map((q): Cue => [q, () => { sound.note(79, { voice: 'wood', dur: 0.1, vol: 0.12 }); sound.note(72, { voice: 'wood', dur: 0.1, vol: 0.1, delay: 0.12 }) }]), [7.4, () => sound.tune('67:.5 71:.5 74:1', { bpm: 240, voice: 'glass', vol: 0.12 })], [9, () => { sound.hiss({ from: 5000, to: 3500, dur: 0.06, vol: 0.12 }); sparks.burst(V(s.x + 0.3, s.y + 0.8, s.z + 1.2), { n: 8, colors: ['#ffffff'], up: 0.6, speed: 0.6 }) }]],
      play(t) {
        // He looks out. His beard has time to grow. When the Swedes come at last, they want a photo.
        const on = t > 0, meet = ramp(t, 7.6, 8.2); years.forEach((y, i) => { const a = when[i], b = when[i + 1] ?? 11.4; show(y, on ? pop(part(t, a, a + 0.25)) * (t < b ? 1 : 0) * (1 - ramp(t, 11.2, 11.6)) : 0) })
        guard.position.set(0.12 + 0.02 * boing(t, 6.9, 14, 3), Y + 0.12 * hop(t, 7, 7.3), 0.56); guard.rotation.y = 0.75 * Math.sin(t * 0.9) * (1 - ramp(t, 6.3, 6.9)) + 0.12 * ramp(t, 6.3, 6.9) * (1 - ramp(t, 11, 11.8)); arm.rotation.x = lerp(-1.75, lerp(-0.1, -2.7, meet), ramp(t, 6.9, 7.3)); if (t > 11) arm.rotation.x = lerp(-2.7, -1.75, ramp(t, 11, 11.8)); glass.visible = t < 7 || t > 11.7
        const g = ramp(t, 1.4, 6.6) * (1 - ramp(t, 11, 11.7)); show(beard, g); beard.scale.set(Math.max(0.01, g), Math.max(0.01, g), Math.max(0.01, g)); beard.rotation.x = -0.18
        swedes.forEach((d, i) => { const k = ramp(t, 5.6 + i * 0.3, 7.8 + i * 0.2); show(d, hold(t, 5.5 + i * 0.3, 5.9 + i * 0.3, 11, 11.5), i === 2 ? 0.66 : 0.85); const z = lerp(2.0, 1.12, k), x = lerp(1.0, 0.02 + i * 0.3, k); d.position.set(x, Math.max(-0.2, height(s.x + x, s.z + z) - s.y - 0.1) + 0.04 * Math.abs(Math.sin(t * 9 + i)) * (1 - ramp(t, 8, 8.2)) + (t > 9.1 ? 0.08 * Math.abs(Math.sin(t * 7 + i)) : 0), z); d.rotation.y = lerp(-2.4, Math.PI, k) })
      },
      focus: 0.085, look: [0.05, 0.42, 0.6], walk: [[0, -28, 30]], photo: 9,
    })
  }

  // ---------- Trysil ----------
  {
    const [hx, hz] = hill, y0 = height(hx, hz + 1.4) - 0.12, site = kit.live(root, hx, y0, hz), R = 1.65, top = 1.5
    const h = kit.hill(site, 0, 0, R, top, { colors: ['#5f874a', '#6b8f4c', '#8f9850', '#b08a4e', '#a98a68'], peak: 1, rough: 0.05, seed: 4 })
    const strip = (x0: number, x1: number, w: number, a: number, b: number) => { // a ski run down the front
      const n = 16, pos: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) { const k = i / n, z = lerp(a, b, k), x = lerp(x0, x1, k) + 0.07 * Math.sin(k * 7); for (const s of [-1, 1]) pos.push(x + s * w * (0.7 + 0.5 * k), h(x + s * w, z) + 0.025, z); if (i < n) { const q = i * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) } }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); kit.mesh(site, g, '#fbfdfe'); return (k: number, side = 0) => { const z = lerp(a, b, k), x = lerp(x0, x1, k) + 0.07 * Math.sin(k * 7) + side; return V(x, h(x, z) + 0.05, z) }
    }
    const main = strip(0.0, 0.15, 0.17, -0.1, 1.6); strip(-0.1, -0.85, 0.075, 0.12, 1.2); strip(0.12, 1.05, 0.075, 0.12, 1.1)
    for (let i = 0; i < 46; i++) { const a = dice(i, 41) * TAU, d = 0.75 + 0.8 * dice(i, 42), x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 0 && (Math.abs(x - 0.12) < 0.42 || Math.abs(x + 0.02 + z * 0.7) < 0.2 || Math.abs(x - 0.02 - z * 0.92) < 0.2)) continue; kit.spruce(site, x, z, 0.34 + 0.12 * dice(i, 43), h(x, z) - 0.02, { color: '#2a5641' }) }
    for (const [x, z, c] of [[-0.5, 1.62, '#8a5a3a'], [0.72, 1.58, '#5a4236'], [-0.86, 1.4, '#a8402f']] as const) kit.house(site, c, x, z, { w: 0.24, d: 0.3, h: 0.17, y: h(x, z) - 0.02, roof: '#eef3f5', chimney: false })
    const mast = [0.95, 0.55, 0.15].map((k) => { const p = V(-0.42, 0, 0.1 + 1.25 * k); kit.rod(site, '#5b6270', [p.x, h(p.x, p.z), p.z], [p.x, h(p.x, p.z) + 0.3, p.z], 0.014); return V(p.x, h(p.x, p.z) + 0.3, p.z) }); for (let i = 1; i < 3; i++) kit.rod(site, '#2b2a31', mast[i - 1].toArray(), mast[i].toArray(), 0.006)
    const cast = kit.live(site), old = ['#6a7a4a', '#8a4a3a'].map((c, i) => { const s = skier(kit, cast, c, { old: true, hat: ['#4a3a30', '#c8372d'][i], skis: '#a8784a' }), pole = kit.live(s.top, 0.03, 0.05, 0.12); kit.rod(pole, '#8a6040', [0.18, 0.2, -0.05], [-0.42, -0.24, 0.04], 0.014); s.armR.rotation.z = 0.5; s.armL.rotation.z = 0.6; return s }), now = ['#2fa0d8', '#f0b429', '#e2453a', '#7a4ab8', '#3fae6a'].map((c) => skier(kit, cast, c, { hat: '#22242e' })), gate = kit.live(cast), crowd = ['#7a2f4a', '#4a5a7a', '#6a5a3a', '#3f6a4a'].map((c, i) => doll(kit, cast, c, { hat: i % 2 ? '#26222b' : undefined, scarf: i % 2 ? undefined : '#e9dcc0', skirt: i % 2 ? undefined : c }))
    for (const s of [-1, 1]) kit.rod(gate, '#8a6040', [s * 0.42, 0, 0], [s * 0.42, 0.62, 0], 0.018); kit.box(gate, '#a8402f', 0.86, 0.2, 0.02, 0, 0.5, 0); kit.sign(gate, '1862', 0.17, 0, 0.6, 0.015, { bg: '#fff6df' })
    const place = (s: ReturnType<typeof skier>, k: number, side: number, size: number) => { const a = main(k, side), b = main(Math.min(1, k + 0.02), side), c = main(Math.max(0, k - 0.02), side), d = b.sub(c); s.g.position.copy(a); s.g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y / d.length()), 'YXZ'); s.g.scale.setScalar(Math.max(0.01, size)) }
    act('trysil', site, {
      seconds: 11,
      cues: [[0.3, () => sound.tune('67 67 67 72:2', { bpm: 260, voice: 'brass', vol: 0.09 })], [0.9, () => sound.hiss({ from: 900, to: 2600, dur: 3.6, vol: 0.12 })], [3.2, () => sound.note(48, { voice: 'wood', dur: 0.3, vol: 0.2 })], [4.6, () => { sound.hiss({ from: 700, to: 2600, dur: 0.9, vol: 0.18 }); sound.tune('72:.5 76:.5 79:1', { bpm: 230, voice: 'brass', vol: 0.09 }) }], [6.2, () => sound.hiss({ from: 1200, to: 3200, dur: 3.2, vol: 0.12 })]],
      play(t) {
        // The first race: one pole each, and a good deal of it spent sitting down. Then everybody else.
        cast.visible = t > 0; const foot = main(0.97), out = 1 - ramp(t, 10, 10.6); show(gate, pop(part(t, 0.05, 0.4)) * (1 - ramp(t, 6, 6.5))); gate.position.copy(foot).setY(foot.y - 0.08)
        old.forEach((s, i) => { const k = 0.97 * part(t, 0.9 + i * 0.1, [4.7, 5.5][i]) ** 1.35, fall = i ? hold(t, 3.1, 3.3, 3.9, 4.3) : 0; place(s, k, (i ? 0.1 : -0.1) + 0.05 * Math.sin(k * 14 + i * 2), hold(t, 0.1, 0.5, 6, 6.5) * 0.62); s.body.rotation.z = 0.5 * fall; s.body.position.y = -0.08 * fall; s.top.rotation.z = -0.35 + 0.75 * hold(t, 0.8, 1.2, 4.6, 5) * (i ? 1 : 0.5); s.g.visible = t < 6.5 })
        now.forEach((s, i) => { const k = part(t, 6 + i * 0.45, 8.4 + i * 0.42); place(s, k * 0.99, 0.17 * Math.sin(k * 20 + i * 1.7), 0.55 * hold(k, 0.001, 0.05, 0.9, 1)); s.g.rotation.y += 0.65 * Math.cos(k * 20 + i * 1.7); s.top.rotation.z = -0.6; s.g.visible = k > 0 && k < 1 })
        crowd.forEach((d, i) => { show(d, out * ramp(t, 0.1 + i * 0.1, 0.5 + i * 0.1), 0.62); const x = foot.x + [-0.72, -0.55, 0.58, 0.76][i]; d.position.set(x, h(x, foot.z) + 0.02 + 0.07 * Math.abs(Math.sin(t * 8 + i * 2)) * hold(t, 4, 4.4, 5.8, 6.2), foot.z - 0.04); face(d, foot.x - x, -0.9) })
      },
      focus: 0.11, look: [0.1, 0.7, 0.8], photo: 4.4,
    })
  }
}
/** Where on the line, 0 to 1 by length, a point lies. */
function nearest(line: T.CatmullRomCurve3, p: T.Vector3) { let best = 0, d = 99; for (let i = 0; i <= 600; i++) { const q = line.getPointAt(i / 600), e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; best = i / 600 } } return best }
