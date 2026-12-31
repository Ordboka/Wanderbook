import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { HOUSE, ISLANDS, PINE, bedding, chart, clear, county, isTall, reachOf, repaint, seen, spelt } from '../stage'

export const title = 'Too cold for the bees'

export default defineFinale({
  text: 'Fruit trees need visitors, or there will be no fruit. In a Norwegian study of apple and pear orchards, bumblebees turned out to be quicker than honeybees: less time at each flower, less time looking for the next one. So they got more done on every trip.',
  source: 'https://agris.fao.org/search/en/records/6748df907625988a372156b8',

  // Snow far down the mountains and bare trees by the Hardangerfjord. The honeybees put their noses out and go in again. A bumblebee flies up the fjord and across the county, and it is spring wherever she has been. She is asleep when the others come to work.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), OPEN = 1, SHUT = 2.1, FLY = 2.8, NAME = 5.9, DONE = 11.9, FRUIT = 13.2, OUT = 14.7, LOOK = 15.7, END = 19.3
    clear(stage, ...ISLANDS, 'sweater'); const land = county(stage)

    // ---------- the name across the hills, with the Sognefjord between the T and the L ----------
    const name = onLand(stage, spelt(tall), land.ground, tall ? { at: [2.1, 4.1], wide: 9.2 } : { at: [-1.25, 3.7], wide: 20 }), line = pen(name.strokes, 0.25), reach = reachOf(name.strokes, line.starts, (x, y) => name.put(x, y)), { bed, floor } = bedding(land.ground, reach), put = (x: number, y: number, out = V()) => { name.put(x, y, 0, out); return out.setY(floor(out.x, out.z)) }

    // ---------- where she flies: up one side of the fjord, back down the other, and over the mountains to the V ----------
    const HIVE = tall ? V(7.9, 0, 3.4) : V(9.75, 0, 3.75), start = put(line.at(0).x, line.at(0).y), hole = V(HIVE.x + 0.55, 0, HIVE.z + 0.5), tour = new T.CatmullRomCurve3(([[hole.x, hole.z], [HIVE.x + 1.2, HIVE.z - 0.6], [11.4, 1.9], [8.8, 0.9], [7.3, -1.1], [6.4, -3.3], [7.4, -4.2], [8.7, -2.6], [8.2, -0.4], [6.2, 0.6], [3.4, -0.9], [-0.5, -1.5], ...(tall ? [[-2.6, 0]] : [[-6, -1.2], [-10.2, -0.6]]), [start.x - 0.7, start.z - 0.9], [start.x, start.z]] as P2[]).map(([x, z]) => V(x, 0, z)), false, 'centripetal')
    const crest = (x: number, z: number) => { let h = 0; for (let i = 0; i < 9; i++) h = Math.max(h, land.ground(x + 0.5 * Math.cos(i * 0.7) * (i ? 1 : 0), z + 0.5 * Math.sin(i * 0.7) * (i ? 1 : 0))); return h }, skyway = Array.from({ length: 61 }, (_, i) => { const p = tour.getPointAt(i / 60); return crest(p.x, p.z) + 0.55 }), calm = skyway.map((_, i) => { let s = 0; for (let k = -3; k <= 3; k++) s += skyway[Math.min(60, Math.max(0, i + k))]; return s / 7 })
    const far = (t: number) => pace(t, NAME, DONE, 0.1) * line.long, w = V(), p = V(), s3 = V(), q = new T.Quaternion(), e = new T.Euler(), UP = V(0, 1, 0)
    hole.y = land.ground(hole.x, hole.z)
    const last = put(name.strokes.at(-1)!.at(1).x, name.strokes.at(-1)!.at(1).y), over = (d: number, out = V()) => { line.at(d, w); put(w.x, w.y, out); out.y += 0.75 + w.z * 1.6 + 0.07 * Math.sin(d * 9); return out }, bed3 = last.clone().add(V(0.02, 0.62, 0.08))
    const she = (t: number, out = V()) => {
      if (t < FLY) return out.copy(hole).setY(hole.y + 0.13 * ramp(t, FLY - 1.2, FLY - 0.85) - 0.25 * (1 - ramp(t, FLY - 1.3, FLY - 0.85)) + 0.12 * ramp(t, FLY - 0.4, FLY))
      if (t < NAME) { const k = pace(t, FLY, NAME + 0.02, 0.15), i = Math.min(59, Math.floor(k * 60)); tour.getPointAt(Math.min(1, k), out); out.y = lerp(calm[i], calm[i + 1], k * 60 - i); return out.setY(lerp(lerp(hole.y + 0.25, out.y, ramp(k, 0, 0.06)), over(0, s3).y, ramp(k, 0.93, 1))) }
      return over(far(t), out).lerp(bed3, ramp(t, DONE, DONE + 0.6))
    }
    // When spring gets where: first right under her, and a little later up the hill.
    const track = Array.from({ length: Math.round((DONE - FLY) / 0.06) }, (_, i) => { const t = FLY + i * 0.06, v = she(t); return [v.x, v.z, t] }), when = (x: number, z: number) => { let a = 99; for (const [u, v, t] of track) { const d = t + 0.42 * Math.hypot(u - x, v - z); if (d < a) a = d } return a }
    land.aside((x, z, kind) => (kind === HOUSE ? (reach(x, z).far < 0.42 || Math.hypot(x - HIVE.x, z - HIVE.z - 0.6) < 1.15 ? 0 : -1) : kind === PINE ? (reach(x, z).far < 0.36 || Math.hypot(x - HIVE.x, z - HIVE.z - 0.5) < 0.8 ? 0 : -1) : when(x, z)))
    const u = { bed, now: { value: 0 }, there: { value: 0 }, line: { value: -1 }, fruit: { value: 0 }, wake: { value: chart((x, z) => when(x, z) / 25.5, 168, 120) }, near: { value: chart((x, z) => 1 - reach(x, z).far / 0.7) }, far: { value: chart((x, z) => { const r = reach(x, z); return r.far < 0.6 ? r.at / line.long : 1 }) } }
    repaint(stage, land, 'vestland blossom', u, {
      head: 'uniform sampler2D bed,wake,near,far;uniform float now,there,fruit,line;vec2 uvOf(vec2 a){return a*vec2(1./56.,1./40.)+.5;}float grain(vec2 a){return fract(sin(dot(floor(a),vec2(12.99,78.23)))*43758.55);}',
      shape: `vec2 at=home.z==0.||home.z==4.?w.xz:home.xy;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;
        if((home.z==3.||home.z==5.)&&home.w>=0.)w.y-=1.3*there;
        if(home.z==1.){float k=smoothstep(home.w,home.w+.5,now);w.xz=mix(home.xy,w.xz,mix(1.,mix(.3,1.5,k),there));}`,
      color: `float woke=smoothstep(0.,.8,now-texture2D(wake,uvOf(w.xz)).r*25.5),cold=there*(1.-woke);
        if(home.z==0.){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float up=abs(n.y),g=grain(w.xz*3.1);
          c=mix(c,mix(vec3(dot(c,vec3(.33)))*vec3(1.25,1.08,.74),c,.3),cold*.85);
          c=mix(c,vec3(.93,.96,1.),cold*smoothstep(.4,.66,w.y+.25*g)*smoothstep(.45,.75,up));
          float on=smoothstep(.5,.72,texture2D(near,uvOf(w.xz)).r+.1*(g-.5))*step(texture2D(far,uvOf(w.xz)).r,line);
          c=mix(c,mix(vec3(.98,.87,.90),vec3(.80,.74,.30),fruit),on*.9*there);}
        if(home.z==1.){float k=smoothstep(home.w,home.w+.35,now)*there;vec3 may=mix(vec3(1.,.96,.97),vec3(.98,.66,.76),step(.72,grain(w.xz*22.+w.y*31.)));c=mix(mix(c,vec3(.30,.22,.16),there),mix(may,c,fruit),k);}`,
    })

    // ---------- the fruit farms: along the fjord, and on the lines of the name ----------
    const puff = (g: T.Group, c: string, r: number, x: number, y: number, z: number, fine = 1) => kit.mesh(g, new T.IcosahedronGeometry(r, fine), c, x, y, z), puffs = [[0, 0.33, 0, 0.125], [0.09, 0.27, 0.03, 0.095], [-0.09, 0.28, 0.02, 0.095], [0.01, 0.28, 0.1, 0.09], [0, 0.29, -0.09, 0.09]]
    const spots = name.strokes.flatMap((s, i) => dots([s], 0.085).map((d, k, all) => { const o = put(d.x, d.y); o.x += 0.05 * (dice(i, k + 9) - 0.5); return { p: o, at: line.starts[i] + ((k + 0.5) / all.length) * s.long, big: 1.02 + 0.22 * dice(i, k), turn: dice(k, i) * TAU, letter: d.letter } })), orchard: typeof spots = []
    for (let k = 0; k < 60; k++) { const a = tour.getPointAt((k / 60) * 0.62), b = tour.getPointAt((k / 60) * 0.62 + 0.01).sub(a).normalize(); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const x = a.x - b.z * s * (0.35 + j * 0.3), z = a.z + b.x * s * (0.35 + j * 0.3), y = land.ground(x, z); if (y < 0.07 || y > 0.85 || reach(x, z).far < 0.6 || Math.hypot(x - HIVE.x, z - HIVE.z) < 0.75 || land.houses.some((h) => Math.hypot(h.x - x, h.z - z) < 0.26) || orchard.some((o) => Math.hypot(o.p.x - x, o.p.z - z) < 0.22) || stage.doors.some((d) => Math.hypot(d.group.position.x - x, d.group.position.z - z) < 0.75)) continue; orchard.push({ p: V(x, y, z), at: when(x, z), big: 0.75 + 0.2 * dice(k, j), turn: dice(j, k) * TAU, letter: -1 }) } }
    const trees = [...spots, ...orchard], N = trees.length, twigs = crowd(root, mould((g) => { kit.rod(g, '#6f5644', [0, -0.06, 0], [0, 0.22, 0], 0.022); for (let i = 0; i < 5; i++) { const a = i * 1.26; kit.rod(g, '#7d6350', [0, 0.14 + 0.02 * i, 0], [Math.cos(a) * 0.12, 0.31 + 0.03 * (i % 3), Math.sin(a) * 0.12], 0.01) } }), N)
    const white = crowd(root, mould((g) => { puffs.forEach(([x, y, z, r], i) => puff(g, i % 2 ? '#fff0f3' : '#ffffff', r, x, y, z)); for (let i = 0; i < 9; i++) { const [x, y, z, r] = puffs[i % 5], a = i * 2.4; puff(g, '#f6a0ba', 0.024, x + Math.cos(a) * r * 0.8, y + r * 0.55, z + Math.sin(a) * r * 0.8, 0) } }), N)
    const green = crowd(root, mould((g) => { puffs.forEach(([x, y, z, r], i) => puff(g, i % 2 ? '#27692f' : '#1f5c28', r, x, y, z)); for (let i = 0; i < 20; i++) { const [x, y, z, r] = puffs[i % 5], a = i * 2.4; puff(g, i % 4 ? '#ff2a1a' : '#ff6a3c', 0.05, x + Math.cos(a) * r * 0.8, y + r * 0.62, z + Math.sin(a) * r * 0.8, 0) } }), N); for (const c of [white, green]) c.mesh.castShadow = true
    const petals = crowd(root, new T.CircleGeometry(0.035, 5).rotateX(-Math.PI / 2), 500, new T.MeshStandardMaterial({ color: '#ffffff', side: T.DoubleSide, roughness: 1 }))

    // ---------- those who have a warm house ----------
    const hives = ['#f2b632', '#5fa3cf', '#e2614a'].map((c, i) => {
      const x = HIVE.x - 0.4 + i * 0.4, z = HIVE.z + 0.06 * (i % 2), g = kit.live(root, x, land.ground(x, z) + 0.02, z); g.rotation.y = 0.2 - 0.2 * i; for (const a of [-1, 1]) kit.box(g, '#8a6a4c', 0.03, 0.22, 0.2, a * 0.09, -0.16, 0); kit.box(g, c, 0.26, 0.13, 0.24, 0, 0.06, 0); kit.box(g, c, 0.26, 0.12, 0.24, 0, 0.2, 0); kit.box(g, '#fff8ec', 0.27, 0.012, 0.25, 0, 0.19, 0); kit.box(g, '#8d969c', 0.3, 0.03, 0.28, 0, 0.32, 0); kit.box(g, '#2b211b', 0.12, 0.065, 0.01, 0, 0.09, 0.121); kit.box(g, '#e6d3a8', 0.18, 0.012, 0.09, 0, 0.07, 0.16)
      const door = kit.live(g, 0, 0.09, 0.13), snow = kit.live(g, 0, 0.35, 0); kit.box(door, '#fff8ec', 0.13, 0.07, 0.014); kit.box(snow, '#f8fbfd', 0.27, 0.045, 0.25); return { g, door, snow }
    })
    const insect = (r: number, bands: string[], fluffy: boolean) => { // Faces +x.
      const g = kit.live(root), body = kit.live(g); bands.forEach((c, i) => { const k = i / (bands.length - 1), w = r * Math.sin(Math.PI * (0.22 + 0.62 * k)); kit.ball(body, c, w * (fluffy ? 0.62 : 0.5), lerp(-1.05, 0.7, k) * r, 0, 0, w, w) })
      const head = kit.live(body, r * 1.15, 0.02, 0); kit.ball(head, '#2a2320', r * 0.52, 0, 0, 0); for (const s of [-1, 1]) { kit.ball(head, '#ffffff', r * 0.2, r * 0.32, r * 0.16, s * r * 0.26); kit.ball(head, '#17120f', r * 0.11, r * 0.48, r * 0.18, s * r * 0.27); kit.rod(head, '#17120f', [r * 0.1, r * 0.4, s * r * 0.15], [r * 0.6, r * 0.95, s * r * 0.35], r * 0.05); for (const x of [-0.4, 0, 0.4]) kit.rod(body, '#17120f', [x * r, -r * 0.6, s * r * 0.4], [x * r * 1.2, -r * 1.2, s * r * 0.75], r * 0.07) }
      const lids = kit.live(head); for (const s of [-1, 1]) kit.ball(lids, '#4a3a30', r * 0.225, r * 0.34, r * 0.18, s * r * 0.27)
      const wings = [-1, 1].map((s) => { const w = kit.live(body, 0, r * 0.75, s * r * 0.2), m = kit.ball(w, kit.glass('#eaf6ff', 0.72), r * 0.5, -r * 0.2, 0, s * r * 0.85, r * 0.05, r * 0.95); m.userData.ghost = true; return w })
      return { g, body, head, lids, wings, buzz: (t: number, on: number) => wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(-s * (0.25 + 0.75 * Math.sin(t * 71)) * on, s * 0.9 * (1 - on), 0) }) }
    }
    const queen = insect(0.15, ['#fbf8ef', '#241d1a', '#241d1a', '#f2b81f', '#241d1a', '#f2b81f'], true), honey = hives.flatMap((h) => [0, 1].map((k) => ({ ...insect(0.055, ['#3a2a1c', '#e0962a', '#3a2a1c', '#e0962a', '#8a6134'], false), h, k })))
    const sleepy = kit.live(root), zs = [0, 1, 2].map(() => { const g = kit.live(sleepy); for (const [a, b] of [[[0.05, 0.12], [-0.05, 0.12]], [[0.05, 0.12], [-0.05, 0]], [[-0.05, 0], [0.05, 0]]]) kit.rod(g, '#ffffff', [a[0], a[1], 0], [b[0], b[1], 0], 0.014); return g })
    const apple = kit.live(root); kit.ball(apple, '#e5261f', 0.085, 0, 0.08, 0, 0.078); kit.rod(apple, '#5c4636', [0, 0.14, 0], [0.015, 0.2, 0], 0.009)
    const den = kit.live(root, hole.x, hole.y + 0.02, hole.z); kit.disk(den, '#4a3828', 0.13, 0.012); for (let i = 0; i < 7; i++) kit.ball(den, '#8a6a4c', 0.045, Math.cos(i * 0.9) * 0.15, 0, Math.sin(i * 0.9) * 0.15, 0.03)

    const wide: [number, number, number] = tall ? [2.1, 0.5, 4.1] : [-1, 0.5, 3.3], shed: [number, number, number] = [HIVE.x + 0.12, hives[1].g.position.y + 0.28, HIVE.z], nap3: [number, number, number] = [bed3.x, bed3.y + 0.05, bed3.z]
    const hum = (at: number, n: number, dur: number, vol = 0.03): Cue => [at, () => { sound.glide(n, n * 1.06, { dur, type: 'sawtooth', vol }); sound.glide(n * 1.5, n * 1.58, { dur, type: 'triangle', vol }) }], HUM = [147, 165, 185, 196, 220, 196, 185, 220, 247, 262, 294, 262, 247, 220, 196, 185, 220, 247, 294, 294], B = (DONE - FLY) / 80
    return {
      seconds: END,
      cues: [
        [0.05, () => sound.hiss({ from: 500, to: 900, dur: 1.6, vol: 0.12 })], [OPEN, () => sound.note(76, { voice: 'wood', dur: 0.06, vol: 0.14 })], [OPEN + 0.4, () => sound.tune('91:.3 90:.3 91:.3 88:.5', { bpm: 260, voice: 'glass', vol: 0.05 })], ...[0, 1, 2].map((i): Cue => [SHUT - 0.05 + i * 0.09, () => sound.note(64 - i * 3, { voice: 'wood', dur: 0.08, vol: 0.2 })]),
        hum(SHUT + 0.1, 98, 0.6, 0.05), ...HUM.map((n, i) => hum(FLY + i * B * 4, n * 0.5, B * 4.2)), ...beat(FLY + 0.15, B, 78, (i) => sound.note([74, 78, 81, 83, 86, 83, 81, 78][i % 8] + [0, 0, 5, 5, 7, 7, 0, 0, 5, 12][i >> 3], { voice: 'glass', dur: 0.35, vol: 0.05 })), ...beat(FLY + 0.15, B * 8, 10, (i) => [50, 57].forEach((n) => sound.note(n + [0, 0, 5, 5, 7, 7, 0, 0, 5, 0][i], { voice: 'organ', dur: 0.95, vol: 0.035 }))),
        [DONE + 0.5, () => { sound.glide(150, 60, { dur: 0.6, type: 'sawtooth', vol: 0.05 }); sound.note(79, { voice: 'bell', dur: 0.8, vol: 0.05 }) }], [DONE + 0.9, () => sound.hiss({ from: 900, to: 1600, dur: 1.6, vol: 0.08 })],
        ...beat(FRUIT, 0.08, 18, (i) => sound.note(62 + [0, 2, 4, 7, 9, 12][i % 6] + 12 * Math.floor(i / 6), { voice: 'wood', dur: 0.08, vol: 0.09 })), [OUT, () => [0, 1, 2].forEach((i) => sound.note(64 + i * 3, { voice: 'wood', dur: 0.06, vol: 0.13, delay: i * 0.09 }))], ...[0.35, 0.6, 0.85].map((d) => hum(OUT + d, 330, 0.24, 0.02)),
        [LOOK, () => sound.tune('74:.5 r:.5 73:.5 r:.5 71:1', { bpm: 200, voice: 'brass', vol: 0.06 })], [LOOK + 1.35, () => { sound.note(45, { voice: 'wood', dur: 0.2, vol: 0.26 }); sparks.burst(V(bed3.x, bed3.y + 0.2, bed3.z), { n: 10, colors: ['#57a046', '#7dbb5a'], up: 1.2, speed: 0.7, size: 0.035 }) }],
        [LOOK + 1.6, () => { perform('heath', 'astrup'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'glass', vol: 0.09 }) }], chord(sound, LOOK + 1.6, [50, 57, 62, 66, 69], { dur: 1.9 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 4, pitch: 26, near: 0.095, target: shed }, { at: SHUT + 0.3, turn: 0, pitch: 26, near: 0.095, target: [shed[0] + 0.12, shed[1], shed[2] + 0.1] }, ...follow(she, FLY, NAME - 0.9, (t) => { const k = ramp(t, FLY, FLY + 1.2); return { turn: -8 * k, pitch: lerp(26, 38, k), near: lerp(0.1, 0.32, k), off: [-1.4 * k, 0, 1.2 * k] } }),
        { at: NAME + 1.4, turn: -6, pitch: 46, near: 0.44, high: 0.38, target: [wide[0] - (tall ? 0 : 1), 0.5, wide[2]] }, { at: DONE, turn: 0, pitch: 52, near: 0.47, high: 0.38, target: wide }, { at: FRUIT + 1, turn: 0, pitch: 52, near: 0.46, high: 0.38, target: wide },
        { at: OUT + 0.55, turn: 0, pitch: 27, near: 0.085, target: [shed[0] + 0.15, shed[1] + 0.1, shed[2]] }, { at: LOOK + 0.55, turn: 0, pitch: 28, near: 0.09, target: [shed[0] + 0.05, shed[1] + 0.12, shed[2]] }, { at: LOOK + 1.15, turn: 0, pitch: 30, near: 0.12, target: nap3 }, { at: LOOK + 1.75, turn: 0, pitch: 30, near: 0.12, target: nap3 }, { at: END - 0.9, turn: 0, pitch: 52, near: 0.44, high: 0.38, target: wide },
      ]),
      light: (t) => ({ night: 0, ...SUNRISE, sky: ['#7fa9d6', '#ffe3cf'], much: 0.6 * hold(t, 0, 0.6, END - 0.8, END), dim: lerp(0.9, 1, ramp(t, FLY, DONE)) }),
      play(t) {
        const d = t < NAME ? -1 : far(t); u.now.value = t; u.there.value = hold(t, 0, 0.7, END - 0.35, END); u.line.value = d / line.long; u.fruit.value = ramp(t, FRUIT, FRUIT + 1.2)
        // Noses out, noses in.
        const peek = hold(t, OPEN, OPEN + 0.25, SHUT - 0.35, SHUT - 0.05), late = ramp(t, OUT, OUT + 0.2); hives.forEach(({ door, snow }, i) => { const k = Math.max(hold(t, OPEN - 0.15 + i * 0.09, OPEN + i * 0.09, SHUT - 0.05 + i * 0.09, SHUT + 0.02 + i * 0.09), ramp(t, OUT - 0.05 + i * 0.09, OUT + 0.1 + i * 0.09)); door.position.y = 0.09 + 0.085 * k; snow.visible = t < FRUIT; snow.scale.y = Math.max(0.01, 1 - ramp(t, FLY + 0.2, FLY + 1.2)) })
        honey.forEach(({ g, head, lids, buzz, h, k }, i) => {
          lids.visible = false; const o = h.g.position, turn = h.g.rotation.y - Math.PI / 2, side = (k - 0.5) * 0.11, come = ramp(t, OUT + 0.15 + i * 0.05, OUT + 0.75 + i * 0.05), shiver = peek * 0.012 * Math.sin(t * 60 + i); p.set(side + shiver, 0.12, 0.06 + 0.1 * peek).applyAxisAngle(UP, h.g.rotation.y).add(o)
          if (late > 0) { s3.set(o.x + side * 1.8 + 0.04 * Math.sin(t * 2 + i), o.y + 0.55 + 0.16 * k + 0.04 * Math.sin(t * 5 + i * 2), o.z + 0.2); p.lerp(s3, come) }
          g.position.copy(p); g.visible = peek > 0.02 || late > 0; g.scale.setScalar(1.15); g.rotation.set(0, turn + come * (Math.PI - 0.9 + 0.7 * Math.sin(Math.floor((t - LOOK) * 2.6 + i) * 2.1) * (t > LOOK && t < LOOK + 1.3 ? 1 : 0)) * -1, 0); head.rotation.z = 0.25 * peek * Math.sin(t * 9 + i); buzz(t + i, Math.max(come, peek * 0.15))
        })
        // One of them works. From far away she is a little bigger, or nobody would know who is to blame.
        she(t, queen.g.position); const inAir = hold(t, FLY - 0.75, FLY - 0.5, DONE + 0.5, DONE + 0.7), nap = ramp(t, DONE + 0.7, DONE + 1.2), bump = LOOK + 1.35
        if (t > FLY && t < DONE + 0.4) { she(t - 0.05, p); she(t + 0.05, w).sub(p); w.y *= 0.4; if (w.lengthSq() > 1e-6) steer(queen.g.quaternion, w) } else queen.g.quaternion.copy(q.setFromAxisAngle(UP, t < FLY ? lerp(-1.2, 0.5, ramp(t, FLY - 0.6, FLY)) : -0.9))
        queen.g.visible = t > FLY - 1.35; queen.g.scale.setScalar(lerp(1.15, 2.6, ramp(t, FLY + 0.2, FLY + 1.6)) - 1.3 * ramp(t, OUT - 0.4, OUT + 0.4)); queen.buzz(t, inAir); queen.lids.visible = nap > 0.5 && !(t > bump && t < bump + 0.5); queen.body.rotation.z = -0.12 * nap; queen.body.position.y = 0.02 * Math.sin(t * 2.4) * nap + 0.12 * hop(t, bump, bump + 0.3); queen.body.scale.set(1, 1 + 0.06 * Math.sin(t * 2.4) * nap, 1)
        zs.forEach((z, i) => { const k = ((t - DONE - 1) * 0.55 + i / 3) % 1, on = nap >= 1 && (t < bump || t > bump + 0.6), s = t < OUT ? 2 : 1.2; z.visible = on; z.position.set(bed3.x + 0.12 + (0.2 * k + 0.04 * Math.sin(k * 7)) * s, bed3.y + 0.25 + 0.55 * k * s, bed3.z); z.scale.setScalar(Math.max(0.01, s * Math.sin(k * Math.PI))) })
        { const k = part(t, bump - 0.28, bump), r = part(t, bump, bump + 0.55); apple.visible = t > bump - 0.3; const x = bed3.x + 0.5 * r, z = bed3.z + 0.42 * r; apple.position.set(x, lerp(bed3.y + 0.2 + 0.9 * (1 - k * k), Math.max(0.02, land.ground(x, z)), r * r) + 0.3 * hop(r, 0, 1), z); apple.rotation.z = -r * 6.1 }

        trees.forEach(({ p: o, at, big, turn, letter }, i) => {
          const b = letter < 0 ? part(t, at, at + 0.4) : part(d - at, -0.02, 0.32), f = FRUIT + (letter < 0 ? dice(i, 5) * 1.2 : letter * 0.15) + dice(i, 3) * 0.3, g = part(t, f, f + 0.4), sway = 0.05 * Math.sin(t * 2 + o.x), here = big * hold(t, 0, 0.5, END - 0.35, END); q.setFromAxisAngle(UP, turn); twigs.put(i, o, q, here * 1.15 * (letter < 0 ? 1 : ramp(d - at, -0.5, 0.1)))
          q.setFromEuler(e.set(sway, turn, sway + 0.2 * boing(b, 0.6, 9, 5))); white.put(i, o, q, b > 0 && g < 1 ? 1.2 * here * pop(b) * (1 - smooth(g) * 0.99) : 0); green.put(i, o, q, g > 0 ? 1.2 * here * pop(g) : 0)
        }); twigs.send(); white.send(); green.send()
        for (let i = 0; i < 500; i++) { const s = spots[(i * 7) % spots.length], a = dice(i, 1) * TAU, go = DONE + 0.7 + 1.3 * dice(i, 4), k = part(t, go, go + 1.2); p.set(s.p.x + Math.cos(a) * 0.2 + (0.7 * k + 0.12 * Math.sin(k * 6 + i)), s.p.y + 0.55 * (1 - k) + 0.02, s.p.z + Math.sin(a) * 0.2 + 0.3 * k); petals.put(i, p, q.setFromAxisAngle(s3.set(1, 0, 0), k * 9 + i), k > 0 && k < 1 ? 1.3 : 0) } petals.send()
      },
    }
  },
})
