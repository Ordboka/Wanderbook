import * as T from 'three'
import { TAU, boing, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { ROW, SPOT } from './land'
import { horseman, maiden, pierced } from './models'
import type { Tools } from './tools'

const bold = '800 84px system-ui, sans-serif', foam = ['#ffffff', '#d4f5f2', '#8fdbe0'], grass = '#93b562', rock = '#8a8c90'

/** A love story, with sunrise. */
export function torghatten({ kit, root, sound, sparks, act, yard, over, splash }: Tools) {
  const south = yard(-6.9, 5.4, ...SPOT.torghatten, 1.2)
  const saga = kit.live(south, -6.9, 0, 5.4)
  kit.area(south, '#4fb0b4', [[-9, 5.4], [-8.2, 4.3], [-6.9, 4], [-5.4, 4.5], [-4.9, 5.4], [-5.4, 6.2], [-6.9, 6.5], [-8.4, 6.3]], { h: 0.02 }); kit.area(south, '#d9d0b8', [[-8.6, 5.4], [-8, 4.5], [-6.9, 4.3], [-5.7, 4.7], [-5.3, 5.4], [-5.7, 6], [-6.9, 6.2], [-8.1, 6]], { h: 0.1 }); kit.area(south, grass, [[-8.4, 5.4], [-7.9, 4.7], [-6.9, 4.5], [-5.9, 4.8], [-5.5, 5.4], [-5.9, 5.85], [-6.9, 6], [-8, 5.85]], { h: 0.2 })
  for (const [x, z] of [[1.75, 1.5], [-2.75, 1.35]]) { kit.disk(south, '#4fb0b4', 0.75, 0.02, x - 6.9, 0, z + 5.4); kit.ball(south, rock, 0.55, x - 6.9, 0.02, z + 5.4, 0.13, 0.4) }
  const hat = kit.live(saga), plug = kit.live(hat, 0, 1.02, 0)
  pierced(kit, hat, { w: 1.05, h: 2, d: 0.27, hole: [0, 1.0, 0.3, 0.42], seed: 5, colors: ['#8aa35f', '#8c908d', '#9b9d9d', '#a9aaa8', '#93a86a'] }); { const b = kit.disk(plug, '#8b8f8d', 0.42, 0.7, 0, 0, -0.35, 0.42, 14); b.rotation.x = Math.PI / 2; b.scale.x = 0.74 }
  kit.lathe(hat, '#8fa865', [[1.75, 0.02], [1.68, 0.12], [1.4, 0.2], [1.05, 0.3], [0.7, 0.42], [0.5, 0.44]], 0, 0, 0, 22).scale.z = 0.52
  const king = kit.live(saga, 0, 0.1, 0); kit.ball(king, '#6f7d56', 0.4, 0, 0.42, 0, 0.45, 0.32); kit.ball(king, '#c49a72', 0.27, 0, 0.98, 0.06, 0.25); kit.ball(king, '#b8805c', 0.1, 0, 0.95, 0.34, 0.09, 0.12); kit.ball(king, '#d9d2c4', 0.26, 0, 0.78, 0.13, 0.22, 0.2); for (const s of [-1, 1]) { kit.ball(king, '#ffffff', 0.05, s * 0.1, 1.05, 0.28); kit.ball(king, '#22202b', 0.028, s * 0.1, 1.05, 0.32) }
  const fists = [-1, 1].map((s) => { const a = kit.live(king, s * 0.33, 0.62, 0.05); kit.rod(a, '#6f7d56', [0, 0, 0], [s * 0.14, -0.34, 0.08], 0.09); kit.ball(a, '#c49a72', 0.11, s * 0.15, -0.38, 0.1); return a })
  const rider = [horseman(kit, saga), horseman(kit, saga, true)], girl = [maiden(kit, saga), maiden(kit, saga, true)]
  const arrow = kit.live(saga); kit.rod(arrow, '#8a5a30', [-0.4, 0, 0], [0.4, 0, 0], 0.024); kit.cone(arrow, '#d9dfe3', 0.06, 0.16, 0.4, 0, 0, 6).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.box(arrow, '#ffffff', 0.16, 0.01, 0.08, -0.34, 0, s * 0.04)
  const sun = kit.live(saga, -0.4, 0, -2.4); kit.ball(sun, kit.lit('#ffcf4a'), 0.62); kit.halo(sun, '#ffb43a', 4, 0, 0, 0, { strength: 0.7, always: true }); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.rod(sun, kit.lit('#ffcf4a'), [Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0], [Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0], 0.045) }
  act('torghatten', saga, {
    seconds: 11,
    cues: [[0.1, () => sound.glide(300, 900, { dur: 0.6 })], ...Array.from({ length: 9 }, (_, i): [number, () => void] => [1 + i * 0.28, () => { sound.note(i % 2 ? 50 : 47, { voice: 'wood', dur: 0.07, vol: 0.18 }); sparks.burst(over(rider[0], -0.3, 0.05, 0), { n: 6, colors: foam, up: 1, speed: 0.6, size: 0.05 }) }]), [3.7, () => sound.glide(200, 340, { dur: 0.6, type: 'sawtooth', vol: 0.05 })], [4.5, () => sound.hiss({ from: 3500, to: 1200, dur: 0.3, vol: 0.16 })], [4.95, () => { sound.note(72, { voice: 'wood', dur: 0.2, vol: 0.25 }); sparks.burst(over(saga, -0.4, 1.45, 1.4), { n: 20, colors: ['#8b8f8d', '#c3b8a6'], up: 1, speed: 1 }) }], [5.8, () => sound.tune('60:1 64:1 67:1 72:3', { bpm: 170, voice: 'organ', vol: 0.12 })], [6.8, () => sound.tune('36:1 31:3', { bpm: 170, voice: 'wood', vol: 0.3 })], [8.05, () => { sound.note(28, { voice: 'organ', dur: 1, vol: 0.25 }); sound.hiss({ from: 400, to: 100, dur: 0.8, vol: 0.25 }); splash(over(saga, 0, 0.1, 0.9), 50, 2.2) }]],
    play(t) {
      const on = t > 0, stone = !on || t > 6.8
      // Running, running, running.
      const g = part(t, 0.7, 3.6), h = part(t, 1, 3.5), gx = lerp(-5.4, 1.75, g), hx = lerp(-6.9, -2.75, h)
      for (const [i, m] of girl.entries()) { m.visible = i ? stone : !stone && t > 0.5; m.position.set(on && !i ? gx : 1.75, 0.1 + (g < 1 && on ? 0.1 * Math.abs(Math.sin(t * 11)) : 0), 1.5); m.rotation.y = 0; m.rotation.z = on && g < 1 ? -0.14 : 0 }
      for (const [i, m] of rider.entries()) { m.visible = i ? stone : !stone && t > 0.8; m.position.set(on && !i ? hx : -2.75, 0.1 + (h < 1 && on ? 0.16 * Math.abs(Math.sin(t * 9)) : 0), 1.35); m.rotation.y = 0; m.rotation.z = on && h < 1 ? 0.1 * Math.sin(t * 9) : 0.28 * hold(t, 3.5, 3.8, 4.9, 5.2) }
      rider[0].gallop(h > 0 && h < 1 ? t * 13 : 0); rider[0].bow.rotation.z = 0
      const shot = part(t, 4.5, 5.3); arrow.visible = t > 3.8 && t < 5.7; arrow.position.set(lerp(-2.35, 1.0, shot) - 0.1 * hold(t, 3.8, 4.4, 4.45, 4.5), 1.42 - 1.2 * part(t, 5.3, 5.7), 1.38)
      // The hat comes off its king, stops the arrow, and lands as a mountain.
      const shrink = ramp(t, 0.1, 0.7), throwUp = ramp(t, 4.1, 4.75), grow = ramp(t, 7.3, 8.05), s = on ? lerp(lerp(1, 0.3, shrink) + 0.24 * throwUp, 1, grow) : 1
      hat.scale.setScalar(s); hat.position.set(lerp(0, -0.75, throwUp) * (1 - grow), (1.16 * shrink + (-0.29) * throwUp) * (1 - grow) + 0.5 * hop(t, 4.1, 4.75) + 0.6 * hop(t, 7.2, 8.05) + 0.06 * Math.sin(t * 4) * hold(t, 5, 5.2, 7, 7.2), lerp(0.02 * shrink, 1.38, throwUp) * (1 - grow)); hat.rotation.set(-0.55 * hold(t, 4.2, 4.7, 7.2, 8), 0.5 * hold(t, 4.2, 4.7, 7.2, 8), 0, 'YXZ')
      plug.visible = t > 0.4 && t < 4.95
      king.visible = t > 0.25 && t < 7.8; king.scale.setScalar(Math.max(0.01, hold(t, 0.25, 0.7, 7.3, 7.8))); fists.forEach((a, i) => { a.rotation.x = -2.4 * hold(t, 3.8, 4.2, 5.4, 5.8); a.rotation.z = (i ? 1 : -1) * 0.5 * hold(t, 5.6, 5.9, 7, 7.3) }); king.rotation.y = -0.7 * hold(t, 0.9, 1.3, 2.6, 3.4) + 0.4 * hold(t, 4.6, 4.9, 5.4, 5.7)
      sun.visible = t > 5.3 && t < 9.9; sun.position.y = lerp(-0.9, 1.95, ramp(t, 5.4, 6.8)) - 4 * ramp(t, 9, 9.9); sun.rotation.z = t * 0.4
    },
    focus: 0.2, look: [-0.5, 2.6, 0.8],
  })
}

