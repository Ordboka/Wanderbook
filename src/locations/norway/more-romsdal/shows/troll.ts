import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord } from '@/engine/stagecraft'
import { NAME, clear, coat, eyeOf, footing, ink, seen, worker, writer } from '../stage'

export const title = 'Just one more letter'
/** From where the name is read, and where it lies on a flat map. */
const PITCH = 41, NEAR = 0.57, AIM: [number, number, number] = [-0.4, 0.8, -11.2], MID = [-1.7, -13.6], WIDE = 21, TALL = 1.12

export default defineFinale({
  text: 'In the north-east the mountains are called Trollheimen, “the home of the trolls”, and the highest of them is simply Trolla. Look as long as you like: by day you will only see mountains there. But then that is exactly what a troll looks like by day.',
  source: 'https://snl.no/Trollheimen',

  // A troll wants to sit down, and every mountain is too pointed. While he looks for a better one, his children draw in the snow with their fingers. They forget the time. The sun melts the snow, except where they pressed it hard, and turns the four of them into what they are by day.
  show(stage) {
    const { kit, root, sound, sparks } = stage, OUCH = [1.75, 3.35], SIT = 4.7, WRITE = 4.9, DONE = 11.7, SUN = 12.5, STONE = 13.7, MELT = 13.2, BARE = 16, FLAG = 16.6, END = 19.2
    clear(stage)
    const floor = footing(stage), look = seen(floor, eyeOf(AIM, PITCH, NEAR)), name = spell(NAME, stage), size = WIDE / name.wide, tall = 2.36, flat = (x: number, y: number): [number, number] => [MID[0] + x * size, MID[1] - y * size * TALL]
    // Three of them write: the first line, the & with the R and the O, and the rest.
    const teams = [[0, 1, 2, 3], [5, 7, 8], [9, 10], [11, 12, 13]].map((ls) => name.strokes.filter((s) => ls.includes(s.letter))), pens = teams.map((s, i) => writer(s, WRITE + 0.1 + i * 0.25, DONE - [0.2, 0.7, 0.45, 0][i], 0.1)), LONG = Math.max(...pens.map((p) => p.long))
    // Everybody's strokes in one picture: how far along is told as a part of the own way, plus ten for each child.
    const order = teams.flat(), starts = teams.flatMap((_, i) => pens[i].starts.map((s) => s + i * (LONG + 2))), page = ink(order, starts, name.wide, tall), P = LONG + 2
    const u = { page: { value: page.map }, snow: { value: 0 }, melt: { value: 0 }, w0: { value: 0 }, w1: { value: 0 }, w2: { value: 0 }, w3: { value: 0 } }
    coat(stage, u, `
      vec2 f=${look.glsl},p=${page.uv(`(f.x-(${MID[0].toFixed(2)}))/${size.toFixed(4)}`, `-(f.y-(${MID[1].toFixed(2)}))/${(size * TALL).toFixed(4)}`)};
      vec4 k=p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.?texture2D(page,p):vec4(9.,0.,0.,0.);
      float n=ns(at.xz*1.6)*.6+ns(at.xz*5.)*.4,high=at.y+.5*(n-.5),i=floor(k.g/${P.toFixed(3)}),s=k.g-i*${P.toFixed(3)},far=i<.5?w0:i<1.5?w1:i<2.5?w2:w3;
      float white=smoothstep(.0,.3,high-mix(2.6,.58,snow))*(1.-smoothstep(-.12,.12,melt*2.9-high-.15)),line=(1.-smoothstep(.088,.108,k.r))*step(s,far),bank=(1.-smoothstep(.108,.16,k.r))*step(s,far);
      float old=step(.72,min(c.r,min(c.g,c.b)))*step(.02,snow+melt);
      vec3 rock=mix(vec3(.27,.34,.17),vec3(.3,.31,.32),smoothstep(.45,.6,n));
      float bare=max(old,.0)*smoothstep(0.,.3,melt);
      c.rgb=mix(c.rgb,rock,bare);c.a=bare;
      c.rgb=mix(c.rgb,vec3(.86,.92,.98),white);c.a=max(c.a,white);
      vec3 dug=mix(vec3(.13,.24,.45),vec3(1.),smoothstep(.0,.5,melt));
      c.rgb=mix(c.rgb,vec3(1.),bank*white*.8);c.rgb=mix(c.rgb,dug,line);c.a=max(c.a,line);glow=line*melt*.3;`, (x, z) => z < -3 && Math.hypot(x, z) < 24)

    // ---------- trolls ----------
    const stone: { m: T.MeshStandardMaterial; from: T.Color; to: T.Color }[] = []
    const tone = (c: string, to = '#858b8e') => { const m = new T.MeshStandardMaterial({ color: c, roughness: 0.95 }); stone.push({ m, from: new T.Color(c), to: new T.Color(to) }); return m }
    const troll = (hide: string, skin: string, top: string) => {
      const g = kit.live(root), body = kit.live(g), fur = tone(hide, '#7b8186'), face = tone(skin), hair = tone(top, '#6f9a52'), white = tone('#fff6d0', '#9aa0a2'), dark = tone('#1b1820', '#4d5358')
      kit.ball(body, fur, 0.27, 0, 0.42, 0, 0.3, 0.23); kit.ball(body, face, 0.17, 0, 0.44, 0.1, 0.19, 0.14)
      const head = kit.live(body, 0, 0.72, 0.03); kit.ball(head, face, 0.2, 0, 0.06, 0, 0.17, 0.17); kit.ball(head, face, 0.07, 0, 0.03, 0.2, 0.06, 0.12)
      for (const s of [-1, 1]) { kit.ball(head, face, 0.09, s * 0.21, 0.08, -0.01, 0.09, 0.03).rotation.z = -s * 0.5; kit.ball(head, white, 0.04, s * 0.075, 0.11, 0.145); kit.ball(head, dark, 0.019, s * 0.075, 0.11, 0.182) }
      for (let k = 0; k < 7; k++) kit.cone(head, hair, 0.05, 0.24, (k - 3) * 0.05, 0.17 - 0.012 * (k - 3) ** 2, -0.03, 5).rotation.z = (3 - k) * 0.24
      const mouth = kit.live(head, 0, -0.05, 0.155); kit.ball(mouth, dark, 0.05, 0, 0, 0, 0.03, 0.025)
      const arms = [-1, 1].map((s) => { const a = kit.live(body, s * 0.23, 0.58, 0); kit.rod(a, fur, [0, 0, 0], [s * 0.07, -0.34, 0.02], 0.065); kit.ball(a, face, 0.075, s * 0.07, -0.38, 0.03); kit.rod(a, face, [s * 0.07, -0.4, 0.05], [s * 0.07, -0.52, 0.08], 0.026); return a })
      const legs = [-1, 1].map((s) => { const l = kit.live(g, s * 0.12, 0.22, 0); kit.rod(l, fur, [0, 0, 0], [0, -0.17, 0], 0.08); kit.ball(l, face, 0.1, 0, -0.18, 0.05, 0.05, 0.14); return l })
      const tail = kit.live(body, 0, 0.26, -0.2); kit.tube(tail, face, [[0, 0, 0], [0.1, -0.12, -0.14], [0.26, -0.1, -0.2], [0.34, 0.06, -0.2]], 0.022); kit.ball(tail, hair, 0.055, 0.35, 0.1, -0.2, 0.08)
      return { g, body, head, mouth, arms, legs, tail }
    }
    const big = troll('#8a6a48', '#c0a878', '#4a3a30'), kids = [['#a8604c', '#d0b484', '#d8893a'], ['#6f8058', '#b4bf88', '#8c3a34'], ['#7a74a0', '#c4b29c', '#e2c15a'], ['#a87c44', '#aab890', '#3b332c']].map(([a, b, c]) => troll(a, b, c)), BIG = 3.1, SMALL = [1.5, 1.35, 1.2, 1.42]
    // Where a child stands when its finger is at a distance d: a step further up, and never jumping with every rock.
    const ways = pens.map((p) => { const n = Math.ceil(p.long / 0.06), raw = Array.from({ length: n + 1 }, (_, i) => { const q = p.at((i / n) * p.long), [x, z] = flat(q.x, q.y); return look(x, z) }), out = raw.map((_, i) => { const v = V(); let all = 0; for (let k = -9; k <= 9; k++) { const w = Math.exp(-((k / 5) ** 2)); v.addScaledVector(raw[Math.min(n, Math.max(0, i + k))], w); all += w } return v.divideScalar(all) }); return (d: number, o = V()) => { const k = Math.min(n - 0.001, Math.max(0, (d / p.long) * n)), i = Math.floor(k); return o.lerpVectors(out[i], out[i + 1], k - i) } })
    /** The peaks he tries, and the seat that suits him. */
    const top = (x: number, z: number, r = 0.7) => { const v = V(x, -1, z); for (let a = -r; a <= r; a += 0.1) for (let b = -r; b <= r; b += 0.1) { const y = floor(x + a, z + b); if (y > v.y) v.set(x + a, y, z + b) } return v }
    const peaks = [top(3.6, -11), top(7.2, -10.6)], seat = V(11.6, 0, -7.2); seat.y = Math.max(floor(seat.x, seat.z), floor(seat.x + 0.5, seat.z), floor(seat.x - 0.5, seat.z)) - 0.15
    const START = V(0.5, floor(0.5, -9.6), -9.6), stops = [START, peaks[0], peaks[1], seat], homes = kids.map((_, i) => V(seat.x + [-2.3, -1.4, 1.7, 2.5][i], 0, seat.z + [0.1, 1.3, 1.2, 0][i])).map((v) => v.setY(Math.max(0, floor(v.x, v.z)) - 0.05))

    // ---------- in the morning ----------
    const crown = seat.clone().add(V(0, BIG * 0.93, 0.05)), climber = worker(kit, root, { coat: '#e2453a', trousers: '#2f3f6e', hat: '#ffd24a', size: 1.15 }), flag = kit.live(root); kit.rod(flag, '#f4f1ea', [0, 0, 0], [0, 0.95, 0], 0.016); const cloth = kit.live(flag, 0, 0.62, 0); kit.box(cloth, '#ba1f33', 0.5, 0.32, 0.012, 0.25, 0, 0); kit.box(cloth, '#ffffff', 0.12, 0.322, 0.014, 0.17, 0, 0); kit.box(cloth, '#ffffff', 0.502, 0.1, 0.014, 0.25, 0.11, 0); kit.box(cloth, '#1d3a72', 0.06, 0.324, 0.016, 0.17, 0, 0); kit.box(cloth, '#1d3a72', 0.504, 0.05, 0.016, 0.25, 0.135, 0)
    const birds = [0, 1, 2, 3, 4].map(() => kit.gull(root, 0, 0, 0, 0.9, '#33405a'))
    const p = V(), q = V(), ouch = (at: number): Cue[] => [[at, () => { sound.glide(150, 520, { dur: 0.28, type: 'sawtooth', vol: 0.1 }) }], [at, () => sparks.burst(p.copy(stops[OUCH.indexOf(at) + 1]).setY(1.6), { n: 26, colors: ['#ffffff', '#dfeaf4'], up: 1.6, speed: 1.5, size: 0.07 })], [at + 0.62, () => { sound.note(31, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.hiss({ from: 500, to: 160, dur: 0.4, vol: 0.12 }) }]]
    return {
      seconds: END,
      cues: [
        ...[0.2, 0.55, 0.9, 1.25, 2.6, 2.9, 4, 4.3].map((s, i): Cue => [s, () => { sound.note(28 + (i % 2) * 3, { voice: 'wood', dur: 0.35, vol: 0.24 }); sound.hiss({ from: 900, to: 400, dur: 0.12, vol: 0.05 }) }]), ...OUCH.flatMap(ouch),
        [SIT, () => { sound.note(26, { voice: 'wood', dur: 0.8, vol: 0.32 }); sound.hiss({ from: 700, to: 200, dur: 0.6, vol: 0.14 }) }], [SIT + 0.35, () => sound.glide(170, 85, { dur: 0.8, type: 'sawtooth', vol: 0.07 })],
        // Children who draw: a little tune, plucked, with a finger squeaking through the snow.
        ...['64:.5 67:.5 71:.5 67:.5 72:1 71:1', '64:.5 67:.5 71:.5 67:.5 69:2', '64:.5 67:.5 71:.5 67:.5 76:1 74:1', '72:.5 71:.5 67:.5 64:.5 66:2'].map((s, i): Cue => [WRITE + 0.3 + i * 1.6, () => { sound.tune(s, { bpm: 150, voice: 'wood', vol: 0.15 }); sound.note([40, 45, 40, 47][i], { voice: 'organ', dur: 1.6, vol: 0.04 }) }]), ...Array.from({ length: 15 }, (_, i): Cue => [WRITE + 0.3 + i * 0.44, () => sound.hiss({ from: 2600 + 700 * dice(i), to: 1800, dur: 0.3, vol: 0.03 })]),
        [SUN - 0.55, () => sound.glide(420, 760, { dur: 0.3, type: 'triangle', vol: 0.12 })], ...[0, 1, 2, 3, 4, 5].map((i): Cue => [SUN + i * 0.17, () => sound.note(43 + (i % 2) * 2, { voice: 'wood', dur: 0.12, vol: 0.18 })]),
        ...homes.map((_, i): Cue => [STONE - 0.3 + i * 0.13, () => sound.note(76 - i * 5, { voice: 'wood', dur: 0.1, vol: 0.24 })]), [STONE + 0.25, () => { sound.note(30, { voice: 'wood', dur: 0.9, vol: 0.34 }); sound.hiss({ from: 400, to: 120, dur: 0.7, vol: 0.14 }) }],
        chord(sound, STONE + 0.5, [52, 59, 64, 68], { dur: 3, vol: 0.05 }), [MELT + 0.8, () => sound.hiss({ from: 1500, to: 3800, dur: 2.4, vol: 0.06 })], ...Array.from({ length: 14 }, (_, i): Cue => [MELT + 0.9 + i * 0.17, () => sound.note([76, 80, 83, 88, 92][Math.floor(dice(i) * 5)], { voice: 'glass', dur: 0.3, vol: 0.05 })]),
        [FLAG, () => { sound.note(64, { voice: 'wood', dur: 0.1, vol: 0.2 }); sound.tune('71:.5 76:.5 80:1.5', { bpm: 200, voice: 'brass', vol: 0.08 }) }], [FLAG + 1.05, () => sound.glide(70, 120, { dur: 0.6, type: 'sawtooth', vol: 0.1 })], [FLAG + 1.7, () => sound.glide(900, 420, { dur: 0.55, type: 'triangle', vol: 0.05 })],
      ],
      shots: [
        { at: 0, turn: -6, pitch: 24, near: 0.29, target: [2.2, 1.9, -10] }, { at: 1.6, turn: -4, pitch: 24, near: 0.3, target: [4, 2.2, -10.6] }, { at: 3.2, turn: 0, pitch: 25, near: 0.3, target: [7.2, 2.2, -10.2] }, { at: 4.8, turn: 2, pitch: 27, near: 0.3, target: [10.2, 1.7, -8.4] }, { at: 7.2, turn: 0, pitch: PITCH, near: NEAR, target: AIM },
        { at: SUN - 0.2, turn: 0, pitch: PITCH, near: NEAR, target: AIM }, { at: BARE, turn: 0, pitch: PITCH, near: NEAR, target: AIM }, { at: END, turn: 0, pitch: PITCH, near: NEAR, target: AIM },
      ],
      light: (t) => { const day = ramp(t, SUN - 0.3, STONE + 1.6), on = hold(t, 0, 0.6, END - 0.7, END); return { night: 0.62 * hold(t, 0, 0.5, SUN - 0.4, STONE + 0.6), sky: day < 0.5 ? ['#1c2c62', '#7a86b8'] : ['#5f8fd0', '#ffd0a0'], sun: day < 0.5 ? '#b9c8ff' : '#ffd9a0', much: on * (day < 0.5 ? 1 - day * 1.6 : 0.2 + (1 - day) * 0.6) } },
      play(t) {
        const gone = 1 - ramp(t, END - 0.6, END - 0.1)
        u.snow.value = ramp(t, 0, 0.5) * gone; u.melt.value = ramp(t, MELT, BARE) * gone; [u.w0, u.w1, u.w2, u.w3].forEach((v, i) => (v.value = t < WRITE ? -1 : gone < 0.5 ? -1 : pens[i].far(t) + (t > DONE ? 1 : 0)))
        const grey = ramp(t, STONE - 0.1, STONE + 0.4); for (const { m, from, to } of stone) m.color.lerpColors(from, to, grey)
        // The big one: walks, sits, and regrets it.
        const legs = [[0, OUCH[0] - 0.35], [OUCH[0] + 0.65, OUCH[1] - 0.35], [OUCH[1] + 0.65, SIT - 0.2]], n = t < legs[1][0] ? 0 : t < legs[2][0] ? 1 : 2, k = part(t, ...(legs[n] as [number, number])), a = stops[n], b = stops[n + 1], sits = n < 2 ? hold(t, legs[n][1], OUCH[n] - 0.05, OUCH[n], OUCH[n] + 0.12) : ramp(t, SIT - 0.2, SIT), hurt = n < 2 ? hop(t, OUCH[n], OUCH[n] + 0.62) : 0
        p.lerpVectors(a, b, k); if (n || k > 0) p.y = lerp(lerp(a.y, b.y, k), Math.max(floor(p.x, p.z), floor(p.x + 0.3, p.z), floor(p.x - 0.3, p.z)), Math.sin(Math.PI * k)); const walks = k > 0 && k < 1
        big.g.position.copy(p); big.g.position.y += hurt * 1.5 - (n < 2 ? 0.35 : 0.42) * sits + (walks ? 0.12 * Math.abs(Math.sin(t * 9)) : 0) + 0.05 * boing(t, SIT, 14, 5); big.g.scale.setScalar(BIG); big.g.rotation.set(0, walks ? 1.25 : n === 2 && k === 1 ? -0.35 : 0.1, walks ? 0.09 * Math.sin(t * 9) : 0.5 * hurt * Math.sin(t * 24) * 0.3)
        big.legs.forEach((l, i) => (l.rotation.x = walks ? 0.7 * Math.sin(t * 9 + i * Math.PI) : -1.35 * sits + hurt * 0.8 * Math.sin(t * 30 + i * 3))); const doze = hold(t, SIT + 1.2, SIT + 2.4, SUN - 0.5, SUN - 0.3), snore = t > STONE + 0.6 ? Math.sin(t * 2.6) : Math.sin(t * 3) * doze
        big.arms.forEach((l, i) => { const s = i ? 1 : -1; l.rotation.set(walks ? -0.5 * Math.sin(t * 9 + i * Math.PI) : -0.55 * sits * (n === 2 ? 1 : 0) - 2.4 * hurt * 0.4, 0, s * (0.1 + 1.9 * hurt)) }); big.head.rotation.set(0.35 * doze + 0.25 * grey, 0.5 * hold(t, SUN - 0.4, SUN - 0.2, STONE - 0.3, STONE), 0.12 * doze); big.mouth.scale.setScalar(1 + 1.6 * Math.min(1, hurt * 2) + 0.7 * hold(t, SUN - 0.4, SUN - 0.2, STONE - 0.2, STONE)); big.body.scale.set(1 + 0.02 * snore, 1 + 0.025 * snore, 1 + 0.04 * snore)
        // The small ones follow, and find something better to do.
        kids.forEach((c, i) => {
          const from = V(START.x - 1.6 - i * 0.75, 0, START.z + 0.6 - 0.3 * (i % 2)), w = part(t, 0.3 + i * 0.1, 3.4), away1 = ramp(t, 3.4, WRITE + i * 0.25), d = pens[i].far(t), back = part(t, SUN + i * 0.06, STONE - 0.3 + i * 0.13)
          q.copy(from).lerp(p.set(2.2 - i * 1.3, 0, -9 + 0.5 * (i % 2)), w); q.y = floor(q.x, q.z); ways[i](d, p); p.x -= 0.22; p.z -= 0.55; p.y = Math.max(p.y, floor(p.x, p.z) - 0.25); q.lerp(p, away1); q.y += 1.2 * hop(away1, 0, 1)
          if (back > 0) { q.lerp(homes[i], back); q.y = Math.max(q.y, floor(q.x, q.z)) + 0.25 * Math.abs(Math.sin(t * 15 + i)) * (back < 1 ? 1 : 0) }
          c.g.position.copy(q); c.g.scale.setScalar(SMALL[i] * lerp(1, 0.94, grey)); const runs = back > 0 && back < 1, busy = t > WRITE && t < DONE - 0.1, go = runs || busy || (w > 0 && t < WRITE)
          pens[i].way(d, 0.2, p); c.g.rotation.set(0, runs ? 1.2 : back >= 1 ? [0.5, 0.2, -0.4, -0.6][i] : busy ? 0.75 * p.x : t < WRITE ? 1.2 : 0.3, 0.08 * Math.sin(t * 14 + i) * (go ? 1 : 0)); c.legs.forEach((l, j) => (l.rotation.x = go ? 0.8 * Math.sin(t * 15 + i + j * Math.PI) : -1.3 * ramp(t, STONE - 0.3, STONE))); if (back >= 1) c.g.position.y -= 0.12 * SMALL[i] * ramp(t, STONE - 0.3, STONE)
          c.arms.forEach((l, j) => l.rotation.set(busy && j ? -0.75 + 0.1 * Math.sin(t * 20) : runs ? -2.7 : 0.3 * Math.sin(t * 15 + j * Math.PI) * (go ? 1 : 0), 0, busy && j ? 0.1 : runs ? (j ? 0.4 : -0.4) : 0)); c.head.rotation.set(busy ? 0.3 : 0, 0, 0); c.mouth.scale.setScalar(runs ? 1.8 : 1); c.tail.rotation.y = 0.4 * Math.sin(t * 9 + i) * (1 - grey)
        })
        // A new peak, so somebody has to climb it. It breathes.
        const up = part(t, FLAG - 0.9, FLAG - 0.1); climber.g.visible = t > FLAG - 0.9; climber.g.position.set(crown.x + lerp(1.1, 0.24, up), lerp(seat.y + 1.3, crown.y, ramp(up, 0, 0.9)) + 0.06 * snore * up, crown.z + 0.25); climber.g.rotation.y = lerp(-1.4, 0.1, ramp(up, 0.85, 1)); climber.walk(t * 14, up < 1 ? 0.8 : 0); climber.armR.rotation.x = up < 1 ? -2 : -2.9 + 0.3 * Math.sin(t * 9)
        flag.visible = t > FLAG; flag.position.set(crown.x - 0.1, crown.y - 0.08 + 0.06 * snore, crown.z + 0.2); flag.scale.setScalar(Math.max(0.01, pop(part(t, FLAG, FLAG + 0.25)) * 1.2)); cloth.rotation.y = 0.2 * Math.sin(t * 7)
        birds.forEach((g, i) => { const k = part(t, FLAG + 1, END), a = i * 1.3 + 0.4; g.visible = k > 0; g.position.set(crown.x + Math.cos(a) * 4 * k + 0.4, crown.y - 0.6 + 3 * k + 0.3 * i * k, crown.z + Math.sin(a) * 2 * k); g.rotation.y = -a; g.flap(t * 14 + i) })
      },
    }
  },
})
