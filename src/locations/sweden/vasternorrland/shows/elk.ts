import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { ink } from '@/engine/landscape'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, onLand, pace, pen } from '@/engine/stagecraft'
import * as T from 'three'
import { elk } from '../../../norway/innlandet/models'
import { ground } from '../ground'
import { HOUSE, NAME, PAIRS, YAW, county, folk, hush, letters, reach, repaint, turnTo, umlaut } from '../stage'

export const title = 'He only went to get the coffee'

export default defineFinale({
  text: 'The hairs in an elk’s coat are hollow and full of air, which helps it to float. When something tasty grows at the bottom it can dive as well, more than five metres down. It has never been in a hurry to be on television.',
  source: 'https://en.wikipedia.org/wiki/Moose',

  // The sofa by the real Ångermanälven, a screen, and nothing on it. The man who has waited longest gets up to make coffee. Behind his back seven elk swim across the river and eat the name into the forest, and one takes his seat.
  show(stage) {
    const { kit, root, sound, sparks, target } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.02, land.floor(x, z)); hush(stage)
    const LEAVE = 1.3, STOVE = 2.3, SWIM = 1.9, GO = 4.6, WRITTEN = 11.3, SEATED = 14, TURN = 14.9, END = 19.2, SIZE = 0.6
    const S = land.spot('elk'), here = (x: number, y: number, z: number) => V(S.x + x, S.y + y, S.z + z), aim = (x: number, y: number, z: number) => here(x, y, z).toArray() as [number, number, number]
    // The two who always sit here have the evening off.
    for (const o of target('elk').children) if (o.userData.live && o.position.z > 0.6 && o.position.z < 0.95 && o.position.x > -0.8 && o.position.x < 0) away(root, o)

    // ---------- the name, eaten out of the forest ----------
    const AT: [number, number] = [5.9, -6.5], name = onLand(stage, NAME, floor, { at: AT, wide: 11.6, yaw: YAW }), K = name.size, LONG = 14, rad = (YAW * Math.PI) / 180
    const COATS = ['#5f4535', '#6a4c39', '#57402f', '#6f5340', '#5f4535', '#64483a', '#5a4231'], herd = PAIRS.map(([a, b], i) => { const strokes = letters(name.strokes, a, b); return { e: elk(kit, root, { bull: i % 2 === 0, size: SIZE, coat: COATS[i] }), strokes, line: pen(strokes, 0), i, start: SWIM + 0.24 * i, go: GO + 0.45 + 0.12 * i, end: WRITTEN - 0.5 * dice(i, 4) } })
    const far = (h: (typeof herd)[number], t: number) => pace(t, h.go, h.end, 0.06) * h.line.long, dip = umlaut(name.strokes), DOTS = [WRITTEN - 1.1, WRITTEN - 0.6], page = ink(name.strokes, name.strokes.map((s) => { const i = herd.findIndex((h) => h.strokes.includes(s)); return i < 0 ? 7 * LONG + (s.at(0.5).x > dip[0].x + 0.1 ? 2 : 0) : i * LONG + herd[i].line.starts[herd[i].strokes.indexOf(s)] }), name.wide, 2.36)
    const lanes: [number, number, number][] = herd.flatMap((h) => h.strokes.flatMap((s, j) => { const n = Math.ceil(s.long / 0.05); return Array.from({ length: n + 1 }, (_, k): [number, number, number] => { const p = s.at(k / n), q = name.put(p.x, p.y), d = h.line.starts[j] + (k / n) * s.long; let a = h.go, b = h.end; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (far(h, m) < d) a = m; else b = m } return [q.x, q.z, a] }) })), close = reach([...lanes, ...dip.map((d, i): [number, number, number] => { const p = name.put(d.x, d.y); return [p.x, p.z, DOTS[i]] })])
    const clock = { value: 0 }, eaten = { value: [0, 0, 0, 0, 0, 0, 0, 0] }, WIDE = 0.088, map = county(stage), c = Math.cos(rad), s = Math.sin(rad)
    // Trees are eaten from the top, in three bites. Houses are not food: they take a step to the side.
    const off = map.each((o) => { const { far: f, at } = close(o.x, o.z); if (at < 0) return -1; if (o.kind !== HOUSE) return f < WIDE * K + 0.17 ? at - 0.15 : -1; if (f > WIDE * K + 0.2) return -1; let best = 0, d = -1; for (let k = 0; k < 8; k++) { const r = close(o.x + 0.5 * Math.cos((k * Math.PI) / 4), o.z + 0.5 * Math.sin((k * Math.PI) / 4)).far; if (r > d) { d = r; best = k } } return Math.floor((at - 0.5) * 20) * 8 + best })
    repaint(stage, map, clock, { off, uniforms: { page: { value: page.map }, eaten }, head: 'uniform sampler2D page;uniform float eaten[8];', shape: `
      if(off>0.&&kind==1.){float k=clamp((clock-off)/.6,0.,1.)*3.;k=(floor(k)+smoothstep(.35,.9,fract(k)))/3.;p.y-=1.1*k;}
      if(off>0.&&kind==2.){float d=mod(off,8.),k=clamp((clock-floor(off/8.)/20.)/.4,0.,1.);p.xz+=.5*k*vec2(cos(d*.785398),sin(d*.785398));p.y+=.5*k*(1.-k);}`, color: `
      if(kind==0.){vec2 d=w.xz-vec2(${AT[0].toFixed(3)},${AT[1].toFixed(3)}),q=vec2(d.x*${c.toFixed(5)}-d.y*${s.toFixed(5)},-(d.x*${s.toFixed(5)}+d.y*${c.toFixed(5)}))/${K.toFixed(5)},u=${page.uv('q.x', 'q.y')};
      if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec2 k=texture2D(page,u).rg;int i=int(floor(k.g/${LONG.toFixed(1)}));if(k.r<.2&&i>=0&&i<8){float on=step(k.g-float(i)*${LONG.toFixed(1)},eaten[i]);c=mix(c,vec3(.03,.10,.05),on*(1.-smoothstep(${WIDE.toFixed(3)},${(WIDE + 0.05).toFixed(3)},k.r))*.7);float in_=on*(1.-smoothstep(${(WIDE - 0.02).toFixed(3)},${WIDE.toFixed(3)},k.r));c=mix(c,vec3(.93,.72,.24),in_);glow+=c*in_*.18;}}}` })
    const calves = dip.map((d, i) => { const e = elk(kit, root, { bull: false, size: 0.36, coat: i ? '#9a6f4c' : '#8f6545' }); return { e, p: name.put(d.x, d.y), at: DOTS[i] } })

    // ---------- the coffee ----------
    const hob = kit.live(root); hob.position.copy(here(0.2, 0, 0.98)); kit.box(hob, '#a9835a', 0.24, 0.1, 0.13); kit.box(hob, '#8a6a4c', 0.26, 0.012, 0.145, 0, 0.1, 0); kit.disk(hob, '#3a3f49', 0.035, 0.02, 0.055, 0.112, 0); kit.ball(hob, kit.lit('#ff9a4a'), 0.018, 0.055, 0.133, 0, 0.011)
    const pot = kit.live(root); kit.lathe(pot, '#2f5f9a', [[0.032, 0], [0.036, 0.012], [0.027, 0.06], [0.018, 0.07]], 0, 0, 0, 12); kit.ball(pot, '#23262f', 0.008, 0, 0.076, 0); kit.rod(pot, '#2f5f9a', [-0.025, 0.03, 0], [-0.06, 0.062, 0], 0.007)
    const tray = kit.live(root); kit.box(tray, '#c8503f', 0.2, 0.009, 0.1); for (let i = 0; i < 3; i++) { kit.disk(tray, '#f7f3e8', 0.019, 0.032, (i - 1) * 0.06, 0.008, 0, 0.023, 10); kit.disk(tray, '#4a2c1c', 0.019, 0.003, (i - 1) * 0.06, 0.038, 0, 0.019, 10) }
    const steam = Array.from({ length: 5 }, () => { const q = kit.live(root); kit.ball(q, '#ffffff', 0.018); return q })
    const dad = folk(kit, root, '#5f8f58', { hair: '#8a5a34', hat: '#e0a93a' }, 0.62), gran = folk(kit, root, '#a45f8f', { hair: '#d9d4cc', skirt: '#6d4a7a' }, 0.58), kid = folk(kit, root, '#e0a93a', { hair: '#e2c069', trousers: '#3f78b5' }, 0.46), SEAT = -0.27
    const zs = [0, 1, 2].map((i) => { const q = kit.live(root), w = 0.024 + i * 0.006; for (const [a, b] of [[[-w, w], [w, w]], [[w, w], [-w, -w]], [[-w, -w], [w, -w]]] as const) kit.rod(q, '#ffffff', [a[0], a[1], 0], [b[0], b[1], 0], 0.005); return q })

    // ---------- out of the trees, through the river and up the bank, where they always cross ----------
    const ford = [[0.3, -1.0], [0.27, -0.5], [0.29, -0.2], [0.34, 0.12], [0.55, 0.42], [1, 0.8]], ways = herd.map((h) => { const a = h.line.at(0), b = name.put(a.x, a.y); return new T.CatmullRomCurve3([...ford.map(([x, z]) => here(x + 0.05 * Math.sin(h.i * 2), 0, z).setY(0)), V(lerp(S.x + 1.2, b.x, 0.45), 0, lerp(S.z + 1.2, b.z, 0.35)), b.setY(0)], false, 'centripetal') })
    const wet = (x: number, z: number) => { const u = x - S.x, v = z - S.z; return Math.abs(u) < 1.1 ? ramp(v, -0.38, -0.24) * (1 - ramp(v, 0.02, 0.16)) : 0 }, sitter = elk(kit, root, { bull: true, size: 0.34, coat: '#6f5340' }), home = new T.CatmullRomCurve3([...ford.slice(0, 4).map(([x, z]) => V(x, 0, z)), V(0.3, 0, 0.42), V(0.0, 0, 0.62), V(SEAT + 0.02, 0, 0.69)], false, 'centripetal')
    const p = V(), w = V(), n = V(), ALL: [number, number, number] = [4.4, 0.3, -5.2], splash = (at: number, i: number): Cue => [at, () => { sound.hiss({ from: 1300, to: 300, dur: 0.4, vol: i ? 0.07 : 0.17 }); sparks.burst(here(0.29, 0.06, -0.3), { n: 16, colors: ['#ffffff', '#dff4f7'], up: 0.8, speed: 0.5, size: 0.02, gravity: 4 }) }]
    const TUNE = '64:1 67:.5 69:1.5 67:1 64:.5 62:1.5 64:1 67:.5 72:1.5 71:1 69:.5 67:1.5 69:1 71:.5 72:1.5 74:1 71:.5 67:1.5'
    return {
      seconds: END,
      cues: [
        ...beat(0.1, 0.5, 4, (i) => sound.note(i % 2 ? 91 : 96, { voice: 'wood', dur: 0.03, vol: 0.05 })), [0.3, () => sound.glide(75, 115, { dur: 0.8, type: 'sawtooth', vol: 0.03 })], ...beat(LEAVE + 0.15, 0.2, 5, () => sound.note(48, { voice: 'wood', dur: 0.05, vol: 0.07 })), ...herd.map((h) => splash(h.start + 0.7, h.i)), [SWIM + 0.9, () => sound.glide(330, 620, { dur: 0.22, vol: 0.07 })],
        // He whistles, and hears nothing.
        [GO - 0.6, () => sound.tune(TUNE, { bpm: 176, voice: 'glass', vol: 0.075 })], ...beat(GO - 0.6, 0.68, 11, (i) => [[40, 52], [45, 52], [43, 50], [40, 47]][i % 4].forEach((k) => sound.note(k, { voice: 'organ', dur: 0.7, vol: 0.04 }))),
        ...beat(GO + 0.5, 0.17, 36, (i) => { sound.hiss({ from: 2400 + 500 * dice(i), to: 900, dur: 0.07, vol: 0.075 }); if (i % 3 === 0) sound.note(45 + (i % 5), { voice: 'wood', dur: 0.06, vol: 0.09 }); const h = herd[i % 7], d = far(h, GO + 0.5 + 0.17 * i); h.line.at(d, n); sparks.burst(name.put(n.x, n.y).add(V(0, 0.35, 0)), { n: 6, colors: ['#33684a', '#2b5b47', '#b9d264'], up: 0.8, speed: 0.6, size: 0.035 }) }),
        ...DOTS.map((at, i): Cue => [at, () => { sound.hiss({ from: 2200, to: 900, dur: 0.1, vol: 0.12 }); sound.note(79 + i * 5, { voice: 'glass', dur: 0.5, vol: 0.09 }) }]), chord(sound, WRITTEN, [40, 52, 59, 64, 67], { dur: 1.4 }),
        splash(SEATED - 1.7, 0), [SEATED - 0.05, () => { sound.glide(170, 70, { dur: 0.35, type: 'triangle', vol: 0.14 }); sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.25 }) }], [SEATED + 0.5, () => sound.glide(120, 85, { dur: 0.6, type: 'sawtooth', vol: 0.05 })],
        [TURN + 0.6, () => sound.note(52, { voice: 'wood', dur: 0.1, vol: 0.1 })], [TURN + 0.95, () => sound.note(47, { voice: 'wood', dur: 0.2, vol: 0.12 })], [TURN + 1.75, () => { sound.hiss({ from: 900, to: 2000, dur: 0.6, vol: 0.07 }) }], [TURN + 2.1, () => sound.tune('64:.5 67:.5 71:.5 76:2', { bpm: 190, voice: 'brass', vol: 0.06 })], chord(sound, TURN + 2.1, [40, 52, 59, 64, 68], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: 0, pitch: 25, near: 0.072, target: aim(-0.2, 0.22, 0.6) }, { at: 1.8, turn: 0, pitch: 26, near: 0.08, target: aim(-0.05, 0.22, 0.4) }, { at: GO - 0.7, turn: 0, pitch: 30, near: 0.14, target: aim(0.3, 0.2, 0.3) }, { at: GO + 1.4, turn: 0, pitch: 46, near: 0.4, target: [4.4, 0.3, -6] }, { at: 9, turn: 0, pitch: 50, near: 0.5, target: ALL }, { at: 11.9, turn: 0, pitch: 50, near: 0.5, target: ALL },
        { at: 13.1, turn: 2, pitch: 27, near: 0.078, target: aim(-0.05, 0.22, 0.6) }, { at: TURN + 1.7, turn: 2, pitch: 24, near: 0.068, target: aim(-0.1, 0.22, 0.65) }, { at: TURN + 3, turn: 0, pitch: 49, near: 0.5, target: ALL }, { at: END, turn: 0, pitch: 48, near: 0.52, target: ALL },
      ],
      light: (t) => ({ night: 0.2 * (1 - ramp(t, 2, 6)) * hold(t, 0, 0.8, END - 1, END), sky: ['#8fa6cf', '#ffc9b0'], sun: '#ffcf9f', much: 0.8 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        clock.value = t; herd.forEach((h) => (eaten.value[h.i] = t > h.go ? far(h, t) + 0.03 : -1)); eaten.value[7] = t > DOTS[1] ? 3 : t > DOTS[0] ? 1 : -1
        for (const h of herd) {
          const { e, line, start, go, end, i } = h, k = part(t, start, go), d = far(h, t), done = t > end; e.g.visible = t > start - 0.1
          if (k < 1) { const u = k * 0.98 + 0.01; ways[i].getPointAt(u, p); ways[i].getTangentAt(u, w); const deep = wet(p.x, p.z), dry = p.z < S.z + 0.9 && Math.abs(p.x - S.x) < 1 ? S.y : floor(p.x, p.z); e.g.position.set(p.x, dry - 0.24 * deep, p.z); e.g.rotation.set(0, Math.atan2(-w.z, w.x), 0); e.walk(t * 10 + i, 0.5); e.g.scale.setScalar(SIZE * Math.max(0.01, pop(part(t, start, start + 0.3)))) }
          else { line.at(d, n); name.put(n.x, n.y, 0, e.g.position); line.way(Math.min(line.long, Math.max(0.01, d)), 0.12, w); const v = name.put(n.x + w.x * 0.1, n.y + w.y * 0.1, 0, p).sub(e.g.position), yaw = Math.atan2(-v.z, v.x); e.g.rotation.set(0, done ? turnTo(yaw, -1.1 + 0.5 * dice(i, 6), ramp(t, end, end + 0.5)) : yaw, 0); e.walk(t * 10 + i, done ? 0 : 0.5); e.g.scale.setScalar(SIZE) }
          e.head.rotation.z = k < 1 ? 0.2 * wet(e.g.position.x, e.g.position.z) : done ? 0.12 * Math.sin(t * 1.5 + i) : -0.3 + 0.35 * Math.sin(t * 14 + i * 2)
        }
        for (const { e, p: at, at: when } of calves) { const k = part(t, when - 0.9, when), side = 1.2 * (1 - k); e.g.visible = k > 0; e.g.position.set(at.x + side * 0.7, 0, at.z - side); e.g.position.y = floor(e.g.position.x, e.g.position.z); e.g.rotation.y = lerp(-2.2, -0.9, ramp(t, when, when + 0.4)); e.walk(t * 13, k < 1 ? 0.5 : 0); e.head.rotation.z = -0.5 * hold(t, when - 0.1, when, when + 0.5, when + 0.8) }

        // ---------- the one who takes a seat ----------
        { const k = part(t, SEATED - 2.4, SEATED - 0.45), sit = ramp(t, SEATED - 0.45, SEATED), e = sitter; e.g.visible = k > 0; home.getPointAt(k, p); home.getTangentAt(Math.min(0.999, k), w); const q = here(p.x, 0, p.z), deep = wet(q.x, q.z), yaw = turnTo(Math.atan2(-w.z, w.x), Math.PI / 2 + 0.05, ramp(k, 0.88, 1)), shake = hold(t, SEATED - 1.35, SEATED - 1.25, SEATED - 1, SEATED - 0.9)
          e.g.position.set(q.x, S.y - 0.15 * deep + 0.1 * sit + 0.09 * hop(t, SEATED - 0.4, SEATED) - 0.025 * boing(t, SEATED, 16, 5), q.z); e.walk(t * 13, k < 1 ? 0.5 : 0); e.g.rotation.set(0.2 * shake * Math.sin(t * 60), yaw, 1.02 * sit, 'YXZ'); if (sit > 0) e.legs.forEach((l, i) => (l.rotation.z = (i < 2 ? -0.55 : 0.35) * sit)); e.head.rotation.set(0, lerp(0, -1.5, hold(t, TURN + 0.5, TURN + 0.9, END - 2.1, END - 1.6)), -0.95 * sit) }

        // ---------- the living room ----------
        const X = [-0.57, -0.42], alert = ramp(t, SWIM + 0.8, SWIM + 1.1), nap = 1 - ramp(t, SWIM + 1, SWIM + 1.3), wow = hold(t, SWIM + 1, SWIM + 1.3, 12.6, 13.2), bump = 0.03 * hop(t, SEATED, SEATED + 0.3), look = hold(t, SEATED + 0.2, SEATED + 0.5, END - 2.4, END - 2)
        gran.g.position.copy(here(X[0], 0.11 + bump, 0.85)); gran.g.rotation.set(0.25 * nap, Math.PI - 0.7 * look - 0.5 * wow, 0.2 * nap); gran.arms.forEach((a, i) => (a.rotation.x = -0.7 - 1.7 * hold(t, SWIM + 1.4, SWIM + 1.7, 12, 12.6) * (i ? 0.4 : 1)))
        kid.g.position.copy(here(X[1], 0.12 + bump * 1.6 + 0.05 * alert * Math.abs(Math.sin(t * 9)) * wow, 0.84)); kid.g.rotation.set(0, Math.PI - 0.7 * look - 0.5 * wow, 0); kid.arms.forEach((a, i) => (a.rotation.x = -0.6 - (i ? 1 : 1.9) * wow))
        zs.forEach((z, i) => { const k = (t * 0.55 + i / 3) % 1; z.visible = nap > 0.5; z.scale.setScalar(Math.max(0.01, nap * Math.sin(Math.PI * k))); z.position.copy(here(X[0] - 0.07 * k, 0.4 + 0.22 * k, 0.85)) })
        const walk = part(t, LEAVE, STOVE), back = part(t, TURN + 1.1, TURN + 1.7), rise = ramp(t, LEAVE - 0.4, LEAVE), step = 0.018 * Math.abs(Math.sin(t * 13)) * (hold(walk, 0, 0.05, 0.95, 1) + hold(back, 0, 0.05, 0.95, 1)), at = new T.CatmullRomCurve3([V(SEAT, 0, 0.85), V(SEAT + 0.02, 0, 0.66), V(0.06, 0, 0.7), V(0.2, 0, 0.84)]).getPoint(t < LEAVE ? 0.33 * rise : lerp(0.33, 1, walk))
        dad.g.position.copy(here(lerp(at.x, 0.05, back), 0.11 * (1 - rise) + step + 0.05 * hop(t, TURN + 0.6, TURN + 0.85), at.z)); dad.g.rotation.y = t < STOVE ? lerp(lerp(Math.PI, 1.3, ramp(t, LEAVE, LEAVE + 0.3)), 0, ramp(t, STOVE - 0.3, STOVE)) : lerp(0, -1.75, ramp(t, TURN, TURN + 0.55))
        const pour = hold(t, 4, 4.4, 13.4, 13.8), carry = ramp(t, TURN - 0.7, TURN - 0.4); dad.arms.forEach((a, i) => (a.rotation.x = t < STOVE - 0.2 ? 0.7 * Math.sin(t * 13) * (i ? 1 : -1) * hold(walk, 0, 0.05, 0.9, 1) : i ? -1.25 - 0.2 * pour : -1.15))
        dad.g.updateMatrix(); const held = V(0, 0.32, 0.29).applyMatrix4(dad.g.matrix), rest = here(0.16, 0.112, 0.98); pot.position.copy(here(0.255, 0.132, 0.98)); if (pour > 0) pot.position.lerp(here(0.21, 0.175, 0.985), pour); pot.rotation.z = 0.75 * pour * hold(t, 4.4, 4.7, 13, 13.4)
        tray.position.lerpVectors(rest, held, carry); tray.rotation.y = dad.g.rotation.y * carry; tray.visible = t > STOVE - 0.5; steam.forEach((m, i) => { const k = (t * 0.6 + i / 5) % 1; m.visible = t > STOVE; m.position.copy(pot.position).add(V(0.03 * k, 0.08 + 0.17 * k, 0)); m.scale.setScalar(Math.max(0.01, 1.2 * Math.sin(k * Math.PI))) })
      },
    }
  },
})
