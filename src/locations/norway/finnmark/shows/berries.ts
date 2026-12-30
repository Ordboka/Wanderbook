import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { NAME, along, clear, county, farFrom, lay, over, repaint, toss, towards } from '../stage'

export const title = 'I found them nowhere'
/** On the high plain itself, from the mountains in the west to Karasjok. Her secret place is above the F. */
const AT: [number, number] = [-10.25, 8.45], HOME: [number, number] = [-14.3, 5.75], STOP: [number, number] = [-5.35, 6.3], PAD: [number, number] = [-7.35, 6.2]

export default defineFinale({
  text: 'Nobody in Finnmark tells you where the cloudberries grow. One story is about an old woman who broke her leg while picking. She hobbled several kilometres away from the place before her friends were allowed to call the helicopter.',
  source: 'https://thebarentsobserver.com/en/arctic/2024/08/all-you-didnt-know-about-cloudberry-healthy-gold-arctic',

  // August: the whole county is green. She breaks her leg at the best place on the high plain, and hobbles away from it before anybody may help her. Only her bucket goes the other way, and tells everybody. There is one way left to hide so much orange, and the county has looked like that ever since.
  show(stage) {
    const { kit, root, sound, sparks } = stage; clear(stage, (p) => p.x > -17 && p.x < -4.4 && p.z > 5.5 && p.z < 10.2)
    const CRACK = 1.15, ROLL = 2.25, DONE = 9.0, CALL = 9.75, LAND = 11.4, OUT = 11.65, BANG = 13.35, SIT = 15.0, EAT = 15.7, WIDE = 16.6, END = 19.4
    const land = county(stage), floor = over(land.ground, 0.015, 0.1), name = onLand(stage, NAME, floor, { at: AT, wide: 11.9 }), S = name.strokes, line = pen(S, 0.12), put = name.put, size = name.size, near = farFrom(S, (x, y) => put(x, y))
    const trek = along(lay([HOME, [-13.2, 6.1], [-11.8, 6.3], [-10.2, 6.45], [-8.6, 6.5], [-7, 6.62], STOP], floor, 0)), on = (x: number, z: number) => V(x, floor(x, z), z)
    land.aside((x, z) => near(x, z) < 0.42 || Math.hypot(x - HOME[0], z - HOME[1]) < 1 || Math.hypot(x - PAD[0], z - PAD[1]) < 1.1 || Math.hypot(x - STOP[0], z - STOP[1]) < 0.8 || (x > -14.8 && x < -5 && Math.abs(z - 6.45) < 0.4) || (x > -10.2 && x < -5.4 && z > 6.5 && z < 7.6))

    // ---------- summer, until somebody has had enough of it ----------
    const u = { front: { value: 0 }, june: { value: 0 } }
    repaint(stage, land, 'finnmark berries', u, {
      head: 'uniform float front,june;', shape: 'if(home.w==1.)w.y-=1.4;',
      color: `float d=distance(w.xz,vec2(${STOP[0]},${STOP[1]}))+.35*sin(w.x*2.1+w.z*1.3)+.3*sin(w.z*3.7-w.x);float k=june*smoothstep(front-.5,front+.4,d);float top=max(c.r,max(c.g,c.b)),low=min(c.r,min(c.g,c.b)),rich=home.z==0.?smoothstep(.45,.7,(top-low)/top):(home.z==1.&&min(distance(c,vec3(.745,.392,.042)),min(distance(c,vec3(.694,.254,.027)),distance(c,vec3(.584,.434,.050))))<.03?1.:0.);
        float l=mix(.2,dot(c,vec3(.3,.6,.1)),.5);c=mix(c,l*vec3(.66,1.16,.30),k*rich);glow=vec3(.5,.22,.05)*june*smoothstep(1.3,0.,abs(front-d-.3))*step(.2,front)*(home.z==0.?.35:0.);`,
    })

    // ---------- cloudberries ----------
    const berry = mould((g) => { for (let i = 0; i < 6; i++) kit.ball(g, i % 2 ? '#ff8a1c' : '#ffa22e', 0.052, Math.cos(i * 1.05) * 0.05, 0.06, Math.sin(i * 1.05) * 0.05, 0.045); kit.ball(g, '#ffb03c', 0.055, 0, 0.1, 0, 0.045); for (let i = 0; i < 3; i++) kit.mesh(g, new T.CircleGeometry(0.075, 6).rotateX(-Math.PI / 2), '#4f7d34', Math.cos(i * 2.1 + 0.5) * 0.09, 0.022, Math.sin(i * 2.1 + 0.5) * 0.09) })
    const shine = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: '#ff8a1e', emissiveIntensity: 0.22 }), spots = S.flatMap((s, i) => { const n = Math.max(2, Math.round((s.long * size) / 0.1)); return Array.from({ length: n + 1 }, (_, k) => { const v = s.at(k / n), w = s.way(k / n), j = (dice(i, k) - 0.5) * 0.085; return { p: put(v.x - w.y * j, v.y + w.x * j).clone(), at: line.starts[i] + (k / n) * s.long, r: 0.78 + 0.4 * dice(k, i) } }) }), berries = crowd(root, berry, spots.length, shine), spill = crowd(root, new T.IcosahedronGeometry(0.045, 0), 40, new T.MeshStandardMaterial({ color: '#ff9a28', roughness: 0.6 }))
    const place = crowd(root, berry, 30, shine), home = on(...HOME), patch = Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, r = 0.27 + 0.085 * Math.sqrt(i); return on(home.x + Math.cos(a) * r, home.z + Math.sin(a) * r * 0.8) })

    // ---------- the picker ----------
    const BIG = 1.0, her = kit.person(root, 0, 0, 0, { coat: '#7d4f97', trousers: '#3a4660', hair: '#d9d5cc', size: BIG }); kit.lathe(her.g, '#4d6a86', [[0.135, 0], [0.1, 0.13], [0.08, 0.16]], 0, 0.06, 0, 12); kit.ball(her.head, '#e4573d', 0.098, 0, 0.085, -0.02, 0.085, 0.09); kit.ball(her.head, '#e4573d', 0.04, 0, -0.01, 0.055, 0.025, 0.03); for (const s of [-1, 1]) kit.ring(her.head, '#2b2430', 0.024, 0.006, s * 0.033, 0.07, 0.086)
    const splint = kit.live(her.legL); kit.box(splint, '#ffffff', 0.095, 0.15, 0.1, 0, -0.16, 0); for (const s of [-1, 1]) kit.rod(splint, '#c99a5c', [s * 0.055, 0, 0.02], [s * 0.055, -0.18, 0.02], 0.012); const crutch = kit.live(her.armL); kit.rod(crutch, '#e8e3d8', [-0.05, 0.12, 0.03], [-0.05, -0.36, 0.03], 0.017); kit.rod(crutch, '#e8e3d8', [-0.05, 0.12, -0.05], [-0.05, 0.12, 0.1], 0.018)
    const bucket = kit.live(root); kit.disk(bucket, '#eef1f2', 0.1, 0.18, 0, -0.09, 0, 0.13, 14); kit.disk(bucket, '#c4ccd0', 0.115, 0.01, 0, 0.085, 0, 0.115, 14); kit.ring(bucket, '#4f78c0', 0.13, 0.014, 0, 0.09, 0).rotation.x = Math.PI / 2; kit.ring(bucket, '#4f78c0', 0.113, 0.012, 0, -0.02, 0).rotation.x = Math.PI / 2; const heap = kit.live(bucket); for (let i = 0; i < 14; i++) kit.ball(heap, i % 2 ? '#ff9d2e' : '#ffb347', 0.042, Math.cos(i * 2.4) * 0.027 * Math.sqrt(i), 0.1, Math.sin(i * 2.4) * 0.027 * Math.sqrt(i), 0.04)
    const last = kit.live(root); kit.ball(last, '#ff9d2e', 0.035, 0, 0, 0); const stone = kit.live(root, home.x + 0.42, home.y, home.z + 0.16); kit.ball(stone, '#8d8a82', 0.11, 0, 0.02, 0, 0.08, 0.09)

    // ---------- the helicopter, and neighbours who only want to help ----------
    const heli = kit.live(root), RED = '#d8362e'; heli.scale.setScalar(0.62); kit.ball(heli, RED, 0.72, 0.1, 0, 0, 0.42, 0.42); kit.ball(heli, '#22384e', 0.5, 0.42, 0.06, 0, 0.3, 0.36); kit.box(heli, '#f4f4f1', 1.15, 0.09, 0.855, 0.05, -0.09, 0); kit.rod(heli, RED, [-0.4, 0.1, 0], [-1.7, 0.28, 0], 0.1); kit.box(heli, '#f4f4f1', 0.26, 0.42, 0.05, -1.68, 0.2, 0); kit.box(heli, '#33394a', 0.4, 0.16, 0.24, -0.05, 0.38, 0); kit.rod(heli, '#33394a', [-0.05, 0.4, 0], [-0.05, 0.68, 0], 0.035); for (const s of [-1, 1]) { kit.rod(heli, '#33394a', [-0.55, -0.56, s * 0.36], [0.65, -0.56, s * 0.36], 0.028); for (const x of [-0.3, 0.35]) kit.rod(heli, '#33394a', [x, -0.3, s * 0.22], [x, -0.56, s * 0.36], 0.02) } const blades = kit.live(heli, -0.05, 0.68, 0); for (let i = 0; i < 4; i++) { const b = kit.box(blades, '#2b2f3a', 1.3, 0.018, 0.09, Math.cos(i * Math.PI / 2) * 0.68, 0, -Math.sin(i * Math.PI / 2) * 0.68); b.rotation.y = i * Math.PI / 2 } const small = kit.live(heli, -1.7, 0.33, 0.06); kit.box(small, '#2b2f3a', 0.44, 0.04, 0.012, 0, -0.02, 0)
    const crew = [[-9.6, 7.0], [-8.15, 7.55], [-6.75, 7.2], [-5.95, 7.05]].map(([x, z], i) => { const p = kit.person(root, 0, 0, 0, { coat: ['#2f7fa8', '#e6dcc4', '#d8573c', '#e8452f'][i], hat: [undefined, '#2f5fa8', undefined, '#ffffff'][i], hair: ['#4a3226', '#d8b05a', '#9c5a34', '#3a2f2a'][i], size: 0.95 }), pail = kit.live(p.armR, 0.03, -0.17, 0); if (i < 3) { kit.disk(pail, ['#e2a32e', '#7fb0c8', '#c8d0d4'][i], 0.06, 0.12, 0, -0.17, 0, 0.08, 12); kit.ring(pail, '#6a727c', 0.075, 0.006, 0, -0.05, 0) } else kit.box(pail, '#ffffff', 0.17, 0.12, 0.06, 0, -0.14, 0); return { ...p, from: on(PAD[0] + 0.15 + i * 0.12, PAD[1] + 0.35), to: on(x, z), i } })

    let tinted = -1
    const hue = new T.Color(), tint = new T.Color(), p = V(), q = V(), turn = new T.Quaternion(), tilt = new T.Quaternion(), UP = V(0, 1, 0), far = (t: number) => pace(t, ROLL, DONE, 0.05) * line.long, START = V(...put(S[0].at(0).x, S[0].at(0).y).toArray()), e = S[S.length - 1].at(1), LAST = put(e.x, e.y).clone(), REST = on(STOP[0] + 0.42, STOP[1] + 0.16), SPILT = V(home.x + 0.2, home.y + 0.55, home.z + 0.1)
    const roll = (t: number, o = V()) => { if (t < ROLL) return toss(SPILT, START, part(t, CRACK + 0.15, ROLL), 0.75, o); if (t < DONE) { const v = line.at(far(t)); return put(v.x, v.y, v.z, o) } return toss(LAST, REST, part(t, DONE, DONE + 0.55), 0.35, o) }
    const start: [number, number, number] = [home.x + 0.1, home.y + 0.3, home.z], mid: [number, number, number] = [-10.25, 0.4, 7.9], stop: [number, number, number] = [-6.35, floor(...STOP) + 0.3, 6.65]
    const SNEAK = '50:1 53:.5 56:.5 57:1 r:1 56:.5 57:.5 56:.5 53:.5 50:1 r:1 48:1 51:.5 54:.5 55:1 r:1 54:.5 55:.5 54:.5 51:.5 50:1 r:1 50:1 53:.5 56:.5 57:.5 62:.5 60:.5 57:.5'
    return {
      seconds: END,
      cues: [
        ...[0.2, 0.62].map((d): Cue => [d, () => sound.note(84, { voice: 'wood', dur: 0.06, vol: 0.12 })]), [CRACK, () => { sound.note(71, { voice: 'wood', dur: 0.05, vol: 0.35 }); sound.hiss({ from: 3200, to: 900, dur: 0.09, vol: 0.25 }) }], [CRACK + 0.15, () => sound.glide(620, 330, { dur: 0.4, vol: 0.09, type: 'triangle' })], [ROLL, () => { sound.note(62, { voice: 'bell', dur: 0.4, vol: 0.12 }); sound.tune(SNEAK, { bpm: 208, voice: 'wood', vol: 0.22 }) }],
        ...beat(ROLL, 0.115, 58, (i) => sound.note([74, 77, 81, 80][i % 4] + (i % 3) * 5, { voice: 'glass', dur: 0.07, vol: 0.04 })), ...beat(ROLL + 0.3, 0.577, 12, (i) => sound.note(i % 2 ? 40 : 43, { voice: 'wood', dur: 0.08, vol: 0.15 })), ...[0, 0.13, 0.22].map((d, i): Cue => [DONE + 0.5 + d, () => sound.note(66 + i, { voice: 'bell', dur: 0.2, vol: 0.1 - i * 0.025 })]),
        [CALL - 0.1, () => sound.glide(420, 760, { dur: 0.35, vol: 0.09, type: 'triangle' })], ...beat(CALL, 0.11, 26, (i) => { const k = hold(CALL + i * 0.11, CALL, LAND - 0.2, LAND + 0.4, LAND + 1.3); sound.hiss({ from: 170, to: 95, dur: 0.1, vol: 0.02 + 0.22 * k }) }), [OUT + 0.35, () => sound.tune('69:.5 74:.5 78:.5 81:1', { bpm: 260, voice: 'glass', vol: 0.09 })],
        [BANG - 0.45, () => sound.glide(200, 420, { dur: 0.35, vol: 0.06 })], [BANG, () => { sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.42 }); sound.hiss({ from: 300, to: 3200, dur: 1.9, vol: 0.17 }); ['62', '66', '69', '74', '78', '81', '86'].forEach((n, i) => sound.note(+n, { voice: 'glass', dur: 1.2, vol: 0.065, delay: 0.12 + i * 0.13 })) }], [BANG + 1.0, () => sound.tune('65:.5 64:.5 63:.5 62:1.2', { bpm: 210, voice: 'brass', vol: 0.09 })],
        [EAT + 0.2, () => sound.hiss({ from: 1600, to: 700, dur: 0.12, vol: 0.12 })], [EAT + 0.45, () => sound.tune('74:.5 78:.5 81:1', { bpm: 250, voice: 'glass', vol: 0.08 })], chord(sound, WIDE + 0.9, [38, 50, 57, 62, 66, 69], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: 8, pitch: 25, near: 0.07, target: start }, { at: ROLL - 0.5, turn: 5, pitch: 28, near: 0.078, target: start }, ...follow((t) => roll(t).setY(0.5).lerp(V(...mid), 0.2 + 0.7 * ramp(t, 3.6, 7)), ROLL, 8.6, (t) => ({ turn: 0, pitch: lerp(32, 50, ramp(t, ROLL, 7)), near: lerp(0.11, 0.3, ramp(t, ROLL, 7)) }), 0.4),
        { at: DONE + 0.35, turn: 0, pitch: 50, near: 0.31, target: mid }, { at: LAND - 0.4, turn: 4, pitch: 24, near: 0.105, target: stop }, { at: BANG + 0.05, turn: 5, pitch: 24, near: 0.105, target: stop }, { at: BANG + 1.25, turn: 0, pitch: 40, near: 0.33, target: [-9, 0.4, 5.6] }, { at: SIT - 0.3, turn: 0, pitch: 40, near: 0.33, target: [-9, 0.4, 5.6] }, { at: EAT - 0.25, turn: 3, pitch: 21, near: 0.075, target: [STOP[0] - 0.35, stop[1], STOP[1] + 0.1] }, { at: WIDE + 0.1, turn: 3, pitch: 21, near: 0.075, target: [STOP[0] - 0.35, stop[1], STOP[1] + 0.1] }, { at: WIDE + 1.3, turn: 0, pitch: 46, near: 0.66, target: [-3.6, 0, 1.2] }, { at: END, turn: 0, pitch: 46, near: 0.68, target: [-3.4, 0, 1] },
      ],
      light: (t) => ({ night: 0, sky: t < BANG ? ['#5fa2d8', '#e8f2dc'] : ['#5b8fc4', '#ffd9a8'], sun: t < BANG ? '#fff6dc' : '#ffcf94', much: 0.6 * hold(t, 0, 0.6, BANG - 0.2, BANG) + 0.7 * hold(t, BANG, BANG + 1.4, END - 0.3, END + 0.3) }),
      play(t) {
        u.june.value = ramp(t, 0, 0.55); u.front.value = t < BANG ? -1 : 0.3 + 46 * part(t, BANG, BANG + 2.7) ** 1.25

        // The bucket, which has berries for the whole county in it.
        const d = t < ROLL ? -1 : far(t), wild = t > CRACK + 0.15 && t < DONE + 0.55, back = t >= DONE + 0.55, picked = ramp(t, SIT - 0.35, SIT - 0.1); roll(t, p); if (t < CRACK + 0.15) p.set(home.x + 0.26, home.y + 0.09, home.z + 0.16); roll(t + 0.03, q).sub(p).setY(0)
        bucket.position.copy(p); if (wild) { bucket.position.y += 0.12 + 0.05 * Math.abs(Math.sin(t * 9)); if (q.lengthSq() > 1e-7) turn.setFromUnitVectors(UP, V(q.z, 0, -q.x).normalize()); bucket.quaternion.setFromAxisAngle(V(q.z, 0, -q.x).normalize(), t * 13).multiply(turn) } else if (back) { bucket.position.y += lerp(0.12, 0.09, picked); bucket.position.lerp(q.set(STOP[0], floor(...STOP) + 0.09, STOP[1] - 0.02), picked); bucket.quaternion.setFromEuler(new T.Euler(0, 0.4, lerp(Math.PI / 2, Math.PI, picked))) } else bucket.quaternion.identity(); heap.visible = t < ROLL
        spots.forEach((s, i) => berries.put(i, s.p, tilt.setFromAxisAngle(UP, i), d > s.at - 0.02 ? s.r * pop(part(d, s.at - 0.02, s.at + 0.35)) * (1 - 0.5 * ramp(t, BANG + 0.3, BANG + 1.1)) : 0)); { const k = Math.round(ramp(t, BANG + 0.3, BANG + 1.3) * 20) / 20; if (k !== tinted) { tinted = k; spots.forEach((_, i) => berries.tint(i, hue.set('#ffffff').lerp(tint.set(['#cf7a4c', '#f0b878', '#d6cc52', '#ffffff'][i % 4]), k))); shine.emissiveIntensity = 0.22 * (1 - k) } } berries.send(); patch.forEach((s, i) => place.put(i, s, tilt.setFromAxisAngle(UP, i), (0.6 + 0.3 * dice(i)) * (1 - 0.4 * ramp(t, BANG + 0.4, BANG + 1.4)))); place.send()
        for (let i = 0; i < 40; i++) { const k = (t * 2.2 + i / 40) % 1, b = t - k * 0.4; if (!wild || b < ROLL - 0.7 || b > DONE) { spill.put(i, p, tilt, 0); continue } roll(b, q); q.x += (dice(i, 1) - 0.5) * 0.5 * k; q.z += (dice(i, 2) - 0.5) * 0.5 * k; q.y += 0.12 + 0.5 * hop(k, -0.1, 0.9); spill.put(i, q, tilt, 1 - 0.4 * k) } spill.send()

        // She: one crack, one look around, and away.
        const go = part(t, ROLL + 0.55, DONE + 0.4), limp = go > 0 && go < 1, dip = hold(t, 0.1, 0.35, 0.5, 0.75) + hold(t, 0.8, 0.95, CRACK, CRACK + 0.1), fall = hold(t, CRACK, CRACK + 0.2, ROLL + 0.05, ROLL + 0.45), sit = ramp(t, SIT - 0.1, SIT + 0.15), hit = ramp(t, BANG - 0.5, BANG - 0.15) * (1 - part(t, BANG - 0.07, BANG))
        trek.at(go, p); trek.at(go + 0.01, q); her.g.position.copy(p); her.g.position.y += (limp ? 0.05 * Math.abs(Math.sin(t * 7)) : 0) + 0.05 * hop(t, BANG, BANG + 0.22) + 0.02 * sit; her.g.rotation.set(0.6 * dip - 0.15 * hit, limp ? towards(p, q) + 0.25 : t < ROLL ? 0.75 : lerp(0.5, t > BANG + 0.3 ? 0.05 : -0.35, ramp(t, DONE + 0.4, DONE + 0.7)), 0.5 * fall + (limp ? 0.16 * Math.sin(t * 7) : 0), 'YXZ')
        splint.visible = t > ROLL + 0.3; crutch.visible = t > ROLL + 0.3; her.legL.rotation.x = -0.35 - 1.05 * sit - 0.6 * fall; her.legR.rotation.x = (limp ? 0.5 * Math.sin(t * 7) : 0) - 1.3 * sit; her.armL.rotation.x = -0.25 + (limp ? 0.25 * Math.sin(t * 7) : 0) - 1.9 * hit; her.armR.rotation.x = -1.1 * dip - 2.4 * hold(t, DONE + 0.65, DONE + 0.85, CALL + 0.7, CALL + 1) - 1.2 * fall - 2.0 * hold(t, EAT - 0.25, EAT + 0.1, EAT + 0.35, EAT + 0.6)
        her.head.rotation.y = 0.8 * Math.sin((t - CRACK) * 6.5) * hold(t, CRACK + 0.35, CRACK + 0.5, ROLL + 0.1, ROLL + 0.4) + 0.5 * Math.sin(t * 3) * hold(t, SIT, SIT + 0.2, EAT - 0.4, EAT - 0.2); her.head.rotation.x = 0.1 * Math.sin(t * 26) * hold(t, EAT + 0.25, EAT + 0.3, EAT + 0.8, EAT + 0.9)
        last.visible = t > EAT - 0.6 && t < EAT + 0.15; her.g.updateMatrix(); her.armR.updateMatrix(); last.position.set(0.03, -0.18, 0.03).applyMatrix4(her.armR.matrix).applyMatrix4(her.g.matrix)

        // Help, whether she wants it or not.
        const c = 1 - (1 - part(t, CALL, LAND)) ** 2, idle = ramp(t, LAND, LAND + 1.2), y = floor(...PAD) + 0.37; heli.visible = t > CALL; heli.position.set(PAD[0] + 12 * (1 - c), y + 4.2 * (1 - c) ** 0.7, PAD[1] - 8 * (1 - c)); heli.rotation.set(0, lerp(2.6, Math.PI + 0.12, ramp(c, 0.6, 1)), -0.22 * hold(c, 0, 0.1, 0.8, 1), 'YXZ'); blades.rotation.y = t * 30 - 8 * idle * (t - LAND) ; small.rotation.z = t * 40; if (t > LAND - 0.7 && t < LAND + 0.3 && Math.floor(t * 14) !== Math.floor((t - 0.017) * 14)) sparks.burst([PAD[0] + (dice(Math.floor(t * 14)) - 0.5) * 1.4, y - 0.3, PAD[1] + 0.4], { n: 3, colors: ['#8fae5a', '#6f8f45'], up: 0.6, speed: 1.6, size: 0.03, life: 0.6 })
        crew.forEach(({ g, from, to, i, walk, head, armL, armR }) => {
          const a = OUT + i * 0.14, k = part(t, a, a + 1.25), lost = t > BANG + 0.55; g.visible = t > a; p.lerpVectors(from, to, k); if (lost && i < 3) p.x += 0.3 * Math.sin((t - BANG - 0.55) * 1.7 + i * 2) * ramp(t, BANG + 0.6, BANG + 1.2); g.position.set(p.x, floor(p.x, p.z) + 0.22 * hop(t, a, a + 0.25) + 0.08 * hop(t, BANG - 0.02 + i * 0.03, BANG + 0.3 + i * 0.03), p.z); const run = k > 0 && k < 1; walk(t * 15 + i, run ? 0.7 : lost && i < 3 ? 0.25 : 0)
          g.rotation.y = run ? towards(from, to) : i === 3 ? 1.9 : 0.4 * (i - 1) + (lost ? 1.7 * Math.sin((t - BANG) * 2.2 + i * 2.1) * hold(t, BANG + 0.5, BANG + 0.8, 90, 91) : 0); if (!run && i < 3) { armL.rotation.x = lost ? -2.7 : -1.9 * ramp(t, a + 1.2, a + 1.4); armL.rotation.z = lost ? 0.5 : 0; armR.rotation.x = 0 } head.rotation.x = lost ? 0.3 : 0; head.rotation.y = lost ? 0.5 * Math.sin(t * 5 + i) : 0
        })
        stone.rotation.y = 0.1 * boing(t, CRACK, 20, 5)
      },
    }
  },
})