/** Vega: houses for wild ducks. */
export function ducks({ kit, sound, sparks, secret, yard, over, seen }: Tools) {
  const skerry = yard(-1.4, 8.6, ...SPOT.vega, 1.25)
  const vega = kit.live(skerry, -1.4, 0, 8.6)
  kit.area(skerry, '#4fb0b4', [[-3.5, 8.8], [-2.6, 7.6], [-1, 7.4], [0.6, 7.8], [0.9, 8.9], [0, 9.9], [-1.6, 10.2], [-3, 9.9]], { h: 0.02 }); kit.area(skerry, '#e3d9bf', [[-3.2, 8.8], [-2.5, 7.9], [-1, 7.7], [0.3, 8], [0.6, 8.9], [-0.2, 9.6], [-1.6, 9.9], [-2.8, 9.6]], { h: 0.09 }); kit.area(skerry, '#a9c06a', [[-2.9, 8.7], [-2.4, 8.1], [-1, 7.95], [0.1, 8.2], [0.3, 8.8], [-0.4, 9.2], [-1.6, 9.35], [-2.6, 9.2]], { h: 0.17 })
  const eHouses = [-1.12, -0.1, 0.92].map((x, i) => { const g = kit.live(vega, x, 0.17, -0.2); g.scale.setScalar(1.25); kit.cut(g, ['#b9ab93', '#c8553d', '#9fb3ab'][i], [[-0.3, 0], [-0.3, 0.24], [0, 0.45], [0.3, 0.24], [0.3, 0], [0.19, 0], [0.19, 0.25], [-0.19, 0.25], [-0.19, 0]], 0.42); kit.box(g, '#3b332e', 0.4, 0.26, 0.02, 0, 0, -0.17); for (const s of [-1, 1]) { const r = kit.box(g, ['#6f7f4a', '#565b63', '#8a6a4c'][i], 0.42, 0.045, 0.5, s * 0.165, 0.325, 0); r.rotation.z = -s * 0.61 } kit.ball(g, '#c9a95a', 0.14, 0, 0.02, 0.1, 0.05, 0.12); return g })
  const eider = (p: T.Object3D, drake = false, size = 1) => { const g = kit.live(p), body = drake ? '#ffffff' : '#94694a'; g.scale.setScalar(size); kit.ball(g, body, 0.17, 0, 0.1, 0, 0.1, 0.11); kit.ball(g, drake ? '#22202b' : '#7a5238', 0.13, -0.05, 0.08, 0, 0.08, 0.115); kit.ball(g, body, 0.075, 0.15, 0.23, 0); if (drake) kit.ball(g, '#22202b', 0.07, 0.14, 0.27, 0, 0.045); kit.cone(g, drake ? '#e8b53c' : '#5b4a3c', 0.035, 0.1, 0.2, 0.22, 0, 6).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(g, '#1a1820', 0.013, 0.19, 0.25, s * 0.055); return g }
  const duck = eider(vega, false, 1.2), drake = eider(vega, true, 1.35), chicks = [0, 1, 2, 3, 4].map(() => { const g = kit.live(vega); kit.ball(g, '#7a5c42', 0.075, 0, 0.06, 0, 0.055, 0.06); kit.ball(g, '#8f6d4e', 0.05, 0.07, 0.13, 0); kit.cone(g, '#4b3a30', 0.02, 0.05, 0.11, 0.125, 0, 5).rotation.z = -Math.PI / 2; return g })
  const keeper = kit.person(vega, 0, 0, 0, { coat: '#5f86a8', trousers: '#4a4038', hat: '#c8372d', size: 1.45 }), broom = kit.live(keeper.g, 0.02, 0.24, 0.16); kit.rod(broom, '#a98a63', [0, 0.18, 0], [0, -0.18, 0.12], 0.015); kit.cone(broom, '#d9b45a', 0.08, 0.13, 0, -0.27, 0.14, 7)
  const duvet = kit.live(vega, 0.05, 0.27, 0.62); kit.ball(duvet, '#ffffff', 0.62, 0, 0, 0, 0.2, 0.36); for (const [x, z] of [[-0.33, -0.15], [0, -0.17], [0.33, -0.15], [-0.33, 0.15], [0, 0.17], [0.33, 0.15]]) kit.ball(duvet, '#f4f8fb', 0.2, x, 0.09, z, 0.14, 0.17); kit.ball(duvet, '#dfe9f4', 0.2, -0.74, -0.02, 0, 0.09, 0.24)
  const zz = kit.live(vega, -0.7, 1.15, 0.62); kit.sign(zz, 'z z z', 0.26, 0, 0, 0, { bg: '#ffffff', ink: '#51607a', font: bold })
  secret('ducks', vega, {
    seconds: 11,
    cues: [...[0.5, 0.8, 1.1].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2500, to: 1500, dur: 0.18, vol: 0.1 })]), [2.2, () => sound.tune('70 68', { bpm: 280, voice: 'wood' })], [3, () => sound.glide(320, 250, { dur: 0.25, type: 'sawtooth', vol: 0.05 })], [4.3, () => sound.glide(300, 420, { dur: 0.3, type: 'triangle', vol: 0.08 })], ...[5.55, 5.8, 6.05, 6.3, 6.55].map((s, i): [number, () => void] => [s, () => sound.note(84 + i * 2, { voice: 'wood', dur: 0.08, vol: 0.12 })]), [8, () => { sound.glide(200, 620, { dur: 0.4, type: 'sine' }); sparks.burst(over(vega, 0.05, 0.6, 0.62), { n: 34, colors: ['#ffffff', '#e8e0d4'], up: 1.2, gravity: 0.7, speed: 1.1, life: 1.8, size: 0.06 }) }], [8.8, () => sound.tune('67:2 64:2 60:4', { bpm: 170, voice: 'glass', vol: 0.07 })]],
    play(t) {
      const on = t > 0, inn = 0.92
      // One: tidy up. Two: the guest inspects. Three: she moves in, and out again with a family.
      seen(keeper.g, on ? hold(t, 0.1, 0.4, 10.4, 10.8) : 0, 1.45); const hide = ramp(t, 1.6, 2.2), take = ramp(t, 6.9, 7.6), bed = ramp(t, 8, 8.5) * (1 - ramp(t, 10.2, 10.4))
      keeper.g.rotation.order = 'YXZ'; keeper.g.position.set(lerp(lerp(0.3, -1.62, hide), 0.05, take) - 0.04 * bed, 0.17 + 0.05 * bed, lerp(lerp(0.42, 0.3, hide), 0.62, take)); keeper.g.rotation.set(-1.5 * bed, lerp(lerp(0.9, 0.7, hide), 0.9, take) + (Math.PI / 2 - 0.9) * bed, 0); keeper.walk(t * 11, (hide > 0 && hide < 1) || (take > 0 && take < 1) ? 0.6 : 0); keeper.armR.rotation.x = -1.1 * hold(t, 0.3, 0.5, 1.5, 1.7) - 1.3 * hold(t, 7.4, 7.6, 7.9, 8.1); keeper.armL.rotation.x = keeper.armR.rotation.x; keeper.head.rotation.z = 0
      broom.visible = t > 0 && t < 1.7; broom.rotation.z = 0.5 * Math.sin(t * 17)
      const stops: [number, number, number][] = [[0, 2.7, 1.2], [2.3, -1.05, 0.72], [3, -1.1, 0.36], [3.25, -0.75, 0.68], [3.8, -0.12, 0.6], [4, -0.1, 0.38], [4.2, 0.3, 0.68], [4.7, inn, 0.6], [5, inn, -0.12], [5.3, inn, -0.12], [6, inn, 0.8], [7.5, 3, 1.45], [11, 3, 1.45]]
      let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++
      const [a, ax, az] = stops[i], [b, bx, bz] = stops[i + 1], k = part(t, a, b); duck.position.set(lerp(ax, bx, k), 0.17 * (1 - part(lerp(ax, bx, k), 1.6, 2.1)) + 0.03 * Math.abs(Math.sin(t * 12)), lerp(az, bz, k)); duck.rotation.set(0.12 * Math.sin(t * 12), Math.atan2(-(bz - az), bx - ax || 0.001), 0); duck.scale.y = 1.2 * (1 - 0.2 * ramp(duck.position.z, 0.45, 0.25)); duck.visible = on ? t > 1.5 && t < 7.5 : false
      if (t > 5 && t < 5.35) duck.rotation.y = -Math.PI / 2
      drake.visible = !on || t < 7.6 || t > 10.6; drake.position.set(2.3, 0.02 + 0.02 * Math.sin(t * 3), 0.42); drake.rotation.y = Math.PI * 0.85
      chicks.forEach((g, j) => { const q = part(t, 5.6 + j * 0.22, 7.8 + j * 0.22), x = q < 0.3 ? inn : lerp(inn, 2.6, (q - 0.3) / 0.7), z = q < 0.3 ? lerp(-0.1, 0.8, q / 0.3) : lerp(0.8, 1.3, (q - 0.3) / 0.7); g.visible = q > 0 && q < 1; g.scale.setScalar(1.35); g.position.set(x, 0.17 * (1 - part(x, 1.6, 2.1)) + 0.05 * Math.abs(Math.sin(t * 16 + j)), z); g.rotation.y = q < 0.3 ? -Math.PI / 2 : -0.18 })
      seen(duvet, on ? pop(part(t, 7.9, 8.4)) * (1 - ramp(t, 9.95, 10.25)) : 0); duvet.scale.y *= 1 + 0.12 * Math.sin(t * 3); seen(zz, on ? pop(part(t, 8.9, 9.3)) * (1 - ramp(t, 10, 10.3)) : 0); zz.position.y = 1.15 + 0.06 * Math.sin(t * 3)
      eHouses.forEach((g, j) => (g.rotation.z = 0.06 * boing(t, [2.9, 3.95, 4.95][j], 18, 5)))
    },
    idle: (t) => { drake.position.y = 0.02 + 0.03 * Math.sin(t * 2); drake.rotation.y = Math.PI * 0.85 + 0.3 * Math.sin(t * 0.7) },
    focus: 0.154, look: [0.2, 1.5, 0.3], photo: 9.2,
  })
}

