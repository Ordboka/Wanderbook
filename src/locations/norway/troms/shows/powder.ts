import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { coat, eyeOf, ink, seen } from '@/engine/landscape'
import { arc, spell, type Stroke } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, chord, follow, pace } from '@/engine/stagecraft'
import { bedding, clear, county, hand, repaint, show } from '../stage'

export const title = 'There is no lift, and only one way down'

/** Nobody skis uphill: every stroke starts at the top, and an O takes two. */
const DOWNHILL: Parameters<typeof spell>[2] = {
  T: [0.66, (p) => [p([0, 1], [0.66, 0.985]), p([0.33, 0.9], [0.33, 0])]],
  R: [0.6, (p) => [p([0, 1], [0, 0]), arc(p([0.02, 1], [0.3, 1]), 0.3, 0.74, 0.28, 0.26, 90, -90).lineTo(0.26, 0.48).lineTo(0.6, 0) as T.Path]],
  O: [0.8, (p) => [arc(p(), 0.4, 0.5, 0.4, 0.5, 90, 270), arc(p(), 0.4, 0.5, 0.4, 0.5, 90, -90)]],
  M: [0.84, (p) => [p([0, 1], [0, 0]), p([0.02, 1], [0.42, 0.3]), p([0.82, 1], [0.42, 0.3]), p([0.84, 1], [0.84, 0])]],
  S: [0.6, (p) => [arc(arc(p(), 0.3, 0.765, 0.28, 0.235, 35, 270), 0.3, 0.265, 0.3, 0.265, 90, -155)]],
}

