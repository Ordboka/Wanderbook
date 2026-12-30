import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, onLand, pace } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { HOUSE, TREE, clear, county, grip, hound, inside, isTall, repaint, seen, spelt, trace } from '../stage'

export const title = 'Ten øre more for a fox'

const FOX = ['...............#.#.', '...............###.', '..##..........####.', '.####.........#####', '.#####.......######', '..####..##########.', '...###############.', '....#############..', '.....###########...', '.....####...####...', '.....##.#...#.##...', '.....#..#...#..#...', '.....#..#...#..#...']
/** How wide and deep a stitch is, on the map. */
const CELL = 0.125, ROW = 0.13, COLS = Math.round(56 / CELL), ROWS = Math.round(40 / ROW)
/** The rose of Selbu, eight petals, 15 stitches wide. */
const rose = (u: number, v: number) => { const a = Math.max(Math.abs(u), Math.abs(v)), b = Math.min(Math.abs(u), Math.abs(v)); return b >= 1 && b <= 3 && a - b >= 1 && a - b <= 4 && a <= 7 }

export default defineFinale({
  text: 'A knitter from Selbu remembered what a pair of mittens once paid: 80 to 90 øre. With animals in the pattern it was ten øre more, preferably moose, foxes and dogs. Sheep are not mentioned.',
  source: 'https://cdn.shopify.com/s/files/1/0832/4422/0713/files/Selbu_Mittens-excerpt.pdf',

  // A woman in Selbu knits straight from two sheep, and does not stop at mittens: valley by valley the whole county turns into knitting. A fox poses and gets into the pattern. Then the sheep are bare, and it is cold.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), GO = 0.9, SOLO = 4.7, NAMED = 9.9, POSE = 10.8, DONE = 12.4, COLD = 13.0, IDEA = 14.0, DRESS = 15.2, END = 19.2
    clear(stage, [-6, -9.5, 9.4, -2], 'fosen'); const land = county(stage), mine = inside(), { ground: floor } = land

    // ---------- the pattern: one stitch at a time, for the whole map ----------
    const name = onLand(stage, spelt(tall), floor, tall ? { at: [3.3, -4.6], wide: 6.4 } : { at: [3.2, -4.55], wide: 11.6 }), S = name.size, ink = trace(name.strokes.flatMap((s) => { const n = Math.ceil(s.long / 0.03); return Array.from({ length: n + 1 }, (_, k): [number, number, number] => { const o = s.at(k / n), p = name.put(o.x, o.y); return [p.x, p.z, 0] }) }), 0.75), FC = Math.round((6.2 + 28) / CELL), FR = Math.round((-7.25 + 20) / ROW), HOME = V(-4.35, 0, 6.65), hx = (FC * CELL) - 28, hz = FR * ROW - 20, WEST = name.put(-name.wide / 2, 0).x - 0.5, EAST = name.put(name.wide / 2, 0).x + 0.5
    const pattern = new Uint8Array(COLS * ROWS * 4); for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = (c + 0.5) * CELL - 28, z = (r + 0.5) * ROW - 20, near = ink.near(x, z), fu = c - FC + 9, fv = r - FR + 6, inFox = fu > -3 && fu < 22 && fv > -3 && fv < 16; let black = false, at = GO + 0.1 + (Math.hypot(x - HOME.x, (z - HOME.z) * 1.05) / 24) * 6 + 0.25 * (dice(Math.floor(c / 3), Math.floor(r / 3)) - 0.5)
      const strip = x > WEST && x < EAST && z < -2.7; if (strip) at = Math.max(at, SOLO + ((x - WEST) / (EAST - WEST)) * (NAMED - SOLO)); if (near < 0.7) black = near < 0.082 * S; else if (inFox) { black = FOX[fv]?.[fu] === '#'; if (black || (fu >= 0 && fu < 19 && fv >= 0 && fv < 13)) at = POSE + (fu / 19) * (DONE - POSE) * (black ? 1 : 0.02) - (black ? 0 : 1.2) }
      // Roses in rows, a stitch of black here and there between them, and nothing too near the letters.
      else if (!(strip && z > -6.7)) { const gx = ((c + (Math.floor(r / 24) % 2) * 13) % 26) - 13, gy = (r % 24) - 12; black = rose(gx, gy) || (Math.abs(gx) + Math.abs(gy) > 12 && (r % 4 === 0) && ((c + (r % 8 ? 2 : 0)) % 4 === 0)) }
      const i = (r * COLS + c) * 4; pattern[i] = black ? 255 : 0; pattern[i + 1] = Math.round(Math.min(1, at / 20) * 255); pattern[i + 3] = 255
    }
    // Only our side of the border. Asking for every stitch takes too long, so ask every fourth.
    { const known = new Map<number, boolean>(), ask = (c: number, r: number) => { const k = c * 4096 + r; let v = known.get(k); if (v === undefined) known.set(k, (v = mine(c * 4 * CELL - 28, r * 4 * ROW - 20))); return v }; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!ask(Math.round(c / 4), Math.round(r / 4))) pattern[(r * COLS + c) * 4 + 1] = 255 }
    const sheet = new T.DataTexture(pattern, COLS, ROWS); sheet.magFilter = sheet.minFilter = T.NearestFilter; sheet.needsUpdate = true
    const fx = hx - 2.1, fz = hz + 0.55, stand = [V(HOME.x + 0.95, 0, HOME.z + 0.25), V(HOME.x + 1.85, 0, HOME.z - 0.05)]
    land.aside((x, z, kind) => (kind === TREE || kind === HOUSE) && (ink.near(x, z) < 0.45 || (x > hx - 2.7 && x < hx + 1.5 && z > hz - 1 && z < hz + 1.5) || (x > HOME.x - 0.8 && x < HOME.x + 2.5 && Math.abs(z - HOME.z - 0.6) < 1.2)) ? 0 : -1)
    const u = { sheet: { value: sheet }, now: { value: 0 }, there: { value: 0 } }
    repaint(stage, land, 'trondelag mittens', u, {
      head: 'uniform sampler2D sheet;uniform float now,there;',
      shape: 'if(home.w>=0.)w.y-=1.4*there;',
      color: `if(home.z==0.){vec2 s=(w.xz+vec2(28.,20.))/vec2(${CELL},${ROW});float e=abs(fract(s.x)-.5),y=s.y+e*.95-.25;vec4 k=texture2D(sheet,(vec2(floor(s.x),floor(y))+.5)/vec2(${COLS}.,${ROWS}.));float at=k.g*20.,on=step(at,now)*step(k.g,.99)*there;
        if(on>0.){float f=fract(y),lit=smoothstep(0.,.22,f)*(1.-smoothstep(.78,1.,f)),leg=smoothstep(.03,.13,e)*(1.-smoothstep(.42,.5,e));vec3 wool=mix(vec3(.97,.95,.90),vec3(.085,.08,.11),k.r);
          wool*=mix(.62,1.04,lit*(.55+.45*leg));c=mix(wool,vec3(1.,.93,.70),(1.-smoothstep(0.,.35,now-at))*.8);}}`,
    })

    // ---------- the woman who does it ----------
    const G = Math.max(floor(HOME.x, HOME.z), floor(HOME.x + 0.12, HOME.z), floor(HOME.x - 0.12, HOME.z)), set = kit.live(root, HOME.x, G, HOME.z); kit.disk(set, '#8a5f3c', 0.13, 0.17, 0, 0, -0.04, 0.12, 14); const marit = doll(kit, set, '#c8553d', { skirt: '#24365c', scarf: '#f4efe3', hair: '#d9b36a' }), arms = [-1, 1].map((s) => limb(kit, marit, '#c8553d', s)); marit.position.set(0, 0.13, 0.05); marit.scale.setScalar(1.05); kit.box(marit, '#fbf8ef', 0.13, 0.1, 0.02, 0, 0.06, 0.14); kit.ball(set, '#24365c', 0.13, 0, 0.2, 0.12, 0.08, 0.14)
    const needles = [-1, 1].map((s) => { const g = kit.live(set); kit.rod(g, '#d9dde2', [0, 0, -0.1], [0, 0, 0.24], 0.0085); kit.ball(g, '#c8372d', 0.018, 0, 0, -0.1); g.position.set(s * 0.06, 0.4, 0.23); return g }), work = kit.live(set); for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) kit.box(work, (c + r) % 3 ? '#fbf7ec' : '#26242c', 0.034, 0.034, 0.012, (c - 2.5) * 0.034, -r * 0.034, 0)

    // ---------- the suppliers ----------
    const flock = ['#fbf6ea', '#26242c'].map((wool, i) => {
      const g = kit.live(root), skin = ['#efc4b0', '#a58a80'][i], face = ['#e8d6c6', '#38343c'][i], other = ['#26242c', '#fbf6ea'][i]; g.scale.setScalar(1.75); const feet = [-1, 1].flatMap((s) => [-1, 1].map((e) => { const l = kit.live(g, s * 0.055, 0.17, e * 0.1); kit.rod(l, face, [0, 0.03, 0], [0, -0.14, 0], 0.018); kit.disk(l, '#2a2326', 0.024, 0.035, 0, -0.17, 0, 0.02, 8); return l })); kit.ball(g, skin, 0.1, 0, 0.25, 0, 0.095, 0.175)
      const fleece = kit.live(g, 0, 0.27, -0.01); for (let k = 0; k < 26; k++) { const y = 1 - (2 * (k + 0.5)) / 26, r = Math.sqrt(1 - y * y), w = k * 2.4; kit.ball(fleece, wool, 0.085, Math.cos(w) * r * 0.13, y * 0.11, Math.sin(w) * r * 0.18) } kit.ball(fleece, wool, 0.15, 0, 0, 0, 0.14, 0.2)
      const head = kit.live(g, 0, 0.37, 0.2); kit.rod(g, skin, [0, 0.27, 0.12], [0, 0.36, 0.2], 0.045); kit.ball(head, face, 0.06, 0, 0, 0.03, 0.062, 0.09); kit.ball(head, wool, 0.045, 0, 0.055, -0.01, 0.035, 0.045); for (const s of [-1, 1]) { const ear = kit.ball(head, face, 0.045, s * 0.085, 0.015, -0.01, 0.018, 0.022); ear.rotation.z = -s * 0.35; kit.ball(head, '#ffffff', 0.021, s * 0.04, 0.03, 0.082); kit.ball(head, '#17131a', 0.012, s * 0.044, 0.03, 0.1) } kit.ball(head, '#d98a90', 0.014, 0, -0.012, 0.118)
      const jumper = kit.live(g, 0, 0.25, 0); kit.ball(jumper, other, 0.13, 0, 0, 0, 0.125, 0.185); for (const z of [-0.115, 0.115]) { kit.ring(jumper, wool, 0.103, 0.011, 0, 0, z); for (let k = 0; k < 12; k++) kit.ball(jumper, wool, 0.011, Math.cos((k / 12) * TAU) * 0.121, Math.sin((k / 12) * TAU) * 0.117, z * 0.65) } kit.rod(jumper, wool, [0, 0.05, 0.13], [0, 0.095, 0.185], 0.058)
      for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const w = (k / 8) * TAU + TAU / 16, m = kit.ball(jumper, wool, 0.012, s * 0.128, Math.sin(w) * 0.042, Math.cos(w) * 0.042, 0.032, 0.012); m.rotation.x = Math.PI / 2 - w } for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.disk(jumper, wool, 0.032, 0.05, x * 0.055, -0.15, z * 0.1, 0.034, 10)
      return { g, feet, fleece, head, jumper }
    })
    const SEG = 14, yarn = [0, 1].map((i) => crowd(root, new T.CylinderGeometry(0.012, 0.012, 1, 6), SEG, new T.MeshStandardMaterial({ color: ['#fbf6ea', '#26242c'][i], roughness: 1 })))
    const fox = hound(kit, root, { coat: '#d9682a', bushy: true }), BIG = 1.1

    const used = (t: number) => 0.95 * pace(t, GO, NAMED, 0.05) + 0.05 * part(t, POSE, DONE), busy = (t: number) => Math.max(hold(t, 0, 0.3, NAMED - 0.1, NAMED + 0.1), hold(t, POSE - 0.2, POSE, DONE, DONE + 0.2), 1.4 * hold(t, IDEA + 0.3, IDEA + 0.5, DRESS - 0.2, DRESS))
    const p = V(), q = new T.Quaternion(), a = V(), b = V(), UP = V(0, 1, 0), wide: [number, number, number] = tall ? [3.0, 0.3, -4.6] : [2.9, 0.3, -3.6], home: [number, number, number] = [HOME.x + (tall ? 0.95 : 0.75), G + 0.28, HOME.z], pose: [number, number, number] = [hx - 0.75, 0.45, hz + 0.25]; for (const s of stand) s.y = Math.max(floor(s.x, s.z), floor(s.x + 0.12, s.z), floor(s.x - 0.12, s.z), floor(s.x, s.z + 0.1))
    const TUNE = '67:.5 71:.5 74:.5 72:.5 71:.5 69:.5 71:1 | 69:.5 72:.5 76:.5 74:.5 72:.5 71:.5 69:1', baa = (n: number, dur = 0.5) => { for (let i = 0; i < 7; i++) sound.note(n - (i > 4 ? 1 : 0), { voice: 'brass', dur: dur / 7 * 0.7, vol: 0.075, delay: (i * dur) / 7 }) }
    return {
      seconds: END,
      cues: [
        [0.15, () => baa(58)], ...beat(0.1, 0.15, 64, (i) => sound.note(i % 2 ? 88 : 84, { voice: 'wood', dur: 0.03, vol: 0.075 })), ...beat(GO, 4 * 0.545, 4, (i) => { sound.tune(i % 2 ? TUNE.split('|')[1].trim() : TUNE.split('|')[0].trim(), { bpm: 110, voice: 'wood', vol: 0.09 }); [43, 50].forEach((n) => sound.note(n + (i % 2 ? 2 : 0), { voice: 'wood', dur: 0.8, vol: 0.09 })) }), ...beat(GO + 1.09, 4 * 0.545, 4, (i) => sound.note(i % 2 ? 50 : 55, { voice: 'wood', dur: 0.8, vol: 0.08 })),
        chord(sound, NAMED, [55, 59, 62, 67], { dur: 0.8, vol: 0.05 }), ...beat(NAMED + 0.1, 0.1, 7, (i) => sound.note(60 + i, { voice: 'wood', dur: 0.04, vol: 0.05 })), ...beat(POSE - 0.1, 0.11, 16, (i) => sound.note(i % 2 ? 88 : 84, { voice: 'wood', dur: 0.03, vol: 0.085 })), [POSE, () => sound.tune('62:.5 66:.5 69:.5 74:1 73:.5 74:1', { bpm: 130, voice: 'brass', vol: 0.06 })], [DONE, () => sound.tune('74:.5 78:.5 81:1', { bpm: 220, voice: 'bell', vol: 0.07 })],
        [COLD, () => { sound.hiss({ from: 500, to: 1500, dur: 0.9, vol: 0.09 }) }], ...beat(COLD + 0.1, 0.06, 26, (i) => sound.note(i % 2 ? 96 : 95, { voice: 'wood', dur: 0.02, vol: 0.05 })), [COLD + 0.4, () => baa(63, 0.6)], [IDEA, () => sound.note(83, { voice: 'bell', dur: 0.5, vol: 0.08 })], ...beat(IDEA + 0.3, 0.05, 21, (i) => sound.note(84 + (i % 2) * 4 + i * 0.4, { voice: 'wood', dur: 0.02, vol: 0.09 })),
        ...[0, 1].flatMap((i) => [[DRESS + 0.3 * i, () => sound.glide(700, 260, { dur: 0.16, vol: 0.1 })], [DRESS + 0.32 + 0.3 * i, () => { sound.note(67 + 4 * i, { voice: 'wood', dur: 0.6, vol: 0.15 }); const at = stand[i]; sparks.burst(V(at.x, at.y + 0.4, at.z), { n: 14, colors: ['#fbf6ea', '#26242c', '#e2b04a'], up: 1.2, speed: 0.8, size: 0.03 }) }]] as [number, () => void][]),
        [DRESS + 1.1, () => { perform('stiklestad', 'golden'); baa(62, 0.5) }], [DRESS + 1.35, () => baa(55, 0.6)], [DRESS + 1.2, () => sound.tune('67:.5 71:.5 74:.5 79:.5 78:.5 79:1.5', { bpm: 170, voice: 'wood', vol: 0.1 })], chord(sound, DRESS + 2.1, [43, 55, 59, 62, 67], { dur: 1.7 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 6, pitch: 24, near: 0.062, high: 0.068, target: home }, { at: 1.5, turn: 4, pitch: 26, near: 0.068, high: 0.072, target: home }, { at: 4.3, turn: 0, pitch: 44, near: 0.62, high: 0.5, target: [0.6, 0.3, 1.2] }, { at: 7.2, turn: -2, pitch: 48, near: 0.4, high: 0.34, target: wide }, { at: NAMED, turn: 0, pitch: 50, near: 0.35, high: 0.27, target: wide }, { at: NAMED + 0.15, turn: 0, pitch: 50, near: 0.35, high: 0.27, target: wide },
        { at: POSE + 0.3, turn: 2, pitch: 42, near: 0.1, high: 0.135, target: pose }, { at: DONE + 0.3, turn: 2, pitch: 42, near: 0.097, high: 0.13, target: pose }, { at: COLD + 0.8, turn: 2, pitch: 24, near: 0.062, high: 0.068, target: home }, { at: DRESS + 1.0, turn: 2, pitch: 24, near: 0.062, high: 0.068, target: home }, { at: DRESS + 2.6, turn: 0, pitch: 49, near: 0.33, high: 0.27, target: wide }, { at: END, turn: 0, pitch: 48, near: 0.34, high: 0.27, target: wide },
      ]),
      light: () => ({ night: 0, sky: ['#6fb4e8', '#dff0f4'], sun: '#fff3d8', much: 0.5 }),
      play(t) {
        const w = busy(t), click = Math.sin(t * 23) * w, n = used(t), seenIt = hold(t, IDEA - 0.3, IDEA, DRESS - 0.1, DRESS + 0.2), party = ramp(t, DRESS + 1.0, DRESS + 1.3); u.now.value = t; u.there.value = ramp(t, 0, 0.3) * (1 - ramp(t, END - 0.35, END))
        marit.rotation.set(0.06 + 0.02 * click, 0.25 + 0.9 * seenIt, 0.04 * Math.sin(t * 5)); marit.position.y = 0.13 + 0.04 * Math.abs(Math.sin(t * 9)) * party; needles.forEach((g, i) => { g.position.y = 0.38 + 0.02 * (i ? click : -click); g.rotation.set(-0.25 + 0.1 * click, (i ? -0.55 : 0.55) + 0.12 * (i ? click : -click), 0); g.updateMatrix() }); work.position.set(0, 0.36, 0.3); work.rotation.x = -0.35; work.scale.y = 0.6 + 0.4 * Math.abs(Math.sin(t * 0.9)); marit.updateMatrix(); set.updateMatrixWorld(true); const inv = marit.matrix.clone().invert(); arms.forEach((m, i) => { m.scale.setScalar(1); if (i && party > 0.02) m.rotation.set(-2.6 * party, 0, 0.3 + 0.3 * Math.sin(t * 9)); else grip(m, a.set(0, 0, -0.07).applyMatrix4(needles[i].matrix).applyMatrix4(inv)) })

        // Every stitch comes off somebody's back.
        const end = part(t, DONE, DONE + 0.4); flock.forEach((s, i) => {
          const at = stand[i], on = DRESS + 0.3 * i, shake = hold(t, COLD, COLD + 0.2, on, on + 0.35), proud = ramp(t, on + 0.4, on + 0.7); s.g.scale.setScalar(1.15); s.g.position.set(at.x + 0.008 * Math.sin(t * 70 + i) * shake, at.y + 0.2 * hop(t, on + 0.35, on + 0.75) + 0.12 * hop(t, on + 1.3, on + 1.65), at.z); s.g.rotation.y = lerp(i ? -0.7 : -0.5, i ? 0.35 : -0.2, ramp(t, DONE, COLD + 0.3)) + 0.25 * Math.sin((t - on) * 5) * proud * (1 - ramp(t, END - 1, END))
          s.feet.forEach((l) => (l.rotation.x = 0)); s.fleece.visible = n < 0.995; s.fleece.scale.setScalar(lerp(1.28, 0.56, n)); s.fleece.position.y = lerp(0.36, 0.25, n); s.head.position.z = lerp(0.32, 0.2, n); s.head.rotation.set(0.35 * hold(t, COLD, COLD + 0.3, IDEA + 0.5, IDEA + 0.8) - 0.25 * proud, (i ? -0.4 : 0.4) * hold(t, COLD, COLD + 0.3, on, on + 0.3), 0.1 * Math.sin(t * 3 + i) * (1 - shake)); s.jumper.visible = t > on
          const fly = part(t, on, on + 0.33); s.g.updateMatrix(); if (fly < 1) { a.set(0, 0.4, 0.25).applyMatrix4(set.matrix).applyMatrix4(s.g.matrix.clone().invert()); s.jumper.position.lerpVectors(a, b.set(0, 0.25, 0), smooth(fly)); s.jumper.position.y += 0.35 * hop(fly, 0, 1) } else s.jumper.position.set(0, 0.25, 0); s.jumper.rotation.y = 5 * (1 - fly); s.jumper.scale.setScalar(pop(fly) * (1 + 0.12 * boing(t, on + 0.33, 13, 4)))
          // The thread: from the wool, once over the ground, and up to the needle.
          a.set(0, 0.34, 0).applyMatrix4(s.g.matrix); b.set(0, 0, 0.12).applyMatrix4(needles[i].matrix).applyMatrix4(set.matrix); const line = (k: number, out: T.Vector3) => { out.lerpVectors(a, b, k); out.z += (i ? 0.32 : 0.12) * Math.sin(k * Math.PI); out.y += -0.22 * Math.sin(k * Math.PI) + 0.03 * Math.sin(k * 14 - t * 9) * Math.sin(k * Math.PI) * w; out.y = Math.max(out.y, floor(out.x, out.z) + 0.02); return out }, c = V(), d = V()
          for (let k = 0; k < SEG; k++) { line(lerp(k / SEG, 1, end), c); line(lerp((k + 1) / SEG, 1, end), d); p.addVectors(c, d).multiplyScalar(0.5); d.sub(c); const long = d.length(); if (long > 1e-4) q.setFromUnitVectors(UP, d.divideScalar(long)); yarn[i].put(k, p, q, end >= 1 ? 0 : V(1, long * 1.12, 1)) } yarn[i].send(); yarn[i].mesh.visible = end < 1
        })

        // He has heard about the ten øre.
        const come = part(t, NAMED - 0.4, POSE - 0.1), still = hold(t, POSE - 0.1, POSE + 0.1, DONE, DONE + 0.3), admire = ramp(t, DONE + 0.05, DONE + 0.4), x = lerp(fx - 2.4, fx, smooth(come)), z = lerp(fz + 0.5, fz, smooth(come)); fox.g.visible = come > 0; fox.g.scale.setScalar(BIG * Math.min(1, come * 8)); fox.g.position.set(x, floor(x, z) + 0.08 * hop(t, DONE + 0.2, DONE + 0.5), z)
        fox.g.rotation.y = lerp(Math.PI / 2 - 0.15, Math.PI * 0.62, admire); fox.trot(t * 17, come > 0 && come < 1 ? 1 : 0); fox.head.rotation.set(-0.3 * still, 0, 0.3 * Math.sin((t - DONE) * 9) * admire); fox.tail.rotation.set(0.75 * still + 0.3 * admire, 0.75 * Math.sin(t * 11) * admire, 0)
      },
    }
  },
})
