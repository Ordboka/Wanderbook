import * as T from 'three'
import { hold, hop, lerp, part, pop, ramp, dice } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { arc, type spell } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand, pace } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { HOUSE, TREE, bedding, clear, county, grip, horse, isTall, repaint, seen, spelt, trace } from '../stage'

export const title = 'The last one to the fair'

/** A G that is driven from the inside out, so that the horse never has to turn round in it. */
const OUTWARD: NonNullable<Parameters<typeof spell>[2]> = { G: [0.72, (p) => [arc(p([0.44, 0.46], [0.72, 0.46]), 0.38, 0.5, 0.38, 0.5, 325, 50)]] }
/** Where they come from, and the valleys on their way: Oppdal, Orkdal, Trondheim, Selbu, Stjørdal, Levanger, Steinkjer, Namsos, and the last one from Sweden. */
const FROM: P2[][] = [[[-18.6, 5.4], [-15.4, 6.6], [-12.4, 7.6]], [[-13.6, 1.7], [-11.4, 4.6], [-10.2, 7]], [[-7.0, 1.7], [-9.2, 4.2], [-8.6, 7]], [[-5.4, 6.7], [-6.0, 7.6]], [[-2.6, 4.2], [-2.9, 6], [-4.0, 7.8]], [[0.3, 4.4], [-0.6, 6], [-2.2, 7.8]], [[4.5, 1.6], [2.9, 4.8], [0.4, 7.4]], [[8.9, -3.3], [7.2, 1.2], [4.6, 5.4], [1.8, 7.6]], [[13.5, 8.6], [9, 8.9], [5.2, 8.7]]]

