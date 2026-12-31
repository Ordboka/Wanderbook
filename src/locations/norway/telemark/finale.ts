import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, follow } from '@/engine/stagecraft'
import { cast, farmer, granny } from './cast'
import { RUN } from './land'
import { WIDE, clear, county, repaint, sheet } from './stage'

export default defineFinale({
  text: 'Skiing for fun grew up here. Even “slalom” is a word from Telemark: “sla” is a slope and “låm” is a track. Sondre Norheim, a poor farmer from Morgedal, bent his knees and steered with his whole body, and people have followed him down ever since.',
  source: 'https://lokalhistoriewiki.no/wiki/Slal%C3%A5m',

  // The first snow falls on the whole county. Sondre skis off the barn at home in Morgedal, flies much too far and lands so well that the snow jumps off the ground, in the shape of a name.
  // Everybody comes after him, each with a landing of their own. The last one is Finn the troll, who weighs more than the rest of them together. After him there is no snow left anywhere, except where it came down.
  show(stage) {
    const { kit, root, sound, sparks, target } = stage; clear(stage, [-8, 0, 10, 9])
    const GO = 1.45, LIP = 2.75, LAND = 5.1, NEXT = 7.1, GAP = 0.17, SHADE = 9.7, FINN = 11.1, BACK = 12.15, OUT = 12.9, CARD = 14.3, FAR = 15.3, END = 18.2
    const land = county(stage), floor = land.ground, name = sheet(stage, land), TOUCH = V(0.6, floor(0.6, 6.7), 6.7), HEAVY = V(-0.8, floor(-0.8, 6.9), 6.9), ROW = 5.75
    land.aside((x, z) => (name.near(x, z) < 0.42 || (Math.abs(z - ROW) < 0.75 && x > -5.6 && x < 6.6) ? 1 : -1))

    // ---------- winter, and what two landings do to it ----------
    const u = { ink: name.ink, fall: { value: 0 }, one: { value: 0 }, two: { value: 0 }, lie: { value: 0 }, off: { value: 0 } }, at = (p: T.Vector3) => `vec2(${p.x.toFixed(3)},${p.z.toFixed(3)})`
    const SNOW = `float d=name(w),L=1.-smoothstep(.098,.122,d),d1=distance(w.xz,${at(TOUCH)}),d2=distance(w.xz,${at(HEAVY)}),p1=smoothstep(0.,.8,one-d1),p2=smoothstep(0.,.8,two-d2);
      float s=smoothstep(0.,.3,fall*1.35-ns(w.xz*1.7)*.35);s*=1.-p1*L;s=mix(s,L*lie,p2);s*=1.-off;float edge=(exp(-abs(one-d1)*1.6)*step(.1,one)+exp(-abs(two-d2)*1.6)*step(.1,two))*step(max(one,two),44.);`
    repaint(stage, land, 'telemark snow', u, {
      head: `uniform float fall,one,two,lie,off;${name.glsl}`, shape: `if(home.w==1.)w.y-=1.7*smoothstep(0.,.6,one-distance(home.xy,${at(TOUCH)}))*(1.-off);`,
      color: `${SNOW}vec3 n=normalize(cross(dFdx(w),dFdy(w)));float lid=home.z==0.?smoothstep(.25,.55,abs(n.y)):smoothstep(.3,.62,abs(n.y))*(1.-.45*p1);if(home.z==0.)c=mix(c,c*vec3(.62,.66,.5),L*p1*(1.-p2)*(1.-off));c=mix(c,mix(vec3(.80,.87,.97),vec3(.95,.97,1.),ns(w.xz*2.3)),s*lid);glow=vec3(.75,.85,1.)*edge*.35*lid;`,
      water: `${SNOW}c=mix(c,vec3(.74,.85,.94),s*.88);glow=vec3(.7,.8,1.)*edge*.25;`,
    })
    const flakes = crowd(root, new T.IcosahedronGeometry(0.075, 0), 420, new T.MeshBasicMaterial({ color: '#ffffff' })), white = new T.MeshStandardMaterial({ color: '#f4f8ff', roughness: 0.9 }), spots = name.spots(0.2), lumps = crowd(root, new T.IcosahedronGeometry(1, 1), spots.length, white), heap = crowd(root, new T.IcosahedronGeometry(1, 1), 90, white)
    const lots = spots.map((s, i) => { const a = i * 2.4, r = 15 * Math.sqrt(dice(i, 3)), x = Math.cos(a) * r, z = 2 + Math.sin(a) * r * 0.9; return { ...s, from: V(x, floor(x, z), z), up: FINN + 0.02 + Math.hypot(x - HEAVY.x, z - HEAVY.z) / 34, down: BACK + 0.28 * dice(i, 4), size: 0.13 + 0.07 * dice(i, 5) } })

    // ---------- he, and everybody else ----------
    const boss = farmer(kit, root), others = cast(kit, root), finn = others.pop()!, gran = granny(kit, root), row = [...others, gran], FIG = 1.45, card = kit.live(gran.arms[1], 0, -0.2, 0); kit.rod(card, '#c98a4a', [0, 0, 0], [0, 0.42, 0], 0.013); const face = kit.live(card, 0, 0.5, 0); kit.sign(face, '20', 0.26, 0, 0, 0.012); card.rotation.x = 2.9
    const places = row.map((s, i) => { const x = i < 6 ? -5.5 + i * 0.7 : 1.35 + (i - 6) * 0.62, z = ROW + 0.14 * (i % 2); return { s, i, x, z, y: floor(x, z), at: NEXT + ((i * 7) % 12) * GAP, from: V(x * 0.8 - 1.6, floor(x, z) + 4.2, z - 5.5) } }), shadow = kit.mesh(root, new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#26304d', transparent: true, opacity: 0.35, depthWrite: false })); shadow.castShadow = false
    const S0 = 0.12, [TOPX, TOPZ] = RUN.at(S0), snake = (s: number) => 0.42 * Math.sin((s - S0) * 5.2) * hold(s, S0, 0.5, 1.4, 1.95), slope = (s: number, out = V()) => { const [x, z] = RUN.at(s, snake(s)); return out.set(x, (s > 1.95 ? Math.max(floor(x, z), 1.57) : floor(x, z)) + 0.03, z) }
    // The one who lives there is the same man.
    { const spot = slope(S0), home = target('norheim'), all = home.children.map((o) => ({ o, d: o.getWorldPosition(V()).distanceTo(root.localToWorld(spot.clone())) })); away(root, all.reduce((a, b) => (b.d < a.d ? b : a)).o) }
    const lip = slope(2.6), p = V(), q = V(), id = new T.Quaternion(), run = (t: number) => S0 + (2.6 - S0) * part(t, GO, LIP) ** 1.5, sail = (t: number, out = V()) => { const k = part(t, LIP, LAND); out.lerpVectors(lip, TOUCH, k); out.y += 3.1 * hop(k, 0, 1); return out }, him = (t: number, out = V()) => (t < LIP ? slope(run(t), out) : sail(t, out))
    const outAt = (i: number) => OUT + ((i * 5) % 12) * 0.09, puff = (v: T.Vector3, n: number, up = 1.2, speed = 1.4) => sparks.burst([v.x, v.y + 0.1, v.z], { n, colors: ['#ffffff', '#dfeaf8'], up, speed, size: 0.06 })
    const wide = { ...WIDE }, near: [number, number, number] = [0.1, 0.75, ROW - 0.4]
    // A springar of our own, three to the bar, and never quite even.
    const B = 0.36, BARS = ['74:.67 78:.33 81:.67 80:.33 78:1', '76:.67 78:.33 80:.67 78:.33 76:1', '74:.67 78:.33 81:.67 83:.33 85:1', '83:.5 81:.5 80:.5 78:.5 76:1'], ROOTS = [38, 45, 38, 45]
    const tune = (from: number, bars: number, vol = 0.11): Cue[] => Array.from({ length: bars }, (_, i): Cue => [from + i * 3 * B, () => { sound.tune(BARS[i % 4], { bpm: 60 / B, voice: 'brass', vol }); sound.note(ROOTS[i % 4] + 12, { voice: 'organ', dur: 1, vol: 0.06 }); for (let b = 0; b < 3; b++) sound.note(ROOTS[i % 4] - (b ? 0 : 12), { voice: 'wood', dur: 0.12, vol: b ? 0.09 : 0.2, delay: b * B }) }])
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 500, to: 900, dur: 2, vol: 0.06 })], ...[90, 86, 88, 81, 85, 78].map((n, i): Cue => [0.15 + i * 0.18, () => sound.note(n, { voice: 'glass', dur: 1.1, vol: 0.055 })]), [GO, () => sound.hiss({ from: 700, to: 2600, dur: 1.3, vol: 0.15 })], ...beat(GO + 0.25, 0.4, 3, () => sound.hiss({ from: 2600, to: 900, dur: 0.25, vol: 0.1 })),
        [LIP, () => { sound.note(50, { voice: 'wood', dur: 0.15, vol: 0.25 }); sound.glide(330, 1150, { dur: 1.1, vol: 0.075 }); sound.glide(1150, 300, { dur: 1.2, vol: 0.075, delay: 1.12 }) }],
        [LAND, () => { sound.note(29, { voice: 'wood', dur: 0.7, vol: 0.42 }); sound.hiss({ from: 1800, to: 260, dur: 1.1, vol: 0.26 }); [50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'brass', dur: 0.9, vol: 0.06 })); puff(TOUCH, 50, 2.2, 3); lots.forEach(({ p: v }, i) => i % 5 === 0 && puff(v, 3, 1.4, 0.7)) }],
        ...tune(LAND + 0.72, 4), ...places.map(({ at, i, x, y, z }): Cue => [at + 0.6, () => { sound.note([62, 66, 69, 71, 74, 78, 76, 73, 69, 66, 57, 81][i], { voice: 'wood', dur: 0.08, vol: 0.17 }); sound.hiss({ from: 1500, to: 600, dur: 0.14, vol: 0.07 }); puff(V(x, y, z), 7, 0.9, 0.9) }]),
        // Oh no.
        [SHADE, () => sound.tune('62:.5 61:.5 60:1', { bpm: 150, voice: 'brass', vol: 0.07 })], [SHADE + 0.35, () => sound.glide(980, 120, { dur: FINN - SHADE - 0.35, vol: 0.09 })],
        [FINN, () => { sound.note(24, { voice: 'wood', dur: 1.2, vol: 0.5 }); sound.glide(70, 30, { dur: 1, type: 'sawtooth', vol: 0.12 }); sound.hiss({ from: 2400, to: 200, dur: 1.4, vol: 0.32 }); puff(HEAVY, 70, 3, 4) }], [BACK, () => sound.hiss({ from: 900, to: 180, dur: 0.6, vol: 0.24 })], [BACK + 0.2, () => { sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.36 }); [50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.2, vol: 0.05 })) }],
        ...places.map(({ i, x, y, z }): Cue => [outAt(i), () => { sound.note([74, 85, 83, 81, 78, 76, 73, 71, 69, 66, 57, 88][i], { voice: 'wood', dur: 0.12, vol: 0.16 }); puff(V(x, y + 0.6, z), 6, 1.2, 0.8) }]),
        [CARD, () => { sound.tune('74:.67 78:.33 81:.67 80:.33 81:.5 86:2', { bpm: 210, voice: 'brass', vol: 0.09 }) }], chord(sound, FAR + 1, [38, 50, 57, 62, 66, 69, 74], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: 12, pitch: 26, near: 0.062, target: [TOPX + 0.2, 2.1, TOPZ + 0.4] }, { at: GO - 0.1, turn: 10, pitch: 27, near: 0.068, target: [TOPX + 0.3, 2, TOPZ + 0.6] },
        ...follow((t) => him(t).setY(lerp(1.5, him(t).y, 0.5)), GO + 0.15, LAND - 0.75, (t) => ({ turn: lerp(10, 0, ramp(t, GO, LAND - 1)), pitch: lerp(28, 44, ramp(t, LIP, LAND - 0.8)), near: lerp(0.08, 0.27, ramp(t, LIP - 0.6, LAND - 0.8)) }), 0.2),
        { at: LAND + 0.05, ...wide }, { at: NEXT - 0.1, ...wide }, { at: NEXT + 1, turn: 0, pitch: 34, near: 0.22, target: near }, { at: FINN - 0.75, turn: 0, pitch: 34, near: 0.22, target: near }, { at: FINN + 0.25, ...wide, near: 0.42 }, { at: OUT, ...wide, near: 0.4 },
        { at: OUT + 0.8, turn: 0, pitch: 30, near: 0.205, target: near }, { at: FAR, turn: 0, pitch: 30, near: 0.2, target: near }, { at: FAR + 1.1, ...wide }, { at: END, ...wide, near: 0.41 },
      ],
      light: (t) => ({ night: 0, sky: ['#6f9fd6', '#ffe6c8'], sun: '#ffe2bd', much: 0.75 * hold(t, 0, 0.8, END - 0.4, END + 0.3) }),
      play(t) {
        u.fall.value = ramp(t, 0.05, 1.5); u.one.value = Math.max(0, (t - LAND) * 34); u.two.value = Math.max(0, (t - FINN) * 34); u.lie.value = ramp(t, BACK + 0.05, BACK + 0.35); u.off.value = ramp(t, END - 0.35, END)
        for (let i = 0; i < 420; i++) { const a = i * 2.4, r = 22 * Math.sqrt(dice(i, 2)), f = (t * (0.13 + 0.06 * dice(i, 3)) + dice(i, 4)) % 1; flakes.put(i, p.set(Math.cos(a) * r + 0.5 * Math.sin(t + i), lerp(8, 0.3, f), Math.sin(a) * r), id, hold(t, 0, 0.3, LAND - 0.4, LAND + 0.6) * hold(f, 0, 0.1, 0.9, 1) * (0.5 + 0.6 * dice(i, 5))) } flakes.send()
        // All the snow of the county goes up, and comes down in one place.
        lots.forEach((o, i) => { const k = part(t, o.up, o.down), lies = t >= o.down; p.lerpVectors(o.from, o.p, k * k * (3 - 2 * k)); p.y += (3.2 + 2 * dice(i, 6)) * hop(k, 0, 1); const s = (lies ? o.size * (1 - 0.45 * ramp(t, o.down, o.down + 0.25)) : 1.5 * o.size * part(k, 0, 0.12)) * (1 - ramp(t, END - 0.35, END)); lumps.put(i, p, id, k <= 0 ? 0 : q.set(s, s * (lies ? 0.55 : 1), s)) }); lumps.send()

        // Down the slope at home, over the barn, and then he forgets to come down.
        const fly = part(t, LIP, LAND), air = fly > 0 && fly < 1, big = lerp(0.9, FIG * 1.12, ramp(t, LIP, LAND - 0.3)), g = boss.g, toss = 1.5 * hop(t, FINN, BACK + 0.15); him(t, p); him(t + 0.03, q); g.position.copy(p); if (t >= LAND) g.position.copy(TOUCH); g.position.y += t > FINN ? toss : 0; g.scale.setScalar(big)
        const s = run(t), bend = Math.cos((s - S0) * 5.2) * hold(s, S0 + 0.05, 0.5, 1.5, 1.95), heading = t < LIP && t > GO ? Math.atan2(q.x - p.x, q.z - p.z) : lerp(RUN.turn, 0.15, ramp(t, LIP, LAND)); g.rotation.set(air ? 0.15 - 0.3 * fly : t < LIP && t > GO ? 0.3 : 0, t < GO ? RUN.turn : heading, 0, 'YXZ')
        const pose = hold(t, LAND - 0.15, LAND + 0.05, NEXT + 0.2, NEXT + 0.6), glad = ramp(t, CARD + 0.1, CARD + 0.4), worry = hold(t, SHADE, SHADE + 0.3, FINN, FINN + 0.1); boss.kneel(Math.max(pose, air ? 0.3 : 0, t < LIP ? Math.abs(bend) * 0.9 : 0), bend > 0 ? 1 : -1); boss.body.rotation.set(air ? 0.3 * hold(fly, 0, 0.2, 0.7, 1) : 0, 0, 0.2 * bend); boss.body.position.y -= 0.05 * boing(t, LAND, 15, 5)
        boss.arms.forEach((a, n) => a.rotation.set(0, 0, (n ? 1 : -1) * (0.15 + 1.35 * Math.max(pose, air ? 0.85 + 0.2 * Math.sin(t * 9 + n * 2) : 0) + 0.6 * Math.abs(bend) * (t < LIP ? 1 : 0) + 2.4 * glad + 2.3 * hop(t, FINN, BACK + 0.2)))); boss.head.rotation.set(-0.7 * worry, 0.5 * Math.sin(t * 2.2) * hold(t, NEXT, NEXT + 0.4, SHADE - 0.2, SHADE), 0)

        places.forEach(({ s: o, i, x, y, z, at, from }) => {
          const k = part(t, at, at + 0.6), up = 1.9 * hop(t, FINN + 0.03 * Math.abs(x) , BACK + 0.2), out = part(t, outAt(i), outAt(i) + 0.3), buried = t > BACK + 0.2 ? 1 : 0, sunk = buried * (1 - pop(out)); o.g.visible = k > 0; p.lerpVectors(from, q.set(x, y, z), k); p.y += 1.1 * hop(k, 0, 1) + up - 0.62 * sunk + 0.1 * glad * Math.abs(Math.sin(t * 8 + i)); o.g.position.copy(p); o.g.scale.setScalar(FIG * o.size * (0.5 + 0.5 * k)); o.g.rotation.set(up * 0.5 * Math.sin(i * 2), 0.12 * Math.sin(i * 1.7) + up * 0.6, up * 0.35 * Math.cos(i * 3), 'YXZ')
          o.kneel(hold(t, at, at + 0.1, at + 1, at + 1.4), i % 2 ? 1 : -1); o.arms.forEach((a, n) => a.rotation.set(-0.15, 0, (n ? 1 : -1) * (0.2 + 1.2 * hold(t, at, at + 0.1, at + 0.9, at + 1.3) + 1.2 * up + 2.3 * glad * (o === gran ? 0 : 1)))); o.head.rotation.set(-0.75 * hold(t, SHADE + 0.02 * i, SHADE + 0.3, FINN, FINN + 0.1), 0.5 * Math.sin(t * 30) * hold(t, outAt(i) + 0.2, outAt(i) + 0.25, outAt(i) + 0.6, outAt(i) + 0.7) * (out > 0 ? 1 : 0), 0); o.play?.(t)
        })
        // What he and the others have to dig themselves out of.
        for (let i = 0; i < 90; i++) { const j = i % 13, h = j < 12 ? places[j] : null, x = (h?.x ?? HEAVY.x) + (dice(i, 1) - 0.5) * 0.8, z = (h?.z ?? HEAVY.z) + (dice(i, 2) - 0.5) * 0.45, k = part(t, BACK - 0.05, BACK + 0.2), melt = h ? part(t, outAt(j), outAt(j) + 0.3) : part(t, OUT + 1.1, OUT + 1.4), r = 0.17 + 0.12 * dice(i, 3); p.set(x, floor(x, z) + 4 * (1 - k) + 0.12 + 0.3 * dice(i, 4) * (1 - melt), z); heap.put(i, p, id, k > 0 ? r * lerp(1, 0.62, melt) * (1 - ramp(t, END - 0.35, END)) : 0) } heap.send()
        // Marks are given in all weathers.
        const show = ramp(t, CARD - 0.15, CARD + 0.1); card.visible = show > 0; card.scale.setScalar(Math.max(0.01, pop(show))); gran.arms[1].rotation.set(-2.75 * show, 0, -0.35 * show)

        const f = part(t, SHADE + 0.3, FINN), dug = pop(part(t, OUT + 1.15, OUT + 1.45)); finn.g.visible = f > 0; finn.g.scale.setScalar(FIG * finn.size * 1.35); finn.g.position.copy(HEAVY); finn.g.position.y += 9 * (1 - f * f) - 0.9 * (t > BACK ? 1 - dug : 0); finn.g.position.z -= 2 * (1 - f); finn.g.rotation.y = 0.1; finn.kneel(ramp(t, FINN - 0.1, FINN + 0.05) * (1 - ramp(t, OUT + 1, OUT + 1.4)), 1); finn.arms.forEach((a, n) => a.rotation.set(0, 0, (n ? 1 : -1) * (0.3 + (f < 1 ? 1.7 + 0.5 * Math.sin(t * 22 + n) : 1.2 * (1 - glad) + 2.4 * glad)))); finn.head.rotation.z = 0.15 * Math.sin(t * 7) * glad
        shadow.visible = f > 0 && f < 1; shadow.position.copy(HEAVY).setY(HEAVY.y + 0.12); shadow.scale.setScalar(0.3 + 1.3 * f)
      },
    }
  },
})
