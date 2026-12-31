import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, mould, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { ground } from '../ground'
import { NAME, UP, YAW, along, county, folk, hush, repaint } from '../stage'

export const title = 'The tin gets away'

export default defineFinale({
  text: 'Skeppsmalen is a small fishing village on the High Coast, and it has the first museum in the world about surströmming. The restaurant next to it serves, among other things, surströmming. It would be a strange place to leave it out.',
  source: 'https://www.fiskevistet.se',

  // Lunch on the real island of the herring. Pegs on noses, and then the opener. Every tree and every house in the county leans away from the smell, and the tin goes off like a rocket and writes the name in what comes out of it. It lands in the bucket where it should have been opened. Then they eat, and the whole county leans in to see if there is any left.
  show(stage) {
    const { kit, root, sound, sparks, target } = stage, land = ground(); hush(stage)
    const PEGS = 0.5, OPEN = 2, SECOND = 3.9, GULL = 7.3, DOTS = [10.1, 10.5], PLOP = 12, LAND = 12.6, OFF = 13.8, BITE = 14.9, LEAN = 15.7, END = 19.3
    const name = onLand(stage, NAME, () => 0.09, { at: [9.5, 7], wide: 9.5, yaw: YAW }), rows = [[0, 5], [7, 14]].map(([a, b]) => name.strokes.filter((s) => s.letter >= a && s.letter <= b && s.long > 0.1)), dip = name.strokes.filter((s) => s.long < 0.1).map((s) => s.at(0.5))

    // ---------- the real table, for guests of our own ----------
    const S = land.spot('herring'), here = (x: number, y: number, z: number) => V(S.x + x, S.y + y, S.z + z), aim = (x: number, y: number, z: number) => here(x, y, z).toArray() as [number, number, number], TY = 0.17
    for (const o of target('herring').children) if (o.userData.live && Math.abs(o.position.x) < 0.4 && Math.abs(o.position.z - 0.12) < 0.35) away(root, o)
    const LOOKS = [['#c96a52', '#b9b2a8', '#c96a52'], ['#e0a93a', '#e2c069', ''], ['#3f78b5', '#8a8279', '']] as const, SX = [-0.25, 0, 0.25]
    const table = LOOKS.map(([c, hair, skirt], i) => {
      const f = folk(kit, root, c, { hair, trousers: '#4a5058', ...(skirt ? { skirt } : {}), ...(i === 2 ? { hat: '#2f4a6f' } : {}) }, i === 1 ? 0.52 : 0.64), peg = kit.live(f.g, 0, 0.42, 0.1); for (const s of [-1, 1]) kit.box(peg, '#f3cf8a', 0.018, 0.085, 0.04, s * 0.014, -0.034, 0.004).rotation.z = s * 0.14
      const bread = kit.live(root); kit.disk(bread, '#e9d3a0', 0.058, 0.007, 0, 0, 0, 0.058, 14); const fish = kit.live(root); kit.ball(fish, '#aebfca', 0.046, 0, 0, 0, 0.014, 0.018); kit.cone(fish, '#8fa3b0', 0.019, 0.03, -0.06, 0, 0, 4).rotation.z = -Math.PI / 2
      return { ...f, peg, bread, fish, x: SX[i], i }
    })
    const opener = kit.live(table[2].arms[1], 0.02, -0.19, 0); kit.rod(opener, '#8b9096', [0, 0.02, 0], [0, -0.1, 0.03], 0.012); kit.rod(opener, '#c8402f', [-0.045, 0.025, 0], [0.045, 0.025, 0], 0.017)
    // She has the bucket. She is only a little late.
    const aunt = folk(kit, root, '#f2c230', { trousers: '#f2c230', hat: '#f2c230', hair: '#8a5a34' }, 0.66), pail = kit.live(root); kit.disk(pail, '#9aa3ab', 0.08, 0.13, 0, 0, 0, 0.105, 18); kit.disk(pail, kit.water('#4f9ab8', '#c5e8ee'), 0.1, 0.008, 0, 0.12, 0, 0.1, 18); kit.ring(pail, '#7d868e', 0.105, 0.007, 0, 0.13, 0).rotation.x = Math.PI / 2; const BUCKET = V(0.4, 0, 0.5)

    // ---------- a county that would rather be somewhere else ----------
    const clock = { value: 0 }, map = county(stage), src = `vec2(${S.x.toFixed(2)},${S.z.toFixed(2)})`
    const firm = (['mill', 'jump', 'harnosand'] as const).map(land.spot); repaint(stage, map, clock, { off: map.each((o) => (firm.some((f) => Math.hypot(f.x - o.x, f.z - o.z) < 0.7) ? 1 : -1)), shape: `
      if(off<0.&&(kind==1.||kind==2.)){vec2 v=home.xy-${src};float d=length(v),t=clock-d*.085,h=p.y-home.w,r=fract(sin(dot(home.xy,vec2(12.9,78.2)))*43758.5),
      a=smoothstep(${OPEN.toFixed(2)},${(OPEN + 0.35).toFixed(2)},t)*(1.-smoothstep(${(LAND + 0.2).toFixed(2)},${(LAND + 1).toFixed(2)},t)),
      b=smoothstep(${(LEAN + 0.3).toFixed(2)},${(LEAN + 0.9).toFixed(2)},t+d*.05)*(1.-smoothstep(${(END - 0.5).toFixed(2)},${(END - 0.05).toFixed(2)},clock)),s=t-${(OPEN + 0.2).toFixed(2)},
      q=a*(.52+.16*r+.03*sin(clock*17.+r*40.)+(s>0.?.5*exp(-s*2.5)*sin(s*11.):0.))-b*(.42+.05*sin(clock*5.+r*6.));
      p.xz+=v/max(d,.3)*h*sin(q);p.y=home.w+h*cos(q)+(kind==2.?.16*sin(3.14159*clamp((t-${OPEN.toFixed(2)})/.35,0.,1.)):0.);}`, color: `
      float d=length(w.xz-${src}),t=clock-d*.085-${OPEN.toFixed(2)};float ring=smoothstep(-.05,.12,t)*(1.-smoothstep(.12,.5,t));c=mix(c,vec3(.72,.72,.12),ring*(kind==0.?.75:.35));` })

    // ---------- two tins, and what is in them ----------
    const tinny = () => { const o = kit.live(root), lie = kit.live(o), can = kit.live(lie, 0, -0.045, 0); kit.disk(can, '#d8b23c', 0.115, 0.075, 0, 0.01, 0, 0.115, 22); kit.disk(can, '#c8402f', 0.117, 0.035, 0, 0.03, 0, 0.117, 22); for (const y of [0.01, 0.086]) kit.ring(can, '#e6ebee', 0.115, 0.008, 0, y, 0).rotation.x = Math.PI / 2; kit.ball(can, '#f4efe3', 0.028, 0, 0.047, 0.108, 0.018, 0.014); const lids = [0.012, 0.086].map((y) => { const l = kit.live(can, 0, y, 0); kit.ball(l, '#cfd6da', 0.112, 0, 0, 0, 0.018); return l }), hole = kit.live(can, 0.05, 0.1, 0); kit.disk(hole, '#2b2f30', 0.026, 0.01, 0, -0.004, 0); return { o, lie, hole, swell(k: number) { lids.forEach((l) => l.scale.set(1, 1 + 3.2 * k, 1)) } } }
    const FOG = ['#e8e676', '#d6da60', '#f2ec98', '#cbd354'], fluff = mould((q) => { q.add(new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: '#ffffff' }))) })
    const goes = [[OPEN + 1.9, 9.8], [SECOND + 1.1, 10.5]], tins = rows.map((strokes, i) => { const line = pen(strokes, 0.3), specks = along(strokes, line.starts, 0.058); return { ...tinny(), line, specks, i, fire: i ? SECOND : OPEN, from: goes[i][0], to: goes[i][1] } })
    const haze = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#8a8f2e', emissiveIntensity: 0.35 }), clouds = tins.map((n) => { const c = crowd(root, fluff, n.specks.length + 2, haze); for (let i = 0; i < c.n; i++) c.tint(i, FOG[Math.floor(dice(i, n.i) * 4)]); return c }), JET = 34, jets = tins.map(() => { const c = crowd(root, fluff, JET, haze); for (let i = 0; i < JET; i++) c.tint(i, FOG[i % 4]); return c })
    const gull = kit.gull(root, 0, 0, 0, 0.9)

    const seat = [here(0.12, TY + 0.03, 0.12), here(-0.13, TY + 0.03, 0.12)], p = V(), w = V(), q = new T.Quaternion(), pailTop = here(BUCKET.x, 0.14, BUCKET.z), ALL: [number, number, number] = [6.8, 0, 3.4]
    const world = (n: (typeof tins)[number], d: number, o = V()) => { n.line.at(d, o); return name.put(o.x, o.y, o.z + 0.08, o) }
    /** From the table and around the real mountain for the fright of it, and then to the first letter. */
    const starts = [new T.CatmullRomCurve3([seat[0], here(0.2, 1.1, -0.2), V(9.6, 2.4, -2), V(7.4, 2.7, -1.7), V(5.6, 1.9, 0.6), V(5.3, 1.7, 3), world(tins[0], 0).add(V(-0.4, 0.5, -0.4)), world(tins[0], 0)], false, 'centripetal'), new T.CatmullRomCurve3([seat[1], here(-0.3, 1, 0.3), V(8.4, 1.6, 2.8), V(6, 1, 5.4), world(tins[1], 0).add(V(-0.2, 0.4, 0.4)), world(tins[1], 0)], false, 'centripetal')]
    const dropped = world(tins[0], tins[0].line.long), D = dip.map((d) => name.put(d.x + Math.sign(d.x + 1.2) * 0.03, d.y + 0.06, 0.02)), ends = [new T.CatmullRomCurve3([dropped, D[1].clone().add(V(0.4, 0.5, 0)), D[1], D[0], D[0].clone().add(V(0.8, 1.6, -0.8)), pailTop.clone().add(V(-0.3, 1.6, 0)), pailTop], false, 'centripetal'), new T.CatmullRomCurve3([world(tins[1], tins[1].line.long), world(tins[1], tins[1].line.long).add(V(0.4, 1.2, -0.8)), here(0.7, 1.4, 0.6), seat[1]], false, 'centripetal')]
    const fall = (i: number, t: number) => (i ? part(t, 10.5, LAND) ** 1.15 : t < DOTS[1] ? lerp(0, 0.4, ramp(t, 9.8, DOTS[1])) : lerp(0.4, 1, part(t, DOTS[1], PLOP) ** 1.2))
    const where = (n: (typeof tins)[number], t: number, o = V()) => { const { i } = n; if (t < n.fire) return o.copy(seat[i]); if (t < n.from) return starts[i].getPointAt(part(t, n.fire, n.from), o); if (t < n.to) return world(n, pace(t, n.from, n.to, 0.05) * n.line.long, o); return ends[i].getPoint(fall(i, t), o) }
    const hiss = (at: number, dur: number, v: number): Cue => [at, () => { sound.hiss({ from: 5200, to: 2600, dur, vol: v }); sound.glide(900, 1500, { dur: Math.min(1, dur), type: 'sawtooth', vol: v * 0.22 }) }], POLKA = '67:.5 71:.5 74:.5 71:.5 72:.5 76:.5 74:1 69:.5 72:.5 76:.5 72:.5 71:.5 74:.5 71:1 67:.5 71:.5 74:.5 79:.5 78:.5 76:.5 74:1 72:.5 69:.5 66:.5 69:.5 67:1'
    return {
      seconds: END,
      cues: [
        ...beat(0.15, 0.5, 4, (i) => { sound.note(38 + i, { voice: 'wood', dur: 0.1, vol: 0.1 }); sound.glide(120, 170 + 20 * i, { dur: 0.3, vol: 0.05 }) }), ...table.map((_, i): Cue => [PEGS + i * 0.3, () => { sound.note(84 + i * 2, { voice: 'wood', dur: 0.05, vol: 0.18 }); sound.note(72 + i * 2, { voice: 'wood', dur: 0.05, vol: 0.14, delay: 0.05 }) }]),
        [OPEN - 0.06, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.35 }); sparks.burst(seat[0], { n: 34, colors: FOG, up: 1.4, speed: 0.8, size: 0.03 }) }], hiss(OPEN, 1.8, 0.2),
        // One long groan from a lot of wood.
        [OPEN + 0.5, () => { sound.glide(210, 95, { dur: 1.3, type: 'sawtooth', vol: 0.05 }); sound.hiss({ from: 500, to: 1500, dur: 1.4, vol: 0.12 }) }], ...beat(OPEN + 0.35, 0.09, 13, (i) => sound.note(64 - i, { voice: 'wood', dur: 0.05, vol: 0.12 })),
        [SECOND, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.3 }) }], hiss(SECOND, 1.4, 0.14), [OPEN + 1.9, () => sound.tune(POLKA, { bpm: 212, voice: 'brass', vol: 0.05 })], ...beat(OPEN + 1.9, 0.283, 24, (i) => { if (i % 2) for (const n of [59, 62]) sound.note(n, { voice: 'organ', dur: 0.1, vol: 0.035 }); else sound.note([43, 50, 48, 43][(i / 2) % 4], { voice: 'wood', dur: 0.12, vol: 0.13 }); sound.hiss({ from: 3600, to: 2400, dur: 0.2, vol: 0.03 }) }),
        [GULL + 0.55, () => sound.glide(1500, 420, { dur: 0.8, vol: 0.05 })], [GULL + 1.55, () => { sound.hiss({ from: 1200, to: 300, dur: 0.3, vol: 0.12 }); sparks.burst(name.put(1.5, -1.6).setY(0.05), { n: 22, colors: ['#ffffff', '#dff4f7'], up: 1.2, speed: 0.6, size: 0.03 }) }],
        ...DOTS.map((at, i): Cue => [at, () => { sound.hiss({ from: 2400, to: 900, dur: 0.16, vol: 0.2 }); sound.glide(190 - i * 40, 90, { dur: 0.18, type: 'square', vol: 0.05 }) }]), chord(sound, 10.8, [43, 55, 59, 62, 67], { dur: 1 }),
        [PLOP, () => { sound.glide(300, 90, { dur: 0.25, vol: 0.15 }); sound.hiss({ from: 1500, to: 300, dur: 0.5, vol: 0.2 }); sparks.burst(pailTop, { n: 40, colors: ['#ffffff', '#c5e8ee', '#7fc0d6'], up: 1.5, speed: 0.4, size: 0.02, gravity: 5 }) }], [LAND, () => { sound.note(64, { voice: 'wood', dur: 0.1, vol: 0.22 }); sound.note(52, { voice: 'bell', dur: 0.3, vol: 0.08 }) }], [LAND + 0.4, () => sound.glide(95, 190, { dur: 0.8, type: 'sawtooth', vol: 0.04 })], ...table.map((_, i): Cue => [LAND + 0.62 + i * 0.16, () => sound.glide(500 + i * 90, 260 + i * 60, { dur: 0.1, vol: 0.09 })]),
        ...table.map((_, i): Cue => [OFF + i * 0.12, () => sound.note(90 - i * 2, { voice: 'wood', dur: 0.05, vol: 0.13 })]), ...beat(BITE, 0.3, 4, () => { sound.hiss({ from: 2600, to: 900, dur: 0.09, vol: 0.13 }); sound.note(79, { voice: 'wood', dur: 0.03, vol: 0.07 }) }),
        [LEAN + 0.5, () => { sound.glide(90, 230, { dur: 1.2, type: 'sawtooth', vol: 0.05 }); sound.glide(300, 480, { dur: 0.6, type: 'triangle', vol: 0.07 }) }], [LEAN + 1.4, () => sound.tune('74:.5 79:.5 83:.5 86:2', { bpm: 210, voice: 'brass', vol: 0.07 })], chord(sound, LEAN + 1.4, [43, 55, 59, 62, 67, 71], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: 0, pitch: 20, near: 0.066, target: aim(0.08, 0.25, 0.12) }, { at: OPEN, turn: 0, pitch: 21, near: 0.068, target: aim(0.08, 0.27, 0.12) }, { at: OPEN + 1.1, turn: -6, pitch: 32, near: 0.3, target: [8, 0.5, -0.6] }, { at: SECOND, turn: -4, pitch: 34, near: 0.36, target: [7.4, 0.4, 0.4] }, { at: 6.2, turn: 0, pitch: 43, near: 0.5, target: ALL }, { at: 10.8, turn: 0, pitch: 43, near: 0.5, target: ALL },
        { at: PLOP + 0.1, turn: 0, pitch: 22, near: 0.1, target: aim(0.2, 0.3, 0.1) }, { at: BITE - 0.4, turn: 0, pitch: 20, near: 0.066, target: aim(0.08, 0.25, 0.12) }, { at: LEAN, turn: 0, pitch: 21, near: 0.068, target: aim(0.08, 0.27, 0.12) }, { at: LEAN + 1.4, turn: -2, pitch: 36, near: 0.36, target: [8, 0.3, 2] }, { at: LEAN + 2.5, turn: 0, pitch: 42, near: 0.5, target: ALL }, { at: END, turn: 0, pitch: 42, near: 0.505, target: ALL },
      ],
      light: (t) => ({ night: 0.16 * hold(t, 0, 1, END - 1, END), sky: ['#5f7fb8', '#ffc58a'], sun: '#ffb765', much: 0.85 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        clock.value = t; const K = 0.62
        for (const n of tins) {
          const { i, o, lie, hole } = n, flying = t > n.fire && t < (i ? LAND : PLOP), d = t < n.from ? -1 : pace(t, n.from, n.to, 0.05) * n.line.long, big = lerp(K, 1.25, hold(t, n.fire + 0.1, n.fire + 0.5, (i ? LAND : PLOP) - 0.7, (i ? LAND : PLOP) - 0.1))
          where(n, t, p); o.position.copy(p); where(n, t + 0.03, w); w.sub(p); o.scale.setScalar(big); hole.visible = t > n.fire - 0.05; n.swell(t < n.fire ? 0.45 + 0.55 * ramp(t, 0, n.fire) : 0.1); o.visible = i === 1 || t < PLOP + 0.05
          const tremble = (i ? hold(t, SECOND - 1.1, SECOND - 0.9, SECOND, SECOND + 0.01) : hold(t, 0, 0.4, OPEN, OPEN + 0.01)) * 0.05
          if (flying && w.lengthSq() > 1e-8) { steer(q, w, Math.abs(w.y) > 0.95 * w.length() ? V(0, 0, 1) : UP); o.quaternion.copy(q); lie.rotation.set(0, 0, (Math.PI / 2) * (i ? 1 - ramp(t, LAND - 0.4, LAND) : 1)); if (i && t > LAND - 0.4) o.quaternion.slerp(new T.Quaternion(), ramp(t, LAND - 0.4, LAND)) } else { o.quaternion.setFromAxisAngle(UP, 0.4); lie.rotation.set(tremble * Math.sin(t * 61), 0, tremble * Math.sin(t * 53) + 0.25 * boing(t, LAND, 22, 6) * i) }
          // What it leaves behind, and what is still coming out.
          n.specks.forEach((s, k) => { const age = d - s.at, r = pop(part(age, 0, 1.1)) * (0.05 + 0.024 * dice(k, 5)) * name.size; name.put(s.x + 0.05 * (dice(k, 1) - 0.5), s.y + 0.05 * (dice(k, 2) - 0.5), 0.05 * (dice(k, 3) - 0.5), p); p.y += 0.012 * Math.sin(t * 1.6 + s.x * 2 + k); clouds[i].put(k, p, q.setFromAxisAngle(UP, k * 1.7), age > 0 ? r : 0) })
          D.forEach((c, k) => clouds[i].put(n.specks.length + k, c, q.identity(), i ? 0 : pop(part(t, DOTS[1 - k], DOTS[1 - k] + 0.35)) * 0.105 * name.size)); clouds[i].send()
          for (let k = 0; k < JET; k++) { const age = (t * 2 + k / JET) % 1, back = t - age * 0.42; if (back < n.fire || back > n.to || !flying) { jets[i].put(k, p, q, 0); continue } where(n, back, p); p.x += 0.32 * age * (dice(k, 1) - 0.5); p.y += 0.32 * age * (dice(k, 2) - 0.5); p.z += 0.2 * age * (dice(k, 3) - 0.5); jets[i].put(k, p, q.identity(), (0.03 + 0.085 * age) * (1 - part(age, 0.7, 1))) } jets[i].send()
        }

        // ---------- the gull that flew through it ----------
        const at0 = name.put(4.2, 0.5, 0.8), hit = name.put(1.4, -0.1, 0.35), sea = name.put(1.5, -1.6).setY(0.03), k1 = part(t, GULL - 1.3, GULL + 0.45), k2 = part(t, GULL + 0.45, GULL + 1.55)
        gull.visible = t > GULL - 1.3; if (k2 <= 0) { gull.position.lerpVectors(at0, hit, k1); gull.rotation.set(0, Math.PI + 0.24, 0) } else { gull.position.lerpVectors(hit, sea, k2 * k2); gull.rotation.set(Math.PI * ramp(k2, 0, 0.3), Math.PI + 0.24, 0.1); if (k2 >= 1) gull.position.y += 0.01 * Math.sin(t * 3) }
        gull.flap(k2 > 0 ? 1.2 : t * 9)

        // ---------- everybody at the table ----------
        const duck = hold(t, OPEN - 0.02, OPEN + 0.08, OPEN + 0.9, OPEN + 1.3) + hold(t, SECOND - 0.02, SECOND + 0.08, SECOND + 0.7, SECOND + 1.1)
        table.forEach(({ g: f, arms, peg, bread, fish, x, i }) => {
          const on = PEGS + i * 0.3, off = OFF + i * 0.12, pull = hold(t, on - 0.25, on - 0.05, on + 0.1, on + 0.35) + hold(t, off - 0.2, off, off + 0.12, off + 0.35), work = i === 2 ? hold(t, 1.4, 1.65, OPEN + 0.05, OPEN + 0.25) : 0, eat = hold(t, BITE - 0.5, BITE - 0.1, END - 0.3, END), chew = Math.abs(Math.sin((t - BITE) * 10.4)) * hold(t, BITE, BITE + 0.05, BITE + 1.2, BITE + 1.3), awe = hold(t, OPEN + 1.2, OPEN + 1.6, 11, 12)
          f.position.copy(here(x, 0.1 - 0.09 * duck + 0.012 * chew, -0.15 - 0.02 * duck)); f.rotation.set(0.12 * work - 0.35 * duck - 0.12 * awe, (YAW * Math.PI) / 360 + 0.4 * Math.sin(t * 1.1 + i) * awe, 0)
          peg.visible = t > on && t < off; peg.scale.setScalar(Math.max(0.01, 1.3 * pop(part(t, on, on + 0.15))))
          arms.forEach((a, k) => a.rotation.set(lerp(lerp(-0.75 - 0.42 * (k ? work : 0) - 0.9 * duck, -2.05, k ? pull * (i === 2 && t < OPEN ? 0 : 1) : i === 2 && t < OPEN ? pull : 0), -1.75, eat), 0, (k ? -1 : 1) * 0.42 * Math.max(eat, k ? pull : 0)))
          f.updateMatrix(); const up = V(0, 0.385, 0.17).applyMatrix4(f.matrix), low = here(x, TY + 0.003, 0.02); bread.position.lerpVectors(low, up, eat); bread.rotation.x = 0.35 * eat; bread.scale.setScalar(1 - 0.25 * part(t, BITE, BITE + 1.2))
          const go = part(t, LAND + 0.2 + i * 0.16, LAND + 0.62 + i * 0.16), rest = bread.position.clone().add(V(0, 0.02, 0)); fish.visible = go > 0 && t < BITE + 1.25; fish.position.lerpVectors(V(seat[1].x, seat[1].y + 0.04, seat[1].z), rest, go); fish.position.y += 0.26 * hop(go, 0, 1); fish.rotation.set(0, 0.4, go < 1 ? go * Math.PI * 2 : 0); fish.scale.setScalar(1 - 0.35 * part(t, BITE, BITE + 1.2))
        }); opener.visible = t < 11
        const run = ramp(t, 1.2, 2.1), show = hold(t, 1.2, 1.6, 2.6, 3.2); aunt.g.position.copy(here(lerp(0.74, 0.52, run), 0.03 * Math.abs(Math.sin(t * 13)) * hold(t, 1.1, 1.2, 2, 2.1) - 0.05 * duck, 0.24)); aunt.g.rotation.y = lerp(-0.7, 0.1, ramp(t, 10.6, 11.2))
        aunt.arms.forEach((a, k) => (a.rotation.x = -0.9 - (k ? 0 : 1.6 * show) - 0.9 * hold(t, PLOP + 0.1, PLOP + 0.3, PLOP + 1, PLOP + 1.4))); pail.position.copy(here(BUCKET.x, 0.03 * hop(t, PLOP, PLOP + 0.25), BUCKET.z)); pail.rotation.z = 0.1 * boing(t, PLOP, 24, 5)
      },
    }
  },
})
