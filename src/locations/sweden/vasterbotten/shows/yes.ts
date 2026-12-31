import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { ink } from '@/engine/landscape'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, onLand } from '@/engine/stagecraft'
import { bubble, heart, mark } from '../models'
import { HATS, county, crossings, floor, hush, local, reach, repaint, spread, woolly } from '../stage'

export const title = 'Everybody breathes in'
const MID: [number, number] = [4.8, 5.25], YAW = 0, WIDE = 13.6

export default defineFinale({
  text: 'Saying yes on the way in is not only a northern habit. The oldest report we know of is in a book about Greenland from 1765: the women there said yes like that too. In the north of Sweden the breath alone will do. Please hold on to your hat.',
  source: 'https://en.wikipedia.org/wiki/Ingressive_sound',

  // A visitor in the forest asks where this is. One breathes in a yes, and a letter of snow goes with it. One more. The other ten say it all at once, and there is a name in the moss. Then the visitor tries it too, and is much too good at it.
  show(stage) {
    const { kit, root, sound, sparks } = stage, y = (x: number, z: number) => floor(x, z)
    const S = 0.92, name = onLand(stage, 'VÄSTERBOTTEN', y, { at: MID, wide: WIDE, yaw: YAW }), q = new T.Quaternion(), e = new T.Euler(), p = V(), a = V(), face = (YAW * Math.PI) / 180, back = 0.78
    hush(stage); away(root, stage.target('vindel'))
    const LETTERS = Array.from({ length: 12 }, (_, i) => { const own = name.strokes.filter((s) => s.letter === i), starts: number[] = []; let long = 0; for (const s of own) { starts.push(long); long += s.long } const xs = own.flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)); return { own, long, starts, mid: (Math.min(...xs) + Math.max(...xs)) / 2, bits: own.flatMap((s, k) => dots([s], 0.075).map((d, n, all) => ({ ...d, at: (starts[k] + ((n + 0.5) / all.length) * s.long) / long }))) } })
    const START = [1.7, 3.5, ...Array.from({ length: 10 }, () => 5.5)], LONG = 0.62, TRY = 9.1, PLOP = 10.8, LAST = 12.6, END = 15.4

    // ---------- the real snow: what was under it is moss and lingonberries ----------
    const ROW = 9, page = ink(name.strokes, name.strokes.map((s) => { const l = LETTERS[s.letter]; return s.letter * ROW + l.starts[l.own.indexOf(s)] }), name.wide, 1.4), clock = { value: 0 }, far = { value: LETTERS.map(() => 0) }, gust = { value: 0 }, here = name.put(-5.86, back + 0.06)
    const land = county(stage), close = reach([...spread(name.strokes, name.put, (i) => START[name.strokes[i].letter] + 0.1), ...LETTERS.map((l): [number, number, number] => { const o = name.put(l.mid, back); return [o.x, o.z, 0.1] })], 0.8)
    // A tree in front of a letter would hide it, so that one goes too.
    repaint(stage, land, clock, { page: { value: page.map }, far, gust }, {
      gone: land.aside((x, z) => { const { far: f, at } = close(x, z); const low = close(x, z - 0.34); return Math.hypot(x - here.x - 0.3, z - here.z - 0.45) < 1.25 ? 0 : f < 0.38 ? at : low.far < 0.2 ? low.at : -1 }), head: 'uniform sampler2D page;uniform float far[12],gust;',
      color: `if(kind==0.){vec2 u=${page.uv(`(w.x-${MID[0].toFixed(2)})/${name.size.toFixed(4)}`, `(${MID[1].toFixed(2)}-w.z)/${name.size.toFixed(4)}`)};if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec2 k=texture2D(page,u).rg;int i=int(floor(k.g/${ROW.toFixed(1)}+.001));if(k.r<.21&&i>=0&&i<12){float s=k.g-float(i)*${ROW.toFixed(1)},on=step(s,far[i]),edge=.096+.02*nn(w.xz*9.);
        vec3 moss=mix(vec3(.13,.36,.05),vec3(.25,.50,.06),nn(w.xz*7.));vec2 g=w.xz*11.,o=fract(g)-.5;moss=mix(moss,vec3(.72,.03,.05),step(.72,hh(floor(g)))*step(length(o),.3));c=mix(c,vec3(.42,.5,.72),on*(1.-smoothstep(edge+.02,edge+.045,k.r)));c=mix(c,moss,on*(1.-smoothstep(edge,edge+.012,k.r)));}}}
        else if(kind!=4.&&distance(w.xz,vec2(${here.x.toFixed(2)},${here.z.toFixed(2)}))<gust)c=bare(was,kind==7.?1.:kind,w);`,
    })
    const over = crossings(root, LETTERS, (x, y) => name.put(x, y), '#74ac3c', 0.104)
    const flakes = crowd(root, new T.IcosahedronGeometry(0.05, 0), LETTERS.reduce((s, l) => s + l.bits.length, 0) + 260, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }))
    flakes.mesh.castShadow = true

    // ---------- the twelve, and one from somewhere else ----------
    const COATS = ['#8a3b52', '#2f6f8f', '#c8553c', '#3f7a4f', '#5a4fa0', '#d08a2f', '#2f3f8f', '#b0446a', '#4f8f8a', '#9a5a3a', '#6f5fb0', '#33606f']
    const folk = COATS.map((c, i) => { const d = local(kit, root, c, i % 3 === 1 ? { skirt: '#3a3f5c', hair: '#d9c08a' } : { hair: ['#6d4630', '#c9c2b6', '#d8a24a', '#3a2f2c'][i % 4] }), at = name.put(LETTERS[i].mid - (i ? 0 : 0.05), back + ([-0.1, 0.24][i] ?? 0.04 * (i % 2))); d.g.position.copy(at); d.g.rotation.y = face; d.g.scale.setScalar(S * (0.94 + 0.12 * dice(i, 4))); return { ...d, at } })
    const guest = local(kit, root, '#ff7a2a', { trousers: '#2f3a55', hair: '#4a3024' }), stand = here; guest.g.position.copy(stand); guest.g.scale.setScalar(S)
    kit.box(guest.g, '#2f8fb0', 0.17, 0.2, 0.1, 0, 0.15, -0.13); kit.box(guest.g, '#1f6f8c', 0.13, 0.08, 0.05, 0, 0.17, -0.19); kit.rod(guest.g, '#ffd23f', [-0.1, 0.38, -0.13], [0.1, 0.38, -0.13], 0.03)
    const map = kit.live(guest.g, 0, 0.27, 0.2); map.rotation.x = -0.9; kit.box(map, '#fffdf4', 0.22, 0.004, 0.15); kit.box(map, '#9ccf8f', 0.09, 0.006, 0.12, -0.04, 0, 0); kit.box(map, '#7fb8e0', 0.07, 0.006, 0.12, 0.055, 0, 0); kit.box(map, '#e2342e', 0.02, 0.009, 0.02, -0.03, 0, 0.01)
    const cap = woolly(kit, root, '#ffffff', '#1267a8'), hats = folk.map((_, i) => woolly(kit, root, ...HATS[i % HATS.length])), ask = bubble(kit, root, mark(kit, '#c22f4b')), love = kit.live(root); { const h = heart(kit, love, 0.09, '#f0486a'); h.position.y = 0.1 } ask.rotation.y = love.rotation.y = face
    // What a very good yes looks like from outside.
    const man = kit.live(root); man.position.copy(stand); man.rotation.y = face; man.scale.setScalar(S); const body = kit.live(man), head = kit.live(man, 0, 0.44, 0); kit.ball(body, '#ffffff', 0.215, 0, 0.15, 0, 0.19); kit.ball(body, '#f6f3fb', 0.165, 0, 0.275, 0, 0.105)
    const mask = kit.live(head); kit.ball(mask, '#ffffff', 0.128, 0, 0, 0.004); for (const s of [-1, 1]) kit.ball(mask, '#2a2230', 0.016, s * 0.042, 0.03, 0.12); kit.cone(mask, '#ff8a2a', 0.02, 0.13, 0, 0, 0.12, 8).rotation.x = Math.PI / 2; const scarf = kit.ring(body, '#ff7a2a', 0.11, 0.03, 0, 0.352, 0); scarf.rotation.x = Math.PI / 2
    const sayYes = (at: number, i: number, vol = 0.16): Cue[] => [[at, () => sound.hiss({ from: 500 + 40 * i, to: 3600, dur: LONG * 0.8, vol })], [at + LONG * 0.78, () => sound.note(50 + [0, 3, 5, 7, 10, 12][i % 6] + (i > 5 ? 2 : 0), { voice: 'wood', dur: 0.12, vol: 0.13 })]]
    const mouthOf = (i: number, out: T.Vector3) => out.set(0, 0.4, 0.11).multiplyScalar(S).applyAxisAngle(V(0, 1, 0), face).add(folk[i].at), gulp = V(0, 0.42, 0.11).multiplyScalar(S).applyAxisAngle(V(0, 1, 0), face).add(stand)
    const near: [number, number, number] = [stand.x + 0.45, stand.y + 0.22, stand.z + 0.2], left: [number, number, number] = [stand.x + 0.75, stand.y + 0.35, stand.z + 0.3], tower: [number, number, number] = [stand.x + 0.45, stand.y + 0.55, stand.z + 0.1], all: [number, number, number] = [MID[0], 0.8, MID[1] - 0.6]
    return {
      seconds: END,
      cues: [
        [0.5, () => sound.glide(300, 520, { dur: 0.28, vol: 0.07, type: 'triangle' })], [0.8, () => sound.glide(330, 640, { dur: 0.3, vol: 0.07, type: 'triangle' })], ...START.flatMap((at, i) => sayYes(at, i)),
        [START[0] + LONG, () => sound.note(84, { voice: 'glass', vol: 0.05 })], [2.9, () => sound.glide(420, 800, { dur: 0.32, vol: 0.08, type: 'triangle' })],
        ...beat(5.5, 0.88, 3, (i) => { for (const n of [[45, 52], [41, 48], [48, 55], [43, 50], [45, 52], [43, 50]][i]) sound.note(n, { voice: 'organ', dur: 0.85, vol: 0.035 }) }), ...beat(5.5, 0.22, 11, (i) => sound.note([69, 72, 76, 72, 77, 76, 72, 71, 74, 76, 79][i], { voice: 'glass', dur: 0.5, vol: 0.06 })),
        chord(sound, 6.2, [48, 55, 60, 64, 67], { dur: 1.5 }), [8.2, () => sound.glide(300, 560, { dur: 0.3, vol: 0.07, type: 'triangle' })],
        [TRY, () => sound.hiss({ from: 260, to: 4200, dur: PLOP - TRY, vol: 0.34 })], [TRY, () => sound.glide(110, 700, { dur: PLOP - TRY, vol: 0.05 })],
        [PLOP, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.4 }); sound.hiss({ from: 900, to: 200, dur: 0.4, vol: 0.2 }); sparks.burst(gulp, { n: 46, colors: ['#ffffff', '#eef2ff'], up: 1.5, speed: 1.6, size: 0.05 }) }], ...beat(PLOP + 0.5, 0.17, 4, (i) => sound.note(79 - i * 3, { voice: 'wood', dur: 0.1, vol: 0.07 })),
        ...sayYes(LAST, 2, 0.26), [LAST + 0.55, () => { sparks.burst(gulp, { n: 20, colors: ['#ffffff'], up: 0.7, speed: 1, size: 0.035 }); sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 230, voice: 'glass', vol: 0.1 }) }], chord(sound, LAST + 0.6, [48, 60, 64, 67, 72], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: 8, pitch: 22, near: 0.095, target: near }, { at: 2.6, turn: 4, pitch: 27, near: 0.11, target: near }, { at: 4.4, turn: 2, pitch: 31, near: 0.14, target: [near[0] + 0.6, near[1], near[2] + 0.2] }, { at: 5.2, turn: -1, pitch: 43, near: 0.36, target: [MID[0] - 1.2, 0.8, MID[1]] }, { at: 6.1, turn: 0, pitch: 47, near: 0.43, target: all }, { at: 7.9, turn: 0, pitch: 47, near: 0.43, target: all },
        { at: TRY - 0.1, turn: 4, pitch: 28, near: 0.17, target: left }, { at: PLOP - 0.5, turn: 0, pitch: 30, near: 0.2, target: left }, { at: PLOP + 0.5, turn: 3, pitch: 22, near: 0.12, target: tower }, { at: LAST + 0.9, turn: 5, pitch: 21, near: 0.115, target: tower }, { at: END - 0.6, turn: 0, pitch: 47, near: 0.42, target: all }, { at: END, turn: 0, pitch: 47, near: 0.42, target: all },
      ],
      play(t) {
        let n = 0; clock.value = t; gust.value = 13 * part(t, TRY + 0.3, PLOP) ** 1.5
        LETTERS.forEach((l, i) => {
          const at = START[i], k = part(t, at + 0.12, at + LONG * 0.85); over[i].shown((far.value[i] = k > 0 ? k * l.long + 0.01 : -1)); mouthOf(i, a)
          for (const b of l.bits) { const go = at + 0.12 + b.at * (LONG * 0.73), f = part(t, go - 0.05, go + 0.26); if (f > 0 && f < 1) { name.put(b.x + (dice(n, 1) - 0.5) * 0.2, b.y + (dice(n, 2) - 0.5) * 0.2, 0, p).lerp(a, f * f); p.y += 0.22 * hop(f, 0, 1) } flakes.put(n++, p, q.setFromEuler(e.set(n, t * 9, 0)), f > 0 && f < 1 ? (1.5 - f) * (0.7 + 0.7 * dice(n, 3)) : 0) }
        })
        // Everything loose for miles around.
        for (let i = 0; i < 260; i++) { const go = TRY + 0.15 + 1.1 * dice(i, 1), f = part(t, go, go + 0.5); if (f > 0 && f < 1) { p.set(stand.x + 0.4 + 11 * dice(i, 2) ** 1.4, 0, stand.z - 3 + 6 * dice(i, 3)); p.y = floor(p.x, p.z) + 0.4; p.lerp(gulp, f * f); p.y += 0.5 * hop(f, 0, 1) } flakes.put(n++, p, q.setFromEuler(e.set(i, t * 9, 0)), f > 0 && f < 1 ? (1.6 - f) * (0.6 + 0.9 * dice(i, 4)) : 0) }
        flakes.send()
        folk.forEach(({ g, arms, gape, at }, i) => {
          const b = hold(t, START[i], START[i] + 0.18, START[i] + LONG * 0.8, START[i] + LONG) + 0.85 * hold(t, LAST, LAST + 0.16, LAST + LONG * 0.8, LAST + LONG), late = t > PLOP, pull = hold(t, TRY + 0.2, TRY + 0.7, PLOP - 0.1, PLOP + 0.2), cheer = hold(t, LAST + 0.7, LAST + 0.9, END - 0.4, END)
          g.rotation.set(-0.34 * b, face - (i < 2 || (t > 7.9 && t < LAST) ? 1 : 0) * lerp(0, i ? 0.75 : 1.05, i < 2 ? hold(t, 0, 0.2, START[i], START[i] + 0.25) + hold(t, 7.9, 8.3, LAST - 0.2, LAST) : hold(t, 7.9, 8.3, LAST - 0.2, LAST)), 0.22 * pull + 0.03 * Math.sin(t * 2 + i), 'YXZ'); g.position.copy(at); g.position.y += 0.05 * b + 0.1 * cheer * Math.abs(Math.sin(t * 8 + i)); g.scale.set(S * (1 + 0.1 * b), S, S * (1 + 0.22 * b))
          gape(b > 0.05 ? b : late && t < LAST ? 0.55 : 0.18); arms.forEach((m, s) => (m.rotation.x = late && t < LAST - 0.2 ? -2.7 : -0.5 * b - 2.4 * cheer * (s ? 1 : 0.4)))
          // The hat stays until somebody breathes in harder than its owner can hold it.
          const go = TRY + 0.35 + 0.075 * i, f = part(t, go, go + 0.65), h = hats[i]; a.set(0, 0.47, -0.01).multiplyScalar(S).applyEuler(g.rotation).add(g.position)
          p.copy(stand); p.y += (0.58 + 0.07 * i) * S; p.x += 0.05 * Math.sin(i * 1.7) * (1 + 0.1 * i); p.z += 0.03 * Math.cos(i * 2.3); p.x += 0.006 * i * i * 0.5 * Math.sin(t * 2.2) * ramp(t, PLOP, PLOP + 0.5) * 0.4
          h.position.lerpVectors(a, p, f * f * (3 - 2 * f)); h.position.y += (0.4 + 0.1 * (i % 3)) * hop(f, 0, 1); h.rotation.set(f > 0 && f < 1 ? f * 12 : 0, face, f >= 1 ? 0.12 * Math.sin(i * 2) : f * 6 * (f < 1 ? 1 : 0)); h.scale.setScalar(S)
        })
        const big = ramp(t, TRY - 0.25, TRY + 0.3) * (1 - part(t, PLOP - 0.05, PLOP + 0.1)), startle = hop(t, START[0] + 0.5, START[0] + 0.85) + hop(t, START[1] + 0.5, START[1] + 0.85), snowed = part(t, PLOP - 0.12, PLOP + 0.15), free = ramp(t, LAST + 0.3, LAST + 0.55)
        guest.g.rotation.set(-0.42 * big + 0.14 * hold(t, 0.2, 0.5, START[0], START[0] + 0.2), face + lerp(0.95, 0.15, ramp(t, 4.9, 5.6)) * (1 - ramp(t, TRY - 0.4, TRY)) + 0.5 * Math.sin((t - 5.6) * 1.2) * hold(t, 5.6, 6.2, 7, 8), 0, 'YXZ'); guest.g.position.copy(stand); guest.g.position.y += 0.16 * startle; guest.g.scale.set(S * (1 + 0.2 * big), S, S * (1 + 0.35 * big)); guest.gape(big > 0.05 ? 0.4 + big : startle > 0 ? 0.8 : t > PLOP ? 0.6 : 0.25)
        guest.arms.forEach((m, s) => { m.rotation.x = -1.25 + 0.9 * big; if (t > LAST + 0.4 && s) m.rotation.x = -2.6; m.rotation.z = (s ? 1 : -1) * 0.8 * big }); map.visible = t < TRY - 0.1
        cap.position.set(0, 0.47, -0.01).multiplyScalar(S).applyEuler(guest.g.rotation).add(guest.g.position); cap.position.y += 0.12 * startle; cap.rotation.y = guest.g.rotation.y; cap.scale.setScalar(S)
        man.visible = snowed > 0; body.scale.setScalar(Math.max(0.01, pop(snowed))); mask.visible = free < 0.98; mask.scale.setScalar(Math.max(0.01, pop(snowed) * (1 - free))); mask.position.z = 0.3 * free
        const asks = hold(t, 0.35, 0.55, START[0] - 0.05, START[0] + 0.1) + hold(t, 2.75, 2.95, START[1] - 0.05, START[1] + 0.1), back2 = hold(t, 8, 8.2, TRY - 0.2, TRY - 0.05); ask.position.copy(back2 > 0 ? folk[0].at : stand); ask.position.y += 0.78 * S; ask.visible = asks + back2 > 0.02; ask.scale.setScalar(Math.max(0.01, 1.5 * pop(asks + back2)))
        const l = hold(t, LAST + 0.8, LAST + 1.1, END - 0.3, END); love.visible = l > 0.02; love.position.copy(folk[0].at); love.position.y += 0.72 * S; love.scale.setScalar(Math.max(0.01, 1.2 * l * (1 + 0.1 * Math.sin(t * 9))))
      },
    }
  },
})