/** Træna: a concert in the cave. */
export function cave({ kit, sound, secret, yard, seen, mini }: Tools) {
  const outer = yard(4.1, 8.1, ...SPOT.traena, 1.25)
  const isle = kit.live(outer, 4.1, 0, 8.1)
  kit.disk(outer, '#4fb0b4', 2, 0.02, 4.1, 0, 8.3); kit.disk(outer, '#d9d0b8', 1.75, 0.09, 4.1, 0, 8.3); kit.disk(outer, '#8fae5e', 1.6, 0.17, 4.1, 0, 8.3)
  pierced(kit, isle, { w: 1.3, h: 1.95, d: 0.45, hole: [0, 0.78, 0.68, 0.68], back: true, colors: ['#87a55c', '#80857f', '#8c9095', '#9da1a5'], seed: 9 })
  kit.hill(outer, 5.25, 7.7, 0.95, 2.7, { colors: ['#87a55c', '#80857f', '#8c9095', '#9da1a5', '#aeb2b6'], peak: 1.5, rough: 0.25, seed: 7 }); kit.hill(outer, 3, 7.7, 0.8, 1.4, { colors: ['#87a55c', '#80857f', '#8c9095'], peak: 1.4, rough: 0.25, seed: 5 })
  const stage = kit.live(isle, 0, 0.17, 0.5); kit.box(stage, '#6d563f', 1.4, 0.2, 0.55); kit.disk(isle, kit.glow('#ff8a3c', '#4a3f38', 0.7), 0.6, 0.03, 0, 0.75, -0.33, 0.6).rotation.x = Math.PI / 2
  const band = [0, 1].map((i) => kit.person(stage, i ? 0.25 : -0.2, 0.2, 0.02, { coat: i ? '#c77dff' : '#e4573d', trousers: '#22202b', hair: i ? '#e2b45a' : '#22202b', size: 1.35 }))
  kit.ball(band[0].armR, '#22202b', 0.035, 0.03, -0.18, 0.02); { const b = kit.live(band[1].g, 0, 0.24, 0.1); kit.ball(b, '#d98a2b', 0.09, -0.04, 0, 0, 0.075, 0.025); kit.rod(b, '#5b3b28', [0, 0, 0], [0.24, 0.1, 0], 0.014) }
  const crowd = Array.from({ length: 9 }, (_, i) => { const g = mini(isle, ['#e4573d', '#2f8fd0', '#f2c230', '#5b9a63', '#d98fb0'][i % 5], { hat: ['#6d4630', '#e2b45a', '#22202b'][i % 3], size: 1.05 }); for (const s of [-1, 1]) kit.rod(g, '#f0c09a', [s * 0.08, 0.3, 0], [s * 0.14, 0.56, 0], 0.022); return g })
  const cavers = [0, 1].map((i) => { const p = kit.person(isle, 0, 0, 0, { coat: i ? '#a5794c' : '#7a5636', trousers: '#7a5636', skin: '#e0a878', hair: '#3b2a22', size: 1.25 }); kit.ball(p.head, '#3b2a22', 0.07, 0, 0.0, 0.05, 0.06, 0.05); kit.ball(p.g, '#c9a97c', 0.12, 0, 0.32, 0, 0.05, 0.1); return p })
  const beams = ['#ff4fa0', '#4fd0ff', '#ffd24a'].map((c, i) => { const h = kit.halo(isle, c, 2.3, (i - 1) * 0.5, 1, 0.1, { strength: 0.9, always: true }), g = kit.live(isle); g.add(h); return { g, h } })
  kit.halo(isle, '#ff9a4a', 1.2, 0, 0.45, 0.5, { strength: 0.55 })
  secret('cave', isle, {
    seconds: 10, when: 'night', otherwise: 'Only the sea is singing. The concert starts after dark.',
    cues: [...Array.from({ length: 14 }, (_, i): [number, () => void] => [1 + i * 0.5, () => { sound.note([40, 40, 43, 45][i % 4], { voice: 'brass', dur: 0.35, vol: 0.09 }); sound.hiss({ from: 5000, to: 3000, dur: 0.08, vol: 0.08 }) }]), [2, () => sound.tune('64 67 69 71:2 69 67 64:2', { bpm: 240, voice: 'organ', vol: 0.1 })], [4.9, () => sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.25 })], [6, () => sound.tune('76 79 81 83:2 81 79 76:3', { bpm: 240, voice: 'glass', vol: 0.1 })]],
    play(t) {
      const on = t > 0, live = on ? hold(t, 0.4, 0.8, 9.2, 9.7) : 0, beat = Math.abs(Math.sin(t * TAU))
      band.forEach((p, i) => { seen(p.g, on ? hold(t, 0.1, 0.4, 9.4, 9.8) : 0, 1.35); p.g.position.set((i ? 0.25 : -0.22) + (i ? 0.31 : -0.3) * ramp(t, 4.5, 5), 0.2 + 0.05 * beat * live, 0.02); p.g.rotation.y = 0.3 * Math.sin(t * 3 + i * 2); p.head.rotation.x = 0.35 * Math.sin(t * TAU) * live * i })
      band[0].armR.rotation.x = -2.1; band[0].armL.rotation.z = -2.4 * hold(t, 2, 2.3, 8.8, 9.2); band[1].armR.rotation.x = -0.9 + 0.5 * Math.sin(t * 19) * live; band[1].armL.rotation.x = -1
      crowd.forEach((g, i) => { seen(g, on ? hold(t, 0.1 + i * 0.06, 0.5 + i * 0.06, 9.2, 9.7) : 0, 0.95); const side = i % 2 ? 1 : -1; g.position.set(i === 8 ? 0.02 : side * (0.62 + (i >> 1) * 0.02 + 0.36 * ((i >> 1) % 2)), 0.17 + 0.12 * Math.abs(Math.sin(t * TAU / 2 + (i % 3) * 0.5)) * live, i === 8 ? 1.62 : 1.02 + 0.36 * (i >> 2)); g.rotation.y = Math.PI + (i === 8 ? 0 : side * 0.35) + 0.2 * Math.sin(t * 3 + i); g.rotation.z = 0.12 * Math.sin(t * 3 + i * 0.5) })
      // Two of the first tenants look in, and find that they like it.
      cavers.forEach((p, i) => { const s = i ? 1 : -1, peek = ramp(t, 3.6, 4.2), join = ramp(t, 4.8, 5.4); seen(p.g, on ? hold(t, 3.5, 3.8, 9.3, 9.7) : 0, 1.25); p.g.position.set(s * lerp(lerp(1.2, 0.95, peek), 0.17, join), lerp(0.17, 0.37, join) + 0.5 * hop(t, 4.8, 5.4) + 0.16 * Math.abs(Math.sin(t * TAU / 2 + i * 1.5)) * ramp(t, 5.4, 5.6), lerp(0.6, 0.72, join) + 0.25 * hop(t, 4.8, 5.4)); p.g.rotation.y = lerp(-s * 1.4, 0, join) + (t > 5.4 ? 0.7 * Math.sin(t * 4 + i * 3) : 0) * hold(t, 5.4, 5.8, 9, 9.3); p.armL.rotation.z = -2.6 * join * (0.75 + 0.25 * Math.sin(t * 12)); p.armR.rotation.z = 2.6 * join * (0.75 + 0.25 * Math.cos(t * 12)) })
      beams.forEach(({ g, h }, i) => { g.visible = live > 0.02; h.material.opacity = 0.85 * live * (0.35 + 0.65 * Math.max(0, Math.sin(t * TAU / 2 + i * 2.1))) })
    },
    focus: 0.154, look: [0, 2.35, 0.5], photo: 7.2,
  })
}

