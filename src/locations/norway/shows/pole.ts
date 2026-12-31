import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, mould } from '@/engine/stagecraft'
import { cast, type Who } from '../cast'
import { jutul } from '../innlandet/models'
import { banner, clear, drums, isTall, land, score, views } from '../stage'

export const title = 'Everybody pull'

const TALL = 9.4, UP = V(0, 1, 0)
/** Who pulls on which rope. The last one on each has the most weight. */
const TEAMS: { to: [number, number]; who: Who[] }[] = [
  { to: [-18.3, 12.6], who: ['agder', 'rogaland', 'telemark', 'vestfold', 'ostfold'] },
  { to: [-19.1, 8.4], who: ['vestland', 'buskerud', 'oslo', 'more-romsdal', 'innlandet'] },
  { to: [-14.6, 3.1], who: ['trondelag', 'nordland', 'troms', 'finnmark', 'svalbard'] },
]

export default defineFinale({
  text: 'In Norway the flag goes up at eight in the morning, and at nine in winter. It comes down at sunset, but never later than nine in the evening: in the north the summer sun does not set for weeks. And it must not touch the ground. Nothing is said about what holds the pole.',
  source: 'https://en.wikipedia.org/wiki/Flag_of_Norway',

  // Before dawn. An elk from Innlandet scratches its back on the biggest spruce there is. Everybody carries it up the highest mountain, all the counties pull, a troll holds the foot, and at eight o'clock a child hoists the flag. Then the sun gets to the troll, and nobody has to hold anything any more.
  show(stage) {
    const { kit, root, sound, sparks, works } = stage, tall = isTall(), { floor } = land(), CRACK = 2.1, LAND = 3.3, LIFT = 4.0, THERE = 6.3, H1 = 7.3, H2 = 8.7, H3 = 10.4, STAND = 11.0, FLY = 12.6, OPEN = 14.1, SUN = 15.8, END = 22.4
    clear(stage, (x, z) => (Math.hypot(x + 13.6, z - 7.9) < 2.2) || Math.hypot(x + 9, z - 9.6) < 1.5 || Math.hypot(x + 12.9, z - 10.6) < 1.7)
    const FOOT = V(-13.6, floor(-13.6, 7.9) - 0.02, 7.9), TREE = V(-9.3, floor(-9.3, 9.9), 9.9)

    // ---------- a spruce that turns out to be a flagpole ----------
    const trunk = kit.live(root), bark = kit.live(trunk), bare = kit.live(trunk)
    kit.disk(bark, '#6b4a35', 0.17, TALL * 0.3, 0, 0, 0, 0.13, 10); for (let i = 0; i < 9; i++) kit.cone(bark, i % 2 ? '#2f6b4a' : '#2a6044', 1.35 - i * 0.135, 1.7 - i * 0.07, 0, 1.75 + i * 0.8, 0, 11)
    kit.disk(bare, '#fbf8f0', 0.12, TALL, 0, 0, 0, 0.065, 14); kit.ball(bare, '#e2b04a', 0.17, 0, TALL + 0.1, 0)
    const moose = cast(kit, root, 'innlandet')[0], teams = TEAMS.map(({ to, who }) => ({ to: V(to[0], floor(to[0], to[1]), to[1]), crew: cast(kit, root, ...who) })), child = cast(kit, root, 'akershus')[0]
    const rope = crowd(root, new T.CylinderGeometry(0.02, 0.02, 1, 6).translate(0, 0.5, 0), 4, new T.MeshStandardMaterial({ color: '#d9b878', roughness: 1 }))
    // More hands: a crowd behind every team.
    const EXTRA = 150, body = mould((g) => { kit.cone(g, '#ffffff', 0.12, 0.36, 0, 0, 0, 7) }), head = mould((g) => { kit.mesh(g, new T.IcosahedronGeometry(0.085, 1), '#f0c09a', 0, 0.38, 0); kit.mesh(g, new T.IcosahedronGeometry(0.09, 1), '#7a4a2a', -0.02, 0.4, 0) }), bodies = crowd(root, body, EXTRA), heads = crowd(root, head, EXTRA); for (let i = 0; i < EXTRA; i++) bodies.tint(i, ['#c23a2c', '#23365c', '#f2c531', '#3f8f6b', '#e8e2d2', '#8a4a7a'][Math.floor(dice(i, 2) * 6)])
    // The one who holds the foot, alive and in stone.
    const holder = kit.live(root), alive = jutul(kit, holder, { size: 1.5 }), stone = jutul(kit, holder, { size: 1.5, coat: '#8d9095', beard: '#b9bcc0' }); const grey = new T.MeshStandardMaterial({ color: '#9396a0', roughness: 1 }); stone.g.traverse((o) => { if (o instanceof T.Mesh) o.material = grey })
    const cloth = banner(root, 6.6), knob = V(), tip = V(), q = new T.Quaternion(), d = V(), p = V(), a = V(), e = new T.Euler(), WAY = V(1, 0, 0.18).normalize(), FELL = V(-1, 0, -0.42).normalize(), axis = V(), sun = kit.live(root); kit.ball(sun, kit.lit('#ffdf9a'), 1.6); kit.halo(sun, '#ffb45e', 15, 0, 0, 0, { always: true, strength: 0.7 })

    /** How upright the pole is: three heaves, and a moment that nobody talks about afterwards. */
    const angle = (t: number) => 0.16 + 0.42 * ramp(t, H1, H1 + 0.5) + 0.5 * ramp(t, H2, H2 + 0.5) - 0.28 * ramp(t, H2 + 0.75, H2 + 1.15) + (Math.PI / 2 - 0.8) * ramp(t, H3, STAND) + 0.05 * boing(t, STAND, 11, 2.5)
    const pull = (t: number) => Math.max(...[H1, H2, H3].map((h) => hold(t, h - 0.35, h + 0.05, h + 0.45, h + 0.7))), slip = (t: number) => hold(t, H2 + 0.72, H2 + 0.95, H2 + 1.2, H2 + 1.5)
    const heave = (at: number, n: number): Cue[] => [[at - 0.55, () => { sound.note(50 + n, { voice: 'brass', dur: 0.5, vol: 0.09 }); sound.note(43 + n, { voice: 'brass', dur: 0.5, vol: 0.09 }) }], [at, () => { [31, 43 + n, 50 + n, 55 + n, 59 + n].forEach((m) => sound.note(m, { voice: 'brass', dur: 0.5, vol: 0.085 })); sound.note(29, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.glide(70, 120, { dur: 0.5, type: 'sawtooth', vol: 0.05 }) }]]
    const wide: [number, number, number] = [-12.6, 4.7, 8.2], low: [number, number, number] = [FOOT.x, FOOT.y + 0.75, FOOT.z + 0.2]
    return {
      seconds: END,
      cues: [
        ...[0.5, 0.95, 1.4].map((s, i): Cue => [s, () => sound.hiss({ from: 700 + i * 200, to: 400, dur: 0.3, vol: 0.12 })]), [CRACK, () => { sound.hiss({ from: 3000, to: 300, dur: 0.25, vol: 0.28 }); sound.glide(300, 60, { dur: 1.2, type: 'sawtooth', vol: 0.06 }) }],
        [LAND, () => { sound.note(26, { voice: 'wood', dur: 0.8, vol: 0.4 }); sound.hiss({ from: 900, to: 90, dur: 0.7, vol: 0.28 }); for (let i = 0; i < 6; i++) sparks.burst(TREE.clone().addScaledVector(FELL, 1 + i * 1.3).setY(1.4), { n: 30, colors: ['#2f6b4a', '#2a6044', '#6b4a35', '#3f8058'], up: 2, speed: 1.8, size: 0.09, spread: 0.5 }) }],
        ...score(stage, LIFT, 150, 4, [{ voice: 'wood', vol: 0.18, bars: ['43:1 50:1 43:1 50:1', '43:1 50:1 43:1 38:.6'] }, { voice: 'brass', vol: 0.05, bars: ['67:.5 69:.5 71:.5 72:.5 74:1 71:1', '76:.5 74:.5 72:.5 71:.5 69:1'] }]), ...drums(stage, LIFT, 0.2, 'xoxoxoxoxoxo', 0.1),
        ...heave(H1, 0), ...heave(H2, 2), [H2 + 0.75, () => { sound.glide(500, 180, { dur: 0.45, vol: 0.1 }); sound.note(61, { voice: 'brass', dur: 0.5, vol: 0.06 }); sound.note(60, { voice: 'brass', dur: 0.5, vol: 0.06 }) }], ...heave(H3, 5),
        [STAND, () => { sound.note(24, { voice: 'wood', dur: 1, vol: 0.45 }); sound.hiss({ from: 400, to: 60, dur: 0.5, vol: 0.25 }); sparks.burst(FOOT, { n: 40, colors: ['#b9bcc0', '#8d9095', '#f4f8fa'], up: 1.5, speed: 2, size: 0.07 }) }],
        // Eight o'clock.
        ...Array.from({ length: 8 }, (_, i): Cue => [STAND + 0.35 + i * 0.165, () => sound.note(79, { voice: 'bell', dur: 0.5, vol: 0.08 })]), ...Array.from({ length: 9 }, (_, i): Cue => [FLY + i * 0.15, () => sound.note(55 + [0, 2, 4, 5, 7, 9, 11, 12, 14][i], { voice: 'organ', dur: 0.4, vol: 0.07 })]),
        [OPEN, () => { sound.hiss({ from: 500, to: 2400, dur: 0.5, vol: 0.28 }); [36, 48, 55, 60, 64, 67, 72, 76].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.9, vol: 0.06 })) }], ...score(stage, OPEN + 1.05, 132, 4, [{ voice: 'brass', vol: 0.06, bars: ['72:1.5 74:.5 76:1 72:.4'] }]),
        [SUN, () => { sound.glide(700, 200, { dur: 0.5, vol: 0.08 }) }], [SUN + 0.55, () => { sound.hiss({ from: 900, to: 90, dur: 0.4, vol: 0.25 }); sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.35 }); sparks.burst(FOOT.clone().setY(FOOT.y + 0.9), { n: 40, colors: ['#b9bcc0', '#8d9095', '#dcdcd8'], up: 1.2, speed: 1.2, size: 0.05, spread: 0.5 }) }], [SUN + 1.1, () => sound.tune('67:.5 r:.5 60:1', { bpm: 200, voice: 'wood', vol: 0.15 })],
        ...score(stage, SUN + 2, 132, 4, [{ voice: 'brass', vol: 0.065, bars: ['79:1.5 77:.5 76:1 74:1', '72:3'] }, { voice: 'organ', vol: 0.06, bars: ['48:2|55:2|64:2 50:2|55:2|65:2', '48:3|55:3|64:3|72:3'] }]), chord(sound, SUN + 3.85, [36, 48, 60, 67, 72, 76], { dur: 1.3, voice: 'organ', vol: 0.05 }),
        [OPEN + 0.1, () => { for (let i = 0; i < 5; i++) works.burst(V([-21, -17.5, -4, -1, -19][i], 6.5 + 2.5 * dice(i), 3), { n: 90, r: 2.2, colors: ['#ff5a5a', '#ffffff', '#6f9cff'], delay: i * 0.12 }) }],
      ],
      shots: views(tall, [
        { at: 0, yaw: 20, pitch: 14, near: 0.12, high: 0.083, target: [TREE.x + 0.1, TREE.y + 0.7, TREE.z] }, { at: CRACK - 0.3, yaw: 18, pitch: 14, near: 0.13, high: 0.088, target: [TREE.x, TREE.y + 0.9, TREE.z] },
        { at: LAND, yaw: 14, pitch: 26, near: 0.34, high: 0.254, target: [-12, 1.6, 8.6] }, { at: THERE, yaw: 8, pitch: 26, near: 0.3, high: 0.245, target: [-13, 1.8, 8.4] }, { at: H1 + 0.4, yaw: 22, pitch: 22, near: 0.3, high: 0.269, target: [-13.8, 2.4, 8.4] }, { at: H2 + 1.1, yaw: -6, pitch: 20, near: 0.32, high: 0.284, target: [-14, 2.9, 8.4] },
        { at: STAND, yaw: 6, pitch: 16, near: 0.38, high: 0.343, target: [-13.4, 4, 8.2] }, { at: OPEN + 0.2, yaw: 8, pitch: 12, near: 0.42, high: 0.383, target: wide }, { at: SUN - 0.6, yaw: 8, pitch: 12, near: 0.42, high: 0.383, target: wide },
        { at: SUN + 0.35, yaw: 10, pitch: 12, near: 0.085, high: 0.059, target: low }, { at: SUN + 1.5, yaw: 10, pitch: 12, near: 0.08, high: 0.056, target: low }, { at: SUN + 3, yaw: 6, pitch: 15, near: 0.46, high: 0.411, target: wide }, { at: END, yaw: 4, pitch: 16, near: 0.5, high: 0.44, target: [-12, 4.4, 7.6] },
      ]),
      light: (t) => { const day = 0.35 + 0.3 * ramp(t, STAND, OPEN) + 0.35 * ramp(t, SUN - 0.3, SUN + 1); return { night: 1 - day, ...SUNRISE, much: 0.9 * hold(t, 0, 0.5, SUN + 0.8, END) } },
      play(t) {
        const off = t > END - 0.04
        // ---------- the pole ----------
        const fall = part(t, CRACK, LAND) ** 2, carry = smooth(part(t, LIFT, THERE)), bareNow = t >= LAND
        bark.visible = !bareNow; bare.visible = bareNow
        if (t < LIFT) { d.copy(UP).applyAxisAngle(axis.crossVectors(UP, FELL).normalize(), fall * 1.46 - 0.03 * boing(t, LAND, 16, 4)); trunk.position.copy(TREE); trunk.quaternion.setFromUnitVectors(UP, d) }
        else {
          // It is turned round on the way: the thick end goes to the top of the mountain, the thin one points east.
          const th = lerp(Math.atan2(FELL.z, FELL.x) + TAU, Math.atan2(WAY.z, WAY.x) + 0, carry), s = angle(t); d.set(Math.cos(th) * Math.cos(s), Math.sin(s), Math.sin(th) * Math.cos(s))
          trunk.position.lerpVectors(TREE, FOOT, carry); trunk.position.y += 0.75 * hold(t, LIFT, LIFT + 0.3, THERE - 0.2, THERE + 0.2) + Math.sin(Math.PI * carry) * 0.7 + 0.03 * Math.sin(t * 16) * hold(t, LIFT, LIFT + 0.3, THERE - 0.3, THERE); trunk.quaternion.setFromUnitVectors(UP, d)
        }
        trunk.visible = !off; trunk.updateMatrix(); knob.set(0, TALL * 0.93, 0).applyMatrix4(trunk.matrix); tip.set(0, TALL, 0).applyMatrix4(trunk.matrix)
        // It only had an itch.
        const itch = t < CRACK ? Math.sin(t * 13) * hold(t, 0.35, 0.5, CRACK - 0.2, CRACK) : 0, scared = ramp(t, CRACK, CRACK + 0.3); moose.g.visible = t < LIFT; moose.g.position.set(TREE.x + 0.05 * itch + 0.6 * scared, 0, TREE.z + 0.5 + 0.5 * scared); moose.g.position.y = floor(moose.g.position.x, moose.g.position.z) + 0.05 * Math.abs(itch) + 0.2 * hop(t, CRACK, CRACK + 0.35); moose.g.rotation.set(0.1 * itch, -0.25 - 0.9 * scared, 0); moose.g.scale.setScalar(1.5); moose.go(t * 9, 0.15); if (t < CRACK) trunk.rotation.z += 0.012 * itch

        // ---------- everybody ----------
        const work = pull(t), oops = slip(t), done = ramp(t, STAND + 0.2, STAND + 0.7), cheer = (k: number) => Math.max(hop(t, STAND + 0.2 + k * 0.1, STAND + 0.65 + k * 0.1), hop(t, OPEN + 0.1 + k * 0.1, OPEN + 0.6 + k * 0.1), hop(t, OPEN + 0.8 + k * 0.1, OPEN + 1.2 + k * 0.1), hop(t, SUN + 2.4 + k * 0.2, SUN + 2.9 + k * 0.2), hop(t, SUN + 3.2 + k * 0.2, SUN + 3.6 + k * 0.2))
        const drag = 0.55 * ramp(t, H1, H1 + 0.5) + 0.5 * ramp(t, H2, H2 + 0.5) - 0.4 * ramp(t, H2 + 0.75, H2 + 1.1) + 0.6 * ramp(t, H3, STAND)
        teams.forEach(({ to, crew }, m) => {
          a.subVectors(to, FOOT).setY(0).normalize()
          crew.forEach((c, j) => {
            const i = m * 5 + j, along = 0.7 + i * ((TALL - 1.2) / 14); p.set((i % 2 ? 0.22 : -0.22), along, 0).applyMatrix4(trunk.matrix); const cx = p.x, cz = p.z + (i % 2 ? 0.14 : -0.14), home = V(to.x - a.x * (0.9 * (4 - j) - 0.2), 0, to.z - a.z * (0.9 * (4 - j) - 0.2)); home.x += a.x * drag * 0.8; home.z += a.z * drag * 0.8
            const go = ramp(t, THERE + 0.1 + j * 0.05, THERE + 0.75), in1 = ramp(t, LAND + 0.2 + dice(i) * 0.3, LIFT - 0.05); c.g.position.set(lerp(cx, home.x, go), 0, lerp(cz, home.z, go)); c.g.position.x += (1 - in1) * (i % 2 ? 1.6 : -1.6) * 0.4; c.g.position.z += (1 - in1) * (i % 2 ? 1.9 : -1.9)
            c.g.position.y = floor(c.g.position.x, c.g.position.z) + 0.02 + 0.28 * cheer(dice(i, 4)) + 0.12 * oops * Math.abs(Math.sin(t * 20 + i)); c.g.visible = t > LAND - 0.1 && !off; c.g.scale.setScalar(1.25 * pop(part(t, LAND - 0.1, LAND + 0.25)))
            const face = Math.atan2(a.z, -a.x), carryWay = Math.atan2(d.z, -d.x), look = done; c.g.rotation.set(0, lerp(lerp(carryWay, face, go), -Math.PI / 2 + 0.3 * (dice(i, 7) - 0.5), look), (work * 0.55 - oops * 0.45) * (1 - done), 'YXZ'); c.go(t * (go < 1 ? 15 : 8) + i, go < 1 ? (t > LIFT || in1 < 1 ? 1 : 0.1) : 0.5 * work + 0.6 * oops + 0.12)
            if (c.armL && c.who !== 'nordland') c.armL.rotation.x = lerp(c.armL.rotation.x, -1.5 - 1.2 * done * cheer(dice(i, 4)), go)
          })
        })
        for (let i = 0; i < EXTRA; i++) {
          const m = i % 3, { to } = teams[m]; a.subVectors(to, FOOT).setY(0).normalize(); const back = 1.1 + 3.4 * dice(i, 3), s = (dice(i, 8) - 0.5) * 0.9, x = to.x - a.x * (back - drag * 0.8) - a.z * s, z = to.z - a.z * (back - drag * 0.8) + a.x * s, face = lerp(Math.atan2(a.z, -a.x), -Math.PI / 2, done), k = ramp(t, THERE - 0.6 + dice(i, 9) * 0.8, THERE + 0.5 + dice(i, 9) * 0.4)
          p.set(x, floor(x, z) + 0.25 * cheer(dice(i, 6)) + 0.03 * Math.abs(Math.sin(t * 9 + i)) * (1 - done) - (1 - k) * 0.6, z); q.setFromEuler(e.set(0, face, (work * 0.5 - oops * 0.4) * (1 - done), 'YXZ')); const size = off ? 0 : 0.85 * k; bodies.put(i, p, q, size); heads.put(i, p, q, size)
        } bodies.send(); heads.send()
        // ---------- the ropes ----------
        const tied = t > THERE + 0.5 && t < OPEN - 0.2 && !off; rope.mesh.visible = tied || (t > FLY && !off)
        teams.forEach(({ to }, m) => { a.subVectors(to, FOOT).setY(0).normalize(); p.set(to.x + a.x * drag * 0.8 + a.x * 0.3, 0, to.z + a.z * drag * 0.8 + a.z * 0.3); p.y = floor(p.x, p.z) + 0.42; axis.subVectors(p, knob); const long = axis.length() * ramp(t, THERE + 0.5, THERE + 0.9); q.setFromUnitVectors(UP, axis.normalize()); rope.put(m, knob, q, tied ? V(1, long, 1) : 0.0001) })
        child.g.position.set(FOOT.x + 0.75, 0, FOOT.z + 0.75); child.g.position.y = floor(child.g.position.x, child.g.position.z); child.g.rotation.y = lerp(2.3, -1.2, ramp(t, OPEN + 0.3, OPEN + 0.7)); child.g.scale.setScalar(1.15); child.g.visible = t > STAND + 0.1 && !off; child.go(t * 9, 0.3); const haul = t > FLY - 0.2 && t < OPEN ? 1 : 0; if (haul) { child.armL!.rotation.x = -2.2 + Math.sin(t * 20); child.armR!.rotation.x = -2.2 - Math.sin(t * 20) }
        p.copy(child.g.position); p.y += 0.35; axis.subVectors(tip, p); q.setFromUnitVectors(UP, axis.clone().normalize()); rope.put(3, p, q, haul ? V(0.6, axis.length(), 0.6) : 0.0001); rope.send()

        // ---------- the flag ----------
        const rise = part(t, FLY, OPEN - 0.1), open = pop(part(t, OPEN, OPEN + 0.45)); cloth.m.visible = t > FLY && !off; if (cloth.m.visible) { cloth.blow(t, 0.4 + 0.75 * open, Math.max(0.035, open)); cloth.m.position.set(tip.x + 0.08, lerp(FOOT.y + 3, tip.y - 2.6, smooth(rise)), tip.z); cloth.m.rotation.y = 0.12; cloth.m.scale.setScalar(1) }
        // ---------- the troll, who has not looked at the time ----------
        const hard = t > SUN + 0.55, glad = hold(t, STAND + 0.3, STAND + 0.6, SUN, SUN + 0.2), fear = ramp(t, SUN, SUN + 0.35); alive.g.visible = !hard; stone.g.visible = hard; holder.visible = t > THERE - 0.5 && !off; holder.scale.setScalar(Math.max(0.01, pop(part(t, THERE - 0.5, THERE)))); holder.position.set(FOOT.x - 0.05, floor(FOOT.x, FOOT.z + 0.55) - 0.05 + 0.03 * Math.abs(Math.sin(t * 8)) * glad * (hard ? 0 : 1), FOOT.z + 0.55); holder.rotation.set(0, (0.3 + 0.15 * Math.sin(t * 5) * glad), 0.04 * Math.sin(t * 19) * work + 0.1 * fear)
        // ---------- eight in the morning ----------
        const day = ramp(t, SUN - 0.9, SUN + 2.2); sun.visible = t > SUN - 0.9 && !off; sun.position.set(12, lerp(-9, 1.5, day), -36); sun.scale.setScalar(1)
      },
    }
  },
})