export default defineFinale({
  text: 'The British climber William Cecil Slingsby was the first to stand on many of the peaks in the Lyngen Alps. The highest one, Jiehkkevárri, he called Scandinavia’s answer to Mont Blanc. He said nothing about how to get down.',
  source: 'https://en.wikipedia.org/wiki/Lyngen_Alps',

  // An evening in May when the sun does not go down. Winter has withdrawn to the Lyngen Alps. Eleven ski tourers come over the top, out of breath, and ten of them write in the powder on the real mountains. The eleventh looks over the edge and thinks. He is the leg of the T, and there is no snow left further down.
  show(stage) {
    const { kit, root, sound, sparks } = stage, DROP = 3.5, LAST = 11.1, FOOT = 12.35, SPLASH = 14, UP = 15.1, END = 18.6
    clear(stage); const land = county(stage), POOL = V(-12.75, 0.02, 5), bare = (x: number, z: number) => Math.max(0, land.ground(x, z)), soft = bedding(land.ground, () => 9, 0), u0 = repaint(stage, land, 'troms powder', { bed: soft.bed })

    // ---------- the name across the peaks, as you read it from out at sea ----------
    const PITCH = 37, NEAR = 0.41, AIM: [number, number, number] = [-8, 0.6, -1.1], MID = [-8.1, -4.75], S = 2.3, TALL = 1.28, look = seen(bare, eyeOf(AIM, PITCH, NEAR)), name = spell('TROMS', stage, DOWNHILL), put = (x: number, y: number, z = 0, out = V()) => { look(MID[0] + x * S, MID[1] - y * S * TALL, out); out.y += z; return out }
    land.aside((x, z) => Math.abs(x + 12.7) < 0.4 && z > -1 && z < 4)
    const COATS = ['#e2453a', '#f07a2a', '#2a6fc0', '#e9b23b', '#2f8f5f', '#c23a8a', '#1fa3a8', '#7a4fa8', '#e2453a', '#2a6fc0', '#e9b23b'], start = [3.5, LAST, 4.2, 4.5, 5.5, 5.5, 6.4, 6.9, 6.9, 6.4, 7.6], BRAVE = 1
    const run = name.strokes.map((s, i) => {
      const brave = i === BRAVE, turns = Math.max(2, Math.round(s.long / 0.24)), off = (k: number) => (brave ? 0 : 0.036 * Math.sin(k * turns * Math.PI * 2) * hold(k, 0, 0.06, 0.94, 1)), wave: Stroke = { letter: s.letter, long: s.long * 1.12, at: (k) => { const p = s.at(k), w = s.way(k), o = off(k); return p.set(p.x - w.y * o, p.y + w.x * o) }, way: (k) => { const a = wave.at(Math.max(0, k - 0.01)), b = wave.at(Math.min(1, k + 0.01)); return b.sub(a).normalize() } }
      const from = start[i] + 0.55, to = brave ? FOOT : from + 0.55 + s.long * 1.75
      return { s, wave, brave, from, to, far: (t: number) => (brave ? part(t, from, to) ** 1.7 : pace(t, from, to, 0.12)) }
    })
    // Snow on the mountains themselves, down to a ragged line, and what skis do to it.
    const LONG = 6, page = ink(run.map((r) => r.wave), run.map((_, i) => i * LONG), name.wide, 1), far = run.map(() => ({ value: 0 })), on = { value: 0 }
    coat(stage, { page: { value: page.map }, on, ...Object.fromEntries(far.map((f, i) => [`d${i}`, f])) }, `
      float line=.05+.75*smoothstep(-2.6,-.2,at.z+.5*ns(at.xz*1.3))+.8*smoothstep(3.6,6.,abs(at.x+8.2)-1.6+.8*ns(at.xz*.8))+.7*smoothstep(-7.6,-8.8,at.z);
      float white=smoothstep(line-.04,line+.04,at.y+.16*(ns(at.xz*4.)-.5))*on;
      float up=abs(normalize(cross(dFdx(at),dFdy(at))).y);vec3 snow=mix(vec3(.5,.55,.66),vec3(.95,.97,1.)*(.94+.06*ns(at.xz*9.)),smoothstep(.34,.44,up));
      vec2 f=${look.glsl},n=vec2((f.x-(${MID[0].toFixed(3)}))/${S.toFixed(3)},(${MID[1].toFixed(3)}-f.y)/${(S * TALL).toFixed(4)}),v=${page.uv('n.x', 'n.y')};
      if(v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){vec2 k=texture2D(page,v).rg;float i=floor(k.g/${LONG.toFixed(1)}+.001),s=k.g-i*${LONG.toFixed(1)},d=${run.map((_, i) => `i<${i}.5?d${i}:`).join('')}0.;
        if(k.r<.12&&s<d){float in1=1.-smoothstep(.064,.076,k.r);snow=mix(snow,vec3(.17,.37,.7),in1);snow=mix(snow,vec3(.08,.19,.44),1.-smoothstep(.006,.014,abs(k.r-.02)));snow=mix(snow,vec3(1.),smoothstep(.07,.08,k.r)*(1.-smoothstep(.095,.12,k.r)));white=max(white,on*(1.-smoothstep(.09,.115,k.r)));}}
      c=vec4(snow,white);glow=.06;`, (x, z) => x > -17 && x < 0.5 && z > -10 && z < 1.5)
    const people = run.map(({ brave }, i) => {
      const h = hand(kit, root, COATS[i], { trousers: '#2b3142', hat: brave ? undefined : ['#f4f1ea', '#33638c', '#c8372d'][i % 3] }, brave ? 0.68 : 0.62); kit.box(h.g, '#3a4660', 0.13, 0.17, 0.08, 0, 0.17, -0.12); kit.box(h.g, '#20242e', 0.13, 0.035, 0.03, 0, 0.42, 0.085)
      const skis = [-1, 1].map((s) => { const k = kit.live(h.g, s * 0.05, 0, 0.04); kit.box(k, '#f07a2a', 0.045, 0.016, 0.78); kit.box(k, '#f07a2a', 0.045, 0.016, 0.1, 0, 0.018, 0.42).rotation.x = -0.45; return k }), poles = h.arms.map((a) => { kit.rod(a, '#d8dce2', [0, -0.18, 0.03], [0, -0.5, -0.1], 0.008); return a }); return { ...h, skis, poles }
    })
    const own = kit.live(people[BRAVE].g); kit.disk(own, '#e9b23b', 0.085, 0.08, 0, 0.48, -0.005); kit.disk(own, '#e9b23b', 0.13, 0.02, 0, 0.48, 0.01)
    const p = V(), q = V(), tops = run.map(({ s }, i) => { const a = s.at(0); return V(a.x, 0.8 + 0.08 * dice(i, 8), 0) }), nudge = [0, 0.35, -0.2, 0.2, -0.24, 0.26, -0.3, 0.15, -0.15, 0.32, 0]
    /** Where somebody waits above his stroke, and how he came there: x and y as in the letters. */
    const high = (i: number, back: number, out: T.Vector3) => put(tops[i].x + nudge[i] * 0.45, tops[i].y + back, 0.02, out)
    // ---------- the fjord, his hat, and somebody who lives there ----------
    const foot = put(name.strokes[BRAVE].at(1).x, -0.5), slope = new T.CatmullRomCurve3([foot.clone(), V(-12.72, 0, -0.4), V(-12.8, 0, 1.3), V(-12.7, 0, 3.4)].map((v) => v.setY(0)), false, 'centripetal'), slide = (k: number, out: T.Vector3) => { slope.getPointAt(k, out); const e = 0.16; return out.setY((bare(out.x, out.z) * 2 + bare(out.x, out.z - e) + bare(out.x, out.z + e)) / 4 + 0.03) }, edge2 = slide(1, V()).clone()
    // Grass, mostly.
    const mud = band(root, [{ letter: 0, long: 1, at: (k) => new T.Vector2(k, 0), way: () => new T.Vector2(1, 0) }], [0], new T.MeshStandardMaterial({ color: '#6b4a2f', roughness: 0.95, side: T.DoubleSide }), { half: 0.05, step: 0.012, put: (k, y) => { const o = V(); slope.getPointAt(Math.min(1, Math.max(0, k)), o); o.x += y; return o.setY(bare(o.x, o.z) + 0.02) } });
    const hat = kit.live(root); kit.disk(hat, '#e9b23b', 0.075, 0.075, 0, 0.012, 0); kit.disk(hat, '#e9b23b', 0.115, 0.02, 0, 0, 0)
    const seal = kit.live(root); kit.ball(seal, '#6f7680', 0.13, 0, 0.06, 0, 0.17, 0.13); kit.ball(seal, '#9aa1a9', 0.06, 0, 0.06, 0.11, 0.045, 0.05); kit.ball(seal, '#1b1e25', 0.018, 0, 0.09, 0.155); for (const s of [-1, 1]) { kit.ball(seal, '#14161c', 0.02, s * 0.05, 0.13, 0.1); for (const u of [0, 1]) kit.rod(seal, '#e8e4da', [s * 0.03, 0.055, 0.14], [s * 0.13, 0.035 + u * 0.03, 0.15], 0.004) }
    const rings = [0, 1].map(() => { const r = kit.ring(root, '#dff2f8', 1, 0.03); r.rotation.x = -Math.PI / 2; r.userData.keep = true; return r })

    const panting = [0.5, 0.95, 1.4, 1.85, 2.3], edge = high(BRAVE, 0, V()).clone(), crew = high(4, 0, V()).lerp(high(1, 0, V()), 0.6)
    const puff = (at: V3, n: number): void => sparks.burst(at, { n, colors: ['#ffffff', '#f4e4ea'], up: 0.9, speed: 0.6, gravity: 2.2, life: 0.8, size: 0.05 })
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 500, to: 800, dur: 3, vol: 0.05 })], ...panting.map((s, i): Cue => [s, () => sound.hiss({ from: i % 2 ? 900 : 600, to: i % 2 ? 600 : 1000, dur: 0.3, vol: 0.1 })]), [2.7, () => sound.tune('67:.5 72:.5 76:1', { bpm: 190, voice: 'brass', vol: 0.06 })],
        ...run.flatMap(({ from, to, brave, s }, i): Cue[] => brave ? [] : [[from - 0.02, () => { puff(put(s.at(0).x, s.at(0).y), 9); sound.note(40, { voice: 'wood', dur: 0.15, vol: 0.12 }) }], ...Array.from({ length: Math.round(s.long / 0.24) }, (_, k): Cue => [from + ((k + 0.5) / Math.round(s.long / 0.24)) * (to - from), () => { sound.hiss({ from: 2600, to: 1100, dur: 0.22, vol: 0.045 }); sound.note([62, 66, 69, 71, 74, 78, 81, 83][(i + k) % 8], { voice: 'glass', dur: 0.3, vol: 0.045 }); const a = s.at((k + 0.5) / Math.round(s.long / 0.24)); puff(put(a.x, a.y), 3) }]), [to, () => { const e = s.at(1); puff(put(e.x, e.y), 7) }]]),
        chord(sound, 3.6, [38, 50, 57, 62], { dur: 3.4, vol: 0.04 }), chord(sound, 6.9, [43, 50, 59, 62], { dur: 3, vol: 0.04 }),
        // Everybody is down. Everybody but one.
        [10.3, () => { sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.1 }); sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.1, delay: 0.35 }) }], [LAST, () => sound.glide(420, 1150, { dur: 1.4, type: 'triangle', vol: 0.08 })], [LAST + 0.5, () => sound.hiss({ from: 900, to: 3800, dur: 1.7, vol: 0.13 })],
        [FOOT, () => { sound.glide(1150, 760, { dur: 1, type: 'triangle', vol: 0.09 }); puff(foot, 24); sound.hiss({ from: 700, to: 1500, dur: 1, vol: 0.14 }); sound.tune('74:.5 78:.5 81:1', { bpm: 260, voice: 'bell', vol: 0.09 }) }],
        ...[0.25, 0.5, 0.75].map((d): Cue => [FOOT + d, () => sparks.burst(slide(d / 1.1, V()), { n: 8, colors: ['#d9982c', '#8fa04c', '#6b4a2f'], up: 0.9, speed: 0.7, gravity: 3, size: 0.05 })]), [FOOT + 1.1, () => sound.glide(700, 420, { dur: 0.5, type: 'triangle', vol: 0.09 })],
        [SPLASH, () => { sound.hiss({ from: 1600, to: 220, dur: 1, vol: 0.32 }); sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.28 }); sparks.burst(POOL.clone().setY(0.1), { n: 60, colors: ['#ffffff', '#cfe6f2', '#9cc7de'], up: 2.4, speed: 0.9, gravity: 5, life: 1.1, size: 0.05, spread: 0.3 }) }],
        [UP, () => sound.glide(200, 520, { dur: 0.25, vol: 0.12 })], [UP + 0.15, () => sound.glide(700, 980, { dur: 0.5, type: 'triangle', vol: 0.07 })], [16.1, () => sound.glide(190, 130, { dur: 0.45, type: 'sawtooth', vol: 0.06 })], [16.7, () => { sound.tune('62:.5 66:.5 69:.5 74:2', { bpm: 230, voice: 'brass', vol: 0.09 }) }], chord(sound, 16.7, [38, 50, 57, 62], { dur: 1.3, vol: 0.05 }),
      ],
      shots: [{ at: 0, turn: 8, pitch: 27, near: 0.165, target: [crew.x, crew.y + 0.1, crew.z] }, { at: 2.7, turn: 6, pitch: 28, near: 0.16, target: [crew.x, crew.y + 0.1, crew.z] }, { at: 4.8, turn: 2, pitch: 33, near: 0.24, target: [-9, 0.9, -2.8] }, { at: 7.4, turn: 0, pitch: PITCH, near: NEAR, target: AIM }, { at: 9.4, turn: 0, pitch: PITCH, near: NEAR, target: AIM }, { at: 10.4, turn: 8, pitch: 25, near: 0.095, target: [edge.x + 0.2, edge.y + 0.12, edge.z + 0.1] }, { at: LAST, turn: 8, pitch: 25, near: 0.09, target: [edge.x + 0.2, edge.y + 0.12, edge.z + 0.1] },
        ...follow((t) => (t < FOOT ? put(name.strokes[BRAVE].at(run[BRAVE].far(t)).x, name.strokes[BRAVE].at(run[BRAVE].far(t)).y) : slide(part(t, FOOT, FOOT + 1.1), V())), LAST + 0.5, FOOT + 1.1, (t) => ({ turn: 4, pitch: lerp(30, 40, part(t, FOOT - 0.6, FOOT + 1)), near: 0.17, off: [0.3, 0, 0.3] })), { at: SPLASH + 0.1, turn: 0, pitch: 45, near: 0.15, target: [POOL.x + 0.3, 0.3, POOL.z - 0.5] }, { at: UP + 0.1, turn: -8, pitch: 42, near: 0.085, target: [POOL.x + 0.2, 0.2, POOL.z - 0.1] }, { at: 16.2, turn: -8, pitch: 41, near: 0.08, target: [POOL.x + 0.2, 0.2, POOL.z - 0.1] }, { at: 17.6, turn: 0, pitch: PITCH, near: NEAR, target: AIM }, { at: END, turn: 0, pitch: PITCH, near: NEAR, target: AIM }],
      light: (t) => ({ night: 0.12 * hold(t, 0, 1.4, END - 0.8, END), sky: ['#6f8fd0', '#ffc2a0'], sun: '#ffc498', much: 0.92 * hold(t, 0, 1.2, END - 0.8, END) }),
      play(t) {
        u0.there.value = u0.apart.value = hold(t, 0, 0.3, END - 0.3, END); on.value = hold(t, 0, 0.5, END - 0.5, END)
        run.forEach(({ s, wave, brave, from, far: gone, wave: { long: L } }, i) => {
          const { g, arms, skis } = people[i], k = gone(t), jump = part(t, start[i], from), end = s.at(0), beat = brave ? 0 : Math.cos(k * Math.max(2, Math.round(s.long / 0.24)) * Math.PI * 2)
          far[i].value = k > 0 ? k * L + 0.01 : -1; g.visible = true; g.rotation.set(0, 0, 0, 'YXZ')
          // Over the ridge, hats first.
          const climb = part(t, -1.1 + dice(i, 5) * 1.3 + (brave ? 0.9 : 0), 1.4 + dice(i, 5) * 1.3 + (brave ? 0.9 : 0)), tired = hold(t, 1.4 + dice(i, 5), 1.9 + dice(i, 5), DROP - 0.6, DROP - 0.1)
          if (jump <= 0) { high(i, 0.32 * (1 - climb), g.position); g.position.y += climb < 1 ? 0.05 * Math.abs(Math.sin(t * 7 + i)) : 0; g.rotation.x = 0.25 * (climb < 1 ? 1 : 0) + 0.55 * tired + 0.08 * tired * Math.sin(t * 9 + i); arms.forEach((a, j) => { a.rotation.set(climb < 1 ? -0.9 + 0.6 * Math.sin(t * 7 + i + j * Math.PI) : -0.7 * tired - 0.2, 0, 0) })
            if (brave && t > 9.5) { g.position.z += 0.06 * hold(t, 9.8, 10.1, 10.6, 10.8); g.rotation.x = 0.5 * hold(t, 9.8, 10.1, 10.5, 10.7) - 0.12 * hold(t, 10.6, 10.75, LAST - 0.05, LAST); g.rotation.z = 0.05 * Math.sin(t * 34) * hold(t, 10.2, 10.4, LAST, LAST + 0.1) } }
          else if (k <= 0 || jump < 1) { put(end.x, end.y, 0.02, q); g.position.lerpVectors(high(i, 0, p), q, jump); g.position.y += 0.32 * hop(jump, 0, 1); g.rotation.x = 0.35 * jump; arms.forEach((a, j) => a.rotation.set(-1.2, 0, (j ? 1 : -1) * 1.1 * hop(jump, 0, 1))) }
          else if (k < 1) { const a = wave.at(k), b = wave.at(Math.min(1, k + 0.02)), c = wave.at(Math.max(0, k - 0.02)); put(a.x, a.y, 0.03, g.position); put(b.x, b.y, 0, p); put(c.x, c.y, 0, q); p.sub(q); g.rotation.y = Math.atan2(p.x, p.z); g.rotation.x = Math.atan2(-p.y, Math.hypot(p.x, p.z)) * 0.8 + (brave ? -0.35 : 0.1); g.rotation.z = -0.3 * beat; arms.forEach((m, j) => m.rotation.set(brave ? -2.5 + 0.7 * Math.sin(t * 27 + j * 2) : -0.7 + 0.35 * Math.sin(t * 9 + j * 3), 0, brave ? (j ? 1 : -1) * 0.7 : 0)) }
          else if (!brave) { const e = s.at(1), cheer = hold(t, 12.7, 13, 14, 14.4) + hold(t, 16.5, 16.8, END, END + 1), call = hold(t, 9.9, 10.1, 10.9, 11.1); put(e.x, e.y, 0.02, g.position); g.position.x += i === 7 ? -0.13 : i === 8 ? 0.16 : i === 4 ? -0.16 : i === 5 ? 0.16 : 0; g.position.y += 0.1 * Math.min(1, cheer) * Math.abs(Math.sin(t * 9 + i)); g.rotation.y = t < 9.6 ? 0.9 : t < 12.3 ? 3.6 : lerp(0.2, Math.atan2(POOL.x - g.position.x, 3), 0.6); arms.forEach((m, j) => m.rotation.set(-0.2 - 2.4 * Math.min(1, cheer + call) + 0.3 * Math.sin(t * 11 + j + i) * Math.min(1, cheer + call), 0, 0)) }
          else {
            // No brakes, no snow left, plenty of fjord.
            const down = part(t, FOOT, FOOT + 1.1), fly = part(t, FOOT + 1.1, SPLASH), sunk = part(t, SPLASH, SPLASH + 0.25), up = part(t, UP, UP + 0.3), sit = 0.02 * Math.sin(t * 3)
            if (down < 1) slide(down, g.position); else g.position.lerpVectors(edge2, POOL, fly); mud.shown(down || -1); g.position.y += 0.55 * hop(fly, 0, 1) - 0.5 * sunk + 0.32 * up * (1 + 0.25 * hop(up, 0.5, 1)) + sit * up; g.rotation.set(up > 0 ? 0 : -0.45 - 0.9 * fly, 0.25 * hold(t, 15.2, 15.5, 17, 17.3) * 2.2, 0, 'YXZ'); g.visible = sunk < 1 || up > 0; arms.forEach((m, j) => m.rotation.set(up > 0 ? -0.6 - 2 * hold(t, 16.3, 16.6, END, END + 1) : -2.6 + 0.8 * Math.sin(t * 30 + j), 0, (j ? 1 : -1) * 0.8))
          }
          skis.forEach((ski, j) => { ski.rotation.x = i === BRAVE && t > SPLASH ? -1.3 : 0; ski.visible = !(brave && t > SPLASH + 0.2); ski.position.x = (j ? 1 : -1) * (0.05 + (brave && k > 0.1 ? 0.03 : 0)) })
        })
        own.visible = t <= SPLASH; hat.visible = t > SPLASH; hat.position.copy(POOL).add(V(0.34 + 0.02 * Math.sin(t), 0.03 + 0.012 * Math.sin(t * 2.6) + 0.7 * hop(t, SPLASH, SPLASH + 0.9), -0.22)); hat.scale.setScalar(0.72); hat.rotation.set(0.1 * Math.sin(t * 2), t * 0.3, 0.1 * Math.cos(t * 2.3))
        // The seal has put on the hat by the time he looks.
        const nose = ramp(t, UP + 0.3, UP + 0.7); show(seal, t > UP + 0.3 ? 1 : 0, 0.92); seal.position.set(POOL.x + 0.34, lerp(-0.3, 0.03, nose) + 0.012 * Math.sin(t * 2.6), POOL.z - 0.22); seal.rotation.y = lerp(0.2, -1.1, hold(t, 15.6, 15.9, 17, 17.4)); if (nose > 0.3) { hat.position.set(seal.position.x, seal.position.y + 0.155, seal.position.z); hat.rotation.set(0.08, seal.rotation.y, 0) }
        rings.forEach((r, i) => { const k = part(t, SPLASH + i * 0.3, SPLASH + 1.1 + i * 0.3); r.visible = k > 0 && k < 1; r.position.set(POOL.x, 0.055, POOL.z); r.scale.set(0.12 + 0.55 * k, 0.12 + 0.55 * k, 0.3 * (1 - k) + 0.01) })
      },
    }
  },
})
type V3 = T.Vector3