/** The Seven Sisters: all of them in one day. */
export function sisters({ kit, root, sound, sparks, act, seen }: Tools) {
  const HIGH = [1.9, 2.25, 2.05, 2.55, 2.3, 2.15, 2.6]
  const range = kit.live(root), [MX, MZ] = ROW[3], along = Math.atan2(ROW[1][0] - ROW[0][0], ROW[1][1] - ROW[0][1])
  const peaks = ROW.map(([x, z], i) => kit.hill(range, x, z + 0.16 * Math.sin(i * 2.6), 1.12, HIGH[i], { colors: ['#7fa15a', '#80857f', '#8c9095', '#9da1a5', '#b4b8bb'], peak: 1.02, rough: 0.34, seed: i * 5 + 1 }))
  const summit = ROW.map(([x, z], i) => new T.Vector3(x, peaks[i](x, z), z))
  const walker = kit.person(range, 0, 0, 0, { coat: '#e4573d', trousers: '#33405a', hat: '#2f8fd0', size: 1.25 }); kit.ball(walker.g, '#f2c230', 0.08, 0, 0.27, -0.1, 0.1, 0.06)
  const flags = summit.map((v, i) => { const g = kit.live(range, v.x, v.y - 0.03, v.z); kit.rod(g, '#5b3b28', [0, 0, 0], [0, 0.42, 0], 0.014); kit.sign(g, ` ${i + 1} `, 0.2, 0.12, 0.3, 0, { bg: '#f2c230', font: bold }); return g })
  const diploma = kit.live(range, summit[6].x, summit[6].y + 1.15, summit[6].z - 0.1); kit.box(diploma, '#e2a92f', 1.12, 0.62, 0.02, 0, -0.31, -0.02); kit.sign(diploma, 'DIPLOMA', 0.22, 0, 0.13, 0, { font: bold }); kit.sign(diploma, '7 / 7', 0.24, 0, -0.13, 0, { ink: '#c23b2e', font: bold })
  const lamp = kit.live(range); kit.ball(lamp, kit.lit('#ffcf4a'), 0.3); kit.halo(lamp, '#ffb43a', 2, 0, 0, 0, { strength: 0.6, always: true })
  const leg = (i: number) => 0.9 + i * 1.05
  act('sisters', range, {
    seconds: 12,
    cues: [...summit.map((v, i): [number, () => void] => [leg(i), () => { sound.note([55, 57, 60, 62, 64, 67, 72][i], { voice: 'wood', dur: 0.2, vol: 0.18 }); sparks.burst(v.clone().setY(v.y + 0.1), { n: 6, colors: ['#9da1a5', '#ffffff'], up: 0.6, speed: 0.5, size: 0.05 }) }]), [7.9, () => sound.tune('67 72 76 79:3', { bpm: 260, voice: 'brass', vol: 0.09 })], [9.6, () => sound.glide(500, 180, { dur: 0.5, type: 'triangle', vol: 0.08 })]],
    play(t) {
      const on = t > 0; let i = 0; while (i < 6 && t > leg(i + 1)) i++
      const a = summit[i], b = summit[Math.min(6, i + 1)], k = ramp(t, leg(i) + 0.4, leg(i) + 1.05), down = ramp(t, 9.5, 9.9)
      seen(walker.g, on ? hold(t, 0.2, 0.7, 11, 11.5) : 0, 1.25); walker.g.position.lerpVectors(a, b, i < 6 ? k : 0); walker.g.position.y += (i < 6 ? 0.45 * hop(k, 0, 1) : 0) - 0.04 + 0.16 * Math.abs(Math.sin(t * 7)) * hold(t, 7.9, 8, 9.2, 9.5) - 0.14 * down
      walker.g.rotation.y = i < 6 ? lerp(along, 0, 1 - Math.min(1, 8 * k * (1 - k))) : 0; walker.walk(t * 14, i < 6 && k > 0 && k < 1 ? 0.8 : 0)
      // Seven tops are nice. So is sitting down.
      if (down > 0) walker.legL.rotation.x = walker.legR.rotation.x = -1.45 * down
      walker.armL.rotation.z = -2.6 * hold(t, 7.9, 8.1, 9.2, 9.5); walker.armR.rotation.z = 2.6 * hold(t, 7.9, 8.1, 9.2, 9.5)
      flags.forEach((g, j) => seen(g, on ? pop(part(t, leg(j), leg(j) + 0.35)) * (1 - ramp(t, 11.1, 11.5)) : 0))
      seen(diploma, on ? pop(part(t, 7.9, 8.4)) * (1 - ramp(t, 11, 11.4)) : 0)
      const day = part(t, 0.3, 9.4), h = Math.sin(day * Math.PI); lamp.visible = on && day < 1; lamp.position.set(MX - 4.8 * Math.cos(day * Math.PI), 0.1 + 2.9 * h, MZ - 1.6)
    },
    focus: 0.15, look: [MX, 3.1, MZ], photo: 8.8,
  })
}
