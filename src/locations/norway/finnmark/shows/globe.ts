import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, band, beat, chord, follow, onLand } from '@/engine/stagecraft'
import { NAME, clear, county, over, towards } from '../stage'

export const title = 'Do not pull the loose end'
/** The top of the North Cape, a size bigger than on the map, and the pedestal on it. */
const CX = -1.98, CZ = -13.75, TOP = 0.85, FOOT = V(CX, TOP + 0.34, CZ - 0.25), R = 0.52, BALL = V(FOOT.x, FOOT.y + 0.12 + R, FOOT.z)

export default defineFinale({
  text: 'The globe at the North Cape has stood there since 1978. Its steel rings are the lines of latitude and longitude, and it leans exactly as the Earth does. From the middle of May to the end of July the sun behind it never sets.',
  source: 'https://www.enjoytravel.com/en/travel-news/interesting-facts/interesting-facts-north-cape-norway',

  // Everybody at the North Cape waits for midnight, except a child who has found the loose end of the globe. The whole globe has been under tension since it was put up. It hops off down the county, takes one last big jump, and springs open. Then the bus comes with more people who want a picture of it, and the midnight sun helps out.
  show(stage) {
    const { kit, root, sound, sparks, doors } = stage; clear(stage, (p) => p.z < -10.5 && p.x > -6 && p.x < 3); for (const d of doors) if (d.path.endsWith('nordkapp')) away(root, d.group)
    const TUG = 1.35, SPIN = 1.9, ROLL = 2.75, SPRING = 4.95, FLAT = 5.4, BACK = 7.9, SIT = 10.2, WIDE = 11.8, END = 14.6
    const floor = county(stage).ground, level = over(floor, 0.02, 0.12)
    const name = onLand(stage, NAME, level, { at: [6.4, 8.3], wide: 12.3 }), S = name.strokes, steel = new T.MeshStandardMaterial({ color: '#27303b', roughness: 0.45, metalness: 0.25, side: T.DoubleSide })
    // Every bit of wire knows two places: its own in the name, and one in the ball, where all of it is wound up. The third is for the shaking afterwards.
    const PEAK = V(6.4, 2.5, 8.1), tight: number[] = [], shaken: number[] = [], seen = root.children.length, wire = band(root, S, S.map(() => 0), steel, { half: 0.07, z: 0.075, round: 8, put: (x, y, z) => { const v = name.put(x, y, z), k = x / name.wide, lon = k * 40, lat = 2.4 * k + 1.1 * (y - 0.5), rr = R * (0.82 + 0.3 * z); tight.push(PEAK.x + Math.cos(lon) * Math.cos(lat) * rr, PEAK.y + Math.sin(lat) * rr, PEAK.z + Math.sin(lon) * Math.cos(lat) * rr); shaken.push(v.x + 0.05 * Math.sin(y * 9), v.y + 0.42 + 0.3 * Math.sin(x * 4.4), v.z + 0.12 * Math.sin(x * 7)); return v } })
    wire.shown(1e9); let c = 0, ends = 0; const coil: { o: T.Mesh; to?: T.Vector3; a?: T.Vector3; b?: T.Vector3 }[] = (root.children.slice(seen) as T.Mesh[]).filter((o) => o.material === steel).map((o) => ({ o }))
    // In the order the band has asked for them: a stroke with its points, two ends (and their size), and the corners.
    for (const w of coil) { const long = w.o.geometry.type === 'BufferGeometry', n = long ? w.o.geometry.attributes.position.count : 1; if (long) { const at = (from: number[]) => new T.Float32BufferAttribute(from.slice(c * 3, (c + n) * 3), 3); w.o.geometry.morphAttributes.position = [at(tight), at(shaken)]; w.o.updateMorphTargets() } else { w.to = w.o.position.clone(); w.a = V(tight[c * 3], tight[c * 3 + 1], tight[c * 3 + 2]); w.b = V(shaken[c * 3], shaken[c * 3 + 1], shaken[c * 3 + 2]) } c += n; if (long) ends = 2; else if (ends-- > 0) c++ }

    // ---------- the cape ----------
    const cliff = kit.live(root, CX, 0, CZ), edge = (k: number): [number, number][] => Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * 6.283, r = k * (1.5 + 0.22 * Math.sin(i * 2.7)); return [Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.92] })
    kit.area(cliff, '#6d6864', edge(1), { h: TOP, y: -0.05, soft: false }); for (let i = 0; i < 34; i++) { const a = i * 0.185, r = 1.42 + 0.2 * dice(i); kit.disk(cliff, ['#7d7770', '#5d5956', '#6d6864'][i % 3], 0.17 + 0.1 * dice(i, 1), TOP * (0.72 + 0.26 * dice(i, 2)), Math.cos(a) * r * 1.15, -0.05, Math.sin(a) * r * 0.92, 0.12, 5).rotation.y = i } kit.area(cliff, '#a39a7e', edge(1.02), { y: TOP - 0.05, h: 0.05, soft: false })
    const stand = kit.live(root, FOOT.x, TOP, FOOT.z); kit.disk(stand, '#b9b2a6', 0.42, 0.12, 0, 0, 0, 0.42, 8); kit.disk(stand, '#a59d90', 0.3, 0.12, 0, 0.12, 0, 0.3, 8); kit.disk(stand, '#c8c1b4', 0.17, 0.12, 0, 0.24, 0, 0.17, 8); kit.rod(stand, '#27303b', [0, 0.34, 0], [0, 0.48, 0], 0.045)
    for (let i = 0; i < 9; i++) { const x = -1.2 + i * 0.3; kit.rod(cliff, '#8d939b', [x, TOP, -0.98 + 0.1 * Math.abs(x)], [x, TOP + 0.25, -0.98 + 0.1 * Math.abs(x)], 0.013) }
    // Rings that come off one after the other, from the outside to the inside.
    const globe = kit.live(root), tilt = kit.live(globe); for (let i = 0; i < 13; i++) { const g = kit.live(tilt), along = i < 6; const u = along ? 0 : (i - 9) * 0.24, r = along ? 1 : Math.sqrt(1 - u * u), m = kit.mesh(g, new T.TorusGeometry(r, 0.032, 7, 40), steel); if (along) m.rotation.y = (i / 6) * Math.PI; else { m.rotation.x = Math.PI / 2; m.position.y = u } } kit.rod(tilt, steel, [0, -1.02, 0], [0, 1.02, 0], 0.03); tilt.rotation.z = 0.33

    // ---------- who is there ----------
    const at = (x: number, z: number) => V(CX + x, TOP, CZ + z), child = kit.person(root, 0, 0, 0, { coat: '#ffc83a', trousers: '#2f5f8a', hair: '#a5512a', size: 0.62 }), folk = [['#d8573c', '#f4f1ea', -1.05, 0.05], ['#2f8f9a', '#e2a32e', -0.72, 0.42], ['#7a5fa8', undefined, 0.95, 0.3], ['#e9e2d2', '#2f5fa8', 1.2, -0.12]].map(([coat, hat, x, z], i) => { const p = kit.person(root, 0, 0, 0, { coat: coat as string, hat: hat as string | undefined, size: 0.86 }), cam = kit.live(p.g, 0, 0.42, 0.17); kit.box(cam, '#22242e', 0.09, 0.055, 0.02); return { ...p, cam, home: at(x as number, z as number), i } })
    const keeper = kit.person(root, 0, 0, 0, { coat: '#2b3a5c', trousers: '#22242e', size: 0.92 }); kit.disk(keeper.head, '#1c2740', 0.095, 0.05, 0, 0.12, -0.01); kit.disk(keeper.head, '#1c2740', 0.075, 0.012, 0, 0.12, 0.06); kit.rod(keeper.armR, '#c9a066', [0.03, 0.25, 0.03], [0.03, -0.32, 0.03], 0.013); kit.cone(keeper.armR, '#e0b85a', 0.055, 0.1, 0.03, -0.38, 0.03, 8)
    const flash = folk.map(({ cam }) => kit.halo(cam, '#ffffff', 0.7, 0, 0, 0.03, { always: true, strength: 0.9 }))
    const late = Array.from({ length: 5 }, (_, i) => kit.person(root, 0, 0, 0, { coat: ['#c8372d', '#3f8a5a', '#e2a32e', '#4f7fa8', '#b85a8a'][i], hat: i % 2 ? '#ffffff' : undefined, hair: ['#3a2f2a', '#d8b05a', '#8c4a2c', '#c8c2b8', '#4a3226'][i], size: 0.84 }))
    const thread = kit.mesh(root, new T.BufferGeometry(), steel); thread.userData.keep = thread.userData.ghost = true; thread.frustumCulled = false

    // ---------- the way down through the county, in five jumps ----------
    const land = (x: number, z: number, up: number) => V(x, Math.max(0, floor(x, z)) + up, z), f = S[0].at(0), start = name.put(f.x, f.y, 0.2).clone(), hops = [BALL.clone(), land(-0.8, -11.2, 0.5), land(-1.6, -7.4, 0.5), land(0.2, -3, 0.5), land(1.6, 2.6, 0.5), start], CUT = [0, 0.16, 0.36, 0.58, 0.8, 1]
    const fly = (k: number, out = V()) => { const i = Math.min(4, Math.max(0, CUT.findLastIndex((c) => c <= k))), u = part(k, CUT[i], CUT[i + 1]); out.lerpVectors(hops[i], hops[i + 1], u); out.y += [0.5, 1.1, 1.3, 1.2, 0.5][i] * 4 * u * (1 - u); return out }
    // What it leaves behind on the way: lying on the hills, not hanging in the air.
    const WAY = Array.from({ length: 141 }, (_, i) => { const p = fly(i / 140), u = V(p.x, 0, p.z); u.y = Math.max(0, level(u.x, u.z)); if (i < 12) u.y = Math.max(u.y, lerp(TOP + 0.03, 0.1, ramp(i, 7, 12))); u.x += 0.12 * Math.sin(i * 0.35); return u }); WAY[0].copy(at(0.05, 0.1)).y += 0.03; WAY[140].copy(name.put(f.x, f.y, 0.07)); hops[5] = PEAK
    { const g = new T.TubeGeometry(new T.CatmullRomCurve3(WAY), 420, 0.035, 6); thread.geometry = g }
    const loose = kit.live(root), tail = kit.mesh(loose, new T.CylinderGeometry(0.02, 0.02, 1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5), steel); tail.castShadow = false

    // ---------- the sun: it comes along the horizon, and never goes below ----------
    const sun = kit.live(root), disc = kit.mesh(sun, new T.SphereGeometry(1, 40, 28), new T.MeshBasicMaterial({ color: '#ffd873' })); disc.castShadow = false; const glare = kit.halo(sun, '#ff9a3c', 6.4, 0, 0, 0, { always: true, strength: 0.6 }); glare.renderOrder = -1
    const HOMES = V(FOOT.x, 0, -24), SUNR = 1.25, sunAt = (t: number, out = V()) => out.set(HOMES.x - 11 * (1 - ramp(t, 0, SIT)), 3.5 - 2.5 * ramp(t, 6, SIT), HOMES.z)
    const p = V(), q = V(), ball = (t: number, out = V()) => (t < ROLL ? out.copy(BALL) : fly(part(t, ROLL, SPRING) ** 0.9, out))
    const mid: [number, number, number] = [6.6, 0.5, 8.5], cape: [number, number, number] = [CX, TOP + 0.55, CZ]
    const REEL = '74:.5 78:.5 81:.5 78:.5 86:.5 81:.5 78:.5 81:.5 79:.5 83:.5 86:.5 83:.5 81:.5 78:.5 74:.5'
    return {
      seconds: END,
      cues: [
        [0, () => { sound.hiss({ from: 420, to: 700, dur: 2, vol: 0.08 }); sound.tune('62:1 69:1 74:2', { bpm: 130, voice: 'glass', vol: 0.05 }) }], [TUG, () => sound.note(50, { voice: 'glass', dur: 0.8, vol: 0.12 })], [TUG + 0.35, () => sound.glide(120, 200, { dur: 0.3, vol: 0.07, type: 'triangle' })],
        [SPIN, () => { sound.glide(140, 700, { dur: 0.95, vol: 0.08, type: 'sawtooth' }) }], ...beat(SPIN, 0.09, 10, (i) => sound.note(80 + i, { voice: 'glass', dur: 0.05, vol: 0.05 })), ...CUT.slice(1, 5).map((c, i): Cue => [ROLL + (SPRING - ROLL) * c ** (1 / 0.9), () => { sound.note(38 + i * 2, { voice: 'bell', dur: 0.9, vol: 0.17 }); sound.note(26, { voice: 'wood', dur: 0.3, vol: 0.3 }); sparks.burst(hops[i + 1].clone().setY(hops[i + 1].y - 0.4), { n: 14, colors: ['#c9a36a', '#a8743f', '#e0c48a'], up: 1.4, speed: 1.1 }) }]),
        [ROLL + 0.1, () => sound.tune(REEL, { bpm: 246, voice: 'glass', vol: 0.09 })], ...beat(ROLL + 0.1, 0.2439, 8, (i) => sound.note(i % 2 ? 62 : [38, 43, 45, 45][Math.floor(i / 2)], { voice: 'wood', dur: 0.12, vol: i % 2 ? 0.07 : 0.18 })),
        // Sproing.
        [SPRING, () => { sound.glide(90, 900, { dur: 0.35, vol: 0.12, type: 'sawtooth' }); sound.note(38, { voice: 'bell', dur: 1.6, vol: 0.2 }); [62, 69, 74, 78, 81, 86].forEach((n, i) => sound.note(n, { voice: 'glass', dur: 1.6, vol: 0.08, delay: i * 0.03 })) }], [FLAT, () => { sound.note(26, { voice: 'wood', dur: 0.5, vol: 0.4 }); sound.hiss({ from: 500, to: 2400, dur: 0.5, vol: 0.12 }); sparks.burst([PEAK.x, 0.3, PEAK.z], { n: 40, colors: ['#e0d8c0', '#c9bd9c', '#ffffff'], up: 1.6, speed: 4.5, size: 0.05 }) }], ...beat(FLAT + 0.05, 0.2, 7, (i) => sound.glide(420 - i * 12, 250 - i * 6, { dur: 0.16, vol: 0.075 * 0.72 ** i, type: 'triangle' })),
        [BACK + 0.3, () => sound.glide(330, 170, { dur: 0.7, vol: 0.08, type: 'triangle' })], [BACK + 0.95, () => { for (const n of [57, 61]) sound.note(n, { voice: 'brass', dur: 0.32, vol: 0.11 }) }],
        [SIT - 0.9, () => sound.glide(290, 880, { dur: 0.95, vol: 0.05 })], [SIT, () => { sound.note(62, { voice: 'bell', dur: 1.6, vol: 0.16 }); sound.tune('74:.5 78:.5 81:.5 86:2.5', { bpm: 220, voice: 'glass', vol: 0.09 }) }], ...beat(SIT + 0.35, 0.13, 10, (i) => { sound.hiss({ from: 4200, to: 2800, dur: 0.05, vol: 0.1 }); if (i % 3 === 0) sound.note(96, { voice: 'wood', dur: 0.03, vol: 0.05 }) }), chord(sound, SIT + 0.1, [38, 50, 57, 62, 66], { dur: 2.2 }), chord(sound, WIDE + 0.8, [38, 50, 57, 62, 66, 74], { dur: 1.8 }),
      ],
      shots: [
        { at: 0, turn: -34, pitch: 19, near: 0.094, target: cape }, { at: ROLL - 0.2, turn: -26, pitch: 20, near: 0.1, target: cape },
        ...follow((t) => ball(t), ROLL + 0.25, SPRING - 0.55, () => ({ turn: -4, pitch: 36, near: 0.21 }), 0.35), { at: SPRING - 0.05, turn: 0, pitch: 47, near: 0.34, target: mid }, { at: BACK - 0.35, turn: 0, pitch: 50, near: 0.335, target: mid }, { at: BACK + 0.8, turn: 0, pitch: 9, near: 0.105, target: cape }, { at: WIDE - 0.1, turn: 0, pitch: 9, near: 0.105, target: cape }, { at: WIDE + 1.3, turn: 0, pitch: 25, near: 0.56, target: [4, 0, 0.5] }, { at: END, turn: 0, pitch: 25, near: 0.56, target: [4, 0, 0.5] },
      ],
      light: (t) => ({ night: 0, sky: ['#6f7fc0', '#ffb469'], sun: '#ffab5e', much: 0.95 * hold(t, 0, 0.7, END - 0.25, END + 0.3) }),
      play(t) {
        const spin = ramp(t, SPIN, ROLL)
        ball(t, p); globe.visible = t < SPRING; globe.position.copy(p); globe.scale.setScalar(R); if (t < ROLL) { globe.rotation.set(0, 14 * spin * spin, 0.05 * boing(t, TUG, 24, 5)); globe.position.y += 0.06 * spin * Math.abs(Math.sin(t * 24)) } else { ball(t + 0.02, q).sub(p); globe.rotation.set((t - ROLL) * 11, Math.atan2(q.x, q.z), 0, 'YXZ') }
        tilt.rotation.z = 0.33 * (1 - spin); 
        // Open in under half a second, and then it cannot stop shaking.
        const open = part(t, SPRING, FLAT), wound = (1 - open) ** 2.2 , shake = Math.abs(boing(t, FLAT - 0.04, 15.7, 2.3)); for (const { o, to, a, b } of coil) { o.visible = t >= SPRING; if (to) o.position.copy(to).multiplyScalar(1 - wound - shake).addScaledVector(a!, wound).addScaledVector(b!, shake); else { o.morphTargetInfluences![0] = wound; o.morphTargetInfluences![1] = shake } }
        thread.visible = t > ROLL; const n = thread.geometry.index!.count; thread.geometry.setDrawRange(0, Math.floor((n * (0.8 * part(part(t, ROLL, SPRING) ** 0.9, 0, 0.8) + 0.2 * open)) / 36) * 36)

        // The child: one small tug, one big one, and then it was not me.
        const pull = hold(t, TUG - 0.1, TUG, TUG + 0.2, TUG + 0.35) * 0.6 + ramp(t, TUG + 0.35, SPIN + 0.1), kid = at(0.62 + 0.35 * pull, 0.32 + 0.1 * pull); child.g.position.copy(kid).add(V(0, 0.07 * hop(t, SPIN + 0.2, SPIN + 0.5), 0)); const guilty = ramp(t, BACK, BACK + 0.3); child.g.rotation.y = lerp(towards(kid, BALL), 0.1, t < ROLL ? 0 : guilty) + (t > ROLL && t < BACK ? 2.6 : 0); child.armR.rotation.x = child.armL.rotation.x = lerp(-1.35, 0.5, guilty) + 0.3 * pull; child.g.rotation.x = -0.25 * hold(t, TUG + 0.3, SPIN, SPIN + 0.1, SPIN + 0.3); child.head.rotation.y = 0.5 * Math.sin(t * 5) * hold(t, BACK + 0.3, BACK + 0.6, SIT - 0.6, SIT - 0.3)
        child.g.updateMatrixWorld(true); q.set(0.03, 0.31, 0.15).applyMatrix4(child.g.matrixWorld); root.worldToLocal(q); const hook = t < ROLL ? V(BALL.x + 0.4, BALL.y - 0.3, BALL.z + 0.18) : WAY[0]; loose.visible = t < END; loose.position.copy(hook); tail.scale.z = hook.distanceTo(q); loose.lookAt(root.localToWorld(q.clone()))

        const oh = hold(t, ROLL - 0.5, ROLL - 0.2, BACK + 1.1, BACK + 1.6), snap = t > SIT + 0.2
        folk.forEach(({ g, armL, armR, cam, home, i, head }) => { g.position.copy(home).setY(TOP + 0.05 * hop(t, ROLL - 0.35 + i * 0.05, ROLL - 0.05 + i * 0.05)); g.rotation.y = lerp(towards(home, FOOT), t < ROLL + 0.5 ? towards(home, FOOT) : 0.3 * (i - 1.5) * 0.4, oh * (snap ? 0 : 1)); const up = snap || t < ROLL - 0.5 ? 1 : 0; armL.rotation.x = armR.rotation.x = up ? -2.05 : -0.25 - 2.5 * oh * (t < ROLL + 0.4 ? 1 : 0); cam.visible = !!up; head.rotation.x = -0.1 * up; flash[i].visible = snap && Math.floor(t * 7.7 + i * 2.6) % 4 === 0 && t < END - 0.6 || (t < ROLL - 0.6 && Math.floor(t * 4 + i) % 7 === 0) })
        const c = ramp(t, SPIN + 0.4, ROLL + 0.6), k = at(lerp(1.75, 0.95, c), 0.62 - 0.05 * c); if (t > BACK - 0.5) k.copy(at(-0.62, 0.35)); keeper.g.position.copy(k).add(V(0, 0.05 * Math.abs(Math.sin(t * 14)) * (c > 0 && c < 1 ? 1 : 0), 0)); const proud = ramp(t, SIT + 0.1, SIT + 0.4); keeper.g.rotation.y = t < BACK - 0.5 ? towards(k, BALL) : lerp(towards(k, FOOT), 0.15, Math.max(proud, hold(t, BACK + 0.9, BACK + 1.1, SIT - 0.7, SIT - 0.4))); keeper.armL.rotation.x = -2.7 * hold(t, ROLL - 0.3, ROLL, ROLL + 1, ROLL + 1.2); keeper.armL.rotation.z = -1.35 * proud; keeper.g.rotation.x = 0.4 * hold(t, SIT + 0.5, SIT + 0.8, SIT + 1.1, SIT + 1.4); keeper.head.rotation.y = 0.8 * Math.sin((t - BACK) * 7) * hold(t, BACK + 0.9, BACK + 1, BACK + 1.7, BACK + 1.9)
        // More visitors, straight from the bus.
        late.forEach((o, i) => { const s = part(t, BACK + 0.55 + i * 0.1, BACK + 1.75 + i * 0.08), x = [-1.3, -0.98, 0.3, 0.75, 1.35][i], z = [0.72, 0.9, 1.05, 0.85, 0.62][i], a = at(x * 0.4 + 0.9, 1.35), b = at(x, z); o.g.visible = s > 0; o.g.position.lerpVectors(a, b, s); o.g.position.y = TOP; o.g.rotation.y = s < 1 ? towards(a, b) : towards(b, FOOT); o.walk(t * 15, s > 0 && s < 1 ? 0.7 : 0); if (s >= 1) { const cheer = hold(t, SIT + 0.1 + i * 0.05, SIT + 0.3 + i * 0.05, SIT + 1.5, SIT + 1.9); o.armL.rotation.x = o.armR.rotation.x = -2.8 * cheer; o.g.position.y += 0.07 * hop((t - SIT) % 0.4, 0, 0.4) * cheer } })
        sunAt(t, sun.position); sun.scale.setScalar(SUNR * (1 + 0.05 * boing(t, SIT, 14, 4)))
      },
    }
  },
})
