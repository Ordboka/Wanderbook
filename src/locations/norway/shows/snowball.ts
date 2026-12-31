import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { coat } from '@/engine/landscape'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, chord, crowd, mould } from '@/engine/stagecraft'
import { cast, type Who } from '../cast'
import { BLUE, RED, TAU, WHITE, atlas, banner, chase, clear, drums, isTall, land, score, seaward, trek, views } from '../stage'

export const title = 'It is only a snowball'

const ROAD: [number, number][] = [[70.4, 26.6], [69.8, 24.4], [69.3, 21.2], [68.8, 18.6], [67.6, 15.8], [66, 13.9], [64.6, 12.3], [63.4, 11], [62.5, 9.6], [61.5, 9.2], [60.6, 8.9]]
/** Who stands in the way, how far down the road, and where on the ball that leaves them. */
const HIT: [Who, number][] = [['finnmark', 0.09], ['troms', 0.25], ['nordland', 0.42], ['trondelag', 0.64], ['more-romsdal', 0.76], ['innlandet', 0.84], ['vestland', 0.9], ['buskerud', 0.95]]
const LAST: Who[] = ['oslo', 'telemark', 'rogaland', 'agder', 'vestfold', 'ostfold', 'svalbard']

export default defineFinale({
  text: 'It is 1,700 km from the North Cape to Lindesnes in the south, as the crow flies, and 2,376 km by road. A snowball that starts in Finnmark meets fifteen counties, if nobody stops it. Nobody did.',
  source: 'https://distancecalculator.himmera.com/distance-nordkapp-lindesnes-142128.html',

  // A child in Finnmark makes a snowball and lets go of it. It rolls south, takes one from every county along and leaves the winter behind it. In the south it stops, and there is only one sensible thing to do with that much snow. The lighthouse makes a good nose, until it tickles.
  show(stage) {
    const { kit, root, sound, sparks } = stage, tall = isTall(), { floor } = land(), GO = 2.1, STOP = 10.6, BUILD = 11.5, NOSE = 12.5, HAT = 13, SCARF = 13.5, FLAG = 14.3, TICKLE = 16.6, SNEEZE = 18, END = 22.9, road = trek(ROAD), R = (t: number) => 0.13 + 1.75 * part(t, GO, STOP) ** 1.15
    const roll = (t: number) => lerp(0.015, 1, part(t, GO, STOP) ** 1.45), when = (k: number) => GO + (STOP - GO) * ((k - 0.015) / 0.985) ** (1 / 1.45), HOME = road.at(1).clone(), clock = { t: 0 }
    clear(stage, (x, z) => Math.hypot(x - HOME.x, z - HOME.z) < 3.1, () => clock.t > STOP - 1.2 && clock.t < END - 0.05); away(root, stage.target('slowtv'), () => clock.t > STOP - 1.2 && clock.t < END - 0.05)

    // ---------- the winter behind it: painted on the ground itself ----------
    const { map, uv } = atlas(), cold = { map: { value: map }, from: { value: 2 }, all: { value: 0 } }
    const snow = coat(stage, cold, `vec4 m=texture2D(map,${uv});float n=ns(at.xz*2.3)*.6+ns(at.xz*7.)*.4;float k=max(smoothstep(from-.012,from+.03,m.g+(n-.5)*.05),all*step(n*.9,all));if(m.a>.5&&at.y>-.01&&k>.02){c=vec4(mix(vec3(.93,.965,1.),vec3(.78,.86,.95),n*.45),k);glow=.12;}`, (x, z) => Math.hypot(x, z) < 27 && floor(x, z) > 0)
    const along = (v: T.Vector3) => (seaward(v.x, v.z)[0] + 25) / 46

    // ---------- the snowball, and then the snowman ----------
    const white = (g: T.Object3D, seed: number) => { const s = new T.IcosahedronGeometry(1, 4), a = s.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = 1 + 0.018 * Math.sin(x * 9 + seed) * Math.sin(y * 8 + 1) + 0.014 * Math.sin(z * 13 + x * 5); a.setXYZ(i, x * n, y * n, z * n) } s.computeVertexNormals(); const m = new T.Mesh(s, new T.MeshStandardMaterial({ color: '#f6faff', roughness: 0.95, emissive: '#8fa8c8', emissiveIntensity: 0.16 })); m.castShadow = m.receiveShadow = true; m.userData.keep = true; g.add(m); return m }
    const ball = kit.live(root), core = white(ball, 1), man = kit.live(root, HOME.x, HOME.y - 0.35, HOME.z), belly = kit.live(man), chest = kit.live(man), face = kit.live(man); white(belly, 2).scale.setScalar(2.15); white(chest, 3).scale.setScalar(1.6); white(face, 4).scale.setScalar(1.18)
    for (const [i, y] of [0.72, 0.1, -0.5].entries()) kit.ball(chest, ['#c23a2c', '#f4f1ea', '#23365c'][i], 0.15, 0, y, Math.sqrt(1.62 ** 2 - y * y) * 0.99)
    for (const s of [-1, 1]) kit.ball(face, '#22202b', 0.13, s * 0.4, 0.3, 1.04, 0.15, 0.09); const lids = [-1, 1].map((s) => { const l = kit.live(face, s * 0.4, 0.3, 1.07); kit.ball(l, '#eef4fb', 0.17, 0, 0, 0.02, 0.18, 0.1); return l }); for (let i = 0; i < 7; i++) { const a = lerp(-0.72, 0.72, i / 6); kit.ball(face, '#22202b', 0.062, Math.sin(a) * 0.82, -0.3 - 0.2 * Math.cos(a), 1.02 - 0.28 * Math.abs(a)) }
    const nose = kit.live(face, 0, 0.02, 1.08); for (let i = 0; i < 5; i++) { const d = kit.disk(nose, i % 2 ? '#fbf8f0' : '#e0702e', 0.24 - i * 0.03, 0.26, 0, 0, 0, 0.215 - i * 0.03, 14); d.rotation.x = Math.PI / 2; d.position.z = i * 0.26 } kit.ball(nose, kit.lit('#ffe27a'), 0.1, 0, 0, 1.38); const cap = kit.cone(nose, '#c23a2c', 0.12, 0.16, 0, 0, 0, 12); cap.rotation.x = Math.PI / 2; cap.position.z = 1.43
    const hat = kit.live(face); kit.disk(hat, '#1d1b22', 1.12, 0.09, 0, 0, 0, 1.12, 26); kit.lathe(hat, '#1d1b22', [[0.72, 0], [0.7, 0.55], [0.62, 0.72], [0, 0.68]], 0, 0.05, 0, 22); kit.disk(hat, '#c23a2c', 0.75, 0.16, 0, 0.09, 0, 0.74, 22)
    const scarf = kit.live(man), knit = (from: number, to: number) => { const n = Math.round((to - from) * 5), g = kit.live(scarf); for (let i = 0; i < n; i++) { const a = from + ((i + 0.5) / n) * (to - from), c = [RED, RED, RED, WHITE, BLUE, BLUE, WHITE][i % 7], b = kit.box(g, c, 0.27, 0.42, 0.24, 0, -0.21, 0); b.position.set(Math.sin(a) * 1.13, 0.06 * Math.sin(a * 2), Math.cos(a) * 1.13); b.rotation.y = a } }; knit(0, TAU)
    const tail = kit.live(scarf, 0.55, -0.1, 1.05); for (let i = 0; i < 9; i++) kit.box(tail, [RED, RED, WHITE, BLUE, WHITE, RED, RED, RED, WHITE][i], 0.44, 0.17, 0.12, 0, -0.17 * (i + 1), 0.03 * i)
    const arms = [-1, 1].map((s) => { const a = kit.live(chest, s * 1.4, 0.35, 0); kit.rod(a, '#7a5236', [0, 0, 0], [s * 1.5, 0.75, 0.15], 0.085); for (const [u, v, w] of [[0.5, 0.45, 0], [0.62, 0.05, 0.25], [0.2, 0.55, 0.1]]) kit.rod(a, '#7a5236', [s * 1.42, 0.7, 0.14], [s * (1.42 + u * 0.9), 0.7 + v, 0.14 + w], 0.045); return a }), mast = kit.live(arms[1], 1.6, 0.85, 0.2); kit.disk(mast, '#fbf8f0', 0.05, 4.4, 0, -0.9, 0, 0.04, 10); kit.ball(mast, '#e2b04a', 0.1, 0, 3.52, 0); const cloth = banner(mast, 3.5)

    // ---------- who came along ----------
    const child = cast(kit, root, 'akershus')[0], crew = cast(kit, root, ...HIT.map(([w]) => w)), more = cast(kit, root, ...LAST), hits = HIT.map(([, k]) => when(k) - 0.06), stuck = HIT.map((_, i) => ({ d: V(Math.sin(i * 2.4) * 0.85, 0.5 * Math.sin(i * 1.7), Math.cos(i * 2.4) * 0.85).normalize() })), ring = [...HIT.map(([w]) => w), ...LAST].map((_, i) => { const a = lerp(-1.75, 1.75, i / 14), r = 3.15 + 0.35 * (i % 2), v = V(HOME.x + Math.sin(a) * r, 0, HOME.z + Math.cos(a) * r); return v.setY(floor(v.x, v.z)) })
    const twigs = crowd(root, mould((g) => { kit.cone(g, '#2f6b4a', 0.13, 0.34, 0, 0.05, 0, 6); kit.disk(g, '#6b4a35', 0.025, 0.08, 0, 0, 0, 0.025, 5) }), 34), flakes = crowd(root, mould((g) => { kit.mesh(g, new T.IcosahedronGeometry(0.05, 0), '#ffffff') }), 700, new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#9fb8d8', emissiveIntensity: 0.4 }))
    const p = V(), a = V(), b = V(), q = new T.Quaternion(), spin = new T.Quaternion(), e = new T.Euler(), turn = new T.Quaternion(), UP = V(0, 1, 0), begin = road.at(0.015).clone(), HEAD: [number, number, number] = [HOME.x + 0.3, HOME.y + 5.5, HOME.z]
    // How far it has rolled, seen from the ball: small ones spin faster.
    const turned = [0]; { let last = road.at(roll(GO)).clone(); for (let i = 1; i <= 400; i++) { const t = GO + ((STOP - GO) * i) / 400; road.at(roll(t), a); turned.push(turned[i - 1] + a.distanceTo(last) / R(t)); last = a.clone() } }
    const nod = (t: number) => { const i = part(t, GO, STOP) * 400, f = Math.floor(i); return lerp(turned[f], turned[Math.min(400, f + 1)], i - f) }
    return {
      seconds: END,
      cues: [
        ...[0.5, 0.85, 1.2].map((s): Cue => [s, () => sound.hiss({ from: 2600, to: 1500, dur: 0.12, vol: 0.12 })]), [GO, () => sound.tune('79:.5 84:.5', { bpm: 200, voice: 'bell', vol: 0.08 })],
        // It starts like a music box and ends like an avalanche.
        ...score(stage, GO + 0.1, 132, 4, [{ voice: 'glass', vol: 0.07, bars: ['76:.5 79:.5 76:.5 72:.5 74:1 67:1', '76:.5 79:.5 84:.5 79:.5 81:1 74:1', '76:.5 79:.5 76:.5 72:.5 74:1 67:1', '77:.5 76:.5 74:.5 72:.5 74:1 79:1'] }, { voice: 'wood', vol: 0.2, bars: ['', '48 55 43 50', '48 55 43 50', '41 48 43 43'] }, { voice: 'brass', vol: 0.06, bars: ['', '', '64:1 60:1 62:1 55:1', '65:.5 64:.5 62:.5 60:.5 62:1 67:1'] }]), ...drums(stage, GO + 3.75, 0.227, 'x-o-x-o-xoxoxoxoxxxx', 0.1),
        ...Array.from({ length: 28 }, (_, i): Cue => [GO + i * 0.3, () => sound.hiss({ from: 260 - i * 5, to: 90, dur: 0.32, vol: 0.02 + i * 0.006 })]), ...hits.map((s, i): Cue => [s, () => { sound.hiss({ from: 1600, to: 300, dur: 0.14, vol: 0.2 }); sound.note(64 - i * 3, { voice: 'wood', dur: 0.2, vol: 0.2 }); road.at(roll(s), a); sparks.burst(a.setY(a.y + R(s)), { n: 20, colors: ['#ffffff', '#dbe8f6'], up: 1.6, speed: 1.6, size: 0.07 }) }]),
        [STOP, () => { sound.note(26, { voice: 'wood', dur: 0.9, vol: 0.45 }); sound.hiss({ from: 700, to: 80, dur: 0.6, vol: 0.28 }) }], ...[0, 0.22, 0.44].map((d, i): Cue => [BUILD + d, () => { sound.note([31, 38, 43][i], { voice: 'wood', dur: 0.5, vol: 0.4 }); sound.hiss({ from: 900, to: 160, dur: 0.25, vol: 0.24 }); sparks.burst(V(HOME.x, HOME.y + [0.4, 3, 5][i], HOME.z + 1), { n: 50, colors: ['#ffffff', '#dbe8f6'], up: 1.5, speed: 3, size: 0.1, spread: 1 }) }]),
        [NOSE, () => { sound.note(55, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.note(79, { voice: 'bell', dur: 0.5, vol: 0.1 }) }], [HAT, () => { sound.note(59, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.note(83, { voice: 'bell', dur: 0.5, vol: 0.1 }) }], [SCARF, () => { sound.hiss({ from: 800, to: 2200, dur: 0.2, vol: 0.2 }); sound.note(86, { voice: 'bell', dur: 0.5, vol: 0.1 }) }],
        [FLAG, () => { sound.hiss({ from: 500, to: 2400, dur: 0.5, vol: 0.25 }); [36, 48, 55, 60, 64, 67, 72, 76, 79].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.9, vol: 0.058 })); sound.note(24, { voice: 'wood', dur: 0.8, vol: 0.4 }) }],
        [TICKLE, () => sound.glide(320, 520, { dur: 0.35, vol: 0.09 })], [TICKLE + 0.5, () => sound.glide(340, 640, { dur: 0.35, vol: 0.1 })], [TICKLE + 0.95, () => sound.glide(360, 900, { dur: 0.4, vol: 0.11 })],
        [SNEEZE, () => { sound.hiss({ from: 5200, to: 120, dur: 1.1, vol: 0.4 }); sound.glide(500, 70, { dur: 0.4, type: 'sawtooth', vol: 0.12 }); sound.note(24, { voice: 'wood', dur: 0.8, vol: 0.45 }) }], [SNEEZE + 1.5, () => sound.tune('79:.5 84:.5', { bpm: 200, voice: 'bell', vol: 0.08 })], ...score(stage, SNEEZE + 2, 132, 4, [{ voice: 'brass', vol: 0.065, bars: ['72:.5 74:.5 76:.5 79:.5 84:2'] }, { voice: 'glass', vol: 0.06, bars: ['84:.5 86:.5 88:.5 91:.5 96:2'] }]), chord(sound, SNEEZE + 2.9, [36, 48, 60, 64, 67, 72], { dur: 1 }),
      ] as Cue[],
      shots: views(tall, [
        { at: 0, yaw: 24, pitch: 20, near: 0.075, target: begin.clone().setY(begin.y + 0.3) }, { at: GO, yaw: 24, pitch: 20, near: 0.075, target: begin.clone().setY(begin.y + 0.3) },
        ...chase((t) => road.at(roll(t)), GO + 0.4, STOP - 0.3, (t) => ({ yaw: lerp(24, 8, ramp(t, GO, STOP)), pitch: lerp(24, 30, ramp(t, GO, STOP)), near: lerp(0.1, 0.36, part(t, GO + 0.3, STOP)), high: lerp(0.088, 0.313, part(t, GO + 0.3, STOP)) }), { up: 0.7 }),
        { at: BUILD + 0.5, yaw: 6, pitch: 17, near: 0.33, high: 0.299, target: [HOME.x, HOME.y + 3.6, HOME.z] }, { at: FLAG + 0.3, yaw: 4, pitch: 15, near: 0.4, high: 0.354, target: [HOME.x + 0.9, HOME.y + 4, HOME.z] }, { at: TICKLE - 0.5, yaw: 0, pitch: 15, near: 0.4, high: 0.354, target: [HOME.x + 0.9, HOME.y + 4, HOME.z] },
        { at: TICKLE + 0.6, yaw: 16, pitch: 10, near: 0.17, high: 0.163, target: HEAD }, { at: SNEEZE - 0.05, yaw: 18, pitch: 10, near: 0.15, high: 0.15, target: HEAD }, { at: SNEEZE + 0.9, yaw: 6, pitch: 26, near: 0.52, high: 0.422, target: [HOME.x + 2, HOME.y + 2.5, HOME.z] }, { at: END, yaw: 4, pitch: 28, near: 0.54, high: 0.435, target: [HOME.x + 2, HOME.y + 2.3, HOME.z] },
      ]),
      light: (t) => ({ night: 0, sky: ['#6aa6e0', '#e9f1f8'], sun: '#fff6ea', much: 0.7 * hold(t, 0, 1.5, END - 1.2, END) }),
      play(t) {
        clock.t = t; const off = t > END - 0.05, rolling = t < BUILD; road.at(roll(t), p); const r = t < GO ? 0.13 * pop(part(t, 0.4, 1.3)) : R(t) + 0.12 * boing(t, STOP, 14, 4), w = road.way(roll(t))
        cold.from.value = t < GO ? 2 : along(p) + 0.01; cold.all.value = 1.3 * part(t, SNEEZE + 0.05, SNEEZE + 0.9); snow.visible = t > GO && !off; if (t > STOP) cold.from.value = lerp(along(road.at(1, a)) + 0.01, -0.5, part(t, SNEEZE + 0.05, SNEEZE + 0.7))
        // ---------- the child who only wanted to throw it at somebody ----------
        child.g.visible = !off; const far = t > SNEEZE + 0.5; if (far) child.g.position.set(HOME.x + 0.2, 0, HOME.z + 4.6); else child.g.position.set(begin.x + 0.42, 0, begin.z + 0.2); child.g.position.y = floor(child.g.position.x, child.g.position.z) + 0.16 * hop(t, GO, GO + 0.35) + 0.16 * hop(t, GO + 0.4, GO + 0.75); child.g.rotation.y = far ? 1.6 : Math.PI + 0.5; child.go(t * 8, 0.25); if (t < GO) child.armR!.rotation.x = child.armL!.rotation.x = -1.2 + 0.25 * Math.sin(t * 17)
        // ---------- rolling ----------
        ball.visible = rolling && t > 0.4 && !off; ball.position.set(p.x, p.y + r * 0.86, p.z); if (t < GO) ball.position.y += 0.2 * (1 - ramp(t, GO - 0.35, GO)); core.scale.setScalar(Math.max(0.01, r)); turn.setFromAxisAngle(UP, w); spin.setFromAxisAngle(a.set(0, 0, 1), -nod(t)); q.copy(turn).multiply(spin); core.quaternion.copy(q)
        const land1 = (i: number) => part(t, BUILD - 0.05, BUILD + 0.45 + (i % 5) * 0.06)
        crew.forEach((c, i) => {
          const on = t > hits[i], fly = land1(i); c.g.visible = !off; c.g.scale.setScalar(lerp(1.05, 1.25, on ? 1 : 0))
          if (!on) { road.at(HIT[i][1], a); const wy = road.way(HIT[i][1]), near = ramp(t, hits[i] - 0.9, hits[i] - 0.5); c.g.position.copy(a); c.g.position.y += 0.12 * near * Math.abs(Math.sin(t * 14)); c.g.rotation.set(0, wy + Math.PI, 0); c.go(t * 16, 0.15 + 0.85 * near) }
          else if (rolling || fly < 1) {
            // Feet in the snow, the rest of them outside, once round for every turn.
            b.copy(stuck[i].d).applyQuaternion(q); a.copy(ball.position).addScaledVector(b, r * 0.93); if (!rolling || fly > 0) a.lerp(ring[i], fly).setY(lerp(a.y, ring[i].y, fly) + 2.6 * 4 * fly * (1 - fly) * 0.6); c.g.position.copy(a); if (fly > 0) c.g.rotation.set((1 - fly) * 6, -Math.PI / 2, (1 - fly) * 4); else c.g.quaternion.setFromUnitVectors(UP, b); c.go(t * 20 + i, 1)
          } else stand(c, i)
        })
        more.forEach((c, j) => { const i = HIT.length + j, k = part(t, BUILD - 0.4 + j * 0.05, BUILD + 0.55 + j * 0.05); c.g.visible = t > BUILD - 0.4 && !off; c.g.scale.setScalar(1.25); if (k < 1) { a.set(HOME.x + (ring[i].x - HOME.x) * 2.1, 0, HOME.z + (ring[i].z - HOME.z) * 2.1); c.g.position.lerpVectors(a, ring[i], k); c.g.position.y = floor(c.g.position.x, c.g.position.z); c.g.rotation.set(0, Math.atan2(-(ring[i].z - a.z), ring[i].x - a.x), 0); c.go(t * 15 + i, 1); c.g.scale.setScalar(1.25 * pop(part(k, 0, 0.25))) } else stand(c, i) })
        function stand(c: (typeof crew)[number], i: number) { const cheer = Math.max(hop(t, FLAG + dice(i) * 0.15, FLAG + 0.45 + dice(i) * 0.15), hop(t, FLAG + 0.7 + dice(i) * 0.2, FLAG + 1.1 + dice(i) * 0.2), hop(t, SNEEZE + 2.2 + dice(i) * 0.3, SNEEZE + 2.7 + dice(i) * 0.3)), blown = hold(t, SNEEZE, SNEEZE + 0.12, SNEEZE + 0.5, SNEEZE + 0.9), away1 = a.set(ring[i].x - HOME.x, 0, ring[i].z - HOME.z).normalize(); c.g.position.copy(ring[i]).addScaledVector(away1, 0.5 * blown); c.g.position.y = floor(c.g.position.x, c.g.position.z) + 0.3 * cheer; c.g.rotation.set(0, lerp(Math.atan2(away1.z, -away1.x), -Math.PI / 2, ramp(t, FLAG - 0.2, FLAG + 0.1)), 0.5 * blown); c.go(t * 8 + i, 0.25 + 0.7 * blown) }
        // Spruces that were in the way.
        for (let i = 0; i < twigs.n; i++) { const k = 0.06 + 0.92 * (i / twigs.n), on = t > when(k); b.set(dice(i, 1) - 0.5, dice(i, 2) - 0.5, dice(i, 3) - 0.5).normalize(); b.applyQuaternion(q); a.copy(ball.position).addScaledVector(b, r * 0.95); twigs.put(i, a, turn.setFromUnitVectors(UP, b), on && rolling && !off ? 0.9 + 0.5 * dice(i, 4) : 0) } twigs.send()

        // ---------- three balls make one snowman ----------
        const up = (i: number) => part(t, BUILD + i * 0.22 - 0.2, BUILD + i * 0.22), sq = (i: number) => boing(t, BUILD + i * 0.22, 15, 5) * 0.09, ach = 0.10 * hold(t, TICKLE, TICKLE + 0.3, TICKLE + 0.35, TICKLE + 0.5) + 0.17 * hold(t, TICKLE + 0.5, TICKLE + 0.8, TICKLE + 0.85, TICKLE + 0.95) + 0.34 * hold(t, TICKLE + 0.95, SNEEZE - 0.1, SNEEZE - 0.03, SNEEZE + 0.05), tchoo = hold(t, SNEEZE - 0.02, SNEEZE + 0.06, SNEEZE + 0.3, SNEEZE + 0.8)
        man.visible = t > BUILD - 0.2 && !off; man.rotation.y = 0.12; belly.position.y = 1.85; belly.scale.set(1 + sq(0), 1 - sq(0), 1 + sq(0)); belly.visible = up(0) >= 0.99 || t > BUILD - 0.02; for (const [i, g, y] of [[1, chest, 4.35], [2, face, 6.35]] as const) { g.visible = up(i) > 0; g.position.set(0, y + 7 * (1 - up(i) ** 2) * 0.6, 0); g.scale.set(1 + sq(i), 1 - sq(i), 1 + sq(i)) }
        chest.rotation.x = -ach * 0.5 + tchoo * 0.22; face.rotation.x = -ach + tchoo * 0.22; face.position.z = -ach * 1.2 + tchoo * 0.9; face.rotation.y = 0.12 * Math.sin(t * 1.7) * (1 - part(t, TICKLE, TICKLE + 0.2)); lids.forEach((l) => { const k = Math.max(tchoo, hold(t, TICKLE + 0.9, TICKLE + 1.1, SNEEZE + 0.3, SNEEZE + 0.7), hold(t, FLAG + 1.4, FLAG + 1.48, FLAG + 1.52, FLAG + 1.6)); l.visible = k > 0.5 })
        const on = (g: T.Object3D, at: number) => { const k = part(t, at - 0.16, at); g.visible = k > 0; return k }; nose.position.z = 1.05 + 4 * (1 - on(nose, NOSE)); nose.scale.setScalar(1 + 0.12 * boing(t, NOSE, 18, 5) + 0.05 * Math.sin(t * 30) * hold(t, TICKLE, TICKLE + 0.1, SNEEZE - 0.1, SNEEZE)); hat.position.set(0, 0.86 + 3.4 * (1 - on(hat, HAT)) + 2.4 * hop(t, SNEEZE, SNEEZE + 1.1), -0.08); hat.rotation.set(-0.08 + 0.05 * boing(t, HAT, 18, 5), hop(t, SNEEZE, SNEEZE + 1.1) * 5, 0.1); on(scarf, SCARF); scarf.position.set(0, 5.45, 0); scarf.scale.setScalar(pop(part(t, SCARF - 0.16, SCARF + 0.2)) || 0.01); tail.rotation.set(-0.1 - 1.2 * tchoo, 0, 0.12 * Math.sin(t * 3))
        const wave = ramp(t, FLAG - 0.25, FLAG); arms.forEach((m, i) => { m.visible = t > NOSE - 0.2; m.scale.setScalar(pop(part(t, NOSE - 0.2, NOSE + 0.1)) || 0.01); m.rotation.z = i ? lerp(-0.9, 0.12, wave) + 0.07 * Math.sin(t * 2.4) * wave : 0.25 - 0.3 * Math.sin(t * 5) * hold(t, FLAG, FLAG + 0.3, TICKLE - 0.4, TICKLE) + 0.9 * tchoo }); mast.visible = t > FLAG - 0.25; mast.scale.setScalar(pop(part(t, FLAG - 0.25, FLAG)) || 0.01); mast.rotation.z = -arms[1].rotation.z; cloth.m.position.set(0.05, 2.2, 0); if (mast.visible) cloth.blow(t, 0.9 + tchoo, Math.max(0.05, pop(part(t, FLAG, FLAG + 0.4))))
        // ---------- and what comes out ----------
        const s0 = t - SNEEZE; flakes.mesh.visible = s0 > 0 && !off; if (s0 > 0) for (let i = 0; i < flakes.n; i++) { const g = i / flakes.n, sp = 3 + 12 * dice(i, 1), an = (dice(i, 2) - 0.5) * 2.6 + 0.3, k = 1 - Math.exp(-s0 * 2.2); a.set(HOME.x + Math.sin(an) * sp * k, 0, HOME.z + 1 + Math.cos(an) * sp * k * 0.9 - 5 * k * g); a.y = Math.max(0, HOME.y + 6 + (3 * dice(i, 3) - 1) * k - s0 * (1.1 + dice(i, 4))); a.x += 0.2 * Math.sin(t * 2 + i); flakes.put(i, a, turn.setFromEuler(e.set(t + i, t * 2, 0)), a.y <= 0.02 ? 0 : 1.6) } flakes.send()
      },
    }
  },
})
