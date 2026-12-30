import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, ground as sheet, mould, onLand } from '@/engine/stagecraft'
import { trail } from '@/locations/norway/more-romsdal/parts'
import { doll, limb } from '../../shared'
import { aurora, beside, cover, floor } from '../stage'

export const title = 'One night in the ice letters'
const AT: [number, number] = [13.2, -0.4], YAW = 90, WIDE = 14

export default defineFinale({
  text: 'In the bar of the Icehotel even the glasses are made of ice from the Torne. Elsewhere you have your drink on the rocks. Here you have it in the rocks, and you do not get your deposit back.',
  source: 'https://en.wikipedia.org/wiki/Icehotel_(Jukkasj%C3%A4rvi)',

  // Blocks are sawn out of the frozen river and stacked into the name. A guest hops into the O in a sleeping bag. In the morning it is spring, and the bed has run away.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, GO = 2.2, BUILT = 9.7, BED = 11.2, THAW = 13.3, GONE = 16.3, END = 19.4
    const b = beside(AT, YAW), up = floor(...AT) + 0.15, name = sheet(stage, 'NORRBOTTEN', { at: V(AT[0], up, AT[1]), wide: WIDE, lean: 0, yaw: YAW }), S = name.size; name.group.position.y = up + S / 2 + 0.03
    const flat = b.at(0, 1.3), wet = onLand(stage, 'NORRBOTTEN', (x, z) => floor(x, z) + 0.155, { at: [flat.x, flat.z], wide: WIDE, yaw: YAW })
    const meadow = cover(root, new T.MeshStandardMaterial({ color: '#86b857', roughness: 0.9 }), { at: [14.15, -0.4], wide: 17.6, deep: 7.2, yaw: YAW, over: 0.11 }), snow = cover(root, new T.MeshStandardMaterial({ color: '#f2f7fc', roughness: 0.8 }), { at: [14.15, -0.4], wide: 17.6, deep: 7.2, yaw: YAW, over: 0.16 })

    // ---------- the frozen Torne, which is the border here ----------
    const BEND: [number, number][] = [[9.5, -10.6], [9.9, -8.6], [10.3, -6], [10.6, -4], [11.0, -2], [11.05, 0.6], [10.85, 3], [10.8, 5], [11.1, 7.8], [11.4, 9.4]], river = trail(kit, root, kit.water('#2b7598', '#8cc7d8'), BEND, 1.15, floor, 0.19), lid = kit.live(root); trail(kit, lid, '#c3e2f0', BEND, 1.17, floor, 0.205); river.userData.live = true
    const HOLES = [-5.3, -1.8, 1.8, 5.3].map((u) => b.at(u, -2.2, 0.26)), ICE = ['#a9dcf2', '#8fcfea', '#c4eaf7', '#9bd3ee'], tools = ['#d8402f', '#2f5a86', '#e8b63e', '#3f7a5c', '#7a4a94', '#c96a3c']
    for (const h of HOLES) { kit.box(lid, kit.water('#1f5f80', '#6fb4cc'), 0.42, 0.012, 0.62, h.x, h.y - 0.004, h.z); for (let i = 0; i < 7; i++) kit.ball(lid, '#ffffff', 0.05 + 0.03 * dice(i, h.z), h.x + (i % 2 ? 0.3 : -0.28), h.y, h.z - 0.3 + i * 0.1, 0.03) }
    const crew = HOLES.map((h, i) => {
      const saw = doll(kit, root, tools[i], { hat: i % 2 ? '#2b2f3a' : undefined, scarf: i % 2 ? undefined : '#e8b63e', trousers: '#2b2f3a' }), arms = [-1, 1].map((s) => limb(kit, saw, tools[i], s)), blade = kit.live(root); kit.cut(blade, '#c9d2d8', [[-0.045, 0.02], [0.045, 0.02], [0.05, -0.42], [-0.02, -0.42]], 0.016); kit.rod(blade, '#8a5a34', [-0.1, 0.03, 0], [0.1, 0.03, 0], 0.014); saw.position.set(h.x - 0.36, h.y, h.z - 0.1); saw.rotation.y = Math.PI / 2; saw.scale.setScalar(0.95)
      const hook = doll(kit, root, tools[(i + 2) % 6], { trousers: '#33415e', hat: i % 2 ? undefined : '#ffffff', scarf: i % 2 ? '#ffffff' : undefined }), pull = [-1, 1].map((s) => limb(kit, hook, tools[(i + 2) % 6], s)), pole = kit.live(hook, 0, 0.18, 0.18); kit.rod(pole, '#8a5a34', [0, 0.05, -0.12], [0, -0.06, 0.34], 0.012); kit.rod(pole, '#5f666e', [0, -0.06, 0.34], [0, -0.13, 0.33], 0.012); hook.position.set(h.x + 0.62, h.y - 0.02, h.z + 0.42); hook.rotation.y = -2.1; hook.scale.setScalar(0.95)
      return { saw, arms, blade, hook, pull, h }
    })
    const hero = kit.live(root); kit.box(hero, '#a9dcf2', 0.36, 0.26, 0.4, 0, -0.26, 0); kit.box(hero, '#e6f6fc', 0.362, 0.02, 0.402, 0, -0.018, 0)

    // ---------- the blocks ----------
    const glow = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.05, emissive: '#5fd8ff', emissiveIntensity: 0 }), brick = mould((g) => { const m = kit.box(g, '#ffffff', 1, 1, 1, 0, -0.5, 0); m.geometry = new T.BoxGeometry(1, 1, 1, 1, 1, 1).translate(0, 0.5, 0) }), spots = dots(name.strokes, 0.128), ice = crowd(root, brick, spots.length, glow); ice.mesh.castShadow = true
    const Q = name.group.quaternion.clone(), jobs = spots.map((d, i) => { const at = name.put(d.x, d.y), hole = HOLES.reduce((a, h) => (Math.abs(h.z - at.z) < Math.abs(a.z - at.z) ? h : a)), foot = V(at.x - 0.42, up, at.z + 0.12 * (dice(i, 3) - 0.5)); ice.tint(i, ICE[Math.floor(dice(i, 5) * 4)]); return { at, hole, foot, go: GO + (d.y + 0.5) * 4.9 + dice(i, 1) * 0.5, melt: THAW + 0.2 + (0.5 - d.y) * 1.1 + 0.5 * dice(i, 2), turn: Q.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), d.turn)), i } })
    const pushers = Array.from({ length: 8 }, (_, i) => { const c = tools[(i * 2 + 1) % 6], d = doll(kit, root, c, { trousers: '#2b2f3a', hat: i % 3 ? undefined : '#ffffff', scarf: i % 3 ? ['#d8402f', '#ffffff', '#2f5a86'][i % 3] : undefined }), arms = [-1, 1].map((s) => limb(kit, d, c, s)), load = kit.live(root); kit.box(load, ICE[i % 4], 0.26, 0.2, 0.24); const h = HOLES[i % 4]; d.scale.setScalar(0.9); return { d, arms, load, a: V(h.x + 0.35, 0, h.z - 0.3 + 0.6 * Math.floor(i / 4)), b: V(AT[0] - 0.75, 0, h.z + (Math.floor(i / 4) ? 1 : -1) * (0.7 + 0.5 * dice(i, 1))), i } })

    // ---------- the guest, and what comes with breakfast ----------
    const five = spots.filter((d) => d.letter === 5), ox = five.reduce((a, d) => a + d.x, 0) / five.length, bed = name.put(ox, -0.5 + 0.075), guest = kit.live(root); kit.lathe(guest, '#d8402f', [[0, 0], [0.085, 0.015], [0.11, 0.13], [0.115, 0.3], [0.08, 0.4]], 0, 0, 0, 14); kit.ring(guest, '#f4efe3', 0.095, 0.022, 0, 0.375, 0).rotation.x = Math.PI / 2
    const head = kit.live(guest, 0, 0.45, 0); kit.ball(head, '#f0c09a', 0.09); const lids = kit.live(head), eyes = kit.live(head); for (const s of [-1, 1]) { kit.ball(eyes, '#241d2b', 0.013, s * 0.034, 0.005, 0.084); kit.box(lids, '#7a4a3c', 0.03, 0.006, 0.01, s * 0.034, 0, 0.087) } kit.cone(head, '#3f78b5', 0.092, 0.17, 0, 0.03, -0.012, 12).rotation.x = -0.35; kit.ball(head, '#ffffff', 0.03, 0, 0.19, -0.075); guest.scale.setScalar(1.15)
    const skin = kit.live(root); kit.ball(skin, '#a99680', 0.36, 0, 0, 0, 0.03, 0.17); kit.ball(skin, '#e9e0d0', 0.2, 0.05, 0.012, 0, 0.026, 0.09)
    const zz = [0, 1, 2].map((i) => { const g = kit.live(root); const w = 0.05 + i * 0.015; kit.box(g, kit.lit('#eaf6ff'), w * 2, 0.018, 0.01, 0, w * 1.6, 0); kit.box(g, kit.lit('#eaf6ff'), w * 2, 0.018, 0.01, 0, 0, 0); const s = kit.box(g, kit.lit('#eaf6ff'), w * 2.4, 0.018, 0.01, 0, w * 0.8, 0); s.rotation.z = 0.68; g.rotation.y = b.rad; return g })
    const host = kit.live(root), h0 = doll(kit, host, '#23406e', { trousers: '#3f7a5c', hat: '#23406e', hair: '#c9a05a' }), serve = [-1, 1].map((s) => limb(kit, h0, '#23406e', s)); kit.disk(h0, '#c9cdd0', 0.12, 0.01, 0.02, 0.2, 0.2); kit.disk(h0, '#ffffff', 0.032, 0.06, 0.02, 0.21, 0.2, 0.04, 10); kit.disk(h0, '#c0283c', 0.034, 0.004, 0.02, 0.268, 0.2, 0.034, 10); serve[0].rotation.x = -1.2; host.scale.setScalar(1)

    // ---------- spring ----------
    const lake = kit.water('#2f86b8', '#a4e0f0'), letters = wet.strokes.map((s) => ({ s, b: band(root, [s], [0], lake, { half: 0.088, put: (x, y, z) => wet.put(x, y, z) }) })), rimmed = wet.strokes.map((s) => ({ s, b: band(root, [s], [0], new T.MeshStandardMaterial({ color: '#5d8f3e', side: T.DoubleSide }), { half: 0.115, z: -0.012, put: (x, y, z) => wet.put(x, y, z) }) }))
    const petals = ['#f7d23a', '#ffffff', '#c98fd8'], bloom = petals.map((c) => crowd(root, mould((g) => { kit.rod(g, '#4f8f3f', [0, 0, 0], [0, 0.11, 0], 0.01); for (let i = 0; i < 5; i++) kit.ball(g, c, 0.03, Math.cos(i * 1.257) * 0.034, 0.12, Math.sin(i * 1.257) * 0.034, 0.014, 0.03); kit.ball(g, '#e9a63a', 0.02, 0, 0.13, 0) }), 110)), inked = dots(wet.strokes, 0.1).map((d) => wet.put(d.x, d.y)), garden = Array.from({ length: 700 }, (_, i) => b.at((dice(i, 21) - 0.5) * 15.8, -1 + dice(i, 22) * 4.4, 0.1)).filter((p) => inked.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > 0.25)).slice(0, 330)
    const duck = kit.live(root); { kit.ball(duck, '#8d8478', 0.12, 0, 0.05, 0, 0.06, 0.075); kit.ball(duck, '#6b4a3a', 0.05, 0.08, 0.06, 0); kit.ball(duck, '#1f7a52', 0.05, 0.12, 0.15, 0); kit.cone(duck, '#f0b428', 0.022, 0.07, 0.15, 0.14, 0, 6).rotation.z = -Math.PI / 2; kit.ball(duck, '#ffffff', 0.03, -0.11, 0.08, 0) }
    const sky = aurora(root, [{ from: [-1, 2.2, -13], to: [1, 2.2, 13], tall: 4, seed: 1 }, { from: [-7, 3, -13], to: [-6, 3.2, 12], tall: 5, seed: 4 }])

    const p = V(), q = new T.Quaternion(), z = V(), FLAT = new T.Quaternion(), mid = b.at(0, 0.2, 0.7).toArray(), low = b.at(0, 0.9, 0.2).toArray(), bedside = [bed.x + 0.1, bed.y + 0.22, bed.z] as [number, number, number], cool = new T.Color('#4fc8ff'), green = new T.Color('#4ff0a0'), pink = new T.Color('#b070ff')
    const TUNE = '76:1 79:.5 83:.5 81:1 79:.5 76:.5 74:1 76:.5 79:.5 76:2'
    return {
      seconds: END,
      cues: [
        ...beat(0.2, 0.24, 6, (i) => sound.hiss({ from: i % 2 ? 1500 : 2300, to: i % 2 ? 2500 : 1300, dur: 0.2, vol: 0.11 })), [1.65, () => { sound.note(33, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.hiss({ from: 700, to: 2200, dur: 0.5, vol: 0.14 }); sparks.burst(HOLES[1], { n: 26, colors: ['#dff3fb', '#8fcfea'], up: 1.5, speed: 0.8 }) }],
        ...beat(GO + 1.5, 0.125, 46, (i) => sound.note([60, 64, 67, 71, 72, 76, 79, 83][Math.min(7, Math.floor(i / 6))] + [0, 7, 4, 12, 7, 4][i % 6], { voice: 'glass', dur: 0.3, vol: 0.05 })), ...beat(GO + 1.5, 0.25, 23, (i) => sound.note(i % 2 ? 48 : 43, { voice: 'wood', dur: 0.09, vol: 0.12 })),
        [BUILT - 0.1, () => sound.tune('84:.5 88:.5 91:2', { bpm: 260, voice: 'glass', vol: 0.09 })], ...[0, 1, 2, 3].map((i): Cue => [BUILT + 0.3 + i * 0.3, () => sound.glide(180, 260 + i * 40, { dur: 0.14, type: 'triangle', vol: 0.12 })]), [BED, () => sound.hiss({ from: 900, to: 400, dur: 0.4, vol: 0.1 })], chord(sound, BUILT + 0.4, [45, 57, 64, 71], { dur: 3.4, vol: 0.03 }), ...beat(BED + 0.45, 0.85, 2, () => { sound.glide(95, 70, { dur: 0.4, type: 'sawtooth', vol: 0.05 }); sound.hiss({ from: 700, to: 1600, dur: 0.35, vol: 0.05, delay: 0.42 }) }),
        [THAW, () => sound.tune('88:.5 91:.5 88:.5 r:.5 88:.5 91:.5 95:.5', { bpm: 210, voice: 'glass', vol: 0.06 })], ...beat(THAW + 0.3, 0.11, 25, (i) => sound.glide(500 + 500 * dice(i, 1), 1100 + 700 * dice(i, 2), { dur: 0.06, vol: 0.05 })), [THAW + 1, () => sound.hiss({ from: 600, to: 1300, dur: 2.2, vol: 0.09 })],
        [GONE + 0.15, () => sound.note(91, { voice: 'bell', dur: 0.8, vol: 0.12 })], [GONE + 0.6, () => sound.glide(300, 620, { dur: 0.22, type: 'triangle', vol: 0.1 })], [GONE + 1.2, () => { perform(); sound.tune(TUNE, { bpm: 230, voice: 'wood', vol: 0.12 }) }], chord(sound, GONE + 1.2, [48, 55, 64, 67], { dur: 1.9 }),
      ],
      shots: [
        { at: 0, turn: 84, pitch: 26, near: 0.075, target: [HOLES[1].x + 0.05, HOLES[1].y + 0.2, HOLES[1].z] }, { at: 1.9, turn: 84, pitch: 26, near: 0.075, target: [HOLES[1].x + 0.15, HOLES[1].y + 0.2, HOLES[1].z] }, { at: 4.2, turn: 80, pitch: 30, near: 0.24, target: b.at(-0.6, -0.8, 0.3).toArray() }, { at: 7, turn: 88, pitch: 32, near: 0.42, target: mid }, { at: BUILT - 0.6, turn: 92, pitch: 16, near: 0.42, target: b.at(0, 0, 1.4).toArray() }, { at: BUILT + 0.6, turn: 91, pitch: 9, near: 0.4, target: b.at(0, 0, 1.9).toArray() },
        { at: BED - 0.2, turn: 90, pitch: 15, near: 0.1, target: bedside }, { at: THAW + 0.1, turn: 90, pitch: 14, near: 0.088, target: bedside }, { at: THAW + 1.7, turn: 90, pitch: 40, near: 0.44, target: low }, { at: GONE - 0.5, turn: 90, pitch: 44, near: 0.43, target: low }, { at: GONE + 0.4, turn: 88, pitch: 24, near: 0.08, target: [AT[0] + 0.3, up + 0.25, bed.z] }, { at: GONE + 1.4, turn: 88, pitch: 25, near: 0.082, target: [AT[0] + 0.3, up + 0.25, bed.z] }, { at: END - 0.8, turn: 90, pitch: 46, near: 0.43, target: low }, { at: END, turn: 90, pitch: 46, near: 0.43, target: low },
      ],
      light: (t) => { const n = ramp(t, BUILT - 1.6, BUILT + 0.6) * (1 - ramp(t, THAW - 0.3, THAW + 0.9)); return { night: 0.85 * n, sky: t < THAW ? (t < BUILT - 0.5 ? ['#8db4e6', '#ffd3bd'] : ['#101c48', '#3a5a94']) : ['#79b8ea', '#fff0c8'], sun: t < THAW ? (t < BUILT - 0.5 ? '#ffd0a8' : '#a9c4ff') : '#fff0cc', much: 0.75 * hold(t, 0, 0.8, END - 0.8, END) } },
      play(t) {
        const warm = ramp(t, THAW, THAW + 2.4), night = hold(t, BUILT - 0.9, BUILT + 0.3, THAW - 0.2, THAW + 0.6); meadow.spread(t > THAW ? 1 : 0); snow.spread(t < THAW ? ramp(t, 0, 0.6) : 1 - warm); lid.visible = t < THAW + 0.9; river.visible = t > 0.05
        glow.emissiveIntensity = 0.95 * night; glow.emissive.copy(cool).lerp(green, 0.5 + 0.5 * Math.sin(t * 1.9)).lerp(pink, 0.35 + 0.35 * Math.sin(t * 1.3 + 2)); sky.play(t, night)
        // Out of the water, over the snow, up on the wall.
        for (const { at, hole, foot, go, melt, turn, i } of jobs) {
          const out = part(t, go - 0.15, go + 0.15), slide = ramp(t, go, go + 1.25), jump = part(t, go + 1.2, go + 1.6), k = part(t, melt, melt + 0.9), size = z
          p.lerpVectors(hole, foot, slide); p.y = lerp(hole.y - 0.1, up + 0.1, Math.min(1, slide * 4)); if (jump > 0) { p.lerpVectors(foot, at, jump); p.y = lerp(up + 0.1, at.y, jump) + 0.3 * hop(jump, 0, 1) }
          if (k > 0) { p.copy(at); p.y = lerp(at.y, up, k * k); p.x += 0.35 * k * k } size.set(0.121 * S, 0.128 * S, 0.128 * S).multiplyScalar(out * (1 - k * k)); q.copy(FLAT).slerp(turn, jump); if (jump >= 1) q.copy(turn)
          ice.put(i, p, q, size)        } ice.send()
        crew.forEach(({ saw, arms, blade, hook, pull, h }, i) => { const busy = t < BUILT - 1.2, s = busy ? Math.sin(t * 13 + i * 2) : 0, gone = 1 - ramp(t, BUILT - 0.4, BUILT); saw.visible = hook.visible = blade.visible = gone > 0.02; saw.scale.setScalar(0.95 * Math.max(0.01, gone)); hook.scale.setScalar(0.95 * Math.max(0.01, gone)); blade.scale.setScalar(Math.max(0.01, gone)); blade.position.set(h.x - 0.17, h.y + 0.24 + 0.06 * s, h.z - 0.1); blade.rotation.y = Math.PI / 2; arms.forEach((a) => (a.rotation.x = -1.35 - 0.28 * s)); const yank = busy ? Math.max(0, Math.sin(t * 5 + i)) : 0; hook.rotation.x = -0.18 * yank; pull.forEach((a) => (a.rotation.x = -1.05 - 0.2 * yank)) })
        { const rise = pop(part(t, 1.55, 1.95)), away = ramp(t, 1.95, 3.4), h = HOLES[1]; hero.visible = t < 3.6; hero.position.set(lerp(h.x, AT[0] - 0.4, away), lerp(h.y - 0.02, h.y + 0.26, rise), lerp(h.z, h.z - 0.3, away)); hero.rotation.set(0, 0.25 * away, 0.06 * Math.sin(t * 24) * hold(t, 1.2, 1.4, 1.7, 1.9)); hero.scale.setScalar(1 - part(t, 3.35, 3.6) * 0.99) }
        for (const { d, arms, load, a, b: to, i } of pushers) {
          const k = Math.max(0, t - GO - (i % 4) * 0.3 - Math.floor(i / 4) * 0.8) / 1.7, r = k % 1, there = r < 0.55, u = there ? ramp(r, 0, 0.55) : 1 - ramp(r, 0.55, 1), gone = part(t, BUILT - 0.5, BUILT - 0.1), on = pop(part(t, GO - 0.2 + (i % 4) * 0.1, GO + 0.2 + (i % 4) * 0.1)) * (1 - gone)
          p.lerpVectors(a, to, u); d.visible = on > 0.02; d.scale.setScalar(0.9 * Math.max(0.01, on)); d.position.set(p.x, floor(p.x, p.z) + 0.18 + 0.05 * Math.abs(Math.sin(t * 13 + i)), p.z); d.rotation.y = Math.atan2(to.x - a.x, to.z - a.z) + (there ? 0 : Math.PI); arms.forEach((m, s) => (m.rotation.x = there ? -1.5 : 0.7 * Math.sin(t * 13 + i + s * 3))); d.rotation.x = there ? 0.22 : 0
          load.visible = there && on > 0.5 && k > 0; const f = 0.32; load.position.set(p.x + f * Math.sin(d.rotation.y), floor(p.x, p.z) + 0.18, p.z + f * Math.cos(d.rotation.y)); load.rotation.y = d.rotation.y; load.scale.setScalar(1 - 0.99 * part(r, 0.5, 0.55))
        }
        // Three hops in a sleeping bag, and good night.
        const from = b.at(-(bed.z - AT[1]) + 2.6, 0.75, 0.1), near = b.at(-(bed.z - AT[1]) + 0.35, 0.5, 0.1), go = part(t, BUILT + 0.2, BUILT + 1.05), leap = part(t, BUILT + 1.05, BUILT + 1.35), lie = ramp(t, BED - 0.15, BED + 0.2), wake = ramp(t, GONE + 0.45, GONE + 0.7), sink = ramp(t, THAW + 1.1, THAW + 2.1)
        guest.visible = skin.visible = t > BUILT + 0.1; p.copy(bed); p.y = lerp(bed.y + 0.03, up + 0.02, sink); skin.position.copy(p); skin.rotation.y = b.rad; p.y += 0.12 * lie
        const pillow = p.clone(); pillow.z += -0.28; if (leap <= 0) { guest.position.lerpVectors(from, near, go); guest.position.y += 0.2 * Math.abs(Math.sin(go * Math.PI * 3)) } else { guest.position.lerpVectors(near, pillow, leap); guest.position.y += 0.35 * hop(leap, 0, 1) }
        guest.position.lerp(p, wake); guest.position.y -= 0.1 * wake; guest.rotation.set(0, b.rad, (Math.PI / 2) * lie * (1 - wake), 'YXZ'); head.rotation.y = 0.9 * Math.sin((t - GONE - 0.7) * 5) * hold(t, GONE + 0.7, GONE + 0.8, GONE + 1.6, GONE + 1.8); const asleep = t > BED + 0.1 && t < GONE + 0.4; lids.visible = asleep; eyes.visible = !asleep; guest.scale.set(1.15, 1.15 * (1 + (asleep ? 0.03 * Math.sin(t * 3.7) : 0)), 1.15)
        zz.forEach((g, i) => { const k = (((t - BED) * 0.6 + i / 3) % 1 + 1) % 1; g.visible = asleep && t < THAW + 1; g.position.set(bed.x + 0.12, pillow.y + 0.1 + 0.5 * k, bed.z + 0.22 - 0.25 * k); g.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI))) })
        const enter = ramp(t, GONE - 0.5, GONE + 0.3); host.visible = t > GONE - 0.5; host.position.copy(b.at(-(bed.z - AT[1]) + lerp(2.4, 0.55, enter), 0.15, 0.13)); host.position.y += enter < 1 ? 0.04 * Math.abs(Math.sin(t * 12)) : 0; host.rotation.y = lerp(b.rad - Math.PI / 2, b.rad - 0.9, ramp(t, GONE + 0.1, GONE + 0.4)); serve[1].rotation.x = -1.2 - 0.25 * hop(t, GONE + 1, GONE + 1.6)
        // What is left of the hotel.
        letters.forEach(({ s, b: l }, i) => { const d = s.long * ramp(t, THAW + 0.9 + 0.05 * (i % 5), GONE - 0.5); l.shown(d); rimmed[i].b.shown(d) })
        garden.forEach((at, i) => bloom[i % 3].put(Math.floor(i / 3), at, q.setFromAxisAngle(V(0, 1, 0), i), 1.25 * pop(part(t, THAW + 1.4 + 1.3 * dice(i, 7), THAW + 1.8 + 1.3 * dice(i, 7))))); bloom.forEach((c, k) => { for (let i = Math.ceil((garden.length - k) / 3); i < c.n; i++) c.put(i, p, q, 0); c.send() })
        const a = t * 0.8; duck.visible = t > GONE - 0.8; duck.scale.setScalar(0.85 * Math.max(0.01, pop(part(t, GONE - 0.8, GONE - 0.4)))); wet.put(ox + 0.38 * Math.cos(a), 0.5 * Math.sin(a), 0, duck.position); wet.put(ox + 0.38 * Math.cos(a + 0.1), 0.5 * Math.sin(a + 0.1), 0, p).sub(duck.position); duck.rotation.y = Math.atan2(-p.z, p.x)      },
    }
  },
})
