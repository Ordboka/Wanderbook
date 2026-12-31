import * as T from 'three'
import type { Paint, P2, P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type place from './location'

/** What the parts of this scene share: the world itself, and the small helpers and colours from scene.ts. */
export interface Shared {
  world: World3D<keyof (typeof place)['secrets'] & string>
  G: number
  skin: string; slate: string; tile: string; white: string; wood: string; barn: string; stone: Paint
  size(g: T.Object3D, k: number): void
  spot(g: T.Object3D, x?: number, y?: number, z?: number): T.Vector3
  curve(pts: P3[]): T.CatmullRomCurve3
  sail(g: T.Object3D, c: T.CatmullRomCurve3, k: number, back?: boolean): void
  splash(at: T.Vector3, n?: number): void
  doll(p: T.Object3D, coat: Paint, dress?: { trousers?: string; hair?: string; skirt?: string; hat?: string }, x?: number, z?: number, turn?: number): T.Group
}

/** Six small stories from around the county, each at its own spot. */
export function stories({ world: { kit, root, sound, sparks, secret }, G, skin, slate, tile, white, wood, stone, size, spot, curve, sail, splash, doll }: Shared) {
  // ---------- a radar in the grass ----------
  const dig = kit.live(root, 12.7, G, 6.4)
  kit.area(dig, '#c9b36c', [[-1.25, -0.8], [1.25, -0.8], [1.25, 0.95], [-1.25, 0.95]], { soft: false, y: -0.02, h: 0.05 }); for (let i = 0; i < 7; i++) kit.box(dig, '#b59f5c', 2.4, 0.012, 0.03, 0, 0.03, -0.68 + i * 0.25)
  { const g = kit.group(dig, 1, 0, -1.3); kit.lathe(g, '#7fae5f', [[0.62, 0], [0.5, 0.25], [0.24, 0.42], [0, 0.45]], 0, 0, 0, 16); kit.tree(g, 0.05, 0, 0.45, 0.42) } // Jellhaugen, the mound that everybody could see
  const ghost = kit.live(dig, 0, 0.05, 0.05), glowing = kit.lit('#7dffd0'), frame: T.Object3D[] = []
  const shipLine = (p: T.Object3D, y: number, k: number) => { for (const s of [-1, 1]) kit.tube(p, glowing, Array.from({ length: 9 }, (_, i): P3 => { const u = -1 + i / 4; return [u * k, y + 0.28 * Math.abs(u) ** 3 * (y > 0.02 ? 1 : 0), s * 0.36 * (1 - Math.abs(u) ** 2.4) * (y > 0.02 ? 1 : 0.8)] }), 0.02) }
  for (let i = 0; i < 6; i++) { const g = kit.live(ghost, 0, 0, 0), x = -0.75 + i * 0.3; kit.rod(g, glowing, [x, 0.005, -0.3 * (1 - Math.abs(x) ** 2.4)], [x, 0.005, 0.3 * (1 - Math.abs(x) ** 2.4)], 0.016); frame.push(g) }
  const outlineG = kit.live(ghost); shipLine(outlineG, 0.005, 0.95); kit.rod(outlineG, glowing, [-0.95, 0.005, 0], [0.95, 0.005, 0], 0.02)
  const spirit = kit.live(dig, 0, 0, 0); shipLine(spirit, 0.22, 1.05); shipLine(spirit, 0.12, 0.98); for (const s of [-1, 1]) kit.tube(spirit, glowing, [[s * 1.02, 0.42, 0], [s * 1.16, 0.7, 0], [s * 1.08, 0.88, 0], [s * 0.98, 0.8, 0]], 0.025); for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3, w = 0.36 * (1 - Math.abs(x) ** 2.4); kit.tube(spirit, glowing, [[x, 0.24, -w], [x, 0.03, 0], [x, 0.24, w]], 0.016) } kit.rod(spirit, glowing, [0, 0.05, 0], [0, 1.15, 0], 0.022); kit.box(spirit, kit.glass('#7dffd0', 0.35), 0.03, 0.62, 0.9, 0.04, 0.45, 0); spirit.children[spirit.children.length - 1].rotation.y = 0.5
  const quad = kit.live(dig), wheels: [number, number][] = [[-0.12, -0.1], [0.12, -0.1], [-0.12, 0.1], [0.12, 0.1]]
  kit.box(quad, '#d8573c', 0.3, 0.09, 0.14, 0, 0.09, 0); for (const [x, z] of wheels) { const w = kit.disk(quad, '#22202b', 0.07, 0.05, x, 0.07, z - 0.025, 0.07, 10); w.rotation.x = Math.PI / 2 } kit.rod(quad, '#33394a', [0.1, 0.16, -0.08], [0.1, 0.24, 0.08], 0.014); kit.box(quad, '#ffd23f', 0.14, 0.08, 0.36, 0.34, 0.03, 0)
  { const m = doll(quad, '#ffb03a', { hat: '#ffffff' }, -0.05, 0, Math.PI / 2); m.position.y = 0.1; m.scale.setScalar(0.72) }
  const lanes: P2[] = [[-1.05, -0.6], [1.0, -0.6], [1.05, -0.2], [-1, -0.2], [-1.05, 0.2], [1, 0.2], [1.05, 0.6], [-1.05, 0.75]], sweep = curve(lanes.map(([x, z]): P3 => [x, 0.03, z]))
  secret('radar', dig, {
    seconds: 11,
    cues: [
      [0.2, () => sound.glide(90, 130, { dur: 4.6, type: 'sawtooth', vol: 0.035 })], ...[0.8, 1.5, 2.1, 2.6, 3, 3.4, 3.8, 4.2, 4.6].map((s, i): [number, () => void] => [s, () => sound.note(i > 2 ? 88 : 76, { voice: 'glass', dur: 0.12, vol: 0.09 })]),
      [5.4, () => sound.tune('50:1 57:1 62:2', { voice: 'organ', bpm: 100, vol: 0.12 })], [8.4, () => sound.hiss({ from: 700, to: 250, dur: 1.4, vol: 0.08 })],
    ],
    play(t) {
      const k = ramp(t, 0.2, 5.2) - (t > 9.6 ? 1 : 0), u = Math.max(0.001, Math.min(0.999, k))
      sail(quad, sweep, u); size(quad, t > 9 && t < 9.6 ? 1 - part(t, 9, 9.5) : t >= 9.6 ? pop(part(t, 9.7, 10.3)) : 1)
      const fade = 1 - ramp(t, 9, 9.8)
      frame.forEach((g, i) => { const v = ramp(t, 1.6 + i * 0.4, 2.1 + i * 0.4) * fade; g.visible = v > 0.02; g.scale.z = Math.max(0.01, v) })
      const o = ramp(t, 3.4, 5) * fade; outlineG.visible = o > 0.02; outlineG.scale.set(Math.max(0.01, o), 1, Math.max(0.01, o))
      const s = ramp(t, 5.2, 6.4) * (1 - ramp(t, 8.4, 9.4)); size(spirit, s); spirit.position.set(0.05 * Math.sin(t * 1.3), 0.12 + 0.4 * s + 0.05 * Math.sin(t * 2.4), 0.05); spirit.rotation.set(0.07 * Math.sin(t * 1.9), 0, 0.06 * Math.sin(t * 2.4 + 1))
    },
    focus: 0.12, look: [0, 0.85, 0], photo: 7,
  })

  // ---------- the first raincoat ----------
  const wharf = kit.live(root, -13.3, G, -15.3)
  wharf.rotation.y = -0.35
  kit.area(root, '#c9c2b6', [[-14, -16.1], [-12.5, -16], [-12.5, -14.8], [-13.9, -14.7]], { soft: false, y: 0.05, h: G - 0.01 })
  kit.house(wharf, '#b8402f', 0.95, -0.22, { w: 0.6, d: 0.7, h: 0.5, roof: slate, chimney: false }); kit.sign(wharf, 'OILSKINS', 0.15, 0.95, 0.42, 0.19)
  for (const x of [0.62, 1.3]) kit.rod(wharf, wood, [x - 0.35, 0, 0.75], [x - 0.35, 0.62, 0.75], 0.02); kit.rod(wharf, wood, [0.22, 0.6, 0.75], [1, 0.6, 0.75], 0.014)
  const coat = (p: T.Object3D, c: string) => { const g = kit.live(p); kit.lathe(g, c, [[0, 0], [0.13, 0], [0.12, 0.1], [0.085, 0.2], [0, 0.23]], 0, 0, 0, 10); for (const s of [-1, 1]) kit.rod(g, c, [s * 0.08, 0.19, 0], [s * 0.15, 0.05, 0.01], 0.032); return g }
  const drying = [0, 1].map((i) => { const g = coat(wharf, '#f4bd2a'); g.position.set(0.45 + i * 0.34, 0.34, 0.75); return g }) // hung out to dry between coats of oil
  const captain = kit.person(wharf, -0.15, 0, 0.35, { coat: '#3f5e86', trousers: '#33394a', hair: '#8a5a3a', size: 1.35 }); kit.ball(captain.head, '#8a5a3a', 0.075, 0, 0.01, 0.045, 0.05, 0.05)
  const oilskin = coat(captain.g, '#f4bd2a'); oilskin.position.y = 0.1; const hood = kit.live(captain.head, 0, 0.115, 0); kit.disk(hood, '#f4bd2a', 0.15, 0.02, 0, 0, -0.03, 0.13, 12); kit.ball(hood, '#f4bd2a', 0.095, 0, 0.02, -0.01, 0.075)
  const maren = kit.person(wharf, 0.66, 0, 0.46, { coat: '#7a4d8c', hair: '#c9a14f', size: 1.3 }); kit.lathe(maren.g, '#5b3a6b', [[0, 0], [0.15, 0], [0.1, 0.2], [0, 0.22]], 0, 0, 0, 10); kit.box(maren.g, '#fffdf6', 0.12, 0.22, 0.02, 0, 0.03, 0.12)
  const brush = kit.live(maren.armR, 0.03, -0.15, 0); kit.rod(brush, wood, [0, 0, 0], [0, 0, 0.2], 0.014); kit.box(brush, '#e2b04a', 0.05, 0.08, 0.08, 0, -0.04, 0.22); kit.disk(wharf, '#8fa3ad', 0.08, 0.14, 0.42, 0, 0.6, 0.1, 12); kit.disk(wharf, '#e2b04a', 0.085, 0.01, 0.42, 0.13, 0.6, 0.085, 12)
  const shower = kit.cloud(wharf, -0.15, 1.75, 0.35, 0.75, '#8b95a5'), rain = Array.from({ length: 14 }, (_, i) => { const g = kit.live(wharf); kit.rod(g, '#bfe4f2', [0, 0, 0], [0, 0.14, 0], 0.013); return g })
  secret('raincoat', wharf, {
    seconds: 11,
    cues: [
      [0.5, () => sound.hiss({ from: 2600, to: 2200, dur: 2.6, vol: 0.09 })], [1.6, () => sound.glide(420, 240, { dur: 0.4, type: 'triangle' })], [2.9, () => splash(spot(captain.g, 0, 0.3, 0), 22)],
      ...[3.8, 4.3, 4.8].map((s, i): [number, () => void] => [s, () => sound.note(64 + i * 3, { voice: 'wood', dur: 0.15 })]), [5.6, () => sound.tune('67:.5 72:.5 76', { voice: 'glass', bpm: 190 })],
      [6.4, () => sound.hiss({ from: 3000, to: 2600, dur: 3, vol: 0.1 })], ...[7, 7.5, 8, 8.5].map((s): [number, () => void] => [s, () => sound.note(91, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [8.8, () => sound.tune('60:.5 64:.5 67:.5 72', { voice: 'brass', bpm: 200 })],
    ],
    play(t) {
      const wet1 = hold(t, 0.4, 0.7, 2.7, 3), wet2 = hold(t, 6.2, 6.5, 9, 9.4), on = hold(t, 5.3, 5.6, 9.8, 10.2)
      size(shower, 0.75 * (hold(t, 0.1, 0.5, 2.9, 3.4) + hold(t, 5.9, 6.3, 9.2, 9.8)))
      rain.forEach((g, i) => { const k = (t * 1.9 + dice(i, 3)) % 1, a = dice(i, 5) * TAU, r = 0.36 * Math.sqrt(dice(i, 6)), hit = wet2 > 0.1 && r < 0.2 && k > 0.62; g.visible = wet1 + wet2 > 0.1; g.position.set(-0.15 + Math.cos(a) * r * (hit ? 1 + (k - 0.62) * 5 : 1), hit ? 0.72 + 0.3 * hop(k, 0.62, 1) : 1.6 - 1.5 * k, 0.35 + Math.sin(a) * r * (hit ? 1 + (k - 0.62) * 5 : 1)); g.rotation.z = hit ? 1.2 * Math.cos(a) : 0 })
      size(oilskin, on); size(hood, on)
      const sad = hold(t, 0.7, 1.2, 2.6, 2.9); captain.head.rotation.x = 0.45 * sad; captain.armL.rotation.z = -0.4 * sad; captain.armR.rotation.z = 0.4 * sad + 2.6 * hold(t, 8.7, 9, 9.7, 10); captain.g.rotation.y = 0.5 * Math.sin(t * 26) * hold(t, 2.9, 3, 3.4, 3.5) + 0.6 * hold(t, 3.6, 3.9, 5, 5.3); captain.g.position.y = 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, 7, 7.2, 8.6, 8.8)
      drying[0].position.set(lerp(0.45, 0.2, hold(t, 5, 5.3, 10.2, 10.6)), 0.34, 0.75); size(drying[0], 1 - on)
      const paintIt = hold(t, 3.6, 3.9, 5, 5.3); maren.g.rotation.y = -0.3 + 0.1 * Math.sin(t * 9) * paintIt; maren.armR.rotation.x = -(1.1 + 0.5 * Math.sin(t * 12)) * paintIt; maren.armL.rotation.z = -2.4 * hold(t, 8.7, 9, 9.7, 10)
    },
    focus: 0.11, look: [0.2, 0.85, 0.35], photo: 7.6,
  })

  // ---------- the Convention House ----------
  const manor = kit.live(root, -12.3, G, -18.5); manor.rotation.y = -0.15
  kit.box(manor, '#f2d58e', 1.6, 0.62, 0.6, 0, 0, -0.35); kit.cut(manor, '#4b4a55', [[-0.36, 0], [0.36, 0], [0.2, 0.3], [-0.2, 0.3]], 1.7, 0, 0.62, -0.35).rotation.y = Math.PI / 2; kit.box(manor, '#fffdf6', 1.66, 0.05, 0.66, 0, 0.59, -0.35)
  for (let i = 0; i < 7; i++) for (const y of [0.1, 0.37]) if (i !== 3 || y > 0.2) for (const z of [-0.655, -0.045]) { kit.box(manor, '#fffdf6', 0.13, 0.19, 0.03, -0.66 + i * 0.22, y - 0.02, z); kit.box(manor, kit.window, 0.09, 0.15, 0.05, -0.66 + i * 0.22, y, z) }
  kit.box(manor, '#fffdf6', 0.2, 0.32, 0.04, 0, 0, -0.045); kit.box(manor, '#5b4334', 0.14, 0.27, 0.06, 0, 0, -0.045); kit.cut(manor, '#f2d58e', [[-0.26, 0], [0.26, 0], [0, 0.22]], 0.3, 0, 0.62, -0.18); for (const x of [-0.5, 0.5]) kit.box(manor, '#9c5a48', 0.1, 0.24, 0.1, x, 0.86, -0.35)
  kit.box(manor, stone, 0.3, 0.05, 0.16, 0, 0, 0.05); for (const x of [-0.62, 0.62]) kit.tree(manor, x, 0.25, 0.5)
  const tableG = kit.live(manor, 0, 0, 0.62); kit.box(tableG, '#6b4a3a', 0.62, 0.03, 0.3, 0, 0.24, 0); for (const x of [-0.26, 0.26]) kit.box(tableG, '#6b4a3a', 0.04, 0.24, 0.22, x, 0, 0)
  const paper = kit.live(tableG, 0, 0.275, 0); kit.box(paper, '#fff6df', 0.26, 0.012, 0.2); for (let i = 0; i < 4; i++) kit.box(paper, '#8a7f70', 0.18, 0.004, 0.008, 0, 0.012, -0.06 + i * 0.035)
  const quill = kit.live(tableG, 0.05, 0.29, 0.04); kit.cone(quill, '#ffffff', 0.025, 0.24, 0, 0.02, 0, 5); quill.rotation.z = -0.5
  const clerks = [doll(tableG, '#2b2d36', { hair: '#d8d4cc' }, -0.18, -0.26), doll(tableG, '#5b4334', { hair: '#6d4630' }, 0.18, -0.26)], seal = kit.live(tableG, 0.07, 0.29, 0.06); kit.disk(seal, '#c8202f', 0.035, 0.015)
  const kings = [['#a8202f', '#8a5a3a'], ['#1f62a8', '#4b3a2c']].map(([c, h], i) => { const p = kit.person(manor, i ? 0.95 : -0.95, 0, 0.7, { coat: c, trousers: '#fffdf6', hair: h, size: 1.35 }); if (i) kit.ball(p.head, '#23283a', 0.13, 0, 0.17, 0, 0.05, 0.06); else for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU; kit.cone(p.head, '#e2b04a', 0.022, 0.09, Math.cos(a) * 0.07, 0.13, Math.sin(a) * 0.07 - 0.01, 5) } kit.box(p.g, '#e2b04a', 0.13, 0.02, 0.02, 0, 0.3, 0.085); return p })
  secret('treaty', manor, {
    seconds: 11,
    cues: [
      [0.3, () => sound.tune('60:.5 60:.5 64', { voice: 'brass', bpm: 180, vol: 0.08 })], [1.6, () => sound.glide(300, 180, { dur: 0.3, type: 'triangle' })], [2.1, () => sound.glide(260, 160, { dur: 0.3, type: 'triangle' })],
      ...[3.4, 3.8, 4.2, 4.6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 3400, to: 2400, dur: 0.2, vol: 0.08 })]), [5.4, () => { sound.note(43, { voice: 'wood', vol: 0.25 }); sparks.burst(spot(tableG, 0.07, 0.36, 0.1), { n: 10, colors: ['#c8202f'] }) }], [6.6, () => sound.note(79, { voice: 'glass' })], [7.4, () => sound.tune('67:.5 71:.5 74:.5 79', { voice: 'glass', bpm: 180 })],
    ],
    play(t) {
      const here = hold(t, 0.1, 0.6, 9.8, 10.4)
      size(tableG, here)
      quill.position.set(-0.08 + 0.13 * part(t, 3.3, 4.8), 0.29 + 0.015 * Math.sin(t * 30) * hold(t, 3.3, 3.4, 4.7, 4.8), 0.04); size(seal, t > 5.3 ? pop(part(t, 5.35, 5.7)) : 0)
      paper.position.y = 0.275 + 0.45 * hold(t, 6.4, 7, 8.8, 9.3); paper.rotation.x = 1.1 * hold(t, 6.4, 7, 8.8, 9.3); paper.scale.setScalar(1 + 0.9 * hold(t, 6.4, 7, 8.8, 9.3)); seal.visible = t > 5.3 && t < 6.4
      clerks.forEach((g, i) => { g.position.y = 0.08 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7.2, 7.4, 8.8, 9); g.rotation.x = 0.25 * hold(t, 3.2, 3.5, 5, 5.3) })
      kings.forEach((p, i) => { // neither will look at the other, so neither may sign
        const s = i ? 1 : -1, huff = ramp(t, 1.5 + i * 0.4, 1.9 + i * 0.4), peek = hold(t, 5.8, 6.1, 6.7, 7)
        size(p.g, 1.35 * here); p.g.position.set(s * (1.35 - 0.4 * ramp(t, 0.5, 1.4)), 0, 0.7); p.walk(t * 10, 0.6 * hold(t, 0.4, 0.6, 1.2, 1.4)); p.g.rotation.y = s * (-Math.PI / 2 + Math.PI * huff) * (1 - ramp(t, 9.4, 9.8)); p.head.rotation.y = s * 0.9 * peek; p.armL.rotation.set(-1.2 * huff, 0, 0.8 * huff); p.armR.rotation.x = p.armR.rotation.x * (1 - huff) - 1.2 * huff; p.armR.rotation.z = -0.8 * huff; p.head.rotation.x = -0.25 * huff * (1 - peek)
      })
    },
    focus: 0.11, look: [0, 0.75, 0.4], photo: 4.4,
  })

  // ---------- the youngest traveller ----------
  const yard = kit.live(root, -0.1, G, -3.78)
  yard.rotation.y = -0.2
  kit.house(yard, white, -0.45, -0.35, { w: 0.62, d: 1, h: 0.5, roof: tile, turn: Math.PI / 2, pitch: 0.7, floors: 1 }); kit.box(yard, stone, 1.02, 0.24, 0.64, -0.45, -0.22, -0.35); kit.box(yard, stone, 0.18, 0.42, 0.1, 0.55, 0, -0.35); kit.disk(yard, '#6d6158', 0.07, 0.03, 0.55, 0.28, -0.3).rotation.x = Math.PI / 2; for (const x of [-1.24, 0.42]) kit.tree(yard, x, -0.6, 0.5)
  const cradle = kit.live(yard, 0.15, 0, 0.56), sled = kit.live(cradle)
  for (const s of [-1, 1]) { kit.tube(sled, wood, [[-0.3, 0.02, s * 0.12], [0.2, 0.02, s * 0.12], [0.34, 0.12, s * 0.12]], 0.018); kit.rod(sled, wood, [-0.18, 0.02, s * 0.12], [-0.18, 0.12, s * 0.11], 0.014); kit.rod(sled, wood, [0.12, 0.02, s * 0.12], [0.12, 0.12, s * 0.11], 0.014) }
  kit.box(sled, '#c98a4a', 0.44, 0.13, 0.24, -0.04, 0.11, 0); kit.box(sled, '#ffffff', 0.4, 0.06, 0.2, -0.04, 0.2, 0); kit.box(sled, '#7fb4d8', 0.26, 0.05, 0.22, 0.05, 0.235, 0)
  const baby = kit.live(cradle, -0.14, 0.32, 0); kit.ball(baby, '#e9d9c0', 0.115, 0, 0, 0); kit.ball(baby, skin, 0.09, 0.045, 0, 0); for (const s of [-1, 1]) { kit.ball(baby, '#241d2b', 0.013, 0.125, 0.02, s * 0.035) } kit.ball(baby, '#e88a80', 0.02, 0.135, -0.03, 0); kit.cone(baby, '#c98a4a', 0.07, 0.1, 0, 0.08, 0, 8)
  const pups = [0, 1, 2, 3].map((i) => { const g = kit.live(cradle, 0.62 + Math.floor(i / 2) * 0.32, 0, (i % 2 ? 1 : -1) * 0.12), c = ['#6d6158', '#fffdf6', '#4b3a2c', '#a39d95'][i]; kit.ball(g, c, 0.11, 0, 0.13, 0, 0.065, 0.06); kit.ball(g, c, 0.055, 0.12, 0.19, 0); kit.ball(g, '#2b2024', 0.018, 0.175, 0.185, 0); for (const s of [-1, 1]) { kit.cone(g, c, 0.022, 0.05, 0.1, 0.225, s * 0.03, 4); for (const x of [-0.07, 0.07]) kit.rod(g, c, [x, 0.12, s * 0.035], [x, 0, s * 0.035], 0.018) } kit.tube(g, c, [[-0.1, 0.16, 0], [-0.17, 0.22, 0], [-0.13, 0.28, 0]], 0.02); return g }), traces = kit.live(cradle); for (const s of [-1, 1]) kit.rod(traces, '#8a5a3a', [0.3, 0.12, s * 0.06], [0.98, 0.14, s * 0.12], 0.008)
  const banner = kit.live(cradle, -0.3, 0.2, 0); kit.flag(banner, 0, 0, 0, { h: 0.7 })
  const parents = [doll(yard, '#33394a', { hat: '#23283a' }), doll(yard, '#a8433a', { skirt: '#5b4a6b', hair: '#8a5a3a' })]
  const loopY = curve([[0.15, 0, 0.56], [0.8, 0, 0.58], [1.28, 0, 0.93], [0.9, 0, 1.36], [0.1, 0, 1.46], [-1.05, 0, 1.4], [-1.6, 0, 0.98], [-1.1, 0, 0.6], [0.15, 0, 0.56]]), ahead = new T.Vector3()
  /** The dogs follow the track in front of the sledge, so they swing out neither into the farm nor into the parents. */
  const lead = (k: number, far: number, bend: number) => { const way = k + (far * 1.15) / loopY.getLength(); loopY.getPointAt(Math.min(1, way), ahead).x += Math.max(0, way - 1) * loopY.getLength(); ahead.sub(cradle.position).applyAxisAngle(new T.Vector3(0, 1, 0), -cradle.rotation.y).divideScalar(1.15); return ahead.set(lerp(far, ahead.x, bend), 0, lerp(0, ahead.z, bend)) }
  secret('traveller', yard, {
    seconds: 9.5,
    cues: [
      [0.3, () => sound.glide(700, 950, { dur: 0.3 })], [1, () => sound.glide(700, 950, { dur: 0.3 })], [1.8, () => { sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 200 }); sparks.burst(spot(cradle, 0.7, 0.2, 0), { n: 24, colors: ['#ffffff', '#e8f4fa'], up: 0.8 }) }],
      ...[2.4, 3.1, 3.8, 4.5, 5.2, 5.9].map((s, i): [number, () => void] => [s, () => { sound.glide(500 + (i % 3) * 90, 300, { dur: 0.09, type: 'square', vol: 0.045 }); sound.glide(560, 320, { dur: 0.09, delay: 0.16, type: 'square', vol: 0.045 }) }]), [7.2, () => sound.tune('67:.5 72:.5 76:.5 79', { voice: 'brass', bpm: 200 })],
    ],
    play(t) {
      const k = ramp(t, 2.1, 7), snow = hold(t, 1.7, 2.1, 7.9, 8.5)
      if (t > 0 && k > 0 && k < 1) sail(cradle, loopY, k); else { cradle.position.set(0.15, 0, 0.56); cradle.rotation.y = 0 }
      cradle.rotation.z = 0.35 * Math.sin(t * 4) * hold(t, 0, 0.2, 1.3, 1.6) * 0.4; cradle.scale.setScalar(1 + 0.15 * snow)
      pups.forEach((g, i) => { size(g, snow * pop(part(t, 1.7 + i * 0.08, 2.2 + i * 0.08))); const row = 0.62 + Math.floor(i / 2) * 0.32, bend = ramp(k, 0.02, 0.12), near = lead(k, row - 0.12, bend).clone(), at = lead(k, row, bend), way = Math.atan2(near.z - at.z, at.x - near.x), side = (i % 2 ? 1 : -1) * 0.12; g.position.set(at.x + side * Math.sin(way), 0.05 * Math.abs(Math.sin(t * 13 + i * 1.6)) * snow, at.z + side * Math.cos(way)); g.rotation.y = way; if (i === 2) traces.rotation.y = Math.atan2(-at.z, at.x) }); traces.visible = snow > 0.5; size(banner, snow)
      baby.position.y = 0.32 + 0.05 * snow + 0.09 * Math.abs(Math.sin(t * 9)) * hold(t, 7, 7.2, 7.9, 8.1); baby.rotation.y = 0.4 * Math.sin(t * 2.2)
      parents.forEach((g, i) => { size(g, t > 0 ? 1.05 * part(t, 0, 0.3) * (1 - ramp(t, 8.8, 9.3)) : 0); g.position.set(-0.05 + i * 0.32, 0.1 * hop(t, 2.2, 2.6), 0.08); g.rotation.y = 0.2 + 1.2 * Math.sin(k * TAU) * (t > 2 ? 1 : 0) })
    },
    idle(t) { cradle.rotation.z = 0.09 * Math.sin(t * 1.8); baby.rotation.y = 0.5 * Math.sin(t * 0.9) },
    focus: 0.1, look: [0, 0.45, 0.3], photo: 4,
  })

  // ---------- something inside the mountain ----------
  const papermill = kit.group(root, 20.95, G, 5.45); papermill.rotation.y = 0.2
  for (const [x, z, w, h, d, c] of [[-0.55, 0, 0.6, 0.55, 0.6, '#b9624a'], [0.1, 0, 0.7, 0.42, 0.6, '#d9dee0']] as [number, number, number, number, number, string][]) kit.block(papermill, c, w, h, d, x, z, { roof: '#6f7d78' }); kit.disk(papermill, '#a9583f', 0.08, 1.35, -0.3, 0, -0.38, 0.06, 12)
  const cave = kit.live(root, 22.6, G, 5.55); cave.rotation.y = -0.15
  kit.ball(cave, '#8b8a84', 0.75, 0, 0.1, -0.55, 0.85, 0.5); kit.box(cave, '#c9c5bd', 0.86, 0.68, 0.2, 0, 0, -0.1); kit.box(cave, '#2b2d36', 0.58, 0.5, 0.06, 0, 0, 0.0)
  const doors = [-1, 1].map((s) => { const g = kit.live(cave, s * 0.29, 0, 0.05); kit.box(g, '#d9a23a', 0.28, 0.48, 0.04, -s * 0.14, 0, 0); for (let i = 0; i < 3; i++) kit.box(g, '#33394a', 0.27, 0.04, 0.045, -s * 0.14, 0.06 + i * 0.16, 0); return g })
  const core = kit.live(cave, 0, 0.05, -0.02), halo = kit.live(cave, 0, 0.3, 0.25); kit.box(core, kit.lit('#59c8ff'), 0.52, 0.4, 0.05); for (let i = 0; i < 5; i++) kit.box(core, '#e8f9ff', 0.03, 0.36, 0.06, -0.2 + i * 0.1, 0.02, 0); kit.halo(halo, '#59b8ff', 1.7, 0, 0, 0, { always: true, strength: 0.75 })
  const pipe = kit.live(cave), pipeline: P3[] = [[-0.5, 0.35, 0.05], [-0.62, 0.5, 0.2], [-0.85, 0.5, 0.25], [-1.1, 0.4, 0.2], [-1.25, 0.3, 0.12]]; kit.tube(pipe, '#cfd6d8', pipeline, 0.045); for (const x of [-0.7, -1]) kit.rod(pipe, '#8a8f94', [x, 0, 0.24], [x, 0.46, 0.24], 0.014)
  const lump = [0, 1, 2].map(() => { const g = kit.live(cave); kit.ball(g, '#e9f4f8', 0.085); return g }), steamway = curve(pipeline)
  const roll = kit.live(cave, -1.5, 0, 0.75), sheetP = kit.live(roll, 0, 0, 0); { const m = kit.disk(roll, '#ffffff', 0.2, 0.5, -0.25, 0.2, 0, 0.2, 18); m.rotation.z = -Math.PI / 2; const c = kit.disk(roll, '#c9a87a', 0.05, 0.54, -0.27, 0.2, 0, 0.05, 8); c.rotation.z = -Math.PI / 2 } kit.box(sheetP, '#ffffff', 0.46, 0.015, 1, 0, 0.012, 0.5); for (let i = 0; i < 7; i++) kit.box(sheetP, '#8a7f70', 0.34, 0.004, 0.03, 0, 0.027, 0.18 + i * 0.11)
  const scientist = kit.person(cave, 0.62, 0, 0.35, { coat: '#ffffff', trousers: '#3a4660', hair: '#4b3a2c', size: 1.05 }); kit.disk(scientist.head, '#ffd23f', 0.1, 0.05, 0, 0.12, 0, 0.07, 12)
  secret('reactor', cave, {
    seconds: 11,
    cues: [
      [0.3, () => sound.tune('76:.5 72:.5 76:.5 72:.5', { voice: 'brass', bpm: 190, vol: 0.06 })], [1.1, () => sound.glide(70, 120, { dur: 1.2, type: 'sawtooth', vol: 0.07 })], [2.4, () => sound.tune('45:4 52:4', { voice: 'organ', bpm: 100, vol: 0.12 })],
      ...[3.4, 4.2, 5, 5.8].map((s): [number, () => void] => [s, () => sound.hiss({ from: 1600, to: 700, dur: 0.6, vol: 0.13 })]), ...[4.8, 5.3, 5.8, 6.3, 6.8].map((s, i): [number, () => void] => [s, () => sound.note(50 + (i % 2) * 7, { voice: 'wood', dur: 0.15 })]), [7.4, () => sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 190 })], [8.8, () => sound.note(36, { voice: 'wood', vol: 0.25, dur: 0.8 })],
    ],
    play(t) {
      const open = hold(t, 0.8, 2, 8, 8.8), hot = hold(t, 1.6, 2.6, 7.4, 8.4)
      doors.forEach((g, i) => (g.rotation.y = (i ? 1 : -1) * 1.7 * open))
      core.visible = hot > 0.02; core.scale.y = Math.max(0.01, hot * (1 + 0.04 * Math.sin(t * 13))); size(halo, hot)
      lump.forEach((g, i) => { const k = ((t - 3.2) * 0.75 + i / 3) % 1, on = t > 3.2 && t < 7.4; g.visible = on && k > 0; g.position.copy(steamway.getPointAt(on ? Math.min(1, Math.max(0, k)) : 0)) })
      pipe.position.y = 0.012 * Math.sin(t * 34) * hold(t, 3.2, 3.4, 7.2, 7.4)
      size(roll, t > 0 ? pop(part(t, 4.3, 4.7)) * (t > 4.3 ? 1 : 0) * (1 - ramp(t, 9.6, 10.2)) : 0); sheetP.scale.z = 0.02 + 1.2 * ramp(t, 4.7, 7.2)
      scientist.g.rotation.y = -0.7 * hold(t, 0.4, 0.7, 7.6, 8); scientist.armR.rotation.x = -1.7 * hold(t, 0.5, 0.8, 1.6, 2); scientist.armL.rotation.z = -2.5 * hold(t, 7.3, 7.6, 8.4, 8.7)
    },
    focus: 0.1, look: [-0.4, 0.55, 0.3], photo: 6.4,
  })

  // ---------- the block that became a crowd ----------
  const quarry = kit.live(root, 18.9, G, 15.7); quarry.rotation.y = -0.5
  kit.area(quarry, '#cfc9c1', [[-0.9, -0.9], [0.9, -0.95], [1, 0.8], [-0.95, 0.85]], { soft: false, h: 0.035 }); for (const [x, z, w, h, d] of [[0.55, -0.85, 1.1, 0.75, 0.4], [-0.35, -0.95, 0.8, 0.5, 0.3], [1.05, -0.2, 0.4, 0.5, 0.9]]) kit.box(quarry, '#bdb7af', w, h, d, x, 0, z)
  for (const [x, z] of [[0.6, 0.6], [0.85, 0.45], [0.7, 0.8]]) kit.box(quarry, '#d6d1ca', 0.2, 0.14, 0.18, x, 0.03, z).rotation.y = x * 3
  kit.rod(quarry, wood, [-0.75, 0, -0.55], [-0.75, 1.05, -0.55], 0.035); kit.rod(quarry, wood, [-0.75, 0.2, -0.55], [0, 1.15, -0.25], 0.028); kit.rod(quarry, '#33394a', [-0.75, 1.05, -0.55], [0, 1.15, -0.25], 0.01) // a derrick
  const block = kit.live(quarry, 0, 0.05, 0.1), raw = kit.live(block), done = kit.live(block); kit.box(raw, '#d6d1ca', 0.4, 1.3, 0.4); kit.box(raw, '#c5bfb7', 0.42, 0.12, 0.42, 0.01, 0.3, 0); kit.box(raw, '#c5bfb7', 0.42, 0.1, 0.42, -0.01, 0.85, 0)
  kit.disk(done, '#cbc5bd', 0.19, 1.24, 0, 0, 0, 0.12, 10); for (let i = 0; i < 34; i++) { const h = 0.07 + (i / 34) * 1.18, a = i * 2.1, r = 0.19 - 0.06 * (i / 34), x = Math.cos(a) * r, z = Math.sin(a) * r, s = 1 - 0.35 * (i / 34); kit.ball(done, i % 3 ? '#dcd7d0' : '#cfc9c1', 0.055 * s, x * 1.12, h + 0.07, z * 1.12); kit.ball(done, i % 2 ? '#d6d1ca' : '#c5bfb7', 0.07 * s, x, h - 0.03, z, 0.1 * s) } kit.ball(done, '#e4dfd8', 0.07, 0, 1.28, 0)
  const stands: P2[] = [[-0.32, 0.56], [0.36, 0.56], [0.02, 0.62]] // clear of the block while it lies there
  const masons = [0, 1, 2].map((i) => { const [x, z] = stands[i], g = doll(quarry, ['#6b7a55', '#3b7ea1', '#a8433a'][i], { hat: i === 1 ? '#3a2f35' : undefined, hair: ['#8a5a3a', '#6d4630', '#d9b26a'][i] }, x, z, Math.atan2(-x, 0.1 - z)); g.position.y = 0.03; return g }), taps = Array.from({ length: 10 }, (_, i) => 3 + i * 0.3)
  secret('block', quarry, {
    seconds: 11,
    cues: [
      [0.3, () => sound.glide(80, 140, { dur: 1.6, type: 'sawtooth', vol: 0.07 })], [2.2, () => sound.note(33, { voice: 'wood', vol: 0.3, dur: 0.8 })],
      ...taps.map((s, i): [number, () => void] => [s, () => { sound.note(86 + (i % 3) * 2, { voice: 'bell', dur: 0.1, vol: 0.09 }); sparks.burst(spot(block, 0, 0.2 + i * 0.1, 0), { n: 7, colors: ['#e4dfd8', '#ffffff'], up: 0.8, speed: 0.9, size: 0.035 }) }]), [6.2, () => sound.tune('60:1 64:1 67:1 72:2', { voice: 'organ', bpm: 140, vol: 0.11 })],
    ],
    play(t) {
      const down = t <= 0 ? 1 : 1 - ramp(t, 0.3, 2.2) + ramp(t, 9.6, 10.6), k = ramp(t, 2.9, 6) * (1 - ramp(t, 9, 9.6))
      block.rotation.z = (-Math.PI / 2) * down; block.position.set(-0.62 * down, 0.05 + 0.2 * down, 0.1 + 0.1 * down) // it lies there until somebody raises it
      raw.visible = k < 0.98; raw.scale.set(1 - 0.35 * k, 1 - 0.1 * k, 1 - 0.35 * k); done.visible = k > 0.02; done.scale.set(0.5 + 0.55 * k, 0.55 + 0.5 * k, 0.5 + 0.55 * k); done.rotation.y = 2.4 * ramp(t, 6, 9)
      masons.forEach((g, i) => { g.position.z = stands[i][1] - 0.13 * (1 - down); g.rotation.x = 0.26 * Math.max(0, Math.sin(t * 21 + i * 2)) * hold(t, 2.8, 3, 5.9, 6.1); g.position.y = 0.03 + 0.09 * Math.abs(Math.sin(t * 7 + i)) * hold(t, 6.2, 6.4, 8.2, 8.4) })
    },
    focus: 0.11, look: [0, 0.8, 0], photo: 7,
  })
}
