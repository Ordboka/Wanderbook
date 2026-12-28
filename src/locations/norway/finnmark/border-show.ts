// Two counties and a man with a ribbon.
import { TAU, boing, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { Cue } from '@/engine/party'
import type { Stage } from './alta/stage'
import type { Rest } from './nordkapp/rest'

export function divorce({ kit, root, sound, sparks, secret, nap, show, height, spots }: Stage) {
  const [x, z] = spots.divorce, spot = kit.live(root, x, height(x, z), z), y = (u: number, v: number) => height(x + u, z + v) - spot.position.y
  /** A small county with eyes and feet: a lump of its own land. */
  const county = (side: number) => {
    const g = kit.live(spot), body = kit.live(g), feet = [-1, 1].map((s) => { const f = kit.live(g, s * 0.13, 0.03, 0.04); kit.ball(f, '#4a3a30', 0.075, 0, 0, 0.02, 0.05, 0.1); return f })
    kit.ball(body, side > 0 ? '#c9803f' : '#6f9a5b', 0.36, 0, 0.36, 0, 0.32, 0.3)
    if (side > 0) { for (const [u, w, r, c] of [[0.1, 0.05, 0.17, '#b5523a'], [-0.14, 0.06, 0.15, '#d0a850'], [0.02, -0.12, 0.17, '#d0a850']] as const) kit.ball(body, c, r, u, 0.56, w, 0.13); for (const s of [-1, 1]) { kit.tube(body, '#a98a68', [[s * 0.1, 0.64, 0], [s * 0.24, 0.8, 0], [s * 0.2, 0.98, 0.02]], 0.022); kit.rod(body, '#a98a68', [s * 0.21, 0.78, 0], [s * 0.34, 0.88, 0.02], 0.016) } }
    else for (const [u, h, r, w] of [[-0.15, 0.34, 0.15, 0], [0.04, 0.46, 0.17, -0.04], [0.2, 0.28, 0.13, 0.02]]) { kit.cone(body, '#5f656e', r, h, u, 0.56, w, 6); kit.cone(body, '#ffffff', r * 0.45, h * 0.42, u, 0.56 + h * 0.61, w, 6) }
    const eyes = kit.live(body, 0, 0.44, 0.27); for (const s of [-1, 1]) { kit.ball(eyes, '#ffffff', 0.062, s * 0.09, 0, 0); kit.ball(eyes, '#1d1a22', 0.03, s * 0.09, 0, 0.045) }
    const brows = [-1, 1].map((s) => { const b = kit.live(body, s * 0.09, 0.53, 0.31); kit.box(b, '#3a2c26', 0.11, 0.022, 0.02); return b }), smile = kit.live(body, 0, 0.27, 0.285); kit.box(smile, '#3a2c26', 0.1, 0.018, 0.02)
    return { g, body, feet, eyes, brows, smile, side }
  }
  const pair = [county(-1), county(1)], suit = kit.person(spot, 0, 0, 0, { coat: '#2b3350', trousers: '#2b3350', hair: '#4a3a30', size: 0.92 }), tie = kit.box(suit.g, '#c8372d', 0.028, 0.12, 0.012, 0, 0.2, 0.082); tie.rotation.x = -0.15
  const band = kit.live(spot), red = '#d8372f'; for (const w of [-1, 1]) kit.box(band, red, 1, 0.075, 0.018, 0, 0, w * 0.315); const caps = [-1, 1].map((s) => { const c = kit.live(spot), m = kit.ring(c, red, 0.32, 0.02); m.rotation.x = Math.PI / 2; m.scale.set(1.14, 1, 2.2); c.userData.side = s; return c })
  const bow = kit.live(spot); for (const s of [-1, 1]) kit.ball(bow, red, 0.12, s * 0.11, 0.02, 0, 0.075, 0.035).rotation.z = s * 0.35; kit.ball(bow, '#b52a24', 0.045); for (const s of [-1, 1]) kit.box(bow, red, 0.045, 0.2, 0.014, s * 0.05, -0.2, 0).rotation.z = s * 0.25
  nap('divorce', ...pair.map((c): Rest => [c.g]), [suit.g])
  secret('divorce', spot, {
    seconds: 11.5,
    cues: [[0.2, () => sound.tune('67:1 67:.7 67:.3 72:2', { bpm: 170, voice: 'organ', vol: 0.08 })], [2.6, () => sound.note(50, { voice: 'brass', dur: 0.4, vol: 0.12 })], [3, () => sound.note(45, { voice: 'brass', dur: 0.5, vol: 0.12 })], ...Array.from({ length: 8 }, (_, i): Cue => [3.6 + i * 0.3, () => sound.glide(160 + i * 45, 190 + i * 50, { dur: 0.24, vol: 0.08, type: 'triangle' })]), [6.2, () => { sound.glide(1200, 180, { dur: 0.35, vol: 0.16, type: 'triangle' }); sound.note(43, { voice: 'wood', vol: 0.3 }); sparks.burst(spot.localToWorld(bow.position.clone()), { n: 30, colors: [red, '#ff8a7a', '#ffffff'], up: 1.8, speed: 1.2, size: 0.05 }) }], [7.6, () => sound.note(41, { voice: 'wood', vol: 0.25 })], [8.4, () => sound.tune('76:.5 72:.5 79:1', { bpm: 170, voice: 'glass', vol: 0.1 })]],
    idle(t) { for (const c of pair) c.g.position.y = y(c.g.position.x, 0) },
    play(t) {
      const snap = 6.2, tug = part(t, 3.4, snap), free = t > snap ? 1 - Math.exp(-(t - snap) * 5) : 0, back = ramp(t, 10.3, 11.3), stretch = 0.34 * tug ** 1.5 + 0.05 * tug * Math.sin(t * 13), apart = (0.4 + stretch + 0.36 * free) * (1 - back) + 0.4 * back
      for (const c of pair) {
        const { g, body, feet, eyes, brows, smile, side } = c, walk = tug > 0 && tug < 1, bye = hold(t, 8.3, 8.7, 9.7, 10.1), gx = side * apart; g.position.set(gx, y(gx, 0) + (free > 0 && t < 7 ? 0.25 * hop(t, snap, 6.7) : 0), 0)
        g.rotation.y = side * (0.9 * ramp(t, 3, 3.4) * (1 - ramp(t, 7.4, 7.9)) - 0.35 * hold(t, 7.9, 8.2, 10, 10.4)); body.rotation.z = -side * (0.28 * tug * (1 - free) + 0.12 * Math.sin(t * 13) * (walk ? 1 : 0)) + side * 0.08 * bye * Math.sin(t * 9); body.scale.set(1 - 0.1 * tug * (1 - free), 1 + 0.09 * tug * (1 - free) + 0.12 * boing(t, snap, 14, 3), 1)
        feet.forEach((f, i) => { f.position.y = 0.03 + (walk ? 0.07 * Math.max(0, Math.sin(t * 15 + i * Math.PI)) : 0) }); const cross = 1 - ramp(t, 6.3, 6.7) * (1 - back); brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * 0.42 * cross; b.position.y = 0.53 + 0.045 * (1 - cross) }); smile.scale.set(1 + 0.5 * (1 - cross), 1 + 1.6 * (1 - cross), 1); eyes.position.x = -side * 0.02 * hold(t, 1.6, 2, 3, 3.4)
      }
      // The suit is very pleased with himself, until physics joins the meeting.
      const pat = hold(t, 0.3, 0.6, 2, 2.4), spin = part(t, snap, 7.5), sit = ramp(t, 7.4, 7.7) * (1 - ramp(t, 10, 10.6)), sz = lerp(0.52, 0.6, ramp(t, snap, 6.8)) * (1 - back) + 0.52 * back
      suit.g.position.set(0, y(0, sz) + 0.55 * hop(t, snap, 7.4) - 0.14 * sit + 0.03 * pat * Math.abs(Math.sin(t * 9)), sz); suit.g.rotation.set(0, TAU * 3 * (1 - (1 - spin) ** 2), 0.1 * tug * (1 - free) * Math.sin(t * 24)); suit.legL.rotation.x = suit.legR.rotation.x = -1.4 * sit; suit.armL.rotation.z = -(1.2 * pat + 1.5 * tug * (1 - free) + 0.6 * sit); suit.armR.rotation.z = 1.2 * pat + 1.5 * tug * (1 - free) + 0.6 * sit; suit.head.rotation.x = 0.4 * sit; suit.head.rotation.z = 0.25 * Math.sin(t * 5) * hold(t, 7.5, 7.7, 8.4, 9)
      const tied = t < snap ? 1 : ramp(t, 10.9, 11.4), w = apart; band.visible = tied > 0.02; band.position.set(0, y(0, 0) + 0.3, 0); band.scale.set(Math.max(0.01, w * 2 * tied), 1 - 0.55 * tug * (t < snap ? 1 : 0), 1); caps.forEach((c) => { const s = c.userData.side as number; show(c, tied); c.position.set(s * w, y(s * w, 0) + 0.3, 0) }); show(bow, tied); bow.position.set(0, y(0, 0.3) + 0.36, 0.34); bow.scale.x *= 1 - 0.3 * tug * (t < snap ? 1 : 0)
    },
    focus: 0.1, look: [0, 0.4, 0.2], photo: 5.8, walk: [[0, 6, 36, 1]],
  })
}
