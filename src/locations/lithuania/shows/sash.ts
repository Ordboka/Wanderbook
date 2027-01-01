import * as T from 'three'
import { TAU, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { ink } from '@/engine/landscape'
import { SUNRISE, defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, pace, pen, steer } from '@/engine/stagecraft'
import { doll, limb } from '../../sweden/shared'
import { ground } from '../ground'
import { hush, name, penAt, repaint } from '../stage'

export const title = 'A sash for a whole country'
const RED = '#b3202c', CREAM = '#fbf1d8', GREEN = '#0b6b45', GOLD = '#fdb913'
/** Half the width of the sash, in letters. */
const HALF = 0.1

export default defineFinale({
  text: 'In Lithuania you can get a woven sash at your wedding, and another one for your birthday. A weaver near Panevėžys says that she gets orders from eighteen-year-olds. Nobody had ordered one for a tower.',
  source: 'https://www.lrt.lt/en/news-in-english/19/2247010/birthday-bands-and-dowry-chests-lithuanian-traditional-arts-and-crafts-making-a-comeback',

  // A weaver near Panevėžys gets her thread from the country itself: yellow from the rape, green from the forest and red from the castle in Trakai. She gives the roll a push. It writes the name across the fields, and what is left of it goes round the tower in Vilnius, with a bow.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), SPIN = 0.5, WEAVE = 2.4, PUSH = 6.6, START = 8.9, OUT = 18.6, AROUND = 20.4, BOW = 22, END = 27
    const word = name(stage), line = pen(word.strokes, 0.3), page = ink(word.strokes, line.starts, word.wide, 1), S = word.size
    const at = (x: number, z: number, up = 0) => V(x, Math.max(0.03, land.floor(x, z)) + up, z), [lx, lz] = land.at(55.86, 24.3), LOOM = at(lx, lz)
    hush(stage)
    // ---------- the sash on the fields, and the rape that turns green when its yellow has gone ----------
    const far = { value: -1 }, drawn = { value: 0 }, FIELD = at(-8.5, -8.2), WOOD = at(12.8, -5.2), castle = land.spot('trakai'), BRICKS = V(castle.x, castle.y + 0.5, castle.z)
    const u = repaint(stage, 'sash', { page: { value: page.map }, far, drawn }, { map: `${penAt(page, S)}
      if(kind==0.&&was.r>.55&&was.g>.4&&was.b<.12)c=mix(c,vec3(.24,.42,.09),smoothstep(0.,1.2,drawn-distance(w.xz,vec2(${FIELD.x.toFixed(2)},${FIELD.z.toFixed(2)}))));
      if(k.r<${HALF}&&k.g<far&&kind!=1.&&kind!=2.){float v=k.r/${HALF},a=abs(fract(k.g/.21)-.5)*2.,q=a+v*1.25;
        c=v>.86?vec3(.004,.15,.06):v>.74?vec3(.98,.48,.007):v>.64?(fract(k.g*24.)>.5?vec3(.96,.87,.68):vec3(.45,.014,.025)):q<.22?vec3(.98,.48,.007):q>.42&&q<.74||a>.9&&v<.2?vec3(.96,.87,.68):vec3(.45,.014,.025);
        c*=.9+.1*step(.4,fract(k.g*70.));}` }, (x, z) => (word.blocks(x, z, 0.62) ? 4 : Math.hypot(x - LOOM.x, z - LOOM.z) < 0.85 || (Math.abs(x - LOOM.x) < 0.8 && z > LOOM.z && z < LOOM.z + 1.5) ? 0.01 : -1))

    // ---------- the loom ----------
    const shop = kit.live(root, LOOM.x, LOOM.y, LOOM.z); shop.scale.setScalar(1.05); const wood = '#9a6f45', thread = (i: number) => [GOLD, GREEN, GREEN, RED, CREAM, RED, RED, GOLD, RED, RED, CREAM, RED, GREEN, GREEN, GOLD][i]
    for (const x of [-0.42, 0.42]) { kit.box(shop, wood, 0.06, 0.84, 0.06, x, -0.04, -0.3); kit.box(shop, wood, 0.06, 0.44, 0.06, x, -0.04, 0.3); kit.rod(shop, wood, [x, 0.38, 0.3], [x, 0.38, -0.3], 0.025) } kit.rod(shop, wood, [-0.46, 0.8, -0.3], [0.46, 0.8, -0.3], 0.03); kit.rod(shop, wood, [-0.46, 0.38, 0.3], [0.46, 0.38, 0.3], 0.03); kit.rod(shop, wood, [-0.46, 0.4, -0.3], [0.46, 0.4, -0.3], 0.03)
    for (let i = 0; i < 15; i++) kit.rod(shop, thread(i), [-0.21 + i * 0.03, 0.4, 0.3], [-0.21 + i * 0.03, 0.42, -0.3], 0.009)
    const comb = kit.live(shop, 0, 0.4, 0); kit.box(comb, '#c99a68', 0.56, 0.3, 0.03, 0, -0.06, 0); const shuttle = kit.live(shop); kit.ball(shuttle, '#e8d2a0', 0.075, 0, 0, 0, 0.025, 0.03)
    const her = doll(kit, shop, '#fbf6ea', { skirt: '#2f6b4f', hair: '#b9b2a6', scarf: '#ffffff' }); her.position.set(0, 0.08, -0.62); const arms = [-1, 1].map((s) => limb(kit, her, '#fbf6ea', s as 1 | -1))

    // ---------- three threads out of the country, with knots that show how fast they run ----------
    const strings = ([[FIELD, GOLD, -0.3], [WOOD, GREEN, 0.3], [BRICKS, RED, 0.12]] as const).map(([from, color, x]) => {
      const to = V(LOOM.x + x, LOOM.y + 0.5, LOOM.z + 0.3), n = 26, path = new T.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => { const k = i / n, p = from.clone().lerp(to, k); p.x += 0.5 * Math.sin(k * 9) * Math.sin(Math.PI * k); p.y = lerp(from.y + 0.12, to.y, k ** 6); p.y = Math.max(p.y * (i === n ? 1 : k > 0.9 ? 1 : 0), i === n ? to.y : land.floor(p.x, p.z) + 0.3 + 0.12 * Math.sin(k * 14)); return p })), geo = new T.TubeGeometry(path, 160, 0.03, 6), m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.8 })); m.userData.keep = m.userData.ghost = true; m.castShadow = true; m.frustumCulled = false; root.add(m)
      return { path, geo, m, knots: crowd(root, new T.SphereGeometry(0.06, 8, 6), 14, new T.MeshStandardMaterial({ color })) }
    })

    // ---------- the roll, and the tower ----------
    const roll = kit.live(root), drum = kit.live(roll), WIDTH = 2 * HALF * S; drum.rotation.x = Math.PI / 2; const core = kit.live(drum); for (let i = 0; i < 15; i++) kit.disk(core, thread(i), 1, WIDTH / 15, 0, (i / 15 - 0.5) * WIDTH, 0, 1, 24); for (const e of [-1, 1]) [RED, CREAM, RED, GREEN, RED].forEach((c, k) => kit.disk(core, c, 0.94 - k * 0.19, 0.012, 0.03 * (k % 2), (e * WIDTH) / 2 - 0.006 + e * 0.004 * k, 0, 0.94 - k * 0.19, 24))
    const v = land.spot('vilnius'), TOWER = V(v.x + 0.18, v.y + 0.62, v.z - 0.42), gift = kit.live(root, TOWER.x, TOWER.y, TOWER.z), wraps = [0.13, 0.25].map((y) => { const o = kit.live(gift, 0, y, 0); return { o, parts: [[RED, 0.1, 0], [GOLD, 0.014, 0], [GOLD, 0.014, 0.086]].map(([c, h, up]) => { const g = new T.CylinderGeometry(0.192, 0.192, h as number, 40, 1, true).translate(0, (up as number) + (h as number) / 2, 0), m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c as string, roughness: 0.9, side: T.DoubleSide })); m.scale.setScalar(c === GOLD ? 1.01 : 1); m.scale.y = 1; m.userData.keep = true; o.add(m); return m }) } })
    const bow = kit.live(gift, 0, 0.3, 0.2), ribbon = (color: string, half: number, more: number, path: T.CatmullRomCurve3) => { const n = 30, pos: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) { const p = path.getPoint(i / n); for (const e of [-1, 1]) pos.push(p.x, p.y, p.z + e * half); if (i) { const q = i * 2 - 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: 0.9, side: T.DoubleSide })); m.scale.setScalar(more); m.userData.keep = true; m.castShadow = true; return m }
    const loops = [-1, 1].map((s) => { const o = kit.live(bow), curve = new T.CatmullRomCurve3([V(0, 0, 0), V(s * 0.16, 0.15, 0), V(s * 0.36, 0.17, 0), V(s * 0.42, 0.02, 0), V(s * 0.3, -0.07, 0), V(s * 0.12, -0.02, 0), V(0, 0, 0)]), tail = new T.CatmullRomCurve3([V(0, 0, 0), V(s * 0.1, -0.13, 0.02), V(s * 0.16, -0.27, 0.05), V(s * 0.27, -0.4, 0.09)]); for (const c of [curve, tail]) { o.add(ribbon(RED, 0.085, 1, c)); for (const e of [-1, 1]) { const m = ribbon(GOLD, 0.011, 1.012, c); m.position.z = e * 0.075; o.add(m) } } return o }); kit.ball(bow, RED, 0.06, 0, 0, 0, 0.055, 0.07)

    // From the loom round the north of the name to where the L begins, and from the last letter over to Vilnius.
    const first = line.at(0), go = word.put(first.x, first.y), last = line.at(line.long), stop = word.put(last.x, last.y), away = new T.CatmullRomCurve3([at(LOOM.x, LOOM.z + 0.95), at(LOOM.x - 2.2, -8.3), at(-4, -8.7), at(-11, -8.9), at(go.x - 0.5, go.z - 1), go], false, 'centripetal'), done = (t: number) => pace(t, START, OUT, 0.06) * line.long
    const p = V(), q = V(), w = V(), turn = new T.Quaternion()
    return {
      seconds: END,
      cues: [
        ...[0, 0.35, 0.7].map((d, i): [number, () => void] => [SPIN + d, () => { sound.glide(300 + i * 90, 620 + i * 120, { dur: 0.9, vol: 0.05 }); sound.note([57, 60, 64][i], { voice: 'glass', dur: 0.8, vol: 0.12 }) }]),
        ...beat(WEAVE, 0.5, 8, (i) => { sound.note(i % 2 ? 50 : 55, { voice: 'wood', dur: 0.06, vol: 0.14 }); sound.hiss({ from: 700, to: 1500, dur: 0.16, vol: 0.05 }) }), [WEAVE, () => sound.tune('69:1 71:.5 72:1 71:.5 69:1 67:.5 69:1.5 64:1 67:.5', { bpm: 130, voice: 'glass', vol: 0.08 })],
        [PUSH, () => { sound.glide(300, 760, { dur: 0.6, vol: 0.07 }); sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.2 }) }], [PUSH + 0.3, () => sound.hiss({ from: 180, to: 460, dur: START - PUSH, vol: 0.07 })],
        [START, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.22 }); sound.tune('57:.5 64:.5 69:.5 71:.5 72:.5 71:.5 69:.5 64:.5 57:.5 65:.5 69:.5 72:.5 74:.5 72:.5 69:.5 65:.5 60:.5 67:.5 72:.5 74:.5 76:.5 74:.5 72:.5 67:.5 62:.5 67:.5 71:.5 74:.5 79:.5 76:.5 74:.5 71:.5 57:.5 64:.5 69:.5 71:.5 72:.5 76:.5 81:.5 79:.5', { bpm: 124, voice: 'wood', vol: 0.13 }) }], [START, () => sound.hiss({ from: 200, to: 420, dur: OUT - START, vol: 0.04 })],
        [OUT, () => sound.glide(320, 900, { dur: 0.9, vol: 0.07 })], [AROUND - 0.6, () => sound.hiss({ from: 500, to: 1400, dur: 1.8, vol: 0.08 })], ...beat(AROUND - 0.5, 0.35, 5, (i) => sound.note(64 + i * 3, { voice: 'wood', dur: 0.08, vol: 0.14 })),
        [BOW, () => { sound.note(41, { voice: 'wood', dur: 0.3, vol: 0.25 }); sound.tune('76:.5 79:.5 81:1.5 79:.5 76:.5 81:2', { bpm: 150, voice: 'brass', vol: 0.08 }); sparks.burst(V(TOWER.x, TOWER.y + 0.5, TOWER.z), { n: 40, colors: [GOLD, GREEN, RED], up: 1.3, speed: 1.1, size: 0.05 }) }], chord(sound, BOW, [45, 57, 64, 69, 73], { dur: 3.6 }),
      ],
      shots: [
        { at: 0, turn: 0, pitch: 44, near: 0.62, target: [2, 0, -3.5] }, { at: SPIN + 1.3, turn: 6, pitch: 38, near: 0.4, target: [3.5, 0, -6] }, { at: WEAVE + 0.6, turn: 16, pitch: 24, near: 0.075, target: [LOOM.x, LOOM.y + 0.45, LOOM.z] }, { at: PUSH, turn: -4, pitch: 24, near: 0.085, target: [LOOM.x, LOOM.y + 0.4, LOOM.z + 0.2] },
        { at: PUSH + 1.2, turn: -6, pitch: 32, near: 0.3, target: [-5, 0, -7.5] }, { at: START + 0.6, turn: -6, pitch: 38, near: 0.3, target: [-12.5, 0, -4.6] }, { at: START + 3, turn: -3, pitch: 42, near: 0.4, target: [-8, 0, -4.2] }, { at: OUT - 2, turn: 2, pitch: 46, near: 0.5, target: [2, 0, -3.4] }, { at: OUT + 0.6, turn: 3, pitch: 42, near: 0.42, target: [8, 0, 0] },
        { at: AROUND + 0.3, turn: 4, pitch: 20, near: 0.07, target: [TOWER.x, TOWER.y + 0.28, TOWER.z] }, { at: BOW + 1, turn: 0, pitch: 20, near: 0.065, target: [TOWER.x, TOWER.y + 0.26, TOWER.z] }, { at: BOW + 2.8, turn: 0, pitch: 47, near: 0.65, target: [-3.1, 0, -2] }, { at: END, turn: 0, pitch: 47, near: 0.66, target: [-3.1, 0, -2] },
      ],
      light: (t) => ({ night: 0, ...SUNRISE, much: 0.35 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        u.clock.value = t; drawn.value = 6.5 * ramp(t, SPIN + 0.3, PUSH); far.value = t < START ? -1 : t >= OUT ? 99 : done(t)
        const busy = hold(t, WEAVE - 0.4, WEAVE, PUSH - 0.9, PUSH - 0.6), swing = t * TAU / 2; comb.position.z = 0.06 + 0.13 * Math.max(0, Math.sin(swing * 2)) * busy; shuttle.position.set(0.36 * Math.sin(swing), 0.47, 0.12)
        arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-1.15 - 0.25 * Math.sin(swing * 2) * busy - 0.5 * hold(t, PUSH - 0.4, PUSH - 0.1, PUSH + 0.3, PUSH + 1), 0, s * 0.35 * Math.sin(swing + i) * busy) }); her.rotation.x = 0.08 + 0.05 * Math.sin(swing * 2) * busy + 0.15 * hop(t, PUSH - 0.3, PUSH + 0.4)
        // The threads come out of the land, and at last their ends do.
        strings.forEach(({ path, geo, m, knots }, i) => { const a = ramp(t, SPIN + i * 0.35, SPIN + 1.6 + i * 0.35), z = ramp(t, PUSH - 1.6 + i * 0.15, PUSH - 0.3 + i * 0.1), n = 160 * 36; m.visible = a > 0.001 && z < 0.999; geo.setDrawRange(Math.floor((z * n) / 36) * 36, Math.max(0, Math.floor(((a - z) * n) / 36)) * 36); for (let k = 0; k < knots.n; k++) { const d = (k / knots.n + t * 0.16) % 1; knots.put(k, path.getPointAt(d, p), turn, d < a && d > z ? 1 : 0) } knots.send() })
        // The roll grows on the loom, gets a push, and is thinner after every letter.
        const made = part(t, WEAVE, PUSH - 0.6), k = part(t, PUSH, START), d = done(t), r = lerp(0.95, 0.42, part(t, START, OUT)); roll.visible = t > WEAVE && t < BOW - 0.3
        if (t < PUSH) { roll.position.set(LOOM.x, LOOM.y + 0.3, LOOM.z + 0.46); roll.rotation.set(0, Math.PI / 2, 0); drum.scale.set(0.04 + 0.12 * made, 0.5, 0.04 + 0.12 * made); core.rotation.y = -t * 5 * busy }
        else if (t < OUT) {
          if (t < START) { const e = ramp(k, 0, 1); away.getPointAt(e, p); away.getTangentAt(Math.min(0.999, e), w).setY(0); const size = lerp(0.16, 0.95, ramp(k, 0, 0.5)); p.y = Math.max(p.y, land.floor(p.x, p.z)) + size + 0.5 * hop(k, 0, 0.18) + 0.35 * Math.abs(Math.sin(k * 11)) * (1 - k) * part(k, 0.15, 0.3); drum.scale.set(size, lerp(0.5, 1, ramp(k, 0, 0.5)), size); core.rotation.y = -e * 24 }
          else { line.at(d, q); word.put(q.x, q.y, q.z, p); p.y += r; line.way(d, 0.06, q); w.set(q.x, 0, -q.y); drum.scale.set(r, 1, r); core.rotation.y = -24 - (d * S) / 0.7 }
          roll.position.copy(p); steer(roll.quaternion, w.lengthSq() > 1e-4 ? w : V(1, 0, 0))
        } else {
          const j = part(t, OUT, AROUND - 0.5), a = part(t, AROUND - 0.5, BOW - 0.2), angle = Math.PI / 2 + a * TAU * 2, R = 0.32, size = lerp(0.42, 0.05, ramp(j, 0, 0.9)) * (1 - 0.5 * a)
          p.set(TOWER.x + Math.cos(Math.PI / 2 + a * TAU * 2) * R, TOWER.y + 0.18 + 0.12 * a, TOWER.z + Math.sin(angle) * R); if (j < 1) { q.copy(p); p.copy(stop); p.y += 0.42; p.lerp(q, ramp(j, 0, 1)); p.y += 2.2 * hop(j, 0, 1) } roll.position.copy(p); roll.quaternion.identity(); drum.scale.set(size, lerp(1, 0.11, ramp(j, 0, 0.9)), size); core.rotation.y = -t * 12; roll.rotation.x = -Math.PI / 2 * ramp(j, 0.6, 1)
        }
        wraps.forEach(({ o, parts }, i) => { const a = part(t, AROUND - 0.5 + i * 0.95, AROUND + 0.45 + i * 0.95); o.visible = a > 0; for (const m of parts) m.geometry.setDrawRange(0, Math.round(a * 40) * 6) })
        const tied = pop(part(t, BOW - 0.1, BOW + 0.5)), wind = 0.08 * Math.sin(t * 3) + 0.05 * Math.sin(t * 5.3); bow.visible = t > BOW - 0.1; bow.scale.setScalar(Math.max(0.01, tied * 1.25)); bow.rotation.x = 0.75; loops.forEach((o, i) => (o.rotation.z = (i ? 1 : -1) * (0.06 + wind)))
      },
    }
  },
})
