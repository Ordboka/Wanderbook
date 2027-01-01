// What is new round the southern half of the lake: Gjøvik with its station, glass and hooks, Toten, Helgøya, and trains and opera in Hamar.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3, PersonLook } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import * as vehicles from '@/locations/norway/vehicles'
import { SHIRT, home, stripes } from '../../home'
import type place from './location'
import { NEAR, land as ground } from './region'
import { strip, way as lay, type Way } from './ways'

type World = World3D<keyof typeof place.secrets>
interface Tools {
  puff(at: T.Vector3 | P3, look: Parameters<World['sparks']['burst']>[1]): void
  folk(p: T.Object3D, x: number, y: number, z: number, coat: string, size?: number, turn?: number): T.Group
  line: Way
  homeAt(c: string, x: number, z: number, o: { w: number; d: number; h: number; turn?: number }): unknown
}

export function south({ kit, sound, secret, act, every }: World, root: T.Object3D, { puff, folk, homeAt, line }: Tools) {
  const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
  const snow = '#eaf1f8', brick = '#a5523c', steel = '#4b5260'

  const from = (g: T.Object3D, x: number, y: number, z: number): P3 => [g.position.x + x, g.position.y + y, g.position.z + z]
  const track = (p: T.Object3D, len: number, z: number) => { for (let i = 0; i < Math.round(len / 0.2); i++) kit.box(p, '#6d5a4c', 0.08, 0.025, 0.36, -len / 2 + 0.1 + i * 0.2, 0, z); for (const s of [-1, 1]) kit.box(p, steel, len, 0.03, 0.025, 0, 0.025, z + s * 0.1) }

  // ---------- Hamar: the railway museum ----------
  {
    const yard = kit.live(root, 29.2, 0.34, -7.9)
    kit.box(yard, '#cfdbe4', 4.3, 0.02, 1.7, 0, -0.01, 0.05); track(yard, 4.2, 0.45); track(yard, 4.2, -0.2)
    // Kløften station from 1854, the oldest in the country.
    kit.house(yard, '#e4b04a', -1.15, -0.95, { w: 0.62, d: 1.1, h: 0.5, roof: snow, turn: Math.PI / 2 }); kit.sign(yard, 'JERNBANEMUSEET', 0.17, 0.75, 0.72, -0.72, { bg: '#7a2f28', ink: '#fff6df' }); for (const x of [0.1, 1.4]) kit.rod(yard, '#33394a', [x, 0, -0.74], [x, 0.72, -0.74], 0.018)
    /** A steam engine that points along -x. */
    const engine = (z: number, x: number, k: number, coat: string, wheels: number, r: number) => {
      const g = kit.live(yard, x, 0.05, z), len = 1.15; g.scale.setScalar(k)
      kit.rod(g, coat, [-len / 2, 0.34, 0], [0.32, 0.34, 0], 0.15); kit.rod(g, '#5b6470', [-len / 2 - 0.02, 0.34, 0], [-len / 2 + 0.03, 0.34, 0], 0.135); kit.box(g, '#8f2a22', len + 0.35, 0.06, 0.24, 0, 0.14, 0)
      kit.box(g, coat, 0.32, 0.42, 0.34, 0.42, 0.2, 0); kit.box(g, kit.window, 0.16, 0.13, 0.35, 0.42, 0.42, 0); kit.box(g, '#22242e', 0.42, 0.04, 0.4, 0.42, 0.62, 0)
      kit.disk(g, '#22242e', 0.055, 0.2, -0.42, 0.46, 0, 0.075, 10); kit.ball(g, '#e2b04a', 0.07, -0.08, 0.5, 0, 0.09); kit.ball(g, kit.lit('#fff0c4'), 0.045, -len / 2 - 0.03, 0.44, 0)
      const spin = Array.from({ length: wheels }, (_, i) => { const w = kit.live(g, -0.4 + i * (0.8 / (wheels - 1)), r, 0); for (const s of [-1, 1]) { kit.rod(w, '#c8372d', [0, 0, s * 0.13], [0, 0, s * 0.165], r); kit.box(w, '#fff6df', r * 1.7, 0.018, 0.012, 0, -0.009, s * 0.17); kit.box(w, '#fff6df', 0.018, r * 1.7, 0.012, 0, -r * 0.85, s * 0.17) } return w })
      return Object.assign(g, { spin, r: r * k, x })
    }
    const giant = engine(0.45, 0.35, 1.45, '#23262f', 4, 0.12), old = engine(-0.2, 0.9, 0.8, '#3f7f5a', 3, 0.12)
    const tender = kit.live(yard, 1.65, 0.05, 0.45); kit.box(tender, '#23262f', 0.62, 0.4, 0.42, 0, 0.12, 0); kit.box(tender, '#15161b', 0.5, 0.06, 0.32, 0, 0.5, 0); for (const x of [-0.18, 0.18]) for (const s of [-1, 1]) kit.rod(tender, '#c8372d', [x, 0.1, s * 0.17], [x, 0.1, s * 0.22], 0.1)
    const chief = kit.person(yard, -1.75, 0, 0.98, { coat: '#22376b', trousers: '#22263a', hair: '#dcd8d2', size: 1.35, turn: 1.1 }); const cap = (p: T.Object3D) => { kit.disk(p, '#c8372d', 0.1, 0.05, 0, 0.12, 0, 0.095, 12); kit.box(p, '#22242e', 0.12, 0.012, 0.07, 0, 0.115, 0.09) }; cap(chief.head)
    const flag = kit.live(chief.armR, 0.03, -0.15, 0); kit.rod(flag, '#c98f4e', [0, 0, 0], [0, -0.26, 0], 0.012); kit.box(flag, '#3f9d6a', 0.02, 0.13, 0.2, 0, -0.27, 0.1)
    // Thirty station masters, in five rows.
    const masters = Array.from({ length: 5 }, (_, k) => { const g = kit.live(yard); for (let i = 0; i < 6; i++) { const x = -1.2 + i * 0.42 + k * 0.06, z = 1.02 + k * 0.17; kit.cone(g, '#22376b', 0.085, 0.27, x, 0, z, 7); kit.ball(g, '#f0c09a', 0.055, x, 0.31, z); kit.disk(g, '#c8372d', 0.058, 0.035, x, 0.34, z, 0.055, 8) } return g })
    const clouds = Array.from({ length: 9 }, () => { const g = kit.live(yard); kit.ball(g, '#ffffff', 0.17); return g })
    const chuff = () => sound.hiss({ from: 700, to: 260, dur: 0.22, vol: 0.13 }), whistle = (f: number, dur: number) => { sound.glide(f, f * 1.03, { dur, type: 'triangle', vol: 0.09 }); sound.glide(f * 1.26, f * 1.3, { dur, type: 'triangle', vol: 0.06 }) }
    act('railmuseum', yard, {
      seconds: 10,
      cues: [...[0, 1, 2, 3, 4].map((i): [number, () => void] => [0.3 + i * 0.25, () => sound.note(64 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.13 })]), [2.1, () => sound.glide(2100, 2300, { dur: 0.4, vol: 0.06 })], [2.7, () => whistle(330, 1)], ...[3.5, 4, 4.4, 4.75, 5.05, 5.35, 5.7, 6.1].map((s): [number, () => void] => [s, chuff]), [6.6, () => whistle(880, 0.35)], ...[7.7, 8.1, 8.5].map((s): [number, () => void] => [s, chuff])],
      play(t) {
        masters.forEach((g, k) => { const up = pop(part(t, 0.3 + k * 0.25, 0.7 + k * 0.25)) * (1 - ramp(t, 9.3, 9.7)); g.visible = up > 0.01; g.scale.set(1, Math.max(0.01, up), 1); g.position.y = 0.09 * Math.abs(Math.sin(t * 7 + k)) * hold(t, 6.2, 6.5, 8.6, 9) })
        const out = hold(t, 3.4, 5.9, 7.4, 9.2), go = -0.85 * out
        giant.position.x = giant.x + go; tender.position.x = 1.65 + go; giant.spin.forEach((w) => (w.rotation.z = -go / giant.r))
        const small = -0.6 * hold(t, 6.7, 7.5, 8, 9); old.position.x = old.x + small; old.spin.forEach((w) => (w.rotation.z = -small / old.r)); old.position.y = 0.05 + 0.05 * hop(t, 6.6, 6.9)
        clouds.forEach((g, i) => { const s = 3.4 + i * 0.35, k = part(t, s, s + 1.5); g.visible = k > 0 && k < 1; g.position.set(giant.x + go - 0.6 + 0.5 * k, 0.95 + 1.2 * k, 0.45 - 0.1 * k); g.scale.setScalar(Math.max(0.01, (0.5 + 1.3 * k) * (1 - k * k))) })
        chief.armR.rotation.x = -2.6 * hold(t, 2.4, 2.7, 3.6, 4) ; chief.armL.rotation.z = -2.3 * hold(t, 6.4, 6.7, 8.4, 8.8)
      },
      focus: 0.19 * NEAR, look: [-0.1, 0.6, 0.6], photo: 5.2,
    })
  }

  // ---------- Hamar: a voice from Strandstuen ----------
  {
    const street = kit.live(root, 36.4, 0.34, -8)
    kit.house(street, '#f4ead4', 0, -1.15, { w: 0.95, d: 0.9, h: 0.75, floors: 2, roof: snow }); kit.box(street, '#cfdbe4', 1.6, 0.02, 0.8, 0, -0.01, 0.15)
    const diva = kit.person(street, 0.1, 0, 0.15, { coat: '#8f2f5a', trousers: '#8f2f5a', hair: '#7a4a2e', size: 1.35 }); kit.cone(diva.g, '#8f2f5a', 0.18, 0.34, 0, 0, 0); kit.ball(diva.head, '#7a4a2e', 0.055, 0, 0.13, -0.08)
    const mouth = kit.live(diva.head, 0, 0.03, 0.082); kit.ball(mouth, '#7a2430', 0.02, 0, 0, 0, 0.026, 0.01)
    const helmet = kit.live(diva.head, 0, 0.11, -0.01); kit.ball(helmet, '#d9dfe4', 0.098, 0, 0, 0, 0.075); for (const s of [-1, 1]) { kit.cone(helmet, '#ffffff', 0.035, 0.18, s * 0.1, 0.02, 0, 5).rotation.z = -s * 0.35; kit.cone(helmet, '#ffffff', 0.025, 0.12, s * 0.12, 0, -0.03, 5).rotation.z = -s * 0.7 }
    // New York: gold, red velvet, and a till that has been empty for a while.
    const met = kit.live(street, 0, 0, -0.1), gold = '#d9a93a', drapes = [-1, 1].map((s) => { const g = kit.live(met, s * 0.95, 0, 0.1); for (let i = 0; i < 5; i++) kit.disk(g, i % 2 ? '#a3202c' : '#c22f3a', 0.105, 1.55, -s * (0.1 + i * 0.19), 0.08, 0.02 * (i % 2), 0.095, 8); return g })
    kit.box(met, '#5a1f2a', 2, 1.7, 0.04, 0, 0, -0.05); for (const s of [-1, 1]) { kit.box(met, gold, 0.16, 1.85, 0.2, s * 1.05, 0, 0.1); kit.ball(met, gold, 0.12, s * 1.05, 1.92, 0.1) } kit.box(met, gold, 2.26, 0.18, 0.22, 0, 1.68, 0.1); kit.box(met, '#b9824a', 2.3, 0.08, 0.9, 0, 0, 0.35)
    const name = kit.sign(met, 'METROPOLITAN OPERA', 0.17, 0, 1.96, 0.16, { bg: '#22242e', ink: '#ffd98a' }); name.scale.x *= 0.85
    const till = kit.live(street, 0.98, 0, 0.62); kit.box(till, '#7a5a42', 0.36, 0.22, 0.28); kit.box(till, '#22242e', 0.2, 0.02, 0.05, 0, 0.215, 0); const pile = kit.live(till, 0, 0.2, 0); for (let i = 0; i < 14; i++) kit.disk(pile, '#f2c230', 0.06, 0.022, 0.12 * Math.cos(i * 2.4) * (1 - i / 16), i * 0.018, 0.08 * Math.sin(i * 2.4), 0.06, 10)
    const coins = Array.from({ length: 16 }, (_, i) => { const g = kit.live(street); kit.disk(g, '#f2c230', 0.055, 0.018, 0, 0, 0, 0.055, 10); return Object.assign(g, { i }) })
    const notes = [0, 1, 2, 3].map((i) => { const g = kit.live(street), c = ['#c8372d', '#2b5f9e', '#e9b23b', '#3f7f5a'][i]; kit.ball(g, c, 0.06, 0, 0, 0, 0.048, 0.04); kit.rod(g, c, [0.05, 0.01, 0], [0.05, 0.26, 0], 0.012); kit.box(g, c, 0.09, 0.03, 0.015, 0.095, 0.2, 0).rotation.z = -0.5; return g })
    secret('aria', street, {
      seconds: 11,
      cues: [[0.5, () => sound.note(66, { voice: 'organ', dur: 0.8, vol: 0.08 })], [2, () => sound.hiss({ from: 500, to: 1200, dur: 1, vol: 0.08 })], [3.2, () => { sound.tune('59:.75 54:.25 59:.5 62:1.5 59:1.5 62:.75 59:.25 62:.5 66:1.5 62:1.5 66:.75 62:.25 66:.5 69:1.5 57:1.5 62:.75 57:.25 62:.5 66:3', { bpm: 270, voice: 'brass', vol: 0.09 }) }], ...[4.6, 5.2, 5.8, 6.4, 7].map((s): [number, () => void] => [s, () => sound.tune('91:.2 96:.3', { bpm: 300, voice: 'glass', vol: 0.06 })]), [8.2, () => { sound.hiss({ from: 900, to: 1500, dur: 1.4, vol: 0.13 }); puff(from(street, 0, 1.6, 0.2), { n: 40, colors: ['#ff6d8a', '#ffffff', '#ffd98a'], up: 1.2, speed: 1.2 }) }]],
      play(t) {
        const stage = hold(t, 1.4, 2.2, 9.6, 10.4), open = hold(t, 2.4, 3.3, 8.9, 9.5), sing = hold(t, 0.4, 0.6, 1.2, 1.4) + hold(t, 3.2, 3.4, 8, 8.2), bow = hold(t, 8.4, 8.8, 9, 9.4), big = hold(t, 2.1, 2.5, 9.6, 10.1)
        met.visible = stage > 0.01; met.scale.set(1, Math.max(0.01, stage), 1); drapes.forEach((g, i) => { g.scale.x = lerp(1, 0.28, open); g.position.x = (i ? 1 : -1) * 0.95 })
        diva.g.position.set(0.1, 0.08 * stage, 0.15 + 0.2 * stage); mouth.scale.setScalar(1 + 1.1 * sing * (0.7 + 0.3 * Math.sin(t * 9))); diva.armL.rotation.z = -1.5 * sing; diva.armR.rotation.z = 1.5 * sing; diva.head.rotation.x = -0.22 * sing; diva.g.rotation.x = 0.7 * bow
        size(helmet, big)
        size(till, hold(t, 2.2, 2.6, 9.7, 10.2)); size(pile, part(t, 4.8, 7.8) * (1 - ramp(t, 9.6, 10)))
        coins.forEach((g) => { const s = 4.2 + g.i * 0.22, k = part(t, s, s + 0.9); g.visible = k > 0 && k < 1; g.position.set(lerp(-1.2 + 0.3 * dice(g.i, 2), 0.98, k), 0.35 + 1.5 * 4 * k * (1 - k) * (0.7 + 0.3 * dice(g.i)), 0.62 + 0.3 * dice(g.i, 5) * (1 - k)); g.rotation.set(t * 9 + g.i, 0, t * 5) })
        notes.forEach((g, i) => { const k = t < 2 ? part(t, 0.5 + i * 0.15, 1.7 + i * 0.1) : ((t - 3.2) * 0.45 + i / 4) % 1, on = t < 2 ? 1 : hold(t, 3.3, 3.7, 7.8, 8.2); g.visible = k > 0 && k < 1 && on > 0.01; g.position.set(0.1 + (i - 1.5) * 0.35 * (0.3 + k), 0.85 + 0.9 * k, 0.45); g.rotation.z = 0.25 * Math.sin(t * 5 + i); g.scale.setScalar(Math.max(0.01, on * Math.sin(Math.min(1, k) * Math.PI))) })
      },
      idle(t) { diva.g.rotation.y = 0.18 * Math.sin(t * 0.7); const la = Math.max(0, Math.sin(t * 0.9)); mouth.scale.setScalar(1 + 0.8 * la); diva.armR.rotation.z = 0.7 * la },
      focus: 0.155 * NEAR, look: [0, 1.05, 0.1], photo: 6.6,
    })
  }

  // ---------- Gjøvik: glass that is bluer than the lake ----------
  {
    const works = kit.live(root, 18.6, 0.42, 13.9)
    kit.box(works, '#8a7a6c', 2.2, 0.04, 2.05, 0, -0.03, 0.32)
    // The furnace hall with its big chimney; the front stands open.
    for (const s of [-1, 1]) kit.box(works, brick, 0.1, 0.75, 1, s * 0.95, 0, -0.2); kit.box(works, brick, 2, 0.75, 0.1, 0, 0, -0.7); kit.cut(works, '#7a5a48', [[-1.1, 0], [1.1, 0], [0.3, 0.42], [-0.3, 0.42]], 1.15, 0, 0.75, -0.2); kit.cut(works, '#ffffff', [[-0.98, 0.1], [0.98, 0.1], [0.32, 0.46], [-0.32, 0.46]], 1.05, 0, 0.75, -0.2)
    kit.lathe(works, brick, [[0.34, 0], [0.3, 0.6], [0.17, 1.2], [0.15, 1.75], [0, 1.75]], -0.35, 0.6, -0.25, 12); kit.sign(works, 'GJØVIK 1807', 0.18, 0, 0.84, 0.4, { bg: '#1f3f8f', ink: '#ffffff' })
    kit.lathe(works, '#8d5a48', [[0.38, 0], [0.36, 0.35], [0.2, 0.55], [0, 0.58]], -0.45, 0, -0.2, 12); const glow = kit.live(works, -0.45, 0.17, 0.14); kit.ball(glow, kit.lit('#ff8a2a'), 0.14, 0, 0, 0, 0.12, 0.05); kit.halo(glow, '#ff8a2a', 1.3, 0, 0, 0.05, { strength: 0.7, always: true })
    const blue = kit.glow('#4f8dff', '#2450c4', 0.7), jar: [number, number][] = [[0, 0], [0.2, 0], [0.2, 0.05], [0.09, 0.1], [0.08, 0.2], [0.25, 0.38], [0.3, 0.6], [0.24, 0.72], [0.27, 0.77], [0, 0.8]]
    kit.box(works, '#8a5f3a', 0.72, 0.03, 0.2, 0.5, 0.36, -0.56); for (let i = 0; i < 4; i++) kit.lathe(works, i % 2 ? '#dfeff8' : blue, jar.map(([a, b]): [number, number] => [a * 0.3, b * 0.3]), 0.25 + i * 0.17, 0.39, -0.55, 10)
    const smith = kit.person(works, 0.1, 0, 0.3, { coat: '#f1ece0', trousers: '#5a4a3a', hair: '#5a3a28', size: 1.35, turn: 0.55 }); kit.box(smith.g, '#7a4a2e', 0.14, 0.22, 0.02, 0, 0.09, 0.1)
    const pipe = kit.live(smith.g, 0, 0.4, 0.09), bubble = kit.live(pipe, 0, -0.03, 0.62), hot = kit.live(bubble), cool = kit.live(bubble); kit.rod(pipe, '#8d9298', [0, 0, 0], [0, -0.03, 0.58], 0.014); kit.ball(hot, kit.lit('#ff9a3c'), 0.1); kit.ball(cool, blue, 0.1)
    const vase = kit.live(works, 0.6, 0, 1); kit.lathe(vase, blue, jar, 0, 0, 0, 20); kit.ring(vase, '#dfeaff', 0.27, 0.012, 0, 0.77, 0).rotation.x = Math.PI / 2; const lid = kit.live(vase, 0, 0.8, 0); kit.lathe(lid, blue, [[0.25, 0], [0.2, 0.08], [0.05, 0.13], [0.05, 0.18], [0, 0.24]], 0, 0, 0, 18)
    kit.halo(vase, '#5a9aff', 1.8, 0, 0.45, 0.1, { strength: 0.5 })
    act('glassworks', works, {
      seconds: 9.5,
      cues: [[0.4, () => sound.hiss({ from: 200, to: 500, dur: 1, vol: 0.14 })], [1.7, () => sound.glide(180, 420, { dur: 1.9, type: 'triangle', vol: 0.08 })], [3.9, () => { sound.tune('76:.4 83:.4 88:.8', { bpm: 230, voice: 'glass', vol: 0.12 }); puff(from(works, 0.6, 0.7, 1.05), { n: 26, colors: ['#5a9aff', '#ffffff', '#bfe0ff'], up: 1.2, speed: 0.8 }) }], [5.4, () => sound.note(95, { voice: 'glass', dur: 0.6, vol: 0.12 })], [6.2, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 220, voice: 'glass', vol: 0.09 })]],
      play(t) {
        const heat = hold(t, 0.3, 0.7, 1.1, 1.5), blow = hold(t, 1.7, 3.5, 3.75, 3.9), up = hold(t, 0.2, 0.4, 3.9, 4.3)
        smith.g.rotation.y = lerp(0.55, -1.85, heat); pipe.rotation.x = 0.55 * heat; smith.g.position.x = 0.1 - 0.42 * hold(t, 4.5, 5.1, 8.7, 9.2); smith.armL.rotation.x = smith.armR.rotation.x = -1.5 * up; pipe.visible = up > 0.3; smith.head.scale.x = 1 + 0.25 * Math.max(0, Math.sin(t * 6)) * blow
        const s = t > 0.7 && t < 4 ? 0.5 + 2 * blow : 0; size(bubble, s); hot.visible = t < 2.7; cool.visible = !hot.visible; bubble.rotation.z = t * 5
        glow.scale.setScalar(1 + 0.12 * Math.sin(t * 13) * hold(t, 0.1, 0.4, 9, 9.4) + 0.5 * heat)
        const made = pop(part(t, 3.85, 4.4)) * (1 - ramp(t, 8.9, 9.4)); size(vase, made * 1.35); vase.rotation.y = 0.5 * t; lid.position.y = 0.8 + 0.6 * (1 - ramp(t, 4.7, 5.4)) ; lid.visible = t > 4.6
        smith.armL.rotation.z = -2.4 * hold(t, 5.5, 5.8, 8.2, 8.7); smith.armR.rotation.z = 2.4 * hold(t, 5.5, 5.8, 8.2, 8.7)
      },
      focus: 0.145 * NEAR, look: [0.15, 0.7, 0.5], photo: 6.6,
    })
  }

  // ---------- Gjøvik: nobody may see the machine ----------
  {
    const y = ground(24.6, 19.1), shop = kit.live(root, 24.6, y, 19.1)
    kit.box(shop, brick, 2.5, 0.8, 0.8, 0, -0.05, -0.75); kit.box(shop, snow, 2.6, 0.07, 0.9, 0, 0.75, -0.75); for (let i = 0; i < 6; i++) kit.box(shop, kit.window, 0.22, 0.3, 0.03, -1.02 + i * 0.41, 0.28, -0.345); kit.disk(shop, brick, 0.11, 1.3, 1, 0.7, -0.85, 0.09, 10)
    { const g = kit.group(shop, -0.55, 1.02, -0.4); kit.rod(g, '#8d9298', [0, 0.32, 0], [0, 0, 0], 0.03); kit.tube(g, '#8d9298', [[0, 0, 0], [0.02, -0.14, 0], [0.13, -0.19, 0], [0.23, -0.12, 0], [0.24, 0.03, 0]], 0.03); kit.cone(g, '#8d9298', 0.05, 0.12, 0.24, 0.01, 0, 6); kit.ring(g, '#8d9298', 0.05, 0.018, 0, 0.36, 0) } // a hook over the door, as big as a man
    // The machine: wire in at one end, hooks out at the other.
    const box = kit.live(shop, 0.1, 0, 0.12); kit.box(box, '#3f6f5f', 0.85, 0.42, 0.42); kit.box(box, '#2f554a', 0.6, 0.16, 0.34, 0, 0.42, 0); const cogs = [-0.2, 0.2].map((x, i) => { const g = kit.live(box, x, 0.24, 0.23); kit.rod(g, '#e2b04a', [0, 0, 0], [0, 0, 0.03], 0.12); for (let k = 0; k < 8; k++) kit.box(g, '#e2b04a', 0.04, 0.04, 0.03, 0.13 * Math.cos((k * TAU) / 8), 0.13 * Math.sin((k * TAU) / 8) - 0.02, 0.015); kit.ball(g, '#7a5a2a', 0.03, 0, 0, 0.03); return Object.assign(g, { s: i ? -1 : 1 }) })
    const reel = kit.live(shop, -0.85, 0.27, 0.12); kit.rod(reel, '#a9744a', [0, 0, -0.09], [0, 0, 0.09], 0.2); for (let i = 0; i < 4; i++) kit.ring(reel, '#aeb6bd', 0.21, 0.02, 0, 0, -0.06 + i * 0.04); for (let i = 0; i < 3; i++) kit.box(reel, '#6d4a35', 0.38, 0.03, 0.2, 0, -0.015, 0).rotation.z = (i * Math.PI) / 3
    kit.rod(shop, '#aeb6bd', [-0.85, 0.48, 0.12], [-0.32, 0.3, 0.12], 0.008)
    const bin = kit.group(shop, 0.98, 0, 0.12); kit.box(bin, '#a9744a', 0.42, 0.2, 0.36); const heap = kit.live(bin, 0, 0.17, 0); for (let i = 0; i < 12; i++) kit.ring(heap, '#c7d0d8', 0.05, 0.01, 0.14 * Math.cos(i * 2.4), 0.02 + 0.008 * i, 0.11 * Math.sin(i * 2.4)).rotation.set(i, i * 2, 0)
    const hooks = Array.from({ length: 9 }, () => { const g = kit.live(shop); kit.rod(g, '#e4ebf0', [0, 0.14, 0], [0, 0, 0], 0.013); kit.tube(g, '#e4ebf0', [[0, 0, 0], [0.01, -0.06, 0], [0.06, -0.08, 0], [0.1, -0.05, 0], [0.1, 0.02, 0]], 0.013); kit.cone(g, '#e4ebf0', 0.024, 0.05, 0.1, 0.01, 0, 5); return g })
    // A curtain for when somebody walks past.
    for (const x of [-0.45, 0.65]) kit.rod(shop, '#33394a', [x, 0, 0.42], [x, 0.82, 0.42], 0.016); kit.rod(shop, '#33394a', [-0.45, 0.82, 0.42], [0.65, 0.82, 0.42], 0.013); const drape = kit.live(shop, -0.45, 0, 0.42); for (let i = 0; i < 8; i++) kit.disk(drape, i % 2 ? '#2b5f9e' : '#356fb4', 0.075, 0.76, 0.07 + i * 0.137, 0.05, 0, 0.07, 7)
    const topp = kit.person(shop, 1.38, 0, 0.5, { coat: '#5a5f6a', trousers: '#33303a', hair: '#8a7a6a', size: 1.3, turn: -0.5 }); kit.ball(topp.head, '#8a7a6a', 0.055, 0, 0.0, 0.055, 0.045)
    const spy = kit.person(shop, 0, 0, 0, { coat: '#c2a878', trousers: '#33303a', hair: '#2b2024', size: 1.3 }), felt = kit.live(shop); kit.disk(felt, '#4a3a2e', 0.15, 0.015, 0, 0, 0, 0.15, 14); kit.disk(felt, '#4a3a2e', 0.09, 0.1, 0, 0.01, 0, 0.08, 12)
    secret('hook', shop, {
      seconds: 11,
      cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.6 + i * 0.24 + (i > 4 ? 4.4 : 0), () => { sound.note(52 + (i % 2) * 5, { voice: 'wood', dur: 0.08, vol: 0.15 }); sound.note(90 + (i % 3) * 2, { voice: 'glass', dur: 0.1, vol: 0.07 }) }]), [2, () => sound.glide(500, 700, { dur: 0.2, type: 'triangle', vol: 0.09 })], [2.3, () => sound.hiss({ from: 2200, to: 900, dur: 0.4, vol: 0.13 })], [3.4, () => sound.tune('60:.5 63:.5 66:.5', { bpm: 200, voice: 'wood', vol: 0.09 })], [5.2, () => sound.hiss({ from: 900, to: 2200, dur: 0.4, vol: 0.13 })], [7.6, () => { sound.glide(300, 1200, { dur: 0.35, vol: 0.12 }); puff(from(shop, -0.7, 0.8, 0.75), { n: 14, colors: ['#ffffff', '#c7d0d8'], up: 1, speed: 0.8 }) }], [8.3, () => sound.tune('72:.4 67:.4', { bpm: 240, voice: 'wood' })]],
      play(t) {
        const shut = t === 0 ? 0 : hold(t, 2.2, 2.6, 5.1, 5.5), run = hold(t, 0.3, 0.6, 2.1, 2.4) + hold(t, 5.3, 5.6, 9.4, 9.8)
        drape.scale.x = lerp(0.13, 1, shut)
        cogs.forEach((g) => (g.rotation.z = g.s * 5 * (part(t, 0.3, 2.4) * 2 + part(t, 5.3, 9.8) * 4) * (t > 10.9 ? 0 : 1))); reel.rotation.z = -6 * (part(t, 0.3, 2.4) + part(t, 5.3, 9.8) * 2)
        box.position.y = 0.012 * Math.abs(Math.sin(t * 24)) * run; heap.scale.y = 1 + 1.6 * part(t, 0.8, 8) * (1 - ramp(t, 10, 10.7))
        hooks.forEach((g, i) => { const s = 0.6 + i * 0.24 + (i > 4 ? 4.4 : 0), k = part(t, s, s + 0.55); g.visible = k > 0 && k < 1; g.position.set(lerp(0.52, 0.98, k), 0.3 + 0.4 * 4 * k * (1 - k) * 0.8, 0.12); g.rotation.z = -k * 6 })
        // Somebody would like to know how it is done.
        const come = part(t, 1.7, 3.2), lean = hold(t, 3.3, 3.7, 4.6, 5), flee = part(t, 8.6, 10), x = lerp(lerp(-2.1, -0.75, come), -2.1, flee), z = 0.8
        spy.g.visible = t > 1.6 && t < 10.1; spy.g.position.set(x, 0, z); spy.g.rotation.set(0, lerp(Math.PI / 2, 2.3, ramp(t, 3.1, 3.4)) - 3.9 * ramp(t, 8.4, 8.7) , 0); spy.g.scale.setScalar(1.3 * Math.max(0.01, ramp(t, 1.6, 1.9) * (1 - ramp(t, 9.7, 10.1)))); spy.walk(t * (flee ? 16 : 8), (come > 0 && come < 1) || (flee > 0 && flee < 1) ? 0.7 : 0); spy.g.position.x += 0.18 * lean; spy.g.rotateX(0.3 * lean)
        // The next hook out has a mind of its own.
        const caught = hold(t, 7.6, 8.1, 9.8, 10.2); felt.visible = spy.g.visible || caught > 0.01; { const up = ramp(t, 7.6, 8.1); felt.position.set(lerp(spy.g.position.x, -0.3, up), lerp(0.66 * Math.max(0.01, ramp(t, 1.6, 1.9)), 1.06, up) + 0.35 * hop(t, 7.6, 8.1), lerp(z - 0.02, -0.38, up)) } felt.rotation.z = -0.5 * ramp(t, 7.6, 8.1) + 0.2 * boing(t, 8.1, 9, 3); felt.scale.setScalar(Math.max(0.01, t < 9.8 ? ramp(t, 1.6, 1.9) : 1 - ramp(t, 9.8, 10.2)))
        spy.armL.rotation.z = -2.6 * hold(t, 7.8, 8.1, 9.6, 10); spy.armR.rotation.z = 2.6 * hold(t, 7.8, 8.1, 9.6, 10)
        topp.armR.rotation.x = -2.2 * hold(t, 2, 2.2, 2.6, 3); topp.head.rotation.y = -0.7 * hold(t, 2.6, 3, 4.8, 5.2); topp.armL.rotation.x = -1.4 * hold(t, 3.2, 3.5, 4.6, 5); topp.g.position.y = 0.1 * hop(t, 7.9, 8.2) + 0.1 * hop(t, 8.2, 8.5)
      },
      idle(t) { cogs.forEach((g) => (g.rotation.z = g.s * t * 0.8)); reel.rotation.z = -t * 0.5; drape.scale.x = 0.13 + 0.02 * Math.sin(t) },
      focus: 0.145 * NEAR, look: [0, 0.62, 0.2], photo: 4.4,
    })
  }

  // ---------- Toten: what the snow is hiding ----------
  {
    const field = kit.live(root, 41.4, 0.52, 11.9), W = 3.2, D = 2
    // The farmhouse. There is a match on, and somebody in blue and red has put the right shirt on for it. Nobody counts it, and the window is on the side of the field.
    {
      const { g, room } = home(kit, root, '#c8473a', 39, 14.7, { w: 1, h: 0.62, d: 1, floors: 1, bays: 2, turn: Math.PI + 0.3, y: ground(39, 14.7) - 0.03, roof: snow, floor: 0, view: 0.8, paper: kit.glow('#e8c58a', '#efe0bd'), gable: 0.5 }); kit.box(g, '#9c5a48', 0.12, 0.3, 0.12, 0.25, 0.95, -0.2)
      const sofa = kit.group(room, -0.2, 0, -0.27); sofa.rotation.y = 0.95; kit.box(sofa, '#6a7f5a', 0.36, 0.1, 0.22); kit.box(sofa, '#5a6e4c', 0.36, 0.27, 0.06, 0, 0, -0.12); for (const s of [-1, 1]) kit.box(sofa, '#5a6e4c', 0.05, 0.17, 0.24, s * 0.18, 0, 0)
      const fan = kit.person(sofa, 0, -0.03, -0.01, { coat: SHIRT, trousers: '#2a3040', hair: '#5a3a28', size: 0.85 }); stripes(kit, fan); fan.legL.rotation.x = fan.legR.rotation.x = -1.4
      kit.box(room, '#6b4a3a', 0.12, 0.13, 0.32, 0.29, 0, -0.33).rotation.y = -0.6
      const tv = kit.group(room, 0.29, 0.13, -0.33); tv.rotation.y = -0.6; kit.box(tv, '#22242e', 0.025, 0.22, 0.34); kit.box(tv, kit.lit('#4fae55'), 0.006, 0.19, 0.31, -0.014, 0.015, 0); kit.box(tv, kit.lit('#e8f5e4'), 0.004, 0.19, 0.006, -0.018, 0.015, 0); kit.halo(room, '#8fe0a0', 0.6, 0.12, 0.25, -0.2, { strength: 0.35 })
      const team = ['#2a62e0', '#2a62e0', '#ffffff', '#ffffff'].map((c) => { const m = kit.live(tv); kit.box(m, kit.lit(c), 0.006, 0.03, 0.014, -0.02, 0, 0); return m }), ball = kit.live(tv); kit.box(ball, kit.lit('#ffffff'), 0.006, 0.011, 0.011, -0.021, 0, 0)
      every((t) => {
        const goal = hold(t % 19, 15, 15.25, 17, 17.5)
        team.forEach((m, i) => m.position.set(0, 0.075 + 0.05 * Math.sin(t * 0.9 + i * 2.1), 0.12 * Math.sin(t * (0.5 + i * 0.09) + i * 1.7))); ball.position.set(0, 0.09 + 0.05 * Math.sin(t * 1.7), 0.13 * Math.sin(t * 1.1))
        fan.armL.rotation.set(-0.7 * (1 - goal), 0, -2.6 * goal); fan.armR.rotation.set(-0.7 * (1 - goal), 0, 2.6 * goal); fan.g.position.y = -0.03 + 0.05 * goal * Math.abs(Math.sin(t * 7)); fan.head.rotation.y = 0.12 * Math.sin(t * 0.8) * (1 - goal)
      })
    }
    kit.box(field, '#7a5236', W, 0.05, D, 0, -0.05, 0); const rows = Array.from({ length: 6 }, (_, i) => { const z = -D / 2 + 0.2 + i * 0.32, ridge = kit.live(field, 0, 0, z); kit.rod(ridge, '#6a452c', [-W / 2 + 0.05, -0.02, 0], [W / 2 - 0.05, -0.02, 0], 0.075); const g = kit.live(ridge); for (let k = 0; k < 9; k++) { const x = -W / 2 + 0.25 + k * 0.34; kit.ball(g, k % 2 ? '#4f8f3f' : '#5fa04a', 0.12, x, 0.11, 0, 0.1, 0.11); if (k % 3 === 1) { kit.ball(g, '#ffffff', 0.028, x, 0.215, 0.03); kit.ball(g, '#f2c230', 0.012, x, 0.232, 0.045) } } return g })
    const quilt = kit.live(field, 0, 0.0, -D / 2); kit.box(quilt, '#eef4f9', W + 0.12, 0.09, D + 0.1, 0, 0, D / 2); for (let i = 0; i < 6; i++) kit.box(quilt, '#d6e3ed', W, 0.012, 0.05, 0, 0.088, 0.36 + i * 0.32)
    const farmer = kit.person(field, 0.55, 0.06, D / 2 + 0.3, { coat: '#3f6fa8', trousers: '#3a4660', hair: '#c79a5a', size: 1.35, turn: 0.2 }); kit.disk(farmer.head, '#d9b96a', 0.16, 0.014, 0, 0.11, 0, 0.16, 14); kit.disk(farmer.head, '#d9b96a', 0.09, 0.07, 0, 0.12, 0, 0.075, 12)
    const plant = kit.live(field), spud = '#d6ab68', tubers = kit.live(plant); kit.ball(plant, '#4f8f3f', 0.17, 0, 0.3, 0, 0.14, 0.16); for (let i = 0; i < 5; i++) { const a = i * 1.26; kit.rod(tubers, '#e6d9b0', [0, 0.2, 0], [0.13 * Math.cos(a), 0.05 - 0.03 * (i % 2), 0.13 * Math.sin(a)], 0.009); kit.ball(tubers, spud, 0.075, 0.14 * Math.cos(a), 0.02 - 0.04 * (i % 2), 0.14 * Math.sin(a), 0.06, 0.06) }
    const crate = kit.live(field, -0.5, 0.04, D / 2 + 0.35); kit.box(crate, '#a9744a', 0.5, 0.26, 0.36); const top = kit.live(crate, 0, 0.24, 0); for (let i = 0; i < 9; i++) kit.ball(top, i % 2 ? spud : '#c99a58', 0.08, -0.16 + (i % 3) * 0.16, 0.02, -0.1 + Math.floor(i / 3) * 0.1, 0.06, 0.06)
    const flying = Array.from({ length: 12 }, () => { const g = kit.live(field); kit.ball(g, spud, 0.085, 0, 0, 0, 0.065, 0.065); return g })
    // The arms of Østre Toten.
    const shield = kit.live(field, -0.75, 1.15, 0.2); kit.cut(shield, '#2f7f45', [[-0.42, 0.45], [-0.42, -0.05], [-0.3, -0.32], [0, -0.52], [0.3, -0.32], [0.42, -0.05], [0.42, 0.45]], 0.06); const silver = '#e4ebf0'; kit.rod(shield, silver, [0, -0.2, 0.05], [0, 0.3, 0.05], 0.02); for (const [x, y] of [[0.14, 0.12], [0.17, 0.26], [0, 0.34]]) for (const s of [-1, 1]) kit.ball(shield, silver, 0.08, s * x, y, 0.04, 0.045, 0.02); for (const [x, y] of [[-0.17, -0.2], [0, -0.32], [0.17, -0.2]]) { kit.ball(shield, silver, 0.075, x, y, 0.04, 0.055, 0.03); kit.rod(shield, silver, [0, -0.1, 0.05], [x, y, 0.05], 0.01) }
    act('toten', field, {
      seconds: 10,
      cues: [[0.4, () => sound.hiss({ from: 2200, to: 700, dur: 1.1, vol: 0.13 })], ...[0, 1, 2, 3, 4, 5].map((i): [number, () => void] => [1.5 + i * 0.2, () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.15, vol: 0.13 })]), [3.3, () => sound.glide(140, 240, { dur: 0.5, type: 'triangle', vol: 0.12 })], [3.9, () => { sound.glide(240, 900, { dur: 0.15, vol: 0.14 }); puff(from(field, 0.3, 0.2, D / 2), { n: 24, colors: ['#7a5236', '#5fa04a'], up: 1.6, speed: 0.9 }) }], ...Array.from({ length: 12 }, (_, i): [number, () => void] => [4.9 + i * 0.16, () => sound.note(48 + (i % 4) * 3, { voice: 'wood', dur: 0.1, vol: 0.13 })]), [7.1, () => sound.tune('67:.5 72:.5 76:1', { bpm: 210, voice: 'brass', vol: 0.09 })]],
      play(t) {
        const bare = hold(t, 0.3, 1.4, 8.7, 9.6); quilt.scale.z = Math.max(0.01, 1 - bare); quilt.visible = bare < 0.985
        rows.forEach((g, i) => { const k = pop(part(t, 1.4 + i * 0.2, 2 + i * 0.2)) * (1 - ramp(t, 8.2, 8.7)); g.visible = k > 0.01; g.scale.set(1, Math.max(0.01, k), 1) })
        const pull = hop(t, 3.2, 3.5) * 0.05 + hop(t, 3.5, 3.8) * 0.05 + 0.5 * hold(t, 3.85, 4.1, 5.6, 6); plant.visible = t > 2.9 && t < 6.1; plant.position.set(0.3, -0.16 + pull, D / 2 - 0.02); plant.scale.setScalar(Math.max(0.01, 1.3 * ramp(t, 2.9, 3.2) * (1 - ramp(t, 5.8, 6.1)))); tubers.visible = t > 3.85
        farmer.g.rotation.y = lerp(0.2, Math.PI + 0.7, hold(t, 2.8, 3.2, 4.2, 4.6)); farmer.g.rotation.x = 0; farmer.armL.rotation.x = farmer.armR.rotation.x = -1.1 * hold(t, 3, 3.3, 3.8, 4) - 2.2 * hold(t, 3.9, 4.1, 5.5, 6); farmer.armL.rotation.z = -2.5 * hold(t, 7, 7.3, 8.2, 8.6)
        flying.forEach((g, i) => { const s = 4.4 + i * 0.16, k = part(t, s, s + 0.6), x = -1.4 + 2.4 * dice(i, 3), z = -0.7 + 1.4 * dice(i, 8); g.visible = k > 0 && k < 1; g.position.set(lerp(x, -0.5, k), 0.05 + 1.1 * 4 * k * (1 - k) + 0.2 * k, lerp(z, D / 2 + 0.35, k)); g.rotation.set(t * 6, 0, t * 4 + i) })
        size(top, part(t, 5, 6.6) * (1 - ramp(t, 9, 9.5)))
        size(shield, 1.15 * pop(part(t, 7, 7.5)) * (1 - ramp(t, 8.6, 9))); shield.rotation.y = 0.25 * Math.sin(t * 3)
      },
      focus: 0.16 * NEAR, walk: [[0, -6, 30], [10, -6, 30]], look: [-0.1, 0.55, 0.5], photo: 7.8,
    })
  }

  // ---------- Helgøya: an island gets a bridge ----------
  {
    const isle = kit.live(root, 38, 0.45, 1.4)
    // The manor: a white house, a big red barn, and an avenue.
    kit.house(isle, '#fbf4e2', 0.35, -0.9, { w: 0.8, d: 1.5, h: 0.6, floors: 2, roof: snow, turn: Math.PI / 2 }); kit.house(isle, '#a83a2c', -1.15, -0.55, { w: 0.85, d: 1.3, h: 0.6, roof: snow, chimney: false, turn: 0.15 }); kit.house(isle, '#e4b04a', 1.65, -0.45, { w: 0.5, d: 0.6, h: 0.42, roof: snow, turn: -0.2 })
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) if (s > 0 || (i && i !== 2)) kit.tree(isle, -2.3 + i * 0.62, 0.74 + s * 0.36, 0.5, 0, '#dfe9ef') // the gaps: where the road swings in, and the way to the barn
    // The road from Nes, over the bridge and up through the avenue.
    const DECK = 0.6, shore = (line: P2[], end: number) => { const w = lay(line, 0.17, { need: (x) => (Math.abs(x - end) < 0.12 ? DECK : -9) }); strip(kit, root, w, -0.16, 0.16, 0, '#c3d0da', { bank: snow }); return w }, nes = shore([[27.4, 1.7], [28.4, 2.25], [30, 2.1], [31.3, 1.8], [32.45, 1.75]], 32.45), drive = shore([[34.83, 1.75], [35.5, 1.85], [36.1, 2.12], [37, 2.14], [38.9, 2.14]], 34.83)
    /** The way of the herd: over the bridge, up the avenue and in at the barn door. */
    const herdWay = new T.CatmullRomCurve3([[31.2, 1.82], [32.4, 1.75], [34.8, 1.75], [35.5, 1.86], [36.1, 2.12], [36.7, 2.1], [36.95, 1.8], [36.94, 1.45]].map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')
    const walkIn = (g: T.Object3D, k: number, face: number) => { const v = herdWay.getPointAt(k), d = herdWay.getTangentAt(k), near = (w: Way) => w.points.reduce((a, b) => (Math.hypot(b.x - v.x, b.z - v.z) < Math.hypot(a.x - v.x, a.z - v.z) ? b : a)), q = near(v.x < 33.5 ? nes : drive); g.position.set(v.x - 38, (v.x > 32.4 && v.x < 34.85 ? DECK + 0.02 : Math.hypot(q.x - v.x, q.z - v.z) < 0.25 ? q.y : ground(v.x, v.z)) - 0.45, v.z - 1.4); g.rotation.y = -Math.atan2(d.z, d.x) + face }
    // Nessundet. The bridge is in five pieces, so that it can be built.
    const A = -5.6, B = -3.15, spans = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(isle, lerp(A, B, (i + 0.5) / 5), 0, 0.35), w = (B - A) / 5 + 0.02; kit.box(g, '#c3cbd2', w, 0.08, 0.36, 0, 0.085, 0); for (const s of [-1, 1]) kit.box(g, '#eef3f6', w, 0.08, 0.03, 0, 0.17, s * 0.17); if (i < 4) kit.box(g, '#97a1aa', 0.09, 0.7, 0.28, w / 2, -0.6, 0); return g })
    const boat = kit.live(isle); kit.area(boat, '#c8473a', [[-0.5, -0.2], [0.4, -0.2], [0.62, 0], [0.4, 0.2], [-0.5, 0.2]], { y: -0.06, h: 0.18 }); kit.box(boat, '#c99a62', 0.85, 0.02, 0.34, -0.05, 0.12, 0); kit.box(boat, '#ffffff', 0.18, 0.26, 0.24, -0.38, 0.12, 0); kit.box(boat, kit.window, 0.19, 0.09, 0.25, -0.38, 0.24, 0)
    const cow = (p: T.Object3D) => { const g = kit.live(p), c = '#f6f1e8'; kit.ball(g, c, 0.17, 0, 0.25, 0, 0.105, 0.095); for (const [x, y, z] of [[-0.05, 0.3, 0.07], [0.07, 0.24, 0.085], [-0.04, 0.3, -0.07]]) kit.ball(g, '#a5432e', 0.06, x, y, z, 0.05, 0.03); kit.ball(g, '#a5432e', 0.075, 0.2, 0.34, 0, 0.06, 0.055); kit.ball(g, '#f0c0b0', 0.035, 0.265, 0.32, 0); const legs = [[-0.1, -1], [0.1, 1], [-0.1, 1], [0.1, -1]].map(([x, s]) => { const l = kit.live(g, x, 0.18, s * 0.055); kit.rod(l, c, [0, 0, 0], [0, -0.17, 0], 0.02); return l }); return Object.assign(g, { legs }) }
    const sailor = cow(boat), herd = [0, 1, 2, 3].map(() => cow(isle)), hand = kit.person(isle, 0, 0, 0, { coat: '#2f6b5a', trousers: '#5a4a3a', hat: '#c8372d', size: 1.15, turn: Math.PI / 2 })
    const year = [['Ferry', -1], ['1957', 1]].map(([text]) => { const g = kit.live(isle, (A + B) / 2, 1.25, 0.35); kit.sign(g, text as string, 0.34, 0, 0, 0, { bg: '#24304a', ink: '#fff6df' }); return g })
    const moo = () => sound.glide(190, 130, { dur: 0.7, type: 'sawtooth', vol: 0.06 })
    act('helgoya', isle, {
      seconds: 12,
      cues: [[0.6, () => sound.glide(120, 135, { dur: 2, type: 'triangle', vol: 0.09 })], [1.4, moo], ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [4 + i * 0.35, () => { sound.note(48 + i * 3, { voice: 'wood', dur: 0.3, vol: 0.2 }); puff(from(isle, lerp(A, B, (i + 0.5) / 5), -0.35, 0.5), { n: 8, colors: ['#ffffff', '#a9d6e4'], up: 0.9, speed: 0.5 }) }]), [6, () => sound.tune('67:.5 72:.5 76:1', { bpm: 210, voice: 'brass', vol: 0.08 })], [6.8, moo], [8.4, moo]],
      play(t) {
        const water = -0.42, sail = t > 0 ? ramp(t, 0.4, 3.2) : 0
        // First there was only the ferry, one cow at a time.
        boat.visible = t > 0.05 && t < 4; boat.position.set(lerp(A + 0.55, B - 0.95, sail), water + 0.02 * Math.sin(t * 3), 0.35); boat.scale.setScalar(Math.max(0.01, 1.15 * ramp(t, 0.05, 0.35) * (1 - ramp(t, 3.6, 4)))); boat.rotation.z = 0.04 * Math.sin(t * 3); sailor.position.set(0.15, 0.13, 0)
        spans.forEach((g, i) => { const k = t < 3 ? 1 - ramp(t, 0.02 + i * 0.03, 0.2 + i * 0.03) : ramp(t, 3.7 + i * 0.35, 4.1 + i * 0.35); g.position.y = lerp(-1, 0, k) + 0.12 * boing(t, 4.1 + i * 0.35, 14, 5); g.visible = k > 0.02 })
        size(year[0], pop(part(t, 0.7, 1.1)) * (1 - ramp(t, 3.1, 3.5))); size(year[1], pop(part(t, 5.6, 6)) * (1 - ramp(t, 10.6, 11.1)))
        herd.forEach((g, i) => { const k = part(t, 5.9 + i * 0.45, 9.9 + i * 0.45); g.visible = k > 0 && k < 1; walkIn(g, k, 0); g.scale.setScalar(1.15 * Math.max(0.01, Math.min(1, k * 14, (1 - k) * 25))); g.legs.forEach((l, n) => (l.rotation.z = 0.5 * Math.sin(t * 10 + i + (n % 2 ? Math.PI : 0)))) })
        const w = part(t, 7.7, 11.7); hand.g.visible = w > 0 && w < 1; walkIn(hand.g, w, Math.PI / 2); hand.g.scale.setScalar(1.15 * Math.max(0.01, Math.min(1, w * 14, (1 - w) * 25))); hand.walk(t * 9, 0.6); hand.armR.rotation.x = -1.8 + 0.4 * Math.sin(t * 6)
      },
      focus: 0.2 * NEAR, look: [-3, 0.4, 0.3], photo: 8.6,
    })
  }

  // ---------- Gjøvik: off the train, and on to the next post ----------
  {
    const len = line.len
    const Y = 0.37, spot = kit.live(root, 25.8, 0, 13.4), park = kit.live(spot, -25.8, 0, -13.4)
    kit.box(root, '#b9c2ca', 3.7, 0.16, 0.42, 25.7, ground(25.7, 11.5) - 0.06, 11.42); kit.box(root, '#f0c22e', 3.7, 0.012, 0.03, 25.7, ground(25.7, 11.5) + 0.1, 11.24); homeAt('#e4b04a', 23.1, 11.95, { w: 0.62, d: 0.9, h: 0.5, turn: Math.PI / 2 }); { const g = kit.group(root, 24.6, ground(24.6, 11.6) + 0.1, 11.55); for (const x of [-0.5, 0.5]) kit.rod(g, '#33394a', [x, 0, 0], [x, 0.62, 0], 0.016); kit.sign(g, 'GJØVIK', 0.2, 0, 0.62, 0.01, { bg: '#24304a', ink: '#ffffff' }) }
    const carriages = [0, 1, 2].map((i) => { const g = kit.live(park), along = kit.group(g); along.rotation.y = -Math.PI / 2; vehicles.railcar(kit, along, 'vy', { len: 0.99, h: 0.33, w: 0.28, y: 0.02, nose: ([1, 0, -1] as const)[i], to: ['RE30 Gjøvik', 'RE30 Oslo S'] }); return g })
    // Spring comes with the season of the posts.
    const grass = kit.live(park, 25.7, Y - 0.02, 13.4), turf = kit.disk(grass, '#a5cf78', 1, 0.035, 0, 0, 0, 1, 36); turf.scale.set(1.88, 1, 1.35); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); kit.ball(grass, ['#ffffff', '#f2c230', '#8a6fd0'][i % 3], 0.032, 1.7 * r * Math.cos(a), 0.055, 1.2 * r * Math.sin(a)) }
    const post = (x: number, z: number, c: string, p: T.Object3D = park) => { const g = kit.live(p, x, Math.max(Y, ground(x, z)), z); kit.box(g, '#c99a62', 0.075, 0.55, 0.075); kit.box(g, c, 0.085, 0.09, 0.085, 0, 0.49, 0); kit.box(g, '#ffffff', 0.17, 0.17, 0.02, 0, 0.27, 0.045); for (const [u, v] of [[-0.045, 0.385], [0.045, 0.385], [-0.045, 0.295], [0.012, 0.335], [0.05, 0.3]]) kit.box(g, '#22202b', 0.038, 0.038, 0.006, u, v - 0.015, 0.057); return g }
    const COLORS = ['#4f9a4a', '#2f7fc1', '#c8372d', '#22202b']
    const goals: [number, number][] = [[24.7, 13], [26, 13.7], [27.1, 12.8]], posts = goals.map(([x, z], i) => post(x, z, COLORS[i]))
    /** Everywhere else, all the way round the lake. */
    const many = ([[23.9, 14.2], [27.3, 14.2], [25.2, 14.5], [16.6, 12.6], [14.2, 13.3], [28.8, 11.7], [30, 12.1], [17, 10.4], [15, 10.6], [32, 9.9], [34.2, 9.6], [36.6, 9], [39, 8.8], [42, 8.6], [21.2, 15.2], [29.2, 16.4]] as [number, number][]).map(([x, z], i) => post(x, z, COLORS[i % 4]))
    const count = ['1', '2', '3'].map((n, i) => { const g = kit.live(park, goals[i][0], Y + 0.95, goals[i][1]); kit.sign(g, n, 0.3, 0, 0, 0, { bg: '#2f8f4f', ink: '#ffffff' }); return g })
    const dress = (look: PersonLook, pack: string) => { const p = kit.person(park, 0, 0, 0, { size: 1.4, ...look }), phone = kit.live(p.armR, 0.028, -0.165, 0.01); kit.box(p.g, pack, 0.14, 0.18, 0.08, 0, 0.17, -0.12); kit.box(phone, '#22202b', 0.05, 0.014, 0.085); kit.box(phone, kit.lit('#bfeaff'), 0.041, 0.004, 0.072, 0, 0.013, 0); return p }
    const hunter = dress({ coat: '#ef7d2d', trousers: '#33405a', hair: '#6d4630' }, '#2f6b5a'), blink = kit.halo(hunter.g, '#d8ffd0', 0.6, 0, 0.32, 0.24, { always: true, strength: 0.8 })
    const others = ([['#2f7fc1', '#e0b04a', '#c8372d', 0], ['#c8372d', '#dcd8d2', '#2b5f9e', 1], ['#e9b23b', '#2b2024', '#8a5a9e', 2], ['#5b9a63', '#a8562e', '#e9802c', 3]] as const).map(([coat, hair, pack, i]) => Object.assign(dress({ coat, hair, size: i === 2 ? 1 : 1.25 }, pack), { i }))
    // Where the traveller goes: [second, x, z]. Every stop is on this side of a post, so the walk never runs into one.
    const DOOR: [number, number] = [25.7, 11.3], stand = goals.map(([x, z], i): [number, number] => [x + [0.05, 0.05, -0.05][i], z + 0.42]), WAY: [number, number, number][] = [[0, ...DOOR], [0.9, ...DOOR], [1.5, 25.7, 12.1], [2.7, ...stand[0]], [3.9, ...stand[0]], [5.1, ...stand[1]], [6.2, ...stand[1]], [7.5, ...stand[2]], [8.5, ...stand[2]], [9, 27.55, 13], [9.5, 27.5, 12.1], [10.5, 25.7, 12.1], [11, ...DOOR], [16, ...DOOR]]
    const walkAt = (t: number): [number, number] => { let i = 1; while (i < WAY.length - 1 && t > WAY[i][0]) i++; const [a, x, z] = WAY[i - 1], [b, u, w] = WAY[i], k = ramp(t, a, b); return [lerp(x, u, k), lerp(z, w, k)] }
    const STOP = (() => { let best = 0; for (let i = 0; i <= 400; i++) if (Math.abs(line.curve.getPointAt(i / 400).x - 25.7) < Math.abs(line.curve.getPointAt(best).x - 25.7)) best = i / 400; return best })()
    const scans = [3.2, 5.5, 7.9], ping = (i: number) => () => { sound.tune(['79:.3 84:.6', '81:.3 86:.6', '83:.3 88:.9'][i], { bpm: 260, voice: 'glass', vol: 0.13 }) }
    secret('stolpe', spot, {
      seconds: 16,
      cues: [[0.3, () => sound.hiss({ from: 900, to: 300, dur: 0.6, vol: 0.12 })], [0.7, () => sound.tune('76:.5 72:.8', { bpm: 170, voice: 'glass', vol: 0.09 })], ...scans.map((s, i): [number, () => void] => [s, ping(i)]), ...many.map((_, i): [number, () => void] => [8.2 + i * 0.12, () => sound.note(60 + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 8), { voice: 'wood', dur: 0.12, vol: 0.11 })]), [11.1, () => sound.glide(1900, 2100, { dur: 0.4, vol: 0.06 })], [11.5, () => sound.glide(70, 190, { dur: 2, type: 'sawtooth', vol: 0.05 })], [14.2, () => sound.hiss({ from: 700, to: 250, dur: 1.2, vol: 0.1 })]],
      play(t) {
        // In, off, three posts, on again, and away to the next town. Then the next train comes in.
        const gone = ramp(t, 11.5, 13.4), k0 = t < 13.6 ? lerp(STOP, 0.02, gone * gone) : lerp(0.02, STOP, ramp(t, 13.6, 15.8))
        carriages.forEach((g, i) => { const u = k0 + ((1 - i) * 1.02) / len, a = Math.min(0.999, Math.max(0.001, u)); line.at(a, g); g.position.y += 0.03; g.visible = u > 0.004 })
        size(grass, ramp(t, 1.2, 3.4) * (1 - ramp(t, 14.6, 15.8))); posts.forEach((g, i) => { g.rotation.z = 0.3 * boing(t, scans[i], 16, 4) })
        const [x, z] = walkAt(t), [px, pz] = walkAt(t + 0.05), go = Math.hypot(px - x, pz - z), at = scans.findIndex((s) => t > s - 0.55 && t < s + 0.65), aboard = ramp(t, 0.6, 0.9) * (1 - ramp(t, 11, 11.3))
        hunter.g.visible = aboard > 0.01; hunter.g.scale.setScalar(1.4 * Math.max(0.01, aboard)); hunter.g.position.set(x, z < 11.7 ? ground(25.7, 11.5) + 0.1 : Y + 0.015, z)
        hunter.g.rotation.y = at >= 0 ? Math.atan2(goals[at][0] - x, goals[at][1] - z) : go > 0.002 ? Math.atan2(px - x, pz - z) : 0
        const scan = Math.max(...scans.map((s) => hold(t, s - 0.5, s - 0.15, s + 0.25, s + 0.55))); hunter.walk(t * 10, go > 0.004 ? 0.65 : 0); hunter.armR.rotation.x = lerp(hunter.armR.rotation.x, -1.4, scan); hunter.head.rotation.x = 0.2 * scan; blink.visible = scans.some((s) => t > s && t < s + 0.25)
        count.forEach((g, i) => { size(g, pop(part(t, scans[i], scans[i] + 0.35)) * (1 - ramp(t, scans[i] + 1.3, scans[i] + 1.6))); g.position.y = Y + 0.95 + 0.15 * part(t, scans[i], scans[i] + 1.6) })
        many.forEach((g, i) => size(g, pop(part(t, 8.2 + i * 0.12, 8.7 + i * 0.12)) * (1 - ramp(t, 14.2 + i * 0.05, 14.8 + i * 0.05))))
        others.forEach((p) => { const i = p.i, s = 8.6 + i * 0.35, u = part(t, s, s + 5), dir = i % 2 ? -1 : 1, X = lerp(dir > 0 ? 24 : 27.7, dir > 0 ? 27.7 : 24, u), Z = [15.45, 14.85, 12.35, 13.35][i] + 0.03 * Math.sin(u * 9); p.g.visible = u > 0 && u < 1; p.g.position.set(X, Math.max(Y + 0.015, ground(X, Z)), Z); p.g.rotation.y = (dir * Math.PI) / 2; p.g.scale.setScalar((i === 2 ? 1 : 1.25) * Math.max(0.01, Math.min(1, u * 12, (1 - u) * 12))); p.walk(t * 12 + i, 0.75); p.armR.rotation.x = -1.2 })
      },
      focus: 0.19 * NEAR, look: [0, 0.6, -0.6], photo: 9.6,
    })
  }

  // ---------- farms on Nes and round about ----------
  for (const [c, x, z, a] of [['#c8473a', 25.6, 0.2, 0.2], ['#f4ead4', 26.6, 0.9, -0.1], ['#c8473a', 29, 1.3, 0.4], ['#f4ead4', 30, 0.7, 0.1], ['#e4b04a', 22.8, 0.9, 0], ['#c8473a', 19.1, -4, 0.3], ['#f4ead4', 19.9, -3.1, 0], ['#c8473a', 43.3, -5, 0.3], ['#f4ead4', 42.2, -5.4, 0], ['#c8473a', 14.4, 0.1, 0.2], ['#e4b04a', 13.4, 0.6, 0]] as const) homeAt(c, x, z, { w: 0.62, d: 0.8, h: 0.48, turn: a })
  for (const [x, z, w, d, a] of [[27.8, -0.4, 1.7, 1.1, 0.2], [24, -0.9, 1.4, 1, -0.2], [18.6, -6.3, 1.7, 1.2, 0.3], [21, -12.6, 1.8, 1.2, -0.1], [30.6, -14, 1.7, 1.1, 0.1]] as const) { const g = kit.group(root, x, ground(x, z), z); g.rotation.y = a; for (let i = 0; i < Math.floor(d / 0.2); i++) kit.box(g, '#cbdae6', w, 0.03, 0.06, 0, 0.02, -d / 2 + 0.1 + i * 0.2) }
  // Shoppers and neighbours.
  for (const [x, z, c] of [[27.9, 16.2, '#e9b23b'], [22.4, 16.6, '#2b5f9e'], [34.9, -9.4, '#6f9e5b'], [32.9, -10.4 + 1, '#c8372d'], [37.95, 14.9, '#8a5a9e']] as const) folk(root, x, ground(x, z), z, c, 0.9, dice(x, z) * 6)

}