export default defineFinale({
  text: 'A royal decree of 1853 says when the winter fair in Røros begins: on the next-to-last Tuesday in February. It still does. In its second year a couple of thousand people came, to buy horses, hides, fish and linen, and soldiers had to keep order.',
  source: 'https://en.wikipedia.org/wiki/R%C3%B8rosmartnan',

  // Snow over the whole county. Nine sledges set out for Røros from nine corners of it, and their tracks in the mountains are the name. They have all parked when the last one arrives: the farmer pulls, and the horse has the seat.
  show(stage) {
    const { kit, root, sound, sparks, perform, doors } = stage, tall = isTall(), GO = 0.5, NAME = 4.6, DONE = 10.4, JOKE = 11.7, SEEN = 15.3, END = 19.3, K = 0.72
    clear(stage, [-11, 7, 5, 16], 'jamtland'); const land = county(stage)
    const name = onLand(stage, spelt(tall), land.ground, tall ? { at: [-4.9, 10.2], wide: 6.4, own: OUTWARD } : { at: [-3.5, 10.0], wide: 11.6, own: OUTWARD }), S = name.size, W = name.wide / 2, H = name.tall / 2, HALF = 0.085 * S, p = V(), q = new T.Quaternion(), a = V(), b = V(), c = V(), UP = V(0, 1, 0)

    // ---------- nine ways through nine letters ----------
    interface Step { x: number; z: number; d: number; ink: boolean }
    const letters = [...new Set(name.strokes.map((s) => s.letter))], raw = letters.map((l, i) => {
      const own = name.strokes.filter((s) => s.letter === l), row = tall ? (i < 4 ? 0.68 : -0.68) : 0, up = tall && i < 4, all = own.flatMap((s) => Array.from({ length: 81 }, (_, k) => s.at(k / 80))), x0 = Math.min(...all.map((o) => o.x)), x1 = Math.max(...all.map((o) => o.x)), first = all[0], last = all[all.length - 1], ch = spelt(false)[i], steps: Step[] = []
      const add = (x: number, z: number, ink: boolean) => { const o = steps[steps.length - 1]; if (o && Math.hypot(x - o.x, z - o.z) < 1e-4) return; steps.push({ x, z, ink, d: o ? o.d + Math.hypot(x - o.x, z - o.z) : 0 }) }, to = (x: number, y: number): P2 => { name.put(x, y, 0, p); return [p.x, p.z] }
      // Down along the left side when the letter begins at its foot, and in from above when it does not.
      const low = first.y < row - 0.2, lead: P2[] = [...FROM[i], ...(tall && !up ? [to(-W - 0.35, 0.5), to(-W - 0.2, 0)] : []), ...(ch === 'G' ? [to(x0 - 0.16, row + 0.62), to(x0 + 0.1, row + 0.3), to(first.x - 0.12, first.y + 0.12)] : low ? [to(x0 - 0.17, row + 0.6), to(x0 - 0.17, row - 0.4), to((first.x + x0 - 0.17) / 2, row - 0.6)] : [to(first.x - (ch === 'E' ? -0.14 : 0.14), row + 0.66)]), to(first.x, first.y)]
      const way = new T.CatmullRomCurve3(lead.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); for (let k = 0; k <= 160; k++) { way.getPointAt(k / 160, p); add(p.x, p.z, false) } const from = steps[steps.length - 1].d
      own.forEach((s, j) => { const n = Math.ceil(s.long / 0.015); if (j) { const o = own[j - 1].at(1), v = s.at(0); for (let k = 1; k < 12; k++) add(...to(lerp(o.x, v.x, k / 12), lerp(o.y, v.y, k / 12)), false) } for (let k = 0; k <= n; k++) { const o = s.at(k / n); add(...to(o.x, o.y), true) } }); const till = steps[steps.length - 1].d
      const park = lerp(-W + 0.1, W - 0.1, i / 8), side = ch === 'A' ? (x0 + x1) / 2 + 0.05 : x1 + 0.15, end: P2[] = [to(last.x, last.y), ...(ch === 'A' ? [to(side, row - 0.3)] : last.y > row - 0.2 ? [to(side, last.y - 0.12), to(side, row - 0.4)] : []), ...(up ? [to(W + 0.3, 0.02), to(W + 0.4, -0.5), to(W + 0.3, -H - 0.1)] : []), to((side + park) / 2, -H - 0.2), to(park, -H - 0.32), to(park - 0.12, -H - 0.42)], out = new T.CatmullRomCurve3(end.map(([x, z]) => V(x, 0, z)), false, 'centripetal'); for (let k = 1; k <= 60; k++) { out.getPointAt(k / 60, p); add(p.x, p.z, false) }
      return { steps, from, till, long: steps[steps.length - 1].d, i }
    })
    type Way = (typeof raw)[number]
    const ways = raw, late = (i: number) => 0.14 * ((i * 4) % 9), far = (t: number, w: Way) => t < NAME ? w.from * pace(t, GO, NAME, 0.1) : w.from + (w.long - w.from) * pace(t, NAME, DONE - late(w.i) * 0.6, 0.1), when = (w: Way, d: number) => { let x = GO, y = DONE; for (let k = 0; k < 18; k++) { const m = (x + y) / 2; if (far(m, w) < d) x = m; else y = m } return x }
    const at = (w: Way, d: number, out: T.Vector3) => { const { steps } = w; let lo = 0, hi = steps.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (steps[m].d <= d) lo = m; else hi = m } const u = steps[lo], v = steps[hi], k = Math.min(1, Math.max(0, (d - u.d) / (v.d - u.d || 1))); return out.set(lerp(u.x, v.x, k), 0, lerp(u.z, v.z, k)) }
    const timed = (ink: boolean) => ways.flatMap((w) => w.steps.filter((s, k) => s.ink === ink && (ink || k % 2 === 0 || s.d > w.from)).map((s): [number, number, number] => [s.x, s.z, when(w, s.d)])), ink = trace(timed(true), 0.75), thin = trace(timed(false), 0.2, 24), { bed, floor } = bedding(land, ink.near, 0.85, 0.3, 0.75)

    // ---------- winter ----------
    const LANE = name.put(0, -H - 0.72).z, inn = doors.find((d) => d.path.endsWith('/roros'))!.group.position; land.aside((x, z, kind) => (kind === TREE || kind === HOUSE) && (ink.near(x, z) < 0.34 || thin.near(x, z) < 0.15 || (z > LANE - 0.9 && z < LANE + 0.5 && x > -9.6 && x < 5)) ? 0 : -1)
    const u = { ink: ink.map, box: ink.box, thin: thin.map, boxT: thin.box, bed, now: { value: 0 }, there: { value: 0 }, wide: { value: HALF } }
    repaint(stage, land, 'trondelag fair', u, {
      head: 'uniform sampler2D ink,thin,bed;uniform vec4 box,boxT;uniform float now,there,wide;',
      shape: 'vec2 at=home.z==1.||home.z==3.?home.xy:w.xz;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>=0.)w.y-=1.4*there;\n#ifdef USE_COLOR\nif(home.z==3.&&distance(color.rgb,vec3(1.,.896,.672))<.03)w.y-=.2*there;\n#endif\n', // the marks of the border are under the snow
      color: `if(home.z<4.5){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float up=abs(n.y),g=ns(w.xz*2.3),lie=smoothstep(0.,.9,there*1.6-g*.6)*(home.z==0.?smoothstep(.12,.42,up+.1*(g-.5)):home.z==4.?.72*step(.7,up):.85*smoothstep(.35,.6,up));
        if(home.z==0.)lie*=mix(.5,1.,smoothstep(.12,.62,w.y+.35*(g-.4)));vec3 snow=mix(vec3(.50,.59,.80),vec3(.84,.86,.92),smoothstep(.55,.99,up))*(.95+.07*g);c=mix(mix(c,c*vec3(.72,.76,.9),there*.6),snow,lie);
        if(home.z==0.){vec2 t=rd(thin,boxT,w.xz);float s=(1.-smoothstep(.055,.085,t.x))*smoothstep(0.,.15,now-t.y)*there;c=mix(c,vec3(.62,.71,.88),s*step(t.x,.19)*.85);
          vec2 r=rd(ink,box,w.xz);if(r.x<.7){float e=wide+.03*(ns(w.xz*9.)-.5),on=smoothstep(0.,.12,now-r.y)*there,m=(1.-smoothstep(e-.015,e+.02,r.x))*on;c=mix(c,vec3(1.),(1.-smoothstep(e+.05,e+.1,r.x))*on*.8);c=mix(c,mix(vec3(.16,.24,.43),vec3(.29,.38,.58),smoothstep(.02,.045,abs(r.x-wide*.52))*(.6+.4*ns(w.xz*16.))),m);}}}`,
    })
    const flakes = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.03)), 130)

    const sledge = (load: number) => { const g = kit.live(root); for (const s of [-1, 1]) { kit.tube(g, '#5b4030', [[s * 0.11, 0.02, -0.27], [s * 0.11, 0.02, 0.2], [s * 0.11, 0.07, 0.29], [s * 0.11, 0.16, 0.3]], 0.014); for (const z of [-0.18, 0.12]) kit.rod(g, '#5b4030', [s * 0.11, 0.02, z], [s * 0.1, 0.12, z], 0.012) } kit.box(g, '#8a5f3c', 0.27, 0.03, 0.52, 0, 0.11, 0)
      if (load === 0) for (const [x, z] of [[-0.06, -0.15], [0.07, -0.13], [0, 0.0]]) { kit.disk(g, '#a5733f', 0.06, 0.15, x, 0.14, z, 0.06, 12); kit.ring(g, '#3b3a42', 0.061, 0.007, x, 0.25, z).rotation.x = Math.PI / 2 }
      if (load === 1) for (let i = 0; i < 7; i++) kit.ball(g, ['#8f7a66', '#d9cdb8', '#6b4c34'][i % 3], 0.1, 0.05 * (i % 2 ? 1 : -1), 0.15 + i * 0.022, -0.1 + 0.02 * (i % 3), 0.035, 0.15)
      if (load === 2) for (let i = 0; i < 6; i++) kit.ball(g, i % 2 ? '#e6dcc2' : '#d2c29c', 0.075, (i % 2 ? 1 : -1) * 0.055, 0.18 + 0.08 * Math.floor(i / 4), -0.17 + 0.1 * (i % 3), 0.055, 0.07)
      if (load === 3) { for (const [x, y, z] of [[-0.05, 0.14, -0.13], [0.06, 0.14, 0], [0, 0.26, -0.1]]) kit.box(g, '#c79a63', 0.14, 0.11, 0.13, x, y, z); for (let i = 0; i < 4; i++) kit.ball(g, '#b9c3cb', 0.02, -0.05 + i * 0.03, 0.385, -0.1, 0.014, 0.06) } return g }
    const HIDE = ['#5a3a28', '#2b2527', '#7a4e30', '#3f2c24', '#a9764a', '#2b2527', '#5a3a28', '#8a5a36', '#33262a'], FUR = ['#7a5a42', '#4a3a34', '#8f7a66'], teams = ways.map((w, i) => {
      const h = horse(kit, root, HIDE[i], i % 3 === 1 ? '#e8d9bc' : '#1f1b1c'), s = sledge(i % 4), man = doll(kit, root, FUR[i % 3], { skirt: FUR[i % 3], hat: ['#2b2527', '#6b4a35'][i % 2], hair: '#6d4630' }), arms = [-1, 1].map((q) => limb(kit, man, FUR[i % 3], q)); kit.ring(h.body, '#8a2b22', 0.115, 0.022, 0, 0.38, 0.16).rotation.x = 0.3; for (const q of [-1, 1]) { kit.rod(s, '#6d4b34', [q * 0.1, 0.13, 0.24], [q * 0.15, 0.33, 0.66], 0.011); kit.ball(h.body, '#f2c94a', 0.024, q * 0.12, 0.42, 0.2) } return { w, h, s, man, arms, i }
    })
    // And one team that has changed places.
    const jokeSled = sledge(9), seat = horse(kit, root, '#8a5a36', '#e8d9bc'), farmer = doll(kit, root, '#7a5a42', { hat: '#6b4a35', hair: '#c9cacc', trousers: '#33405a' }), pull = [-1, 1].map((q) => limb(kit, farmer, '#7a5a42', q)); for (let i = 0; i < 9; i++) kit.ball(jokeSled, i % 2 ? '#e3c264' : '#d4ae4e', 0.09, -0.08 + 0.08 * (i % 3), 0.15, -0.16 + 0.13 * Math.floor(i / 3), 0.045, 0.08)
    { const b = seat.body; kit.ball(b, '#c8231f', 0.14, 0, 0.36, -0.06, 0.142, 0.19); for (const z of [-0.14, -0.02]) kit.ball(b, '#fff3e0', 0.146, 0, 0.36, z, 0.148, 0.02); kit.ball(seat.head, '#1d4f9a', 0.062, 0, 0.085, 0, 0.05, 0.06); kit.ring(seat.head, '#fff3e0', 0.056, 0.015, 0, 0.07, 0).rotation.x = Math.PI / 2; kit.ball(seat.head, '#fff3e0', 0.027, 0, 0.145, 0) }
    const ropes = [-1, 1].map(() => { const g = kit.live(root); kit.rod(g, '#d9c59a', [0, 0, 0], [0, 1, 0], 0.008); return g })

    // ---------- a market street, right up to the first houses of Røros ----------
    const stalls = ways.flatMap((w) => { at(w, w.long, p); return [0.42].map((dx) => ({ at: V(p.x + dx, 0, p.z - 0.24), w })) }); for (const s of stalls) s.at.y = floor(s.at.x, s.at.z)
    const PAINT = ['#c4231f', '#1b4a94'], tents = PAINT.map((c, k) => crowd(root, mould((g) => {
      kit.box(g, '#9a6b42', 0.24, 0.11, 0.17); for (let i = 0; i < 5; i++) kit.ball(g, [['#f2c230', '#e8842c', '#8a5a34'], ['#e9ddc6', '#8f98a3', '#c8553d'], ['#7a4a2c', '#f4f1ea', '#5f8f4a']][k][i % 3], 0.027, -0.09 + i * 0.045, 0.12, 0.075)
      for (const x of [-0.115, 0.115]) for (const z of [-0.09, 0.09]) kit.rod(g, '#6d4b34', [x, 0, z], [x, 0.29, z], 0.008)
      for (const s of [-1, 1]) { kit.box(g, c, 0.25, 0.014, 0.155, 0, 0.31, s * 0.063).rotation.x = s * 0.62; for (let i = 0; i < 5; i++) kit.box(g, i % 2 ? '#fff3e0' : c, 0.05, 0.035, 0.01, (i - 2) * 0.05, 0.232, s * 0.128) }
      kit.box(g, c, 0.265, 0.02, 0.03, 0, 0.352, 0)
    }), 9))
    const COATS: [string, string, string][] = [['#6b4a35', '#3a2c26', '#c9b28c'], ['#2f5f8a', '#23283a', '#c8372d'], ['#b5432f', '#2b2d36', '#f4efe3'], ['#3f6b4a', '#4a3a30', '#e2b04a']], guests = Array.from({ length: 36 }, (_, i) => { const s = stalls[i % 9], w = V(inn.x + 0.5 + 0.7 * dice(i, 5), 0, inn.z + 0.25 + 0.3 * dice(i, 6)), to = V(s.at.x - 0.16 + 0.42 * dice(i), 0, s.at.z + 0.25 + 0.5 * dice(i, 2)); return { from: w, to, turn: Math.PI + (dice(i, 3) - 0.5) * 2, i } })
    const folk = COATS.map(([coat, trousers, hat]) => crowd(root, mould((g) => { const d = doll(kit, g, coat, { trousers, hat }); for (const s of [-1, 1]) limb(kit, d, coat, s) }), 9)); for (const m of [...tents, ...folk]) m.mesh.castShadow = true

    const place = (o: T.Object3D, w: Way, d: number) => { at(w, Math.max(0, d - 0.1), a); at(w, d + 0.1, b); at(w, d, o.position); a.y = floor(a.x, a.z); b.y = floor(b.x, b.z); o.position.y = Math.max((a.y + b.y) / 2, floor(o.position.x, o.position.z)); const l = Math.hypot(b.x - a.x, b.z - a.z); if (l > 0.02) o.rotation.set(-Math.atan2(b.y - a.y, l), Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ') }
    const CX = tall ? -5.4 : -3.6, jx = (t: number) => t < JOKE ? CX + lerp(7.2, 2.4, part(t, 8.4, JOKE)) : CX + lerp(2.4, -1.6, part(t, JOKE, SEEN + 1.2)), wide: [number, number, number] = tall ? [-5.2, 0.8, 9.9] : [-3.7, 0.8, 9.6], lead = (t: number): [number, number, number] => { at(ways[2], far(t, ways[2]), p); return [p.x, floor(p.x, p.z) + 0.3, p.z] }
    const bells = (from: number, step: number, n: number, vol: number) => beat(from, step, n, (i) => { sound.note(i % 2 ? 93 : 98, { voice: 'glass', dur: 0.12, vol }); sound.note(i % 2 ? 100 : 96, { voice: 'glass', dur: 0.1, vol: vol * 0.7 }) }), TUNE = ['69:.5 74:.5 78:.5 76:.5 74:1', '71:.5 74:.5 79:.5 78:.5 76:1', '73:.5 76:.5 81:.5 79:.5 76:1', '78:.5 76:.5 74:.5 73:.5 74:1']
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 900, to: 1700, dur: 1.4, vol: 0.05 })], ...bells(GO, 0.18, 54, 0.028), ...beat(GO + 0.1, 0.24, 41, (i) => sound.note(i % 2 ? 43 : 46, { voice: 'wood', dur: 0.06, vol: 0.09 })), ...beat(GO + 0.4, 1.2, 8, (i) => { sound.tune(TUNE[i % 4], { bpm: 150, voice: 'brass', vol: 0.05 }); [50, 57].forEach((n) => sound.note(n + [0, 5, 7, 0][i % 4], { voice: 'organ', dur: 1.1, vol: 0.035 })) }),
        ...beat(3.2, 0.11, 66, (i) => sound.note(64 + [0, 2, 5, 7, 9][i % 5] + (i > 40 ? 5 : 0), { voice: 'wood', dur: 0.05, vol: 0.06 })), ...beat(0.4, 0.5, 9, () => sparks.burst(teams[2].h.g.localToWorld(V(0, 0.52, 0.55)), { n: 4, colors: ['#ffffff', '#f6ecf0'], up: 0.25, speed: 0.12, gravity: -0.3, size: 0.03, life: 0.8 })),
        [DONE, () => sound.tune('74:.5 78:.5 81:.5 86:1.5', { bpm: 240, voice: 'brass', vol: 0.08 })], chord(sound, DONE, [50, 57, 62, 66], { dur: 1.2 }),
        ...beat(JOKE + 0.1, 0.52, 9, (i) => { sound.hiss({ from: 1100, to: 700, dur: 0.3, vol: 0.06 }); sound.note(i % 2 ? 41 : 38, { voice: 'brass', dur: 0.22, vol: 0.06 }) }), ...beat(JOKE + 0.2, 0.52, 9, (i) => sound.note(i % 2 ? 93 : 98, { voice: 'glass', dur: 0.25, vol: 0.04 })),
        [SEEN, () => sound.tune('66:.5 r:.5 65:1.5', { bpm: 200, voice: 'wood', vol: 0.14 })], [SEEN + 0.75, () => { sound.glide(900, 420, { dur: 0.55, type: 'sawtooth', vol: 0.05 }); sound.glide(760, 380, { dur: 0.6, type: 'triangle', vol: 0.06, delay: 0.06 }) }], [SEEN + 1.4, () => { perform('karsk', 'mitten'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'brass', vol: 0.08 }) }], chord(sound, SEEN + 1.4, [50, 57, 62, 66, 69], { dur: 2 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 8, pitch: 24, near: 0.075, target: lead(0.9) }, { at: 1, turn: 4, pitch: 26, near: 0.09, target: lead(1.5) }, { at: 2.6, turn: 0, pitch: 40, near: 0.3, target: [-7.5, 0.5, 5.6] }, { at: 4.4, turn: -3, pitch: 44, near: 0.4, high: 0.34, target: [wide[0], 0.8, wide[2] - 2] }, { at: 7.5, turn: -2, pitch: 46, near: 0.33, high: 0.27, target: wide }, { at: DONE, turn: -2, pitch: 46, near: 0.32, high: 0.27, target: wide }, { at: JOKE - 0.3, turn: -2, pitch: 46, near: 0.32, high: 0.27, target: wide },
        { at: JOKE + 0.9, turn: 8, pitch: 21, near: 0.085, high: 0.085, target: [jx(JOKE + 1.4), 1.35, LANE - 0.35] }, { at: SEEN, turn: 4, pitch: 21, near: 0.08, high: 0.085, target: [jx(SEEN) - 0.1, 1.35, LANE - 0.4] }, { at: SEEN + 0.95, turn: 3, pitch: 21, near: 0.08, high: 0.085, target: [jx(SEEN) - 0.3, 1.35, LANE - 0.5] }, { at: SEEN + 2.4, turn: 0, pitch: 46, near: 0.33, high: 0.27, target: wide }, { at: END, turn: 0, pitch: 46, near: 0.33, high: 0.27, target: wide },
      ]),
      light: (t) => ({ night: 0.12 * (1 - ramp(t, 3, 9)), sky: ['#8d9fd6', '#ffc3b4'], sun: '#ffc0a0', much: 0.85 * hold(t, 0, 0.6, END - 0.8, END) }),
      play(t) {
        u.now.value = t; u.there.value = hold(t, 0, 0.8, END - 0.4, END)
        for (let i = 0; i < flakes.n; i++) { const k = (dice(i, 1) + t * (0.05 + 0.05 * dice(i, 2))) % 1; a.set(-15 + 22 * dice(i, 3) + 0.2 * Math.sin(t + i), 0.9 + 4 * (1 - k), 13 * dice(i, 4)); flakes.put(i, a, q.identity(), Math.abs(Math.sin(t * 3 + i)) * hold(t, 0, 0.6, END - 0.6, END)) } flakes.send()
        const j = jx(t), here = hold(t, JOKE - 0.1, JOKE + 0.4, SEEN + 0.1, SEEN + 0.4), blame = hold(t, SEEN + 0.1, SEEN + 0.4, END - 0.7, END - 0.3)
        for (const { w, h, s, man, arms, i } of teams) {
          const d = Math.max(0.35, far(t, w)), slow = part(w.long - d, 0.01, 0.3) * part(t, GO, GO + 0.3), stop = ramp(d, w.long - 0.02, w.long - 0.003); place(h.g, w, d); h.g.scale.setScalar(K); h.trot(t * 15 + i, slow); place(s, w, d - 0.37 * K); s.scale.setScalar(K)
          const x = h.g.position.x; h.look(lerp(lerp(0.12 * Math.sin(t * 0.9 + i), Math.max(-1, Math.min(1, (j - x) * 0.7)), here), 1, blame), 0.06 * Math.sin(t * 1.7 + i) * (1 - slow))
          // On the load while it goes, and beside the horse when it stands.
          man.scale.setScalar(K); a.set(0, 0.13 + 0.015 * Math.abs(Math.sin(t * 13 + i)) * slow, 0.13).multiplyScalar(K).applyQuaternion(s.quaternion).add(s.position); b.copy(h.g.position).add(c.set(0.26, 0, 0.1)); b.y = floor(b.x, b.z); man.position.lerpVectors(a, b, stop); man.position.y += 0.12 * hop(stop, 0, 1); man.rotation.set(0, lerp(s.rotation.y, lerp(0, -1.1, blame), stop), 0)
          arms.forEach((m, k) => { m.rotation.set(lerp(-1.25 + 0.1 * Math.sin(t * 13), 0, stop), 0, (k ? 1 : -1) * 1.1 * blame * stop) })
        }
        const counts = [0, 0]; stalls.forEach(({ at: o, w }, i) => { const k = part(far(t, w), w.long - 0.12, w.long - 0.002); tents[i % 2].put(counts[i % 2]++, o, q.identity(), k > 0 ? 1.15 * pop(k) : 0) }); tents.forEach((m, k) => { for (let i = counts[k]; i < m.n; i++) m.put(i, UP, q, 0); m.send() })
        guests.forEach(({ from, to, turn, i }) => { const k = part(t, 7.4 + 2.6 * dice(i, 7), 10.2 + 2 * dice(i, 7)), cheer = hold(t, DONE, DONE + 0.2, DONE + 1, DONE + 1.3), go = k > 0 && k < 1; a.lerpVectors(from, to, k); a.z += 0.25 * Math.sin(k * Math.PI); a.y = floor(a.x, a.z) + 0.05 * Math.abs(Math.sin(t * 9 + i)) * (go ? 1 : 0.12 + cheer); folk[i % 4].put(i >> 2, a, q.setFromAxisAngle(UP, go ? Math.PI / 2 : lerp(turn + 0.4 * Math.sin(t * 0.8 + i), 0, Math.max(here, blame))), 0.58 * Math.min(1, k * 12)) }); folk.forEach((m) => m.send())
        const on = t > 8.3, step = t * 6, y = floor(j, LANE), sit = -1.0; for (const o of [jokeSled, seat.g, farmer, ...ropes]) o.visible = on
        const [y0, y1] = [j + 0.18, j + 0.66].map((x) => Math.max(floor(x, LANE), floor(x, LANE + 0.1), floor(x, LANE - 0.1))); jokeSled.position.set(j + 0.42, Math.max((y0 + y1) / 2, floor(j + 0.42, LANE)), LANE); jokeSled.rotation.set(Math.atan2(y1 - y0, 0.48), -Math.PI / 2, 0, 'YXZ'); jokeSled.scale.setScalar(0.92); farmer.position.set(j - 0.28, y + 0.03 * Math.abs(Math.sin(step)), LANE); farmer.scale.setScalar(0.85); farmer.rotation.set(0.42 + 0.08 * Math.sin(step * 2), -Math.PI / 2, 0, 'YXZ')
        const hey = hold(t, SEEN + 0.5, SEEN + 0.75, END, END + 1); seat.g.position.set(j + 0.54, jokeSled.position.y + 0.1, LANE); seat.g.rotation.set(0, -Math.PI / 2, 0); seat.g.scale.setScalar(0.74); seat.body.rotation.x = sit; seat.body.position.set(0, 0.1, 0.16); seat.neck.rotation.set(0.75, 0, 0); seat.head.rotation.set(0.12 - 0.35 * hey, 1.15 * hold(t, JOKE + 1.4, JOKE + 1.9, END, END + 1), 0.1 * Math.sin(t * 2.4)); seat.feet.forEach((l, i) => { const front = i % 2; l.position.set((i < 2 ? -1 : 1) * 0.075, front ? 0.4 : 0.17, front ? 0.03 : -0.2); l.rotation.x = front ? -0.75 + 0.1 * Math.sin(t * 5 + i) : -1.35 })
        pull.forEach((m, i) => { grip(m, a.set((i ? 1 : -1) * 0.12, 0.24, -0.06)); farmer.updateMatrix(); a.applyMatrix4(farmer.matrix); b.set(j + 0.15, jokeSled.position.y + 0.14, LANE + (i ? -0.1 : 0.1)); const g = ropes[i]; g.position.copy(a); c.subVectors(b, a); g.scale.set(1, c.length(), 1); g.quaternion.setFromUnitVectors(UP, c.normalize()) })
      },
    }
  },
})
