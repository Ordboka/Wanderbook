import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { coat } from '@/engine/landscape'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { ground } from '../ground'
import { NAME, clear, shot, tops, written, type Look } from '../stage'

export const title = 'Has anybody seen my other ski?'
/** Seen from the west, over the highest mountains. Along the name is north to south. */
const WIDE: Look = { target: [-10.6, 0.6, -4.8], side: -90, pitch: 47, near: 0.56 }

export default defineFinale({
  text: 'In 2014 archaeologists found a ski in melting ice on the mountain Digervarden. It was 1,300 years old, and alone. They kept an eye on the ice for seven years. In 2021 the other one came out, five metres away.',
  source: 'https://www.livescience.com/iron-age-ski-discovered-norway',

  // Somebody skis over Digervarden long ago, falls head over heels into the snow and is not seen again. Thirteen hundred summers later the snow melts off the real mountains, and what is left of it is the name. One of the archaeologists has found a ski. The other one is still on its owner's foot.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), floor = land.floor; clear(stage)
    const FALL = 1.65, AGES = 2.6, FOUND = 4.9, DONE = 11.2, TIP = 12.7, POP = 14.35, TAKE = 15.35, GO = 16.2, END = 19.4
    const name = written(stage, floor, WIDE, { at: [-12.1, -4.5], wide: 19.6, tall: 1.2 }), all = dots(name.strokes, 0.1)
    const u = { page: name.page, snow: { value: 0 }, melt: { value: 0 }, dry: { value: 0 } }
    // The snow line climbs up the mountains, and only where the name is it stays: deep drifts with a wet edge.
    coat(stage, u, `${name.glsl}float n=ns(at.xz*1.4)*.6+ns(at.xz*4.7)*.4,h=at.y+.7*(n-.5),old=step(.8,min(c.r,min(c.g,c.b)));
      float white=smoothstep(0.,.3,snow*1.3-n)*smoothstep(-.09,.09,h-mix(-.6,2.95,melt)),r=k.r+.05*(ns(at.xz*2.6)-.5),line=1.-smoothstep(.1,.118,r),wet=(1.-smoothstep(.11,.17,r))*smoothstep(.2,.5,melt);
      vec3 rock=mix(vec3(.3,.17,.1),vec3(.25,.24,.24),smoothstep(.42,.6,n));
      c.rgb=mix(c.rgb,rock,old);c.a=old*dry;c.rgb=mix(c.rgb,vec3(.12,.09,.08),wet*(1.-white));c.a=max(c.a,wet*.8);
      float keep=max(white,line*step(.01,snow));c.rgb=mix(c.rgb,mix(vec3(.8,.88,.97),vec3(.7,.77,.86),dry)-.1*smoothstep(.55,.75,ns(at.xz*3.)),keep);c.a=max(c.a,keep);glow=line*.2*melt*melt;`, (x, z) => x < 14 && Math.hypot(x, z) < 24.9)

    // ---------- skis ----------
    const plank = (g: T.Object3D) => { kit.box(g, '#d9a868', 0.09, 0.024, 0.78, 0, 0, 0); kit.box(g, '#d9a868', 0.09, 0.024, 0.16, 0, 0.026, 0.45).rotation.x = -0.4; kit.box(g, '#b98548', 0.085, 0.03, 0.17, 0, 0.02, -0.02); kit.ring(g, '#7a5230', 0.045, 0.011, 0, 0.055, 0.03).rotation.x = 0.3 }
    const I = name.strokes[0], a0 = I.at(0), a1 = I.at(1), FOOT = name.put(a0.x, a0.y + 0.06), HEAD = name.put(a1.x, a1.y), LOST = V(FOOT.x - 0.15, 0, FOOT.z + 1.15); LOST.y = floor(LOST.x, LOST.z)
    const BIG = 0.95, lost = kit.live(root); plank(lost); lost.scale.setScalar(BIG)

    // ---------- the owner: a skier in skins, with a beard ----------
    const owner = kit.live(root), he = doll(kit, owner, '#8a4f34', { trousers: '#6b5a3a', hair: '#c9763a' }), mitts = [-1, 1].map((s) => { const a = limb(kit, he, '#8a4f34', s); kit.ball(a, '#5a7a9a', 0.045, s * 0.02, -0.19, 0); return a }); kit.lathe(he, '#8d7a62', [[0.115, 0], [0.13, 0.1], [0.09, 0.2], [0, 0.22]], 0, 0.15, -0.02, 9); kit.cone(he, '#c9763a', 0.075, 0.17, 0, 0.42, 0.055, 7).rotation.x = Math.PI - 0.2; kit.ball(he, '#c9763a', 0.07, 0, 0.395, 0.06, 0.035, 0.04); kit.disk(he, '#6a4a34', 0.1, 0.07, 0, 0.49, -0.02)
    const skis = [-1, 1].map((s) => { const g = kit.live(owner, s * 0.055, 0.015, 0.06); plank(g); return g }), rime = kit.live(he); kit.ball(rime, '#f4fafd', 0.1, 0, 0.56, -0.02, 0.05); for (const s of [-1, 1]) kit.ball(rime, '#f4fafd', 0.055, s * 0.09, 0.35, 0, 0.035); kit.ball(rime, '#f4fafd', 0.05, 0, 0.32, 0.11, 0.05, 0.025); he.position.y = 0.03; owner.scale.setScalar(BIG)
    const stick = kit.live(root); plank(stick); stick.scale.setScalar(BIG)
    const heap = kit.live(root); kit.ball(heap, '#eaf3fa', 0.3, 0, 0, 0, 0.17); kit.ball(heap, '#f6fbff', 0.2, 0.05, 0.05, 0.12, 0.15); kit.ball(heap, '#dfebf5', 0.18, 0, 0.02, -0.18, 0.12)

    // ---------- the archaeologists, and what else comes out ----------
    const her = kit.live(root), she = doll(kit, her, '#3f9a5a', { trousers: '#33384a', hair: '#a5623a' }), hands = [-1, 1].map((s) => limb(kit, she, '#3f9a5a', s)); kit.ball(she, '#f2c230', 0.1, 0, 0.49, -0.01, 0.07); kit.ball(she, '#f2c230', 0.035, 0, 0.57, -0.01); kit.box(she, '#c8553c', 0.15, 0.18, 0.09, 0, 0.17, -0.12); her.scale.setScalar(BIG)
    const top = tops(stage, floor), spots: P2[] = []; for (let i = 0; i < 900 && spots.length < 17; i++) { const l: P2 = [(dice(i, 1) - 0.5) * (name.wide + 0.5), (dice(i, 2) - 0.5) * 1.75], [x, z] = name.flat(...l); if (all.some((d) => Math.hypot(d.x - l[0], (d.y - l[1]) * 1.2) < 0.25) || !land.own(x, z) || !land.dry(x, z, 0.3) || top(x, z) - floor(x, z) > 0.1 || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 1.5) || Math.hypot(x - LOST.x, z - LOST.z) < 1.6) continue; spots.push([x, z]) }
    const wood = '#e3b878', things = [
      mould((g) => { kit.rod(g, wood, [-0.19, 0.03, 0], [0.14, 0.03, 0], 0.016); kit.cone(g, '#dfe6ea', 0.035, 0.09, 0.14, 0.03, 0, 4).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.box(g, '#f4f1e6', 0.08, 0.01, 0.04, -0.15, 0.028, s * 0.022) }), // an arrow
      mould((g) => { kit.ball(g, '#e2604a', 0.1, -0.03, 0.035, 0, 0.04, 0.07); kit.ball(g, '#e2604a', 0.04, 0.01, 0.035, 0.085, 0.03, 0.05); kit.box(g, '#f4e3c0', 0.07, 0.07, 0.13, 0.085, 0.005, 0) }), // a mitten
      mould((g) => { for (let i = 0; i < 9; i++) { const a = -2.3 + (i / 8) * 4.6; kit.ball(g, '#b9c2c9', 0.034, Math.cos(a) * 0.11, 0.022, Math.sin(a) * 0.1, 0.02) } }), // a horseshoe
      mould((g) => { kit.ball(g, '#c98a4e', 0.13, 0, 0.03, 0, 0.045, 0.06); kit.ball(g, '#c98a4e', 0.06, -0.065, 0.06, 0, 0.06, 0.05); kit.ball(g, '#5a3a24', 0.04, -0.065, 0.11, 0, 0.02, 0.035) }), // a shoe
    ], piles = things.map((g) => crowd(root, g, 5)), pins = crowd(root, mould((g) => { kit.rod(g, '#ffffff', [0, 0, 0], [0, 0.42, 0], 0.012); kit.box(g, '#ff6a1f', 0.012, 0.12, 0.18, 0, 0.29, 0.095) }), spots.length)
    /** When the snow is gone from there. */
    const bare = spots.map(([x, z]) => FOUND + (DONE - FOUND) * Math.min(0.93, Math.max(0.06, ((floor(x, z) + 0.8) / 3.55 - 0.12) / 0.88)))
    const JACKETS = ['#f08a2c', '#2f8fb0', '#d8455a', '#8a5ab0'], team = JACKETS.map((c, i) => { const g = kit.live(root), body = doll(kit, g, c, { trousers: '#33384a', hair: ['#6d4630', '#d9b36a', '#3a2f2a', '#e6e2dc'][i] }); kit.ball(body, '#f4f1ea', 0.1, 0, 0.49, -0.01, 0.07); kit.ball(body, c, 0.035, 0, 0.57, -0.01); const arms = [-1, 1].map((s) => limb(kit, body, c, s)); g.scale.setScalar(BIG); const mine = spots.map((s, k) => ({ s, at: bare[k] })).filter((_, k) => k % 4 === i).sort((a, b) => a.at - b.at); return { g, body, arms, stops: [{ s: [FOOT.x + 0.8 + 0.5 * i, FOOT.z + 2.2 + 0.7 * i] as P2, at: FOUND - 0.6 }, ...mine, { s: [[-0.55, 1.5], [0.45, 1.75], [0.95, -0.85], [-0.35, -1.25]].map(([a, b]) => [FOOT.x + a, FOOT.z + b] as P2)[i], at: TIP + 0.4 }] } })

    // From one patch to the next, on whatever snow there is left.
    const patches = [...NAME].map((_, i) => { const on = all.filter((d) => d.letter === i), low = Math.min(...on.map((d) => d.y)); const d = on.find((o) => o.y < low + 0.03)!; return name.put(d.x, d.y + 0.1) }), JUMP = (END - GO - 0.5) / 8.4
    const p = V(), v = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), UP = V(0, 1, 0), WEST = -Math.PI / 2, close: [number, number, number] = [FOOT.x, FOOT.y + 0.25, FOOT.z + 0.35]
    const turnTo = (a: T.Vector3, b: T.Vector3) => Math.atan2(b.x - a.x, b.z - a.z), swish = '62:.5 66:.5 69:.5 74:1 r:.5 71:.5 69:.5 66:1 r:.5 64:.5 67:.5 71:.5 76:1 r:.5 74:.5 71:.5 69:1.5'
    return {
      seconds: END,
      cues: [
        [0.15, () => { sound.hiss({ from: 1600, to: 3600, dur: FALL - 0.2, vol: 0.13 }); sound.tune('62:.5 66:.5 69:.5 74:1', { bpm: 200, voice: 'wood', vol: 0.12 }) }], [FALL, () => { sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.3 }); sound.glide(500, 1300, { dur: 0.35, vol: 0.07 }) }], [FALL + 0.5, () => { sound.hiss({ from: 900, to: 250, dur: 0.4, vol: 0.25 }); sound.note(33, { voice: 'wood', dur: 0.3, vol: 0.3 }); sparks.burst(FOOT.clone(), { n: 34, colors: ['#ffffff', '#dcebf7'], up: 1.7, speed: 1, size: 0.06 }) }],
        ...beat(AGES, 0.17, 11, (i) => { sound.note(86 - (i % 2) * 5, { voice: 'wood', dur: 0.04, vol: 0.13 }); sound.hiss({ from: 400 + 120 * i, to: 700 + 120 * i, dur: 0.12, vol: 0.05 }) }), [FOUND, () => sound.tune('74:.5 78:.5 81:1.5', { bpm: 230, voice: 'glass', vol: 0.11 })],
        [FOUND + 0.7, () => sound.tune(swish, { bpm: 190, voice: 'glass', vol: 0.06 })], ...beat(FOUND + 0.7, 0.21, 27, (i) => sound.note(79 + [0, 5, 2, 9, 7, 12][(i * 5) % 6], { voice: 'glass', dur: 0.14, vol: 0.045 })), ...bare.map((at, i): Cue => [at + 0.1, () => sound.note(62 + [0, 4, 7, 12, 9][i % 5], { voice: 'wood', dur: 0.12, vol: 0.13 })]), chord(sound, DONE - 0.2, [50, 57, 62, 66, 69], { dur: 1.8, vol: 0.05 }), [FOUND + 0.7, () => sound.hiss({ from: 700, to: 1300, dur: 5, vol: 0.05 })],
        [TIP, () => sound.tune('81:.5 80:.5', { bpm: 260, voice: 'wood', vol: 0.12 })], ...[0, 0.36, 0.72].map((d): Cue => [POP - 1.1 + d, () => sound.glide(160 + 70 * d, 300 + 160 * d, { dur: 0.3, vol: 0.09, type: 'triangle' })]), [POP, () => { sound.note(74, { voice: 'wood', dur: 0.1, vol: 0.25 }); sound.glide(300, 1200, { dur: 0.25, vol: 0.09 }); sound.hiss({ from: 2500, to: 600, dur: 0.4, vol: 0.2 }); sparks.burst(FOOT.clone(), { n: 44, colors: ['#ffffff', '#dcebf7'], up: 2.2, speed: 1.2, size: 0.06 }) }],
        [POP + 0.55, () => { sound.hiss({ from: 3000, to: 800, dur: 0.2, vol: 0.14 }); sound.note(50, { voice: 'brass', dur: 0.2, vol: 0.08 }) }], [TAKE, () => sound.note(69, { voice: 'wood', dur: 0.1, vol: 0.2 })], [TAKE + 0.35, () => sound.note(57, { voice: 'wood', dur: 0.15, vol: 0.25 })], [GO, () => sound.hiss({ from: 1400, to: 3400, dur: 0.6, vol: 0.14 })],
        ...patches.map((_, i): Cue => [GO + 0.45 + i * JUMP, () => { sound.note([62, 66, 69, 74, 71, 74, 78, 81, 86][i], { voice: 'glass', dur: 0.4, vol: 0.12 }); sound.hiss({ from: 2600, to: 1200, dur: 0.16, vol: 0.09 }) }]), chord(sound, GO + 0.45 + 8 * JUMP, [50, 57, 62, 66, 69, 74], { dur: 1.3, vol: 0.05 }),
      ],
      shots: [
        { at: 0, turn: -88, pitch: 27, near: 0.13, target: [FOOT.x + 0.9, FOOT.y + 0.3, FOOT.z] }, { at: FALL, turn: -86, pitch: 26, near: 0.1, target: close }, { at: FOUND + 0.4, turn: -82, pitch: 27, near: 0.1, target: close }, shot(FOUND + 2.6, WIDE), shot(TIP - 1, WIDE), { at: TIP + 0.1, turn: -78, pitch: 24, near: 0.085, target: close }, { at: GO + 0.15, turn: -76, pitch: 24, near: 0.08, target: close }, { at: GO + 1.1, turn: -82, pitch: 34, near: 0.22, target: [FOOT.x + 0.9, FOOT.y, FOOT.z + 2.6] }, shot(GO + 2.3, WIDE), shot(END, WIDE),
      ],
      light: (t) => { const ages = hold(t, AGES, AGES + 0.25, 4.1, 4.4), sun = ramp(t, 4.1, 6); return { night: 0.75 * ages * (0.5 - 0.5 * Math.cos((t - AGES) * 11.2)), sky: sun < 0.5 ? ['#7fa6cf', '#e8eef4'] : ['#58a4dc', '#ffeccb'], sun: sun < 0.5 ? '#e6efff' : '#ffe9bd', much: 0.75 * hold(t, 0, 0.8, 4, 4.9) + 0.75 * hold(t, 5, 6.2, END - 0.6, END) } },
      play(t) {
        u.snow.value = ramp(t, 0, 0.45); u.melt.value = 0.12 * ramp(t, AGES, FOUND) + 0.88 * part(t, FOUND, DONE); u.dry.value = ramp(t, FOUND, FOUND + 1.5)

        // ---------- long ago ----------
        const run = part(t, 0.1, FALL), dive = part(t, FALL, FALL + 0.55), sink = ramp(t, FALL + 0.75, FALL + 1.05), out = part(t, POP, POP + 0.42), on = part(t, TAKE + 0.1, TAKE + 0.4), go = part(t, GO, GO + 0.45), then = t < POP - 0.02, south = turnTo(FOOT, LOST)
        owner.visible = t < FALL + 1.1 || t > POP - 0.02; skis[1].visible = t < FALL || on >= 1; rime.visible = t < POP + 0.62; rime.scale.setScalar(t > POP - 0.1 ? 1 : 0.001)
        if (then) {
          p.lerpVectors(HEAD, FOOT, run * run * 0.4 + run * 0.6); p.y = lerp(p.y, floor(p.x, p.z), 0.5) + 0.03 + 0.16 * hop(run, 0.45, 0.72); p.y = Math.max(p.y, floor(p.x, p.z) + 0.02); p.y += 0.75 * hop(dive, 0, 1) + 0.33 * dive - 0.6 * sink; owner.position.copy(p); q.setFromAxisAngle(UP, WEST + 0.2 * Math.sin(run * 14) * (1 - dive)); owner.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), dive * (Math.PI + 6.283) + 0.12 * Math.sin(t * 26) * (dive >= 1 ? 1 : 0)))
        } else {
          // Out he comes, shakes himself, and takes back what is his.
          p.copy(FOOT).add(V(-0.12, 0.02, -0.1)); p.y = floor(p.x, p.z) + 0.05 + 1.15 * hop(out, 0, 1) - 0.25 * (1 - out); const s = (t - GO - 0.45) / JUMP, i = Math.max(0, Math.min(7, Math.floor(s))), k = Math.min(1, Math.max(0, s - i))
          if (go > 0) { w.copy(p); if (s < 0) p.lerp(patches[0], go); else { p.lerpVectors(patches[i], patches[i + 1], s > 8 ? 1 : k); p.y += 0.55 * hop(k, 0.2, 1) * (s < 8 ? 1 : 0); p.y = Math.max(p.y, floor(p.x, p.z) + 0.03) } }
          const face = lerp(-1.35, south - 0.25, ramp(t, POP + 0.75, POP + 1)); owner.position.copy(p); owner.quaternion.setFromEuler(e.set(0, lerp(face + 0.1 * Math.sin(t * 55) * hold(t, POP + 0.45, POP + 0.5, POP + 0.7, POP + 0.8), 0.08, ramp(t, GO - 0.2, GO + 0.1)), 0))
        }
        owner.scale.setScalar(BIG * (1 + 0.7 * ramp(t, GO + 0.6, GO + 1.8))); he.rotation.x = then ? 0.35 * (run < 1 ? 1 : 0) : 0.4 * hold(t, GO - 0.55, GO - 0.4, GO - 0.35, GO - 0.2) + 0.3 * hold(t, GO, GO + 0.2, END, END + 1); mitts.forEach((o, i) => (o.rotation.x = then ? (dive > 0 ? -2.6 : -0.7 + 0.5 * Math.sin(t * 9)) : i === 0 ? -0.5 - 1.1 * hold(t, TAKE - 0.35, TAKE - 0.1, TAKE + 0.1, TAKE + 0.3) + 0.4 * Math.sin(t * 9) * (go > 0 ? 1 : 0) : -0.4 - 2.3 * hold(t, GO - 0.1, GO + 0.15, END, END + 1) + 0.3 * Math.sin(t * 12)))
        const deep = part(t, FALL + 0.5, FALL + 1), rest = ramp(t, TIP - 0.5, TIP + 0.2), gone = part(t, POP - 0.02, POP + 0.1); heap.visible = deep > 0 && gone < 1; heap.position.set(FOOT.x, floor(FOOT.x, FOOT.z) - 0.02, FOOT.z); heap.scale.setScalar(Math.max(0.01, 1.05 * deep * (1 - 0.35 * rest) * (1 - gone)))

        // ---------- the ski that flew off ----------
        const fly = part(t, FALL, FALL + 0.75), up = ramp(t, FOUND - 0.35, FOUND), under = ramp(t, AGES, AGES + 0.6), tug = Math.max(hop(t, POP - 1.1, POP - 0.8), hop(t, POP - 0.74, POP - 0.44), hop(t, POP - 0.38, POP)), scared = hold(t, POP, POP + 0.1, POP + 0.5, POP + 0.9)
        const came = ramp(t, 3.7, 4.5), seen = ramp(t, TIP + 0.15, TIP + 0.55), roam = hold(t, FOUND + 1, FOUND + 1.8, DONE - 0.6, TIP - 0.5); her.visible = t > 3.6; p.set(lerp(FOOT.x + 2.4, LOST.x + 0.02, came), 0, lerp(LOST.z + 2.6, LOST.z + 0.36, came)); v.set(LOST.x + 0.9 + 0.9 * Math.sin(t * 0.9), 0, LOST.z + 1.6 + 1.1 * Math.sin(t * 1.3)); p.lerp(v, roam); p.lerp(v.set(FOOT.x - 0.06, 0, FOOT.z + 0.5), seen); p.z += 0.16 * ramp(t, POP, POP + 0.15); p.y = floor(p.x, p.z) + 0.05 * Math.abs(Math.sin(t * 12)) * Math.max(hold(t, 3.7, 3.8, 4.4, 4.5), roam) + 0.18 * hop(t, POP, POP + 0.3) + 0.08 * hop(t, FOUND, FOUND + 0.25); her.position.copy(p)
        her.rotation.y = lerp(lerp(-Math.PI + 0.5, WEST - 0.1, ramp(t, FOUND, FOUND + 0.3)), Math.PI + 0.25, ramp(t, TIP, TIP + 0.4)) + 0.9 * Math.sin(t * 2.1) * roam + 2.6 * ramp(t, GO + 0.2, GO + 0.6); she.rotation.x = 0.35 * hold(t, FOUND - 0.75, FOUND - 0.5, FOUND - 0.3, FOUND) - 0.28 * tug; hands[0].rotation.x = -1.35 - 0.7 * up + 0.5 * (on > 0 ? 1 : 0) - 0.5 * scared; hands[1].rotation.x = on > 0 ? -0.4 - 2.2 * ramp(t, GO + 0.3, GO + 0.5) + 0.3 * Math.sin(t * 13) : -0.6 - 0.9 * ramp(t, TIP + 0.6, TIP + 0.8) - 1.2 * scared; her.updateMatrixWorld(true); owner.updateMatrixWorld(true)
        const hers = she.localToWorld(v.set(-0.12, 0.42 + 0.1 * up, 0.24)); lost.visible = t > FALL && on < 1
        if (t < FOUND - 0.35) { lost.position.lerpVectors(FOOT, LOST, fly); lost.position.y += 1.1 * hop(fly, 0, 1) + 0.03 - 0.1 * under; lost.rotation.set(fly * 12.56 * (fly < 1 ? 1 : 0) + 0.1, 0.9 + fly, 0, 'YXZ') }
        else if (on <= 0) { lost.position.lerpVectors(w.copy(LOST).setY(LOST.y), hers, up); lost.rotation.set(lerp(0.1, -Math.PI / 2 + 0.12, up), her.rotation.y * up + 1.9 * (1 - up), 0, 'YXZ') }
        else { const k = ramp(on, 0, 1); lost.position.lerpVectors(hers, owner.localToWorld(w.set(0.055, 0.015, 0.06)), k); lost.position.y += 0.3 * hop(k, 0, 1); lost.rotation.set(lerp(-Math.PI / 2 + 0.12, 0, k), lerp(her.rotation.y, owner.rotation.y, k), 0, 'YXZ') }
        // The other one, sticking up out of the last of the snow, with somebody on the end of it.
        const peep = ramp(t, TIP - 0.1, TIP + 0.25); if (t > TIP - 0.2 && then) { owner.visible = false; stick.visible = true; stick.position.set(FOOT.x, floor(FOOT.x, FOOT.z) - 0.5 + 0.5 * peep + 0.16 * tug + 0.05 * ramp(t, POP - 1.1, POP), FOOT.z + 0.05); stick.rotation.set(-Math.PI / 2 + 0.1, her.rotation.y * 0 + 0.2, 0.05 * Math.sin(t * 40) * tug, 'YXZ') } else stick.visible = false

        // ---------- everybody else ----------
        const seenOf = things.map(() => 0); spots.forEach(([x, z], i) => { const k = part(t, bare[i], bare[i] + 0.35), y = floor(x, z), kind = i % 4; piles[kind].put(seenOf[kind]++, p.set(x, y + 0.03 + 0.12 * hop(k, 0, 1), z), q.setFromAxisAngle(UP, i * 1.7), k > 0 ? 1.35 * pop(k) : 0); const f = part(t, bare[i] + 0.35, bare[i] + 0.65); pins.put(i, p.set(x + 0.05, y - 0.02, z + 0.3), q.setFromEuler(e.set(0.12 * boing(f, 0.5, 20, 6), 0.1 * Math.sin(t * 3 + i), 0)), f > 0 ? 1.25 * pop(f) : 0) }); for (const c of [...piles, pins]) c.send()
        team.forEach(({ g, body, arms, stops }, n) => {
          let i = stops.findLastIndex((s) => s.at <= t); i = Math.max(0, i); const a = stops[i], b = stops[Math.min(stops.length - 1, i + 1)], k = ramp(t, Math.max(a.at + 0.4, b.at - 1.5), b.at - 0.05), off = (s: typeof a, j: number): P2 => (j && j < stops.length - 1 ? [s.s[0] - 0.3, s.s[1] + 0.1] : s.s), [ax, az] = off(a, i), [bx, bz] = off(b, Math.min(stops.length - 1, i + 1)), x = lerp(ax, bx, k), z = lerp(az, bz, k), move = k > 0 && k < 1 ? 1 : 0, wow = hold(t, POP + 0.05, POP + 0.2, POP + 0.6, POP + 0.8) + hold(t, GO + 0.2, GO + 0.4, END, END + 1)
          g.visible = t > 3.9 + n * 0.15; g.position.set(x, floor(x, z) + 0.05 * Math.abs(Math.sin(t * 13 + n)) * move + 0.12 * hop(t, POP + 0.03 * n, POP + 0.3), z); g.rotation.y = move ? Math.atan2(bx - ax, bz - az) : t > TIP ? turnTo(g.position, FOOT) + (t > GO + 0.3 ? 0.9 : 0) : 1.2; body.rotation.x = 0.3 * hold(t - a.at, -0.05, 0.1, 0.3, 0.5) * (i ? 1 : 0); arms.forEach((o, s) => (o.rotation.x = -0.35 - 2.3 * wow + 0.5 * Math.sin(t * 13 + s * 3) * move))
        })
      },
    }
  },
})
