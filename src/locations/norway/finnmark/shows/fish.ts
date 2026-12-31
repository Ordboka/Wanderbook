import * as T from 'three'
import { paint } from '@/engine/bake'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Stroke } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, onLand } from '@/engine/stagecraft'
import { NAME, clear, county, over, repaint, toss } from '../stage'
import { surface } from '../ground'
import { TANA } from '../ways'

export const title = 'It was this big'
/** The real Tana, from a little below Karasjok to the bridge, as [x, z]. */
const RIVER: [number, number][] = [[-1.74, 9.9], [-1.68, 8.7], [-1.5, 7.4], [-0.66, 5.6], [0.35, 4.4], [1.1, 3.56], [2.87, 1.78], [3.66, 1.14], [5.5, -0.2], [7.3, -0.72], [8.3, -0.98], [8.7, -1.45], [8.84, -1.98]], AT: [number, number] = [6.5, 7.5]

export default defineFinale({
  text: 'Together with the rivers that run into it, the Tana gives the salmon 1,100 kilometres to swim in. That makes it the biggest salmon river in Norway. How big the one was that got away is another matter, and depends on who tells it.',
  source: 'https://snl.no/Tanaelva',

  // Something bites in the real Tana, a little below Karasjok. It is so strong that it takes the boat with it, all the way down to the bridge. There he tells how big it was, and nobody believes him. Then it jumps right over them, and all the water it knocks out of the river has to come down somewhere.
  show(stage) {
    const { kit, root, sound, sparks } = stage, bridge = stage.target('tana'); clear(stage, (p) => p !== bridge.position && Math.abs(p.x - TANA.x) < 1.5 && Math.abs(p.z - TANA.z) < 0.8)
    const BITE = 1.25, GO = 1.8, HOME = 6.1, TELL = 6.65, LAUGH = 7.75, LEAP = 8.35, SPLASH = 9.65, FALL = 10.8, WIDE = 15.3, END = 17.9
    const land = county(stage), view = -0.62, floor = over(land.ground, 0.02, 0.1), name = onLand(stage, NAME, floor, { at: AT, wide: 12.2 }), S = name.strokes

    // ---------- the name: the same water as in the river ----------
    const way = (pts: [number, number][]): Stroke => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => V(x, -z, 0)), false, 'centripetal'); return { letter: 0, long: c.getLength(), at: (k) => { const p = c.getPointAt(k); return new T.Vector2(p.x, p.y) }, way: (k) => { const p = c.getTangentAt(k); return new T.Vector2(p.x, p.y).normalize() } } }
    const old = way(RIVER)
    const blue = kit.water('#2b7ea6', '#86cfdb'), bank = new T.MeshStandardMaterial({ color: '#8b9560', roughness: 0.95, side: T.DoubleSide }), W = 0.082
    const shore = band(root, S, S.map(() => 0), bank, { half: W + 0.036, step: 0.04, put: (x, y, z) => name.put(x, y, z) }), water = band(root, S, S.map(() => 0), blue, { half: W, step: 0.04, z: 0.011, put: (x, y, z) => name.put(x, y, z) })

    const spots = S.flatMap((o, i) => { const n = Math.ceil((o.long * name.size) / 0.13); return Array.from({ length: n + 1 }, (_, k) => { const v = o.at(k / n); return { p: name.put(v.x, v.y).clone(), at: FALL - 0.02 + 0.16 * dice(i, k) } }) }), white = new T.MeshStandardMaterial({ color: '#f2fbff', roughness: 0.6 }), drops = crowd(root, new T.IcosahedronGeometry(1, 1), spots.length, new T.MeshStandardMaterial({ color: '#7cc4dc', roughness: 0.25 })), froth = crowd(root, new T.IcosahedronGeometry(1, 0), spots.length * 2, white)
    // How high the river lies in its bed.
    const wet = (root.parent?.children ?? []).filter((o): o is T.Mesh => o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && o.material !== paint && o.geometry.attributes.position.count > 200).map((o) => surface(new T.Mesh(o.geometry.index ? o.geometry.toNonIndexed() : o.geometry))), tide = (x: number, z: number) => Math.max(0.03, ...wet.map((f) => f(x, z)))
    land.aside((x, z) => (Math.hypot(x - TANA.x, z - TANA.z - 1) < 1.1 && x < 8.8))
    repaint(stage, land, 'finnmark fish', {}, { shape: 'if(home.w==1.)w.y-=1.4;' })

    // ---------- a long, narrow river boat, and a man with a rod ----------
    const boat = kit.live(root), hull = kit.live(boat); kit.area(hull, '#7a5230', [[-0.46, -0.075], [0.1, -0.09], [0.5, 0], [0.1, 0.09], [-0.46, 0.075]], { h: 0.09, y: -0.01, soft: false }); kit.area(hull, '#c08a52', [[-0.43, -0.055], [0.1, -0.066], [0.42, 0], [0.1, 0.066], [-0.43, 0.055]], { h: 0.02, y: 0.075, soft: false }); for (const x of [-0.25, 0.05]) kit.box(hull, '#8f6238', 0.06, 0.02, 0.15, x, 0.1, 0); kit.box(hull, '#4f7fa8', 0.1, 0.07, 0.08, 0.2, 0.095, 0)
    const man = kit.person(hull, -0.12, 0.09, 0, { coat: '#d8573c', trousers: '#4a5a3a', hair: '#8a5a34', size: 0.8 }); kit.disk(man.head, '#6f7c4a', 0.13, 0.015, 0, 0.105, 0); kit.disk(man.head, '#6f7c4a', 0.085, 0.075, 0, 0.11, 0, 0.07, 12); kit.ball(man.head, '#ff8a3c', 0.018, 0.075, 0.135, 0.03); for (const s of [-1, 1]) kit.ball(man.head, '#8a5a34', 0.035, s * 0.03, 0.03, 0.078, 0.015, 0.015).rotation.z = -s * 0.3
    const rod = kit.live(man.g, 0, 0.27, 0.12); kit.rod(rod, '#3a2f2a', [0, -0.05, -0.08], [0, 0.36, 0.55], 0.009); kit.disk(rod, '#c8c2b8', 0.03, 0.02, 0.012, 0, 0); const TIP = V(0, 0.36, 0.55), cord = kit.live(root), pull = kit.live(cord), strand = kit.mesh(pull, new T.CylinderGeometry(0.006, 0.006, 1, 4).translate(0, 0.5, 0), kit.lit('#ffffff')); strand.castShadow = false; const float = kit.live(root); kit.ball(float, '#ff4a2e', 0.035, 0, 0.02, 0); kit.ball(float, '#ffffff', 0.03, 0, 0, 0)
    // What he has got on the line: a back, a fin and a wave. No more than that, for now.
    const deep = kit.live(root), shade = kit.mesh(deep, new T.SphereGeometry(1, 16, 8), new T.MeshBasicMaterial({ color: '#123c55', transparent: true, opacity: 0.62, depthWrite: false })); shade.scale.set(0.34, 0.012, 0.1); shade.castShadow = false; kit.cut(deep, '#3f5560', [[-0.1, 0], [0.1, 0], [-0.08, 0.13]], 0.016); kit.cut(deep, '#3f5560', [[-0.36, 0], [-0.26, 0], [-0.4, 0.1]], 0.016)
    const wake = crowd(root, new T.IcosahedronGeometry(0.05, 0), 90, white)
    // His arms, when he tells.
    const sleeves = [-1, 1].map((s) => { const g = kit.live(man.g, s * 0.085, 0.315, 0.02), tube = kit.live(g), hand = kit.live(g); kit.mesh(tube, new T.CylinderGeometry(0.028, 0.028, 1, 8).rotateZ(Math.PI / 2).translate(s * 0.5, 0, 0), '#d8573c'); kit.ball(hand, '#f0c09a', 0.04, 0, 0, 0); for (let i = 0; i < 3; i++) kit.rod(hand, '#f0c09a', [0, -0.012 + i * 0.012, 0.01], [-s * 0.012, 0.045 - i * 0.008, 0.045 - i * 0.012], 0.01); return { g, tube, hand, s } })

    // ---------- those who know better ----------
    const c = Math.cos(TANA.turn), n = Math.sin(TANA.turn), deck = (u: number, w: number, y: number) => V(TANA.x + u * c + w * n, y, TANA.z - u * n + w * c), folk = Array.from({ length: 7 }, (_, i) => { const p = kit.person(root, 0, 0, 0, { coat: ['#4f7fa8', '#e2a32e', '#7a5fa8', '#2f8f7a', '#e9e2d2', '#b8453a', '#5a6b4a'][i], hat: [undefined, '#c8372d', undefined, '#ffffff', undefined, '#2f5fa8', undefined][i], hair: ['#d8b05a', '#4a3226', '#c8c2b8', '#8c4a2c', '#3a2f2a', '#d8b05a', '#5a3a26'][i], size: 0.72 }), home = i < 5 ? deck(-0.5 + i * 0.25, 0.075, TANA.y + TANA.deck) : V(TANA.x + (i === 5 ? -0.62 : 0.68), 0, TANA.z + 0.72); if (i > 4) home.y = floor(home.x, home.z); p.g.position.copy(home); return { ...p, home, i } })

    // ---------- the fish itself ----------
    const salmon = kit.live(root), body = kit.live(salmon); { const flesh = kit.mesh(body, new T.SphereGeometry(1, 26, 16), '#b9c6cd'); flesh.scale.set(0.74, 0.215, 0.13); kit.ball(body, '#e9eef0', 0.6, 0.02, -0.05, 0, 0.175, 0.118); kit.ball(body, '#4a6472', 0.66, -0.02, 0.065, 0, 0.16, 0.105); kit.ball(body, '#c3ced4', 0.2, 0.6, -0.005, 0, 0.115, 0.1); for (const s of [-1, 1]) { kit.ball(body, '#ffffff', 0.032, 0.66, 0.045, s * 0.082); kit.ball(body, '#15181f', 0.02, 0.672, 0.047, s * 0.1); for (let i = 0; i < 13; i++) kit.ball(body, '#27343c', 0.02, 0.42 - i * 0.075, 0.09 + 0.045 * Math.sin(i * 2.1), s * (0.104 - 0.0045 * i), 0.016, 0.012); kit.cut(body, '#5f7682', [[0, 0], [0.14, -0.02], [-0.05, -0.16]], 0.014, 0.34, -0.12, s * 0.09) } kit.rod(body, '#8a5a50', [0.78, -0.045, 0], [0.6, -0.06, 0], 0.016); kit.cut(body, '#4a6472', [[-0.12, 0], [0.14, 0], [-0.1, 0.17]], 0.02, 0, 0.19, 0); kit.cut(body, '#5f7682', [[-0.05, 0], [0.05, 0], [-0.08, 0.07]], 0.02, -0.45, 0.13, 0) } const tail = kit.live(body, -0.68, 0, 0); kit.cut(tail, '#4a6472', [[0.06, -0.05], [0.06, 0.05], [-0.26, 0.24], [-0.17, 0], [-0.26, -0.24]], 0.024)

    // ---------- where everybody is ----------
    const p = V(), q = V(), w = V(), id = new T.Quaternion(), UP = V(0, 1, 0), lift = (t: number, off: number) => {
      return (o: T.Vector3) => {
        const d = (old.long - 1.4) * (t < GO ? 0 : 1 - (1 - part(t, GO, HOME) ** 1.35) ** 1.3) + off, v = old.at(Math.min(1, (d + 1.4) / old.long)); return o.set(v.x, tide(v.x, -v.y), -v.y)
      }
    }, place = (t: number, o = V()) => lift(t, 0)(o)
    const spot: [number, number, number] = [-1.58, 0.42, 8.2], inn: [number, number, number] = [TANA.x, 0.42, TANA.z + 0.35], REEL = '62:.5 66:.5 69:.5 74:.5 73:.5 69:.5 66:.5 69:.5 67:.5 71:.5 74:.5 79:.5 78:.5 74:.5 71:.5 74:.5 69:.5 73:.5 76:.5 81:.5 79:.5 76:.5 73:.5 76:.5 78:.5 74:.5 69:.5 66:.5 67:.5 64:.5 62:1'
    const spray = (at: T.Vector3, n: number, up: number) => sparks.burst([at.x, at.y + 0.05, at.z], { n, colors: ['#ffffff', '#cfeaf4', '#8fc8dc'], up, speed: 1.2, size: 0.045 })
    return {
      seconds: END,
      cues: [
        [0, () => { sound.hiss({ from: 700, to: 500, dur: 2, vol: 0.05 }); sound.tune('74:1 69:1 66:1', { bpm: 150, voice: 'glass', vol: 0.05 }) }], [BITE, () => { sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.25 }); sound.glide(500, 160, { dur: 0.2, vol: 0.09 }) }], ...beat(BITE + 0.1, 0.045, 14, (i) => sound.note(84 + (i % 3), { voice: 'wood', dur: 0.02, vol: 0.09 })), [GO, () => { sound.hiss({ from: 400, to: 1600, dur: 1.3, vol: 0.14 }); sound.glide(220, 520, { dur: 0.7, vol: 0.06, type: 'triangle' }) }],
        [GO + 0.15, () => { sound.tune(REEL, { bpm: 246, voice: 'glass', vol: 0.09 }); sound.hiss({ from: 300, to: 1300, dur: 0.9, vol: 0.16 }) }], ...beat(GO + 0.15, 0.2439, 16, (i) => sound.note(i % 2 ? 57 : [38, 43, 45, 38][Math.floor(i / 4) % 4], { voice: 'wood', dur: 0.1, vol: i % 2 ? 0.06 : 0.17 })), ...beat(GO + 0.3, 0.8, 5, () => sound.hiss({ from: 900, to: 1500, dur: 0.8, vol: 0.06 })),
        [HOME - 0.2, () => { sound.hiss({ from: 1200, to: 300, dur: 0.8, vol: 0.12 }); spray(place(HOME), 16, 1.2) }],
        [TELL, () => sound.glide(150, 620, { dur: 0.95, vol: 0.09, type: 'triangle' })], ...beat(LAUGH, 0.13, 4, (i) => [0, 1, 2].forEach((k) => sound.glide(330 - i * 22 + k * 70, 250 - i * 18 + k * 60, { dur: 0.1, vol: 0.05, type: 'triangle' }))), [LEAP, () => { sound.hiss({ from: 500, to: 2600, dur: 0.5, vol: 0.18 }); [38, 50, 57, 62, 66].forEach((k) => sound.note(k, { voice: 'organ', dur: 1.4, vol: 0.05 })); sound.glide(180, 700, { dur: 0.6, vol: 0.05 }) }],
        [SPLASH, () => { sound.note(31, { voice: 'wood', dur: 0.6, vol: 0.4 }); sound.hiss({ from: 2200, to: 200, dur: 1.4, vol: 0.28 }); for (let i = -1; i < 2; i++) spray(V(8.42 + i * 0.12, 0.15, -1.08), 40, 2.6) }], [SPLASH + 0.15, () => sound.glide(240, 760, { dur: 0.9, vol: 0.05 })],
        // And down it comes.
        [FALL, () => { sound.note(29, { voice: 'wood', dur: 0.6, vol: 0.42 }); sound.hiss({ from: 2600, to: 300, dur: 1.5, vol: 0.28 }); [50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.2, vol: 0.055 })) }], ...beat(FALL + 0.5, 0.11, 7, (i) => sound.note(90 - ((i * 5) % 9), { voice: 'glass', dur: 0.12, vol: 0.05 })), [FALL + 2.1, () => sound.tune('62:.5 66:.5 69:.5 74:1.5', { bpm: 230, voice: 'brass', vol: 0.08 })], chord(sound, WIDE + 0.9, [38, 50, 57, 62, 66, 74], { dur: 1.9 }),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 30, near: 0.062, target: spot }, { at: BITE + 0.2, turn: -12, pitch: 31, near: 0.062, target: spot }, ...follow((t) => place(t).setY(0.4), GO + 0.25, HOME - 0.7, (t) => ({ turn: lerp(-10, -26, ramp(t, GO, 5.5)), pitch: lerp(36, 32, ramp(t, 4, 5.5)), near: lerp(0.1, 0.17, hold(t, GO, 3, 4, 5.6)) }), 0.3),
        { at: HOME, turn: -30, pitch: 26, near: 0.11, target: [inn[0], 0.35, inn[2] + 0.3] }, { at: TELL + 0.1, turn: -36, pitch: 19, near: 0.078, target: inn }, { at: LEAP - 0.1, turn: -37, pitch: 17, near: 0.088, target: [inn[0], 0.6, inn[2]] }, { at: SPLASH + 0.08, turn: -36, pitch: 18, near: 0.09, target: [inn[0], 0.55, inn[2]] }, { at: SPLASH + 0.95, turn: 0, pitch: 46, near: 0.36, target: [6.7, 0.3, 5.4] }, { at: FALL + 1.6, turn: 0, pitch: 47, near: 0.35, target: [6.7, 0.3, 5.6] }, { at: FALL + 2.5, turn: -36, pitch: 19, near: 0.08, target: inn }, { at: WIDE - 0.2, turn: -37, pitch: 18, near: 0.08, target: inn }, { at: WIDE + 1.1, turn: 2, pitch: 47, near: 0.44, target: [6.7, 0, 3.5] }, { at: END, turn: 2, pitch: 47, near: 0.44, target: [6.7, 0, 3.5] },
      ],
      light: (t) => ({ night: 0, sky: ['#6fa9d6', '#fff0d0'], sun: '#fff0cf', much: 0.6 * hold(t, 0, 0.7, END - 0.3, END + 0.3) }),
      play(t) {
        // Every drop on its way from the splash to its own place, and the name is under the foam when that sinks.
        const out = t >= FALL + 0.1 ? 1e9 : 0; shore.shown(out); water.shown(out)
        spots.forEach((o, i) => { const k = part(t, SPLASH + 0.02 + 0.1 * dice(i, 3), o.at), big = 0.6 + 0.8 * dice(i, 4); toss(w.set(8.42, 0.1, -1.08), o.p, k, 2.2 + 1.5 * dice(i, 5), p); drops.put(i, p, id, k > 0 && k < 1 ? 0.075 * big * (0.35 + 1.1 * k) : 0); for (const e of [0, 1]) { const f = part(t, o.at, o.at + 0.55 + 0.5 * dice(i, 6 + e)); p.copy(o.p); p.x += (dice(i, 8 + e) - 0.5) * 0.26 * (1 + f); p.z += (dice(i, 10 + e) - 0.5) * 0.26 * (1 + f); p.y += 0.02 + (0.1 + 0.45 * dice(i, 12 + e) * e) * hop(f, 0, 1); froth.put(i * 2 + e, p, id, f > 0 && f < 1 ? 0.13 * big * Math.min(1, f * 9) * (1 - f) ** 0.7 : 0) } }); drops.send(); froth.send()

        const speed = hold(t, GO, GO + 0.3, HOME - 0.5, HOME), tug = hold(t, BITE, BITE + 0.06, GO, GO + 0.2); place(t, p); place(t + 0.05, q); const a = t < GO ? 1.42 : t > HOME - 0.05 ? Math.PI / 2 - 0.05 : Math.atan2(-(q.z - p.z), q.x - p.x), climb = t > GO && t < HOME - 0.3 ? Math.atan2(q.y - p.y, Math.hypot(q.x - p.x, q.z - p.z) || 1) : 0, wave = 0.16 * boing(t, SPLASH + 0.05, 9, 1.8)
        boat.position.copy(p); boat.position.y += 0.02 + 0.012 * Math.sin(t * 3) * (1 - speed) + Math.abs(wave) * 0.8; boat.rotation.set(0, a, 0, 'YXZ'); hull.rotation.set(0.05 * Math.sin(t * 13) * speed + wave, 0, 0.8 * climb + 0.1 * speed + 0.12 * tug * Math.sin(t * 40))
        const tell = t > HOME + 0.1, turned = ramp(t, HOME + 0.05, HOME + 0.4); man.g.rotation.y = lerp(Math.PI / 2, view - a, turned); man.g.rotation.x = -0.42 * speed - 0.2 * tug; man.armL.visible = man.armR.visible = !tell; man.armL.rotation.x = man.armR.rotation.x = -1.35 - 0.15 * Math.sin(t * 17) * speed; man.legL.rotation.x = -0.35 * speed; man.legR.rotation.x = 0.3 * speed
        rod.visible = !tell; rod.rotation.x = -0.2 + 0.45 * tug - 0.25 * speed + 0.06 * Math.sin(t * 23) * speed
        const proud = ramp(t, FALL + 2.4, FALL + 2.7), reach = lerp(0.1, 0.62, 0.5 * ramp(t, TELL, TELL + 0.35) + 0.5 * pop(part(t, TELL + 0.55, TELL + 0.95))) + 0.32 * pop(proud); sleeves.forEach(({ g, tube, hand, s }) => { g.visible = tell; tube.scale.x = reach; hand.position.x = s * reach; g.rotation.z = s * (0.16 + 0.03 * Math.sin(t * 5)); hand.rotation.z = 0.25 * Math.sin(t * 14) * hold(t, TELL + 0.2, TELL + 0.4, LAUGH, LAUGH + 0.3) }); man.head.rotation.x = -0.35 * hold(t, LEAP + 0.25, LEAP + 0.5, SPLASH - 0.1, SPLASH + 0.2); man.head.rotation.y = 0.4 * Math.sin(t * 4) * hold(t, TELL + 0.3, TELL + 0.6, LAUGH, LAUGH + 0.2)

        // Fish, line and foam.
        const lead = 1; lift(t, lead)(p); lift(t + 0.04, lead)(q); deep.visible = t > BITE - 0.7 && t < HOME - 0.15; if (t < GO) q.set(p.x + 0.1, p.y, p.z - 1); deep.position.copy(p).setY(p.y + 0.045 - 0.12 * (1 - ramp(t, BITE - 0.7, BITE - 0.1))); deep.rotation.set(0, Math.atan2(-(q.z - p.z), q.x - p.x) + 0.12 * Math.sin(t * 19), 0)
        float.visible = t < BITE + 0.05; float.position.copy(p).setY(p.y + 0.04 + 0.015 * Math.sin(t * 5) - 0.1 * ramp(t, BITE - 0.1, BITE)); boat.updateMatrixWorld(true); w.copy(TIP).applyMatrix4(rod.matrixWorld); root.worldToLocal(w); cord.visible = !tell && t < HOME - 0.1; cord.position.copy(w); q.subVectors(t < BITE ? float.position : deep.position, w); pull.scale.y = q.length(); cord.quaternion.setFromUnitVectors(UP, q.normalize())
        for (let i = 0; i < 90; i++) { const age = ((t * 1.6 + i / 90) % 1) * 0.55, b = t - age; if (b < GO || b > HOME || speed < 0.02) { wake.put(i, p, id, 0); continue } lift(b, i % 3 ? 0 : lead)(q); q.x += (dice(i, 1) - 0.5) * (0.16 + age * 0.35); q.z += (dice(i, 2) - 0.5) * (0.16 + age * 0.35); q.y += 0.05 + 0.1 * hop(age, 0, 0.4) * dice(i, 3); wake.put(i, q, id, 1.1 * (1 - age / 0.55) * (0.6 + 0.8 * dice(i, 4))) } wake.send()

        // On the bridge they have heard this before. The fish has not.
        const wow = ramp(t, SPLASH - 0.6, SPLASH - 0.4); folk.forEach(({ g, home, i, head, armL, armR }) => { const ha = hold(t, LAUGH + i * 0.04, LAUGH + 0.15 + i * 0.04, LEAP, LEAP + 0.15), look = Math.atan2(p.set(TANA.x, 0, TANA.z + 0.8).x - home.x, p.z - home.z); g.position.copy(home).setY(home.y + 0.03 * Math.abs(Math.sin(t * 13 + i)) * ha + 0.09 * hop(t, SPLASH - 0.05 + i * 0.03, SPLASH + 0.25 + i * 0.03)); g.rotation.y = i < 5 ? look * 0.8 : look; head.rotation.x = 0.15 - 0.3 * ha - 0.45 * hold(t, LEAP + 0.2, LEAP + 0.5, SPLASH - 0.1, SPLASH + 0.1); head.rotation.y = 0.5 * Math.sin(t * 11 + i) * ha; armL.rotation.x = -2.7 * wow; armR.rotation.x = -1.1 * ha - 2.7 * wow })
        const k = part(t, LEAP, SPLASH); salmon.visible = k > 0 && k < 1
        if (salmon.visible) { toss(V(8.68, -0.25, -4.7), V(8.42, -0.3, -1.08), k, 2.05, salmon.position); toss(V(8.68, -0.25, -4.7), V(8.42, -0.3, -1.08), k + 0.02, 2.05, q); q.sub(salmon.position); salmon.rotation.set(0, Math.atan2(-q.z, q.x), Math.atan2(q.y, Math.hypot(q.x, q.z)), 'YXZ'); body.rotation.x = 1.15 * hop(k, 0.05, 0.95); salmon.scale.setScalar(1.05) }
        tail.rotation.y = 0.6 * Math.sin(t * 21); body.rotation.y = 0.12 * Math.sin(t * 21 + 1)
      },
    }
  },
})
