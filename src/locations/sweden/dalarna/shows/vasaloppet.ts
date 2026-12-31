import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { ink } from '@/engine/landscape'
import { spell, type Stroke } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, follow, mould, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { ROUND_D, hush, reach, winter } from '../stage'

export const title = 'Somebody is still out there'

export default defineFinale({
  text: 'Just before the finish of Vasaloppet somebody in local costume waits with a wreath, and has to hang it around the neck of the winner at full speed. She is the kranskulla, and it is she who decides whether to try. For the women’s race there is a kransmas.',
  source: 'https://sv.wikipedia.org/wiki/Kranskulla',

  // They stand ready in Sälen, on skis, in the grass. Winter comes over the mountains, and off they go to the gate in Mora, with a detour: their tracks are the name. Long after dark one of them is still on the way. So the kranskulla pulls the big switch, the track lights up all the way back to Sälen, and she turns out to have kept one more wreath.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), GO = 2, WON = 11, DARK = 12.2, LIT = 13.3, IN = 16.2, END = 19.4, K = 0.54
    const floor = (x: number, z: number) => { const l = land.near(x, z, 0.12); return l && l.d < 0.03 ? l.l.y + 0.005 : Math.max(0.06, land.floor(x, z), l ? l.l.y : 0) + 0.01 }

    // ---------- from the real Sälen to the real gate in Mora ----------
    const gate = stage.target('vasaloppet'), sal = land.spot('salen'), START = V(sal.x + 0.05, 0, sal.z + 0.3), DIR = V(Math.cos(gate.rotation.y), 0, -Math.sin(gate.rotation.y)), SIDE = V(-DIR.z, 0, DIR.x), by = (along: number, side: number, out = V()) => { out.copy(gate.position).addScaledVector(DIR, along).addScaledVector(SIDE, side); return out.setY(floor(out.x, out.z)) }
    const name = spell('DALARNA', stage, ROUND_D), X0 = -8.05, X1 = -1.4, S = (X1 - X0) / name.wide, DEEP = S * 1.38, MX = (X0 + X1) / 2, MZ = 0.42, put = (x: number, y: number, out = V()) => { out.set(MX + x * S, 0, MZ - y * DEEP); return out.setY(floor(out.x, out.z)) }
    // The last A gets its bar first, so that its foot can run on to the gate.
    const all = name.strokes, [legs, bar] = all.splice(-2, 2), foot = legs.at(1), fin = by(-0.1, 0), end = new T.Vector2((fin.x - MX) / S, (MZ - fin.z) / DEEP), run = new T.CubicBezierCurve(foot, new T.Vector2(foot.x + 0.12, foot.y - 0.12), new T.Vector2(end.x - 0.45, end.y - 0.02), end)
    all.push(bar, legs, { letter: 7, long: run.getLength(), at: (k) => run.getPointAt(k), way: (k) => run.getTangentAt(k) } satisfies Stroke)
    const line = pen(all, 0.02), page = ink(all, line.starts, 2 * end.x + 0.4, 1.3), LONG = line.long, WIN = LONG + 0.42, N = 24
    hush(stage); for (const d of stage.doors) if (d.path.endsWith('/mora')) away(root, d.group)

    // ---------- winter, and what skis do to it ----------
    const near = reach(all.flatMap((s) => Array.from({ length: 60 }, (_, k) => { const p = put(s.at(k / 59).x, s.at(k / 59).y); return [p.x, p.z] as [number, number] }))), down = V(put(all[0].at(0).x, all[0].at(0).y).x, 0, put(all[0].at(0).x, all[0].at(0).y).z)
    const OUT = [0.9, 1.3, 1.7, 2.1, 2.5].map((o) => by(o, -0.55 * (o - 0.7)))
    const far = { value: 0 }, lit = { value: 99 }, u = winter(stage, { page: { value: page.map }, far, lit }, `
      vec2 q=${page.uv(`(w.x-(${MX.toFixed(3)}))/${S.toFixed(4)}`, `(${MZ.toFixed(3)}-w.z)/${DEEP.toFixed(4)}`)};
      if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 k=texture2D(page,q).rg;float on=step(k.g,far),lamp=smoothstep(-.2,.2,k.g-lit);
        c=mix(c,vec3(1.),on*(1.-smoothstep(.1,.13,k.r))*.8);c=mix(c,vec3(.20,.40,.68),on*(1.-smoothstep(.066,.078,k.r)));c=mix(c,vec3(.07,.17,.38),on*(1.-smoothstep(.008,.016,abs(k.r-.034))));
        glow=vec3(1.,.66,.26)*lamp*on*(.95*(1.-smoothstep(.05,.09,k.r))+.3*exp(-k.r*k.r*60.));}`, (x, z, house) => {
      // What stands in front of a line hides it, so that goes too.
      const d = Math.min(near(x, z), near(x, z - 0.22), near(x, z - 0.42) + 0.08), g = Math.hypot(x - gate.position.x, z - gate.position.z), s = Math.hypot(x - lerp(START.x, down.x, 0.5), (z - lerp(START.z, down.z, 0.5)) / 2)
      return d < (house ? 0.42 : 0.3) || g < 1.15 || s < 0.62 || OUT.some((o) => Math.hypot(x - o.x, z - o.z) < 0.5) ? 1.3 + 0.7 * dice(x, z) : -1
    })
    const flakes = crowd(root, new T.OctahedronGeometry(0.022, 0), 320, new T.MeshBasicMaterial({ color: '#ffffff' }))

    // Lamps along the track, as many Swedish ski tracks have for the evenings.
    const posts = all.flatMap((s, i) => { const k0 = Math.max(1, Math.round(s.long / 0.42)); return Array.from({ length: k0 }, (_, k) => { const a = (k + 0.5) / k0, c = s.at(a), v = s.way(a); return { p: put(c.x - v.y * 0.15, c.y + v.x * 0.15), at: line.starts[i] + a * s.long } }) }).filter((a, i, l) => a.at < LONG - 0.7 && near(a.p.x, a.p.z) > 0.11 && l.slice(0, i).every((b) => b.p.distanceTo(a.p) > 0.25))
    const poles = crowd(root, mould((g) => { kit.rod(g, '#6b4a35', [0, -0.05, 0], [0, 0.24, 0], 0.01); kit.cone(g, '#3a3f4c', 0.035, 0.03, 0, 0.255, 0, 8) }), posts.length), bulbs = crowd(root, new T.SphereGeometry(0.022, 8, 6), posts.length, new T.MeshBasicMaterial())

    // ---------- skiers: one pose for each half of a double pole ----------
    const SUITS = ['#2a6fc0', '#e2453a', '#f2c230', '#2f8f5f', '#7a4fa8', '#f07a2a']
    const skier = (g: T.Object3D, c: string, bend: number) => { const d = doll(kit, g, c, { trousers: '#23283a', hat: c }); d.rotation.x = bend * 0.55; d.position.y = 0.02; for (const s of [-1, 1]) { kit.box(g, '#f2c230', 0.04, 0.015, 0.72, s * 0.05, 0.005, 0.05); const a = limb(kit, d, c, s); a.rotation.x = lerp(-1.9, 0.5, bend); kit.rod(a, '#3a3f4c', [s * 0.03, -0.17, 0], [s * 0.04, -0.2 + lerp(-0.1, -0.05, bend), -0.42], 0.009) } }
    const poses = [0, 1].map((k) => SUITS.map((c) => crowd(root, mould((g) => skier(g, c, k)), Math.ceil(N / 6)))); poses.flat().forEach((c) => (c.mesh.castShadow = true))
    const late = [0, 1].map((k) => { const g = kit.live(root); skier(g, '#f07a2a', k); kit.ball(g, kit.lit('#fffbe0'), 0.03, 0, 0.5 - 0.05 * k, 0.1 + 0.2 * k); kit.halo(g, '#fff0b8', 0.9, 0, 0.5 - 0.05 * k, 0.16 + 0.2 * k, { always: true, strength: 0.7 }); return g })

    // ---------- those who wait in Mora ----------
    const GIRL = by(0.16, -0.27), girl = kit.live(root), g0 = doll(kit, girl, '#f4efe3', { skirt: '#22315e', scarf: '#c8372d' }), hands = [-1, 1].map((s) => limb(kit, g0, '#f4efe3', s)); kit.box(g0, '#d8402f', 0.1, 0.14, 0.02, 0, 0.04, 0.12); girl.position.copy(GIRL); girl.scale.setScalar(0.7)
    const crown = () => { const w = kit.live(root), r = kit.ring(w, '#3f7a3a', 0.13, 0.036); r.rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) kit.ball(w, i % 3 ? '#5fa04a' : '#d8402f', 0.03, Math.cos(i * 0.7) * 0.13, 0.02, Math.sin(i * 0.7) * 0.13); kit.box(w, '#1267a8', 0.05, 0.14, 0.01, 0, -0.12, 0.15); kit.box(w, '#fbcb16', 0.018, 0.14, 0.012, 0, -0.12, 0.15); w.scale.setScalar(0.72); return w }, wreaths = [crown(), crown()]
    const SWITCH = by(0.42, -0.42), box = kit.live(root), lever = kit.live(box, 0, 0.36, 0.05); box.position.copy(SWITCH); box.rotation.y = Math.atan2(GIRL.x - SWITCH.x, GIRL.z - SWITCH.z); kit.box(box, '#6b4a35', 0.05, 0.46, 0.05); kit.box(box, '#d9dee2', 0.16, 0.2, 0.05, 0, 0.26, 0.02); kit.rod(lever, '#c8372d', [0, 0, 0.02], [0, 0.16, 0.06], 0.014); kit.ball(lever, '#c8372d', 0.032, 0, 0.17, 0.065)
    const fans = Array.from({ length: 12 }, (_, i) => { const c = ['#c8553c', '#3f78b5', '#e2a93a', '#4f8a5a'][i % 4], d = doll(kit, root, c, { hat: ['#f4f1ea', '#c8372d', '#1267a8'][i % 3] }), a = limb(kit, d, c, i % 2 ? 1 : -1), side = i % 2 ? 0.58 : -0.6, p = by(-0.62 + (i >> 1) * 0.2, side + 0.05 * Math.sin(i * 2)); d.position.copy(p); d.scale.setScalar(0.6); return { d, a, y: p.y, turn: Math.atan2(-SIDE.x * side, -SIDE.z * side) } })

    const w = V(), p = V(), n = V(), q = new T.Quaternion(), UP = V(0, 1, 0), first = put(all[0].at(0).x, all[0].at(0).y), back = V(START.x - first.x, 0, START.z - first.z), LEAD = back.length() / S; back.normalize()
    /** Where somebody is on the course, in letters: below zero on the way down from Sälen, and after the gate out over the ice. */
    const spot = (d: number, side = 0, out = V()) => {
      if (d < 0) { out.copy(first).addScaledVector(back, -d * S); out.x += side * S } else if (d <= LONG) { line.at(d, w); line.way(d, 0.06, n); put(w.x - n.y * side, w.y + n.x * side, out) } else { const o = (d - LONG) * S - 0.1; by(o, side * S - 0.55 * Math.max(0, o - 0.7), out) }
      return out.setY(floor(out.x, out.z))
    }
    const lead = (t: number) => -LEAD + pace(t, GO, WON, 0.06) * (WIN + LEAD) + 1.6 * Math.max(0, t - WON), slow = (t: number) => lerp(LONG - 3.1, WIN - 0.2, pace(t, DARK - 0.4, IN, 0.08))
    const neck = (at: T.Vector3, turn: number, out: T.Vector3) => out.copy(at).add(V(Math.sin(turn) * 0.03, 0.34 * K, Math.cos(turn) * 0.03)), ready = (out: T.Vector3) => out.copy(GIRL).add(V(SIDE.x * 0.12, 0.44, SIDE.z * 0.12))
    const cheer = (t: number) => Math.min(1, hold(t, WON - 0.9, WON - 0.3, WON + 0.8, WON + 1.2) + hold(t, IN - 0.8, IN - 0.1, END - 0.2, END)), cow = (at: number, k: number): Cue[] => beat(at, 0.17, k, (i) => sound.note(i % 2 ? 80 : 77, { voice: 'bell', dur: 0.14, vol: 0.05 }))
    const mid: [number, number, number] = [-3.9, 0.6, 0.5], mora = by(0.05, 0), MORA: [number, number, number] = [mora.x - 0.25, mora.y + 0.3, mora.z]
    return {
      seconds: END,
      cues: [
        [0.2, () => sound.hiss({ from: 500, to: 1300, dur: 2.4, vol: 0.08 })], [GO - 0.05, () => { sound.note(40, { voice: 'wood', dur: 0.4, vol: 0.35 }); sound.hiss({ from: 3000, to: 300, dur: 0.4, vol: 0.2 }) }],
        ...beat(GO + 0.3, 0.4, 22, (i) => { sound.hiss({ from: 1800, to: 3600, dur: 0.3, vol: 0.05 }); sound.note([45, 45, 52, 45, 43, 43, 50, 43][i % 8], { voice: 'wood', dur: 0.2, vol: 0.13 }) }), ...beat(GO + 0.3, 1.6, 5, (i) => sound.tune(['69:1 72:.5 76:1.5 74:1', '71:1 74:.5 79:1.5 76:1', '72:1 76:.5 81:1.5 79:1'][i % 3], { bpm: 150, voice: 'brass', vol: 0.05 })),
        ...cow(WON - 1, 11), [WON, () => { sound.tune('76:.5 81:.5 85:.5 88:2', { bpm: 250, voice: 'brass', vol: 0.09 }); sparks.burst(by(0.1, 0).setY(mora.y + 0.4), { n: 20, colors: ['#ffffff', '#dfeef6'], up: 1.2, size: 0.03 }) }], chord(sound, WON, [45, 57, 61, 64], { dur: 1.4 }),
        // Everybody has gone home, almost.
        [DARK, () => sound.tune('57:2 64:2', { bpm: 130, voice: 'organ', vol: 0.05 })], ...beat(DARK, 0.55, 7, () => sound.hiss({ from: 1500, to: 2600, dur: 0.4, vol: 0.05 })),
        [LIT, () => { sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.35 }); sound.glide(70, 140, { dur: 1.6, type: 'triangle', vol: 0.06 }) }], ...beat(LIT + 0.08, 0.1, 16, (i) => sound.note([93, 90, 88, 85, 81, 78, 76, 73][i % 8] - (i > 7 ? 12 : 0), { voice: 'glass', dur: 0.5, vol: 0.05 })),
        ...cow(IN - 0.8, 15), ...beat(IN - 0.4, 0.09, 16, () => sound.hiss({ from: 2400, to: 1500, dur: 0.07, vol: 0.05 })), [IN, () => sound.tune('69:.5 73:.5 76:.5 81:2.5', { bpm: 210, voice: 'brass', vol: 0.09 })], chord(sound, IN, [45, 57, 61, 64, 69], { dur: 2.5 }),
      ],
      shots: [
        { at: 0, turn: 16, pitch: 17, near: 0.2, target: [START.x, START.y + 0.95, START.z - 0.3] }, { at: GO, turn: 10, pitch: 20, near: 0.17, target: [START.x, 1.1, START.z] }, ...follow((t) => spot(lead(t)), GO + 0.8, 5, (t) => ({ turn: -4, pitch: lerp(30, 38, part(t, 3, 5)), near: lerp(0.18, 0.22, part(t, 3, 5)), off: [0.3, 0.1, 0] })),
        { at: 7.2, turn: -6, pitch: 43, near: 0.33, target: mid }, { at: WON - 1.5, turn: -6, pitch: 43, near: 0.33, target: mid }, { at: WON - 0.3, turn: 42, pitch: 24, near: 0.105, target: MORA }, { at: DARK - 0.2, turn: 42, pitch: 24, near: 0.105, target: MORA },
        { at: LIT - 0.2, turn: 34, pitch: 25, near: 0.12, target: [MORA[0] - 0.3, MORA[1], MORA[2]] }, { at: LIT + 1.3, turn: 20, pitch: 36, near: 0.24, target: [-1.8, 0.6, 0.5] }, { at: IN - 0.4, turn: 42, pitch: 23, near: 0.1, target: MORA }, { at: IN + 0.9, turn: 42, pitch: 23, near: 0.1, target: MORA }, { at: IN + 2, turn: -5, pitch: 41, near: 0.35, target: mid }, { at: END, turn: -4, pitch: 38, near: 0.42, target: [-3.1, 0.6, -0.2] },
      ],
      light: (t) => ({ night: 0.9 * ramp(t, WON + 0.9, DARK + 0.4) * (1 - ramp(t, END - 0.4, END + 0.4)), sky: t > WON + 0.8 ? ['#16224d', '#5a6fa8'] : ['#8fc0e6', '#eef4f8'], sun: t > WON + 0.8 ? '#9db8ff' : '#fff4e0', much: 0.8 * hold(t, 0, 1, END - 0.5, END + 0.4) }),
      play(t) {
        u.clock.value = t; u.front.value = -19 + 42 * part(t, 0.15, 3.4) ** 1.25
        for (let i = 0; i < flakes.n; i++) { const k = (dice(i, 1) + t * (0.2 + 0.1 * dice(i, 2))) % 1; p.set(-10 + 12.5 * dice(i, 3) + 0.25 * Math.sin(t + i), 0.7 + 3.4 * (1 - k), -5 + 8 * dice(i, 4)); flakes.put(i, p, q.identity(), hold(t, 0.3, 1.2, 4, 6.5) * (0.5 + 0.5 * dice(i, 5))) } flakes.send()
        lit.value = t < LIT ? 99 : lerp(LONG + 0.5, -0.5, part(t, LIT, LIT + 1.5))
        posts.forEach((o, i) => { const k = ramp(t, 1.7 + 0.5 * dice(i, 8), 2.4 + 0.5 * dice(i, 8)); poles.put(i, p.copy(o.p).setY(o.p.y - 0.4 * (1 - k)), q.identity(), k > 0 ? 1 : 0); bulbs.put(i, p.setY(p.y + 0.24), q, k > 0 ? 1 : 0); bulbs.tint(i, o.at > lit.value ? '#ffe2a0' : '#8f9aa6') }); poles.send(); bulbs.send()
        const d0 = lead(t); far.value = t > GO ? Math.max(0, d0) : 0; if (d0 <= 0) far.value = -1;
        for (let i = 0; i < N; i++) {
          const race = ramp(t, GO, GO + 1.6), col = (i % 5) - 2, d = d0 - (i ? lerp(((i / 5) | 0) * 0.24 + 0.02 * Math.abs(col), 0.24 + Math.floor((i - 1) / 2) * 0.17 + 0.07 * dice(i, 1), race) - 0.5 * ramp(t, WON - 2, WON) * (Math.floor((i - 1) / 2) / 15) : 0), side = i ? lerp(col * 0.16, i % 2 ? 0.055 : -0.055, race) : lerp(-0.32, 0, race)
          spot(d, side, p); const at = p.clone(); spot(d + 0.07, side, p).sub(at); const gone = d - LONG, turn = Math.atan2(p.x, p.z), on = t < DARK + 0.5 ? 1 - ramp(gone, 2.6, 3.1) : 0
          at.y += t < GO ? 0.03 * Math.abs(Math.sin(t * 9 + i * 2)) : 0; q.setFromAxisAngle(UP, turn); const beatNow = t > GO && !(i === 0 && t > WON - 0.2) && Math.sin(t * 7.8 - i * 0.7) > 0 ? 1 : 0; for (const k of [0, 1]) poses[k][i % 6].put(Math.floor(i / 6), at, q, k === beatNow ? on * K : 0)
          if (!i) { const thrown = part(t, WON - 0.3, WON), o = wreaths[0]; ready(o.position); if (thrown > 0) o.position.lerp(neck(at, turn, V()), thrown).add(V(0, 0.16 * hop(thrown, 0, 1), 0)); o.rotation.set(0, turn * thrown, 0); o.visible = t > GO && on > 0.05; o.scale.setScalar(0.72 * on) }
        }
        poses.flat().forEach((c) => c.send())
        // The last one stops at the gate, and there is no hurry with the wreath this time.
        const s = slow(t), here = spot(s, 0, V()), next = spot(s + 0.07, 0, V()).sub(here), turn = t < IN - 0.1 ? Math.atan2(next.x, next.z) : Math.atan2(DIR.x, DIR.z), bend = t < IN - 0.15 && Math.sin(t * 5.7) > 0 ? 1 : 0
        late.forEach((o, k) => { o.visible = t > DARK - 0.1 && k === bend; o.position.copy(here); o.position.y += 0.09 * Math.abs(Math.sin((t - IN) * 8)) * hold(t, IN + 0.4, IN + 0.5, IN + 1.6, IN + 1.8); o.rotation.y = turn; o.scale.setScalar(K) })
        { const o = wreaths[1], k = ramp(t, IN - 0.05, IN + 0.35); o.visible = t > LIT + 0.7; ready(o.position); o.position.lerp(neck(late[0].position, turn, V()), k).add(V(0, 0.1 * hop(k, 0, 1), 0)); o.rotation.set(0, turn * k, 0); o.scale.setScalar(0.72 * pop(part(t, LIT + 0.7, LIT + 1))) }
        // Down with the lever.
        const pull = hold(t, LIT - 0.75, LIT - 0.4, LIT + 0.3, LIT + 0.7), click = ramp(t, LIT - 0.12, LIT + 0.04), c = cheer(t); lever.rotation.x = 1.9 * click
        const wait = Math.atan2(SIDE.x, SIDE.z), at2 = Math.atan2(SWITCH.x - GIRL.x, SWITCH.z - GIRL.z); girl.rotation.y = lerp(wait, wait + Math.atan2(Math.sin(at2 - wait), Math.cos(at2 - wait)), pull); girl.position.lerpVectors(GIRL, SWITCH, 0.3 * pull); girl.position.y = GIRL.y
        const holds = Math.max(hold(t, GO, GO + 0.1, WON, WON + 0.4), hold(t, LIT + 0.7, LIT + 1, IN + 0.3, IN + 0.6)); hands.forEach((h, i) => (h.rotation.x = Math.min(-2.3 * holds, -2.5 * c * (1 - holds), i ? -(2.2 - 1.1 * click) * pull : 0)))
        fans.forEach(({ d, a, y, turn: face }, i) => { d.position.y = y + 0.08 * c * Math.abs(Math.sin(t * 9 + i)); a.rotation.x = -2.8 * c + 0.4 * Math.sin(t * 14 + i) * c; d.rotation.y = face })
      },
    }
  },
})
