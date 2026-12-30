import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, onLand } from '@/engine/stagecraft'
import { crab } from '../kirkenes/crab'
import { NAME, along, clear, lay, towards } from '../stage'

export const title = 'The king walks sideways'
/** The name lies in the Barents Sea along the real coast, seen from the north: the army comes from the east, and that is on the left. 26° east is the line where another law begins, just past the North Cape. */
const YAW = 165.9, AT: [number, number] = [7.55, -16.2], LINE = -0.88

export default defineFinale({
  text: 'The king crab is both a treasure and a pest, so Norway has two rules. East of the North Cape there are quotas, because people live off it. West of it anybody fishing may take as many as they like, to keep it from spreading.',
  source: 'https://snl.no/kongekrabbe',

  // The king rises from the real Varangerfjord with his whole army, and they march sideways round Vardø and along the coast, where nobody may take more than a few of them. Then he puts one leg over the line at the North Cape. On the other side everybody has put the water on.
  show(stage) {
    const { kit, root, sound, sparks } = stage; clear(stage, (p) => p.z < -14.45 || (p.x > 12.5 && p.z < 3 && p.z > -3.2) || p.x > 19 || (p.x > 8.2 && p.x < 12 && p.z < -12.6))
    const RISE = 0.45, CALL = 1.45, GO = 2.1, THERE = 10.9, STEP = 11.9, LIDS = 12.6, BACK = 13.7, SHUF = 14.75, WIDE = 15.7, END = 19
    const name = onLand(stage, NAME, () => 0, { at: AT, wide: 13 }), face = (YAW * Math.PI) / 180, right = V(Math.cos(face), 0, -Math.sin(face)), down = V(Math.sin(face), 0, Math.cos(face))
    const put = (x: number, y: number, out = V()) => out.set(AT[0], -0.02, AT[1]).addScaledVector(right, x * name.size).addScaledVector(down, -y * name.size)
    const HOME = V(16.4, -0.02, 0.15), EDGE = -0.98, low = put(-name.wide / 2 - 0.4, EDGE), way = along(lay([[HOME.x, HOME.z], [18.3, 0.1], [20.4, -1.3], [22, -3.2], [22.55, -5.2], [21.5, -8.1], [18.8, -11], [16.2, -13.2], [low.x, low.z]], () => 0, -0.02))

    // ---------- the army: every crab knows its place ----------
    const small = mould((g) => {
      const shell = kit.mesh(g, new T.SphereGeometry(0.4, 9, 6), '#d8392a', 0, 0.42, -0.03); shell.scale.set(1.1, 0.6, 0.95); for (let i = 0; i < 5; i++) kit.mesh(g, new T.ConeGeometry(0.06, 0.16, 4), '#9c241d', Math.cos(i * 1.26) * 0.2, 0.67, Math.sin(i * 1.26) * 0.18)
      const bar = (c: string, a: number[], b: number[], r: number) => { const p = V(...(a as [number, number, number])), q = V(...(b as [number, number, number])), m = kit.mesh(g, new T.CylinderGeometry(r * 0.7, r, p.distanceTo(q), 4), c); m.position.copy(p).lerp(q, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), q.sub(p).normalize()) }
      for (const s of [-1, 1]) { for (const z of [0.24, 0, -0.24]) { bar('#d8392a', [s * 0.3, 0.42, z], [s * 0.72, 0.72, z * 1.8], 0.085); bar('#e9704f', [s * 0.72, 0.72, z * 1.8], [s * 1.0, 0, z * 2.1], 0.06) } bar('#d8392a', [s * 0.26, 0.4, 0.3], [s * 0.44, 0.46, 0.62], 0.09); kit.mesh(g, new T.ConeGeometry(0.13, 0.34, 5), '#f08a66', s * 0.42, 0.62, 0.66); kit.mesh(g, new T.SphereGeometry(0.075, 6, 4), '#ffffff', s * 0.12, 0.68, 0.33); kit.mesh(g, new T.SphereGeometry(0.04, 5, 4), '#1d1a24', s * 0.12, 0.69, 0.4) }
    })
    const spots = name.strokes.flatMap((s) => { const n = Math.max(2, Math.round((s.long * name.size) / 0.185)); return Array.from({ length: n + 1 }, (_, k) => { const v = s.at(k / n), i = s.letter * 50 + k; return { x: v.x + 0.018 * (dice(i, 1) - 0.5), y: v.y + 0.018 * (dice(i, 2) - 0.5) } }) }).sort((a, b) => a.x - b.x), N = spots.length, army = crowd(root, small, N)
    const troops = spots.map((s, i) => { const x0 = -name.wide / 2 - 0.4, run = (s.x - x0) * name.size, rise = (s.y - EDGE) * name.size, long = way.long + run + rise, start = GO + 0.4 + (i / N) * 3.5 + 0.12 * dice(i, 4), a = i * 2.4, far = 0.52 + 0.75 * Math.sqrt(dice(i, 5)), from = V(HOME.x + 0.25 + Math.cos(a) * far * 1.35, -0.02, HOME.z + 0.05 + Math.sin(a) * far * 0.8), side = (dice(i, 7) - 0.5) * 0.7; return { ...s, x0, run, rise, long, start, end: start + 4.95, from, side, up: CALL + 0.1 + 0.45 * dice(i, 8) } })
    const march = (o: (typeof troops)[number], t: number, out: T.Vector3) => {
      const k = part(t, o.start, o.end), d = (1 - (1 - k) ** 1.5) * o.long
      if (d < way.long) { way.at(d / way.long, out); const w = way.at(Math.min(1, d / way.long + 0.02), ahead).sub(out).normalize(), side = o.side * hold(d, 0, 1, way.long - 2.5, way.long); out.x += w.z * side; out.z -= w.x * side; const j = 1 - ramp(d, 0, 2.2); out.x += (o.from.x - HOME.x) * j; out.z += (o.from.z - HOME.z) * j; return out }
      return d < way.long + o.run ? put(o.x0 + (d - way.long) / name.size, EDGE, out) : put(o.x, EDGE + (d - way.long - o.run) / name.size, out)
    }

    // ---------- the king ----------
    const SIZE = 0.66, king = kit.live(root), c = crab(kit, king); king.scale.setScalar(SIZE); const crown = kit.live(c.g, 0, 0.76, 0.02); kit.disk(crown, '#ffc93a', 0.21, 0.1, 0, 0, 0, 0.22, 18); kit.disk(crown, '#7a1f5a', 0.19, 0.07, 0, 0.06, 0, 0.15, 14); for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283; kit.cone(crown, '#ffc93a', 0.07, 0.2, Math.cos(a) * 0.21, 0.08, Math.sin(a) * 0.21, 4); kit.ball(crown, '#ffffff', 0.036, Math.cos(a) * 0.21, 0.29, Math.sin(a) * 0.21) }
    const FRONT = V(LINE + 1.12, -0.02, -18.1), CORNER = put(name.wide / 2 - 0.1, EDGE - 0.08), kingAt = (t: number, out = V()) => { const long = way.long + low.distanceTo(CORNER), n = way.long, d = t < GO + 4.5 ? n * part(t, GO, GO + 4.5) ** 1.1 : lerp(n, long, part(t, GO + 4.5, THERE)); if (d < way.long) return way.at(d / way.long, out); return out.lerpVectors(low, CORNER, (d - way.long) / (long - way.long)).lerp(FRONT, ramp(t, THERE - 1, THERE)) }

    // ---------- the line: 26 degrees east, from the North Cape and out ----------
    const buoys = Array.from({ length: 9 }, (_, i) => { const g = kit.live(root, LINE, 0, -15.35 - i * 0.52); kit.ball(g, i % 2 ? '#ffffff' : '#ffb02e', 0.09, 0, 0.02, 0, 0.075); return g }), sea = kit.live(root); for (let i = 0; i < 8; i++) kit.rod(sea, '#fff3cf', [LINE, 0.02, -15.4 - i * 0.52], [LINE, 0.02, -15.8 - i * 0.52], 0.012)
    const post = kit.live(root, LINE, 0, -16.75); kit.disk(post, '#ffb02e', 0.17, 0.1, 0, -0.03, 0, 0.15, 12); kit.rod(post, '#e9e4d6', [0, 0, 0], [0, 0.72, 0], 0.022); kit.sign(post, '26° Ø', 0.36, 0, 0.76, -0.02).rotation.y = Math.PI

    // ---------- west of it: everybody else ----------
    const crews = [[-2.2, -18.0], [-2.75, -16.7], [-3.5, -17.2], [-3.95, -15.9], [-4.9, -16.7], [-5.35, -17.65], [-6.3, -16.1], [-6.9, -17.0]].map(([x, z], i) => {
      const g = kit.live(root, x, 0, z), at = V(x, 0, z), turn = towards(at, V(LINE + 0.8, 0, -18.1)); g.rotation.y = turn; const b = kit.boat(g, 0, 0, { color: ['#c8372d', '#2f6fa8', '#f0ede2', '#3f8a5a'][i % 4], len: 1.05, cabin: '' }); b.rotation.y = -Math.PI / 2; kit.box(g, '#8a6242', 0.24, 0.03, 0.6, 0, 0.1, -0.12)
      const p = kit.person(g, 0, 0.12, -0.2, { coat: i % 3 ? ['#e2a32e', '#2f7f8f', '#d8573c'][i % 3] : '#ffffff', hair: ['#3a2f2a', '#d8b05a', '#c8c2b8'][i % 3], size: 0.95 }); if (i % 3 === 0) { kit.disk(p.head, '#ffffff', 0.085, 0.12, 0, 0.11, 0, 0.09, 12); for (let k = 0; k < 5; k++) kit.ball(p.head, '#ffffff', 0.06, Math.cos(k * 1.26) * 0.055, 0.25, Math.sin(k * 1.26) * 0.055) } else { kit.lathe(p.head, '#ffcf3a', [[0.16, 0.05], [0.09, 0.09], [0.08, 0.16], [0, 0.18]], 0, 0.02, 0, 12) }
      const pot = kit.live(g, 0, 0.12, 0.16); kit.lathe(pot, '#6d7b8a', [[0, 0], [0.13, 0], [0.15, 0.02], [0.15, 0.17], [0.135, 0.17], [0.13, 0.13]], 0, 0, 0, 16); kit.disk(pot, '#a9dbe6', 0.135, 0.01, 0, 0.13, 0); const lid = kit.live(g); kit.disk(lid, '#8c9aa8', 0.16, 0.025, 0, 0, 0, 0.13, 16); kit.ball(lid, '#22262f', 0.026, 0, 0.04, 0); const lemon = kit.live(p.armL, -0.03, -0.17, 0.03); kit.ball(lemon, '#ffe14a', 0.045, 0, 0, 0, 0.036, 0.036)
      return { g, p, pot, lid, i }
    }), steam = crowd(root, new T.SphereGeometry(0.09, 7, 5), 40, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }))
    const foam = crowd(root, new T.RingGeometry(0.75, 1, 18).rotateX(-Math.PI / 2), 40, new T.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }))

    const p = V(), q = V(), ahead = V(), id = new T.Quaternion(), turn = new T.Quaternion(), UP = V(0, 1, 0), yaw = (from: T.Vector3, to: T.Vector3) => Math.atan2(-(to.z - from.z), to.x - from.x)
    const near: [number, number, number] = [HOME.x, 0.35, HOME.z], gate: [number, number, number] = [LINE - 0.35, 0.4, -17.6], all: [number, number, number] = [4.4, 0, -12.6]
    // A march in three-four, because they have ten feet each and it comes out like that.
    const MARCH = '55:.5 55:.25 55:.25 60:1 55:.5 60:.5 64:1 60:.5 64:.5 67:1 64:.5 60:.5 62:.5 59:.5 55:1 57:.5 57:.25 57:.25 62:1 57:.5 62:.5 65:1 62:.5 65:.5 69:1 67:.5 65:.5 64:.5 62:.5 60:1'
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 300, to: 900, dur: 1.3, vol: 0.12 })], ...beat(0.1, 0.13, 5, (i) => sound.note(60 + i * 3, { voice: 'glass', dur: 0.1, vol: 0.06 })), [RISE, () => { sound.tune('55:.5 60:.5 64:.5 67:1.5', { bpm: 220, voice: 'brass', vol: 0.1 }); sparks.burst([HOME.x, 0.1, HOME.z], { n: 34, colors: ['#ffffff', '#bfe6f0'], up: 2, speed: 1.2 }) }],
        ...beat(CALL + 0.1, 0.045, 11, (i) => sound.note(70 + i, { voice: 'wood', dur: 0.03, vol: 0.12 })), [GO, () => sound.tune(MARCH, { bpm: 208, voice: 'brass', vol: 0.085 })], ...beat(GO, 0.2885, 30, (i) => sound.note(i % 2 ? 48 : 36, { voice: 'wood', dur: 0.1, vol: 0.2 })), ...beat(GO, 0.0721, 118, (i) => sound.note(88 + ((i * 7) % 5), { voice: 'wood', dur: 0.015, vol: 0.035 })),
        [STEP, () => sound.glide(220, 330, { dur: 0.35, vol: 0.06, type: 'triangle' })], ...beat(LIDS, 0.05, 8, (i) => sound.note(86 + (i % 3) * 3, { voice: 'bell', dur: 0.35, vol: 0.09 })), [LIDS + 0.1, () => sound.hiss({ from: 700, to: 1800, dur: 1.4, vol: 0.09 })], [LIDS + 0.45, () => sound.tune('55:.5 54:.5 53:1.2', { bpm: 190, voice: 'brass', vol: 0.09 })],
        ...beat(BACK, 0.16, 5, (i) => sound.note(79 - i * 2, { voice: 'wood', dur: 0.04, vol: 0.1 })), ...beat(SHUF, 0.04, 22, (i) => sound.note(88 + ((i * 7) % 5), { voice: 'wood', dur: 0.015, vol: 0.09 })), [SHUF + 0.9, () => sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 230, voice: 'brass', vol: 0.09 })], ...beat(SHUF + 1.6, 0.12, 8, (i) => sound.note(80 - (i % 3), { voice: 'bell', dur: 0.12, vol: 0.05 })), chord(sound, WIDE + 1.0, [48, 55, 60, 64, 67], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: 62, pitch: 24, near: 0.13, target: near }, { at: GO - 0.1, turn: 70, pitch: 27, near: 0.15, target: near }, ...follow((t) => kingAt(t).multiplyScalar(lerp(1, 0.84, ramp(t, 3, 5))), GO + 0.35, 5.6, (t) => ({ turn: lerp(72, 128, ramp(t, GO, 5.6)), pitch: lerp(28, 38, ramp(t, GO, 4.5)), near: lerp(0.16, 0.34, ramp(t, GO, 5)) }), 0.4),
        { at: 7.4, turn: 150, pitch: 42, near: 0.42, target: [9.8, 0, -12.2] }, { at: 9.4, turn: YAW, pitch: 42, near: 0.42, target: [6.4, 0, -12.8] }, { at: THERE - 0.4, turn: YAW, pitch: 42, near: 0.42, target: [5.8, 0, -12.8] }, { at: STEP + 0.1, turn: 172, pitch: 21, near: 0.1, target: gate }, { at: SHUF + 0.1, turn: 175, pitch: 22, near: 0.105, target: gate }, { at: WIDE + 0.6, turn: YAW + 3, pitch: 40, near: 0.47, target: all }, { at: END, turn: YAW + 3, pitch: 40, near: 0.47, target: all },
      ],
      light: (t) => ({ night: 0, sky: ['#5f9fd0', '#ffe2b4'], sun: '#ffe0b0', much: 0.7 * hold(t, 0, 0.7, END - 0.3, END + 0.3) }),
      play(t) {
        // One small step sideways for everybody, home into the quota.
        let rings = 0
        troops.forEach((o, i) => {
          const up = pop(part(t, o.up, o.up + 0.35)), go = t > o.start && t < o.end, s = SHUF + 0.45 * (1 - (o.x + name.wide / 2) / name.wide), sh = ramp(t, s, s + 0.35)
          march(o, t, p); march(o, t + 0.03, q); const a = go && p.distanceTo(q) > 0.005 && t < o.end - 0.25 ? yaw(p, q) : face + 0.5 * (dice(i, 9) - 0.5)
          p.addScaledVector(right, -0.3 * sh); const step = go || (sh > 0 && sh < 1) ? 0.05 * Math.abs(Math.sin(t * 26 + i * 2)) : 0.012 * Math.sin(t * 5 + i); p.y += -0.3 * (1 - up) + step + 0.1 * hop(t, WIDE + 1 + (i % 7) * 0.05, WIDE + 1.3 + (i % 7) * 0.05); army.put(i, p, turn.setFromAxisAngle(UP, a + (go ? 0.12 * Math.sin(t * 26 + i) : 0)), t < o.up ? 0 : 0.2 * up * (0.9 + 0.25 * dice(i, 3)))
          if (go && i % 9 === 0 && rings < 40) foam.put(rings++, q.copy(p).setY(0.03), id, 0.16 + 0.12 * ((t * 2 + dice(i)) % 1))
        }); army.send(); while (rings < 40) foam.put(rings++, p, id, 0); foam.send()

        const up = part(t, RISE, RISE + 0.6); kingAt(t, p); kingAt(t + 0.05, q); const walking = t > GO && t < THERE, a = walking ? yaw(p, q) : t < GO ? 1.25 : face, toe = hold(t, STEP, LIDS - 0.15, BACK, BACK + 0.9), sh = ramp(t, SHUF, SHUF + 0.4)
        king.visible = t > RISE; p.addScaledVector(right, 0.22 * hold(t, STEP - 0.3, STEP + 0.3, BACK, BACK + 0.7) - 0.5 * sh); king.position.copy(p); king.position.y += -0.75 * (1 - pop(up)) + (walking ? 0.03 * Math.abs(Math.sin(t * 15)) : 0); king.rotation.y = lerp(1.25, a, t < GO + 0.6 ? ramp(t, GO, GO + 0.6) : 1); c.walk(t * 16, walking || (sh > 0 && sh < 1) ? 0.4 : 0)
        c.claws[0].rotation.x = -0.9 * hold(t, CALL - 0.3, CALL, CALL + 0.4, GO) - 0.35 * hold(t, WIDE + 0.8, WIDE + 1, END - 0.4, END) * (1 + Math.sin(t * 11)); c.claws[1].rotation.x = -0.5 * hold(t, CALL - 0.3, CALL, CALL + 0.4, GO)
        // The leg that goes abroad.
        if (toe > 0) { const l = c.legs[4]; l.rotation.z = 0.55 * hop(toe, 0, 1) * 1.2 + 0.18 * toe; l.scale.x = 1 + 0.75 * toe; c.g.rotation.z = -0.07 * toe + 0.03 * Math.sin(t * 40) * hold(t, LIDS + 0.2, LIDS + 0.3, BACK - 0.1, BACK) } else { c.legs[4].scale.x = 1; c.g.rotation.z = 0 }
        crown.position.y = 0.76 + 0.35 * hop(t, LIDS + 0.05, LIDS + 0.4); crown.rotation.z = 0.35 * boing(t, LIDS + 0.4, 16, 3) + 0.25 * ramp(t, LIDS + 0.4, LIDS + 0.5) * (1 - ramp(t, SHUF, SHUF + 0.3))

        const here = ramp(t, 7.6, 8.4); buoys.forEach((b, i) => { b.position.y = 0.02 * Math.sin(t * 2 + i); b.visible = here > 0 }); post.visible = sea.visible = here > 0; post.rotation.z = 0.05 * Math.sin(t * 1.7)
        crews.forEach(({ g, p: man, pot, lid, i }) => {
          g.visible = here > 0; g.position.y = 0.015 * Math.sin(t * 1.8 + i * 2) - 0.02; g.rotation.z = 0.03 * Math.sin(t * 1.5 + i); const o = LIDS + i * 0.045, open = pop(part(t, o, o + 0.3)) * (1 - ramp(t, SHUF + 1 + i * 0.12, SHUF + 1.3 + i * 0.12)), sad = ramp(t, SHUF + 1 + i * 0.12, SHUF + 1.4 + i * 0.12)
          man.armR.rotation.x = -1.0 - 1.75 * open; man.armL.rotation.x = -0.4 - 1.1 * open; man.g.rotation.x = 0.16 * open; man.g.position.y = 0.12 + 0.06 * hop(t, o, o + 0.3); man.head.rotation.x = 0.45 * sad; pot.visible = true; if (open > 0.02) { man.g.updateMatrix(); man.armR.updateMatrix(); p.set(0.03, -0.17, 0.03).applyMatrix4(man.armR.matrix).applyMatrix4(man.g.matrix); lid.position.lerpVectors(q.set(0, 0.29, 0.16), p, Math.min(1, open)); lid.rotation.x = -0.9 * open } else { lid.position.set(0, 0.29, 0.16); lid.rotation.x = 0 }
        })
        for (let i = 0; i < 40; i++) { const w = crews[i % 8], k = (t * 0.55 + dice(i)) % 1, on = hold(t, LIDS + 0.1, LIDS + 0.4, SHUF + 1, SHUF + 1.6); p.set((dice(i, 2) - 0.5) * 0.15, 0.3 + 0.75 * k, 0.16).applyAxisAngle(UP, w.g.rotation.y).add(w.g.position); steam.put(i, p, id, on * (0.4 + k) * (1 - k) * 1.7) } steam.send()
      },
    }
  },
})
