import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { HOUSE, NAME, TREE, county, hand, hush, over, reachOf, repaint, step } from '../stage'
import { cottage } from '../models'

export const title = 'The houses cannot keep still'
// Hårgalåten, the way it is written down at https://sv.wikipedia.org/wiki/Hårgadansen: the first part, twice through.
const FIRST = '76:1 76:.75 77:.25 76:.75 74:.25 74:.75 72:.25 72:1 69:.75 72:.25 72:.75 71:.25 71:.75 64:.25 68:.75 71:.25', TUNE = `${FIRST} 69:.75 68:.25 69:.75 71:.25 72:.75 74:.25 ${FIRST} 69:1 69:2`, BPM = 158, BAR = 180 / BPM

export default defineFinale({
  text: 'In the village of Hårga, the story goes, a stranger played the fiddle so well that nobody could stop dancing. One girl had seen his hoof, but nobody listened. On the hill, some say, you can still see the ring they danced into the ground. The tune is still played.',
  source: 'https://sv.wikipedia.org/wiki/Hårgadansen',

  // The stranger walks through the county with his fiddle, and the red houses get up and dance after him, over the woods and the border, until they are the name. A man who had only gone out for milk has to find out which of them is his.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), floor = over(false); hush(stage)
    const PLAY = 1.1, LEAP = 2.55, ROW = 5.6, STOP = PLAY + BAR * 8, LOOK = STOP + 0.9, KNOCK = LOOK + 0.75, IN = KNOCK + 1.75, DARK = IN + 0.45, PLUCK = DARK + 1.35, END = PLUCK + 2.3, AT: [number, number] = [-4.75, 12.15], WIDE = 11.5, SMALL = 0.66
    const sheet = onLand(stage, NAME, floor, { at: AT, wide: WIDE }), S = sheet.size, UP = V(0, 1, 0)

    // ---------- who lives where, and where they are going ----------
    const towns = [[60.66, 17.2, 2.1], [61.73, 17.1, 1.2], [61.3, 17.06, 1.1], [60.61, 16.78, 0.9]].map(([a, b, r]) => [...land.at(a, b), r]), far = reachOf(sheet.strokes, (x, y) => sheet.put(x, y))
    const spots = dots(sheet.strokes, 0.262 / S).map((d) => { const p = sheet.put(d.x, d.y); return { p, turn: d.turn + Math.PI / 2, letter: d.letter } }), corner = sheet.put(sheet.wide / 2, -0.02), HERO = spots.reduce((a, s, i) => (s.p.distanceTo(corner) < spots[a].p.distanceTo(corner) ? i : a), 0); spots[HERO].turn = Math.PI / 2
    const START = V(0.55, 0, 1.15), folkOf = land.homes.filter((h) => far(h.x, h.z) > 0.6 && !towns.some(([x, z, r]) => Math.hypot(h.x - x, h.z - z) < r) && land.own(h.x, h.z)).sort((a, b) => Math.hypot(a.x - START.x, a.z - START.z) - Math.hypot(b.x - START.x, b.z - START.z)).slice(0, spots.length), mine = folkOf.find((h) => Math.hypot(h.x - START.x, h.z - START.z) > 0.5)!
    // Whoever lives further away has further to go, and the first letter comes first.
    const rest = folkOf.filter((h) => h !== mine), order = spots.map((_, i) => i).filter((i) => i !== HERO && i < spots.length), at = (x: number) => lerp(ROW, STOP - 0.35, part(x, AT[0] - WIDE / 2, AT[0] + WIDE / 2)), KIND = (i: number) => (i % 9 === 4 ? 2 : i % 7 === 3 ? 3 : i % 5 === 1 ? 1 : 0)
    const moves = order.map((i, n) => { const h = rest[(n * 37) % rest.length], twin = n >= rest.length, s = spots[i], come = at(s.p.x) + 0.25 * dice(i, 3), way = Math.hypot(h.x - s.p.x, h.z - s.p.z); return { h, s, i, come, go: Math.max(PLAY + 0.7 + 0.5 * dice(i, 4), come - 1.6 - way * 0.16) + (twin ? 0.35 : 0), jumps: Math.max(3, Math.round(way / 1.3)), kind: twin ? 3 : KIND(h.i) } }), HOME = { h: mine, s: spots[HERO], i: HERO, come: at(corner.x) + 0.3, go: LEAP, jumps: 11, kind: 0 }
    const turnTo = (a: number, b: number) => a + ((((b - a) % Math.PI) + Math.PI * 1.5) % Math.PI) - Math.PI / 2 // a house looks the same from behind
    /** Off with a jump at every beat, over the woods, and down on its spot. */
    const pose = ({ h, s, come, go, jumps, i }: Omit<typeof HOME, 'kind'>, t: number, p: T.Vector3, q: T.Quaternion, size: T.Vector3) => {
      const k = part(t, go, come), n = k * jumps, u = n - Math.floor(n), e = (Math.floor(n) + u * u * (3 - 2 * u)) / jumps, up = k > 0 && k < 1 ? Math.sin(u * Math.PI) : 0; p.set(lerp(h.x, s.p.x, e), 0, lerp(h.z, s.p.z, e)); p.y = Math.max(floor(p.x, p.z), lerp(h.y - 0.02, s.p.y, e) - 0.3) + up * 0.62
      const on = t > STOP ? 0 : hold(t, come, come + 0.1, STOP - 0.1, STOP), sway = Math.sin(((t - PLAY) / BAR) * TAU * 1.5 + i), pizz = t > PLUCK ? Math.sin(part(t, PLUCK + 0.02 * (i % 5), PLUCK + 0.32) * Math.PI) : 0
      const flat = 1 - 0.3 * (k > 0 && k < 1 ? Math.max(0, 1 - 5 * Math.min(u, 1 - u)) : 0) - 0.07 * on * Math.abs(sway); size.set(2 - flat, flat, 2 - flat).multiplyScalar(lerp(1, SMALL, e)); p.y += pizz * 0.22 + on * 0.05 * Math.abs(sway)
      const goal = i === HERO ? s.turn : turnTo(h.turn, s.turn); return q.setFromAxisAngle(UP, lerp(h.turn, goal, e)).multiply(tilt.setFromAxisAngle(ZED, 0.16 * on * sway + 0.3 * up * Math.sin(Math.floor(n) * 2.1 + i)))
    }, tilt = new T.Quaternion(), ZED = V(0, 0, 1)

    // ---------- the houses that can walk ----------
    const LOOKS = [['falu', 0.19, 1], ['falu', 0.3, 2], ['ochre', 0.19, 1], ['shed', 0.19, 1]] as const, shape = (k: number, lit: boolean) => mould((g) => { const [style, h, floors] = LOOKS[k]; cottage(kit, g, style, 0, 0, { d: 0.36, h, floors, i: 1 }); const all: T.Mesh[] = []; g.traverse((o) => { if (o instanceof T.Mesh) all.push(o) }); for (const m of all) if ((m.material instanceof T.MeshBasicMaterial) !== lit) m.removeFromParent() })
    const bright = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, color: new T.Color(1.7, 1.55, 1.35) }), glass = new T.MeshBasicMaterial({ vertexColors: true }), sets = LOOKS.map((_, k) => { const own = moves.filter((m) => m.kind === k); return { own, wall: crowd(root, shape(k, false), Math.max(1, own.length), bright), pane: crowd(root, shape(k, true), Math.max(1, own.length), glass) } }); for (const s of sets) s.wall.mesh.castShadow = true
    // Light that falls out of the windows onto the snow.
    const n = 64, data = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const k = Math.max(0, 1 - Math.hypot((i % n) - 31.5, Math.floor(i / n) - 31.5) / 31.5); data.set([255, 255, 255, 255 * k ** 1.6], i * 4) } const spot = new T.DataTexture(data, n, n); spot.magFilter = T.LinearFilter; spot.needsUpdate = true
    const pools = crowd(root, new T.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2), moves.length + 1, new T.MeshBasicMaterial({ map: spot, color: '#ff9a3a', transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false })), bare = crowd(root, new T.BoxGeometry(0.24, 0.02, 0.36), moves.length + 1, new T.MeshStandardMaterial({ color: '#4d413c', roughness: 1 }))
    const hut = kit.live(root); { const walls = new T.Mesh(shape(0, false), bright); walls.castShadow = true; walls.userData.keep = true; hut.add(walls) } const lamp = kit.live(hut); { const m = new T.Mesh(shape(0, true), glass); m.userData.keep = true; lamp.add(m) } const dusky = kit.live(hut); { const m = new T.Mesh(shape(0, true), new T.MeshStandardMaterial({ color: '#2b3858', roughness: 0.4 })); m.userData.keep = true; dusky.add(m) }

    // ---------- the stranger ----------
    const LANE = 13.42, path = new T.CatmullRomCurve3([START, V(-0.6, 0, 3.1), V(-2.6, 0, 5.2), V(-5, 0, 7.6), V(-7.3, 0, 9.3), V(-9.6, 0, 10.6), V(-10.9, 0, 11.7), V(-10.3, 0, 13), V(-9.2, 0, LANE), V(-5, 0, LANE), V(-1, 0, LANE), V(1.3, 0, LANE - 0.15), V(2.15, 0, 12.5)], false, 'centripetal'), long = path.getLength(), bend = 0.6, him = (t: number, out: T.Vector3) => path.getPointAt(t < ROW ? bend * ramp(t, LEAP + 0.2, ROW + 0.7) * 1.0 : Math.max(bend * ramp(t, LEAP + 0.2, ROW + 0.7), lerp(bend, 1, part(t, ROW + 0.6, STOP - 0.1))), out); void long
    const nick = kit.live(root), COAT = '#b02a36'; doll(kit, nick, COAT, { trousers: '#1d1a24', hair: '#17131a', skin: '#e0a080' }); const left = limb(kit, nick, COAT, -1, 0.16), right = limb(kit, nick, COAT, 1, 0.17)
    kit.disk(nick, '#1a1518', 0.045, 0.06, 0.045, -0.02, 0.01, 0.035, 10); for (const s of [-1, 1]) kit.ball(nick, kit.lit('#ff7a2a'), 0.018, s * 0.034, 0.437, 0.082); kit.cone(nick, '#17131a', 0.03, 0.07, 0, 0.385, 0.085, 6).rotation.x = Math.PI - 0.3; kit.tube(nick, '#3a1a20', [[0, 0.17, -0.08], [0.05, 0.05, -0.2], [0.16, 0.1, -0.24], [0.2, 0.2, -0.2]], 0.014)
    const hat = kit.live(nick, 0, 0.5, 0); kit.disk(hat, '#17131a', 0.105, 0.17, 0, 0, 0, 0.09); kit.disk(hat, '#17131a', 0.19, 0.02); kit.disk(hat, '#e0a63a', 0.108, 0.035, 0, 0.02, 0); kit.halo(nick, '#ff8a3a', 1.5, 0, 0.35, 0, { strength: 0.35, always: true })
    const fiddle = kit.live(nick, -0.07, 0.33, 0.1); kit.ball(fiddle, '#b8682e', 0.075, 0, 0, 0, 0.026, 0.05); kit.ball(fiddle, '#b8682e', 0.06, -0.075, 0, 0.035, 0.024, 0.042); kit.rod(fiddle, '#3a2218', [-0.05, 0.015, 0.025], [-0.24, 0.02, 0.12], 0.012); const bow = kit.live(right, 0.02, -0.19, 0); kit.rod(bow, '#e9dcc0', [0.05, 0, 0], [-0.3, 0.05, 0.03], 0.008)

    // ---------- the man who was out for milk ----------
    const man = hand(kit, root, 1, '#e9e4d6'); kit.lathe(man, '#e9e4d6', [[0, 0], [0.12, 0], [0.1, 0.17], [0, 0.2]], 0, 0.05, 0, 12); man.scale.setScalar(0.62); const pail = kit.live(man.r, 0.02, -0.2, 0.02); kit.disk(pail, '#aeb6c2', 0.045, 0.09, 0, -0.12, 0, 0.06, 12); kit.disk(pail, '#ffffff', 0.055, 0.004, 0, -0.035, 0, 0.055, 12)
    const door = V(Math.sin(mine.turn), 0, Math.cos(mine.turn)), OUT = V(mine.x, 0, mine.z).addScaledVector(door, 0.24), WELL = V(mine.x, 0, mine.z).addScaledVector(door, 0.62), goal = spots[HERO].p, below = spots.reduce((a, s, i) => (i !== HERO && s.letter === NAME.length - 1 && s.p.x > goal.x - 0.5 && s.p.z > goal.z + 0.2 && s.p.z < spots[a].p.z ? i : a), spots.findIndex((s) => s.letter === NAME.length - 1 && s.p.z > goal.z + 0.3 && s.p.x > goal.x - 0.6)), WRONG = V(spots[below].p.x + 0.25, 0, spots[below].p.z + 0.05), DOOR = V(goal.x + 0.24, 0, goal.z)

    // ---------- the county dances as he goes by ----------
    const c = county(stage), when = new Map([...moves].reverse().concat([HOME]).map((m) => [`${m.h.x},${m.h.z}`, m.go])), track = path.getSpacedPoints(120)
    c.aside(({ x, z, kind }) => (kind === HOUSE && when.has(`${x},${z}`) ? when.get(`${x},${z}`)! : far(x, z) < (kind === TREE ? 0.4 : 0.5) || track.some((p) => Math.hypot(p.x - x, p.z - z) < 0.2) || Math.hypot(x - WELL.x, z - WELL.z) < 0.3 || (kind === TREE && (Math.hypot(x - START.x, z - START.z) < 0.35 || (Math.abs(x - (START.x + mine.x) / 2) < 1 && z > Math.min(START.z, mine.z) - 0.1 && z < Math.max(START.z, mine.z) + 1.5))) || (kind === TREE && z > 12 && x < 3) || Math.hypot(x - DOOR.x, z - DOOR.z) < 0.6 || (kind === TREE && z > goal.z - 0.3 && x > -0.4 && x < 2.6) ? 0.3 : -1))
    const u = repaint(stage, c, 'gavleborg dance', { him: { value: new T.Vector2() }, wild: { value: 0 }, pulse: { value: 0 } }, { snap: true, head: 'uniform vec2 him;uniform float wild,pulse;', sway: 'float d=distance(home.xz,him),a=wild*exp(-d*d/16.)*sin(pulse+home.x*2.+home.z);float ca=cos(a*.32),sa=sin(a*.32);q=vec3(q.x*ca-q.y*sa,q.x*sa+q.y*ca+.12*abs(a),q.z);' })

    const p = V(), w = V(), q = new T.Quaternion(), size = V(), sizes = V(1, 1, 1)
    const three = (from: number, bars: number, vol: number): Cue[] => beat(from, BAR, bars, (i) => { const [a, b] = [[45, 57], [45, 60], [40, 56], [45, 57]][i % 4]; sound.note(a, { voice: 'organ', dur: BAR * 0.5, vol: 0.07 * vol }); for (const k of [1, 2]) sound.note(b, { voice: 'wood', dur: 0.12, vol: 0.09 * vol, delay: (BAR * k) / 3 }); sound.note(33, { voice: 'wood', dur: 0.12, vol: 0.2 * vol }) })
    const close = (o: T.Vector3, y: number): [number, number, number] => [o.x, floor(o.x, o.z) + y, o.z], wide = { turn: -8, pitch: 48, near: 0.37, target: [AT[0] + 0.5, 0.4, AT[1] - 1.3] as [number, number, number] }
    return {
      seconds: END,
      cues: [
        [0.15, () => { sound.glide(438, 440, { dur: 0.45, vol: 0.05, type: 'sawtooth' }); sound.glide(655, 660, { dur: 0.5, vol: 0.035, delay: 0.35, type: 'sawtooth' }) }], [PLAY, () => sound.tune(TUNE, { bpm: BPM, voice: 'brass', vol: 0.085 })], ...three(PLAY, 8, 1), [LEAP, () => { sound.glide(160, 420, { dur: 0.35, vol: 0.09 }); sparks.burst(V(mine.x, mine.y + 0.05, mine.z), { n: 16, colors: ['#ffffff', '#dbe6f6'], up: 0.9, speed: 0.8, size: 0.035 }) }],
        ...[...NAME].map((_, l): Cue => { const m = moves.filter((o) => o.s.letter === l), a = m[Math.floor(m.length / 2)]; return [a.come, () => { sound.note([33, 36, 40, 41, 45, 40, 36, 33, 45][l], { voice: 'wood', dur: 0.25, vol: 0.24 }); for (const o of m.filter((_, i) => i % 4 === 0)) sparks.burst(o.s.p.clone(), { n: 6, colors: ['#ffffff', '#c9d9f2'], up: 0.6, speed: 0.6, size: 0.035 }) }] }),
        [STOP + 0.02, () => { for (const d of [0, 0.05, 0.11]) sound.note(36, { voice: 'wood', dur: 0.2, vol: 0.2, delay: d }) }], ...beat(KNOCK, 0.14, 3, () => sound.note(62, { voice: 'wood', dur: 0.06, vol: 0.2 })), [KNOCK + 0.55, () => sound.tune('57:.5 53:1', { bpm: 220, voice: 'brass', vol: 0.06 })], [IN - 0.05, () => { sound.glide(240, 330, { dur: 0.25, vol: 0.05, type: 'sawtooth' }); sound.note(74, { voice: 'glass', dur: 0.4, vol: 0.09 }) }], [IN + 0.3, () => sound.note(43, { voice: 'wood', dur: 0.12, vol: 0.22 })], [DARK, () => sound.note(84, { voice: 'wood', dur: 0.04, vol: 0.14 })],
        [PLUCK, () => { sound.note(76, { voice: 'wood', dur: 0.2, vol: 0.2 }); sound.note(64, { voice: 'glass', dur: 0.5, vol: 0.1 }) }], [PLUCK + 0.33, () => { for (const d of [0, 0.03, 0.07]) sound.note(33, { voice: 'wood', dur: 0.25, vol: 0.24, delay: d }) }], [PLUCK + 0.6, () => sound.note(84, { voice: 'wood', dur: 0.04, vol: 0.14 })], chord(sound, PLUCK + 0.75, [45, 57, 60, 64, 69], { dur: 1.5 }),
      ],
      shots: [
        { at: 0, turn: -8, pitch: 24, near: 0.105, target: [(mine.x + START.x) / 2, mine.y + 0.25, (mine.z + START.z) / 2] }, { at: LEAP, turn: -6, pitch: 26, near: 0.115, target: [(mine.x + START.x) / 2, mine.y + 0.3, (mine.z + START.z) / 2] }, { at: ROW - 0.9, turn: -8, pitch: 40, near: 0.4, target: [-2.6, 0.4, 5.4] }, { at: ROW + 1.6, ...wide }, { at: STOP + 0.3, ...wide },
        { at: LOOK + 0.55, turn: 14, pitch: 27, near: 0.095, target: close(DOOR, 0.12) }, { at: DARK + 0.35, turn: 12, pitch: 26, near: 0.09, target: close(DOOR, 0.12) }, { at: PLUCK - 0.05, ...wide, near: 0.36 }, { at: END, ...wide, near: 0.4 },
      ],
      light: (t) => ({ night: 0.8 * hold(t, 0, 0.4, END - 0.6, END), sky: ['#0b0f30', '#6a2f52'], sun: '#a9bcff', much: hold(t, 0, 0.4, END - 0.6, END) }),
      play(t) {
        const on = Math.max(0, t - PLAY) / BAR, playing = t > PLAY && t < STOP; u.now.value = t; u.there.value = hold(t, 0, 0.25, END - 0.3, END); u.pulse.value = on * TAU * 1.5; him(t, p); u.him.value.set(p.x, p.z); u.wild.value = hold(t, PLAY, PLAY + 0.8, STOP - 0.2, STOP)
        // ---------- up and away ----------
        for (const { own, wall, pane } of sets) { own.forEach((m, i) => { pose(m, t, p, q, size); if (t < m.go) size.setScalar(0.0001); wall.put(i, p, q, size); pane.put(i, p, q, size) }); wall.send(); pane.send() }
        const awake = t < DARK || t > PLUCK + 0.6
        ;[...moves, HOME].forEach((m, i) => { pose(m, t, p, q, size); const air = p.y - floor(p.x, p.z); w.set(p.x, floor(p.x, p.z) + 0.035, p.z); pools.put(i, w, tilt.identity(), t < m.go || (m === HOME && !awake) ? 0 : Math.max(0.2, 1 - air) * ramp(t, m.go, m.go + 0.3)); w.set(m.h.x, m.h.y - 0.015, m.h.z); bare.put(i, w, tilt.setFromAxisAngle(UP, m.h.turn), t < m.go || t > END - 0.25 ? 0 : sizes) }); pools.send(); bare.send()
        pose(HOME, t, hut.position, hut.quaternion, hut.scale); hut.visible = t >= LEAP; if (t > IN && t < DARK) hut.scale.y *= 1 + 0.05 * Math.sin((t - IN) * 30) * (1 - part(t, IN, DARK)); lamp.visible = awake; dusky.visible = !awake
        // ---------- he plays ----------
        him(t, p); him(t + 0.08, w); const moving = p.distanceTo(w) > 0.004, end = t > STOP - 0.1; nick.position.set(p.x, floor(p.x, p.z) + (playing ? 0.07 * Math.abs(Math.sin(on * Math.PI * 3)) : 0), p.z); nick.rotation.set(0.35 * hold(t, STOP + 0.15, STOP + 0.4, STOP + 0.8, STOP + 1), end ? 0.25 : moving ? Math.atan2(w.x - p.x, w.z - p.z) : 0.1, 0.09 * Math.sin(on * Math.PI) * (playing ? 1 : 0), 'YXZ'); nick.scale.setScalar(lerp(0.95, 0.72, ramp(t, ROW, STOP)))
        const saw = playing ? Math.sin(on * Math.PI * 6) : t > PLUCK - 0.4 ? -1 + ramp(t, PLUCK - 0.05, PLUCK) : 0, low = hold(t, STOP + 0.1, STOP + 0.4, PLUCK - 0.8, PLUCK - 0.4); right.rotation.set(-1.5 + 1.1 * low, 0, -0.45 + 0.38 * saw); left.rotation.set(-1.45, 0, 0.35)
        // ---------- and he looks for his bed ----------
        const lag = t - 0.9, go = ramp(t, 0.5, 1.4), run = ramp(t, LEAP + 1, LEAP + 1.7); him(lag, w); w.z += t > ROW + 1.2 ? -0.02 : 0.3; p.lerpVectors(OUT, WELL, go); let turn = Math.atan2(door.x, door.z); if (t > LEAP + 0.35) turn += Math.PI; p.lerp(w, run); if (run > 0.5) { him(lag + 0.1, w); him(lag, size); turn = Math.atan2(w.x - size.x, w.z - size.z + 1e-4) }
        man.scale.setScalar(0.62 - 0.14 * ramp(t, ROW, STOP)); const a = ramp(t, STOP - 0.2, KNOCK - 0.1), b = ramp(t, KNOCK + 0.75, KNOCK + 1.25), inside = ramp(t, IN, IN + 0.3), east = V(WRONG.x + 0.12, 0, LANE - 0.15); if (a > 0) { p.lerp(a < 0.5 ? east : w.lerpVectors(east, WRONG, (a - 0.5) * 2), Math.min(1, a * 2)); turn = a < 1 ? lerp(Math.PI / 2, Math.PI, a) : -Math.PI / 2 } if (b > 0) { p.lerp(DOOR, b); turn = b < 1 ? Math.PI : -Math.PI / 2 } if (inside > 0) p.lerp(w.set(goal.x, 0, goal.z), inside)
        man.visible = t > 0.2 && inside < 0.9; const run2 = (t > 0.5 && t < 1.4) || (t > LEAP + 1 && t < KNOCK - 0.1) || (b > 0 && b < 1); man.position.set(p.x, floor(p.x, p.z) + (run2 ? step(t, 0, 0.05) : 0) + 0.12 * hop(t, LEAP + 0.45, LEAP + 0.75), p.z); man.rotation.y = turn; const shock = hold(t, LEAP + 0.4, LEAP + 0.5, STOP - 0.4, STOP); man.l.rotation.x = lerp(-0.2, -2.5 - 0.3 * Math.sin(t * 14), shock) - 1.3 * hold(t, KNOCK - 0.1, KNOCK, KNOCK + 0.4, KNOCK + 0.5) * (1 + 0.25 * Math.sin((t - KNOCK) * 45)); man.r.rotation.x = -0.25 - 0.3 * shock
      },
    }
  },
})
