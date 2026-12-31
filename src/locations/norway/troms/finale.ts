import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { eyeOf, ink, seen } from '@/engine/landscape'
import { spell } from '@/engine/letters'
import { mirror } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, crowd } from '@/engine/stagecraft'
import { B, music } from './appetite'
import { homes, own } from './ground'
import { bun, coat, folk, half, hungrySun, type Mood } from './hungry'
import { bedding, chart, clear, county, grip, hand, repaint } from './stage'

const b = (n: number) => n * B
const DROP = b(12), HANDS = b(14), PEEK = b(15), SNIFF = b(18), MELT = b(19.5), EAT = [23, 25, 27, 29, 31].map(b), FED = b(33), CRACK = b(38), THROW = b(39.5), GULP = b(41), BURP = b(43), OOPS = b(44.5), HEAVE = b(46), PLUMP = b(48), END = 19.5
const CHOC = '#2e130b', COATS = ['#c8372d', '#3f78b5', '#e0a02e', '#4f8a5a', '#8a5a9c', '#e07a2a', '#2f7f8a', '#d8557a'], HATS = ['#f4f1ea', '#e9b23b', '#33638c', '#c8372d', '#4f8a5a']

/** How far it is from anywhere to the nearest of these, up to 0.8: worked out once, because it is asked very often. */
function around(dots: T.Vector3[]) {
  const W = 561, D = 401, far = new Float32Array(W * D).fill(0.8); for (const { x, z } of dots) { const u = (x + 28) * 10, v = (z + 20) * 10; for (let j = Math.max(0, Math.ceil(v - 8)); j <= Math.min(D - 1, v + 8); j++) for (let i = Math.max(0, Math.ceil(u - 8)); i <= Math.min(W - 1, u + 8); i++) far[j * W + i] = Math.min(far[j * W + i], Math.hypot(i - u, j - v) / 10) }
  return (x: number, z: number) => { const u = Math.min(W - 1.01, Math.max(0, (x + 28) * 10)), v = Math.min(D - 1.01, Math.max(0, (z + 20) * 10)), i = Math.floor(u), j = Math.floor(v), k = j * W + i; return lerp(lerp(far[k], far[k + 1], u - i), lerp(far[k + W], far[k + W + 1], u - i), v - j) }
}

export default defineFinale({
  text: 'The bakers in Tromsø have a bun for the dark as well. While the sun is away they sell mørketidsboller, “dark-time buns”: vanilla cream inside, dark chocolate all over. When the sun is back, so is the yellow kind.',
  source: 'https://no.wikipedia.org/wiki/Solboller',

  // Polar night. Nobody has fed the sun since November, so the whole county comes running with buns and puts them down at once, on one beat, as its name.
  // The sun drags itself up over the real mountains, thin as a candle, eats the name letter by letter and gets rounder, and the light gets further with every mouthful. A child keeps the last bun, and then shares it.
  show(stage) {
    const { kit, root, sound, sparks } = stage, tall = typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8, FAR = tall ? 174.4 : 65
    clear(stage); const land = county(stage), YARD = V(-2.55, 0.16, 8.75), AIM: [number, number, number] = [-0.8, 2.7, -4.6], PITCH = 32, NEAR = tall ? 0.7 : 0.68, eye = eyeOf(AIM, PITCH, NEAR, 0, FAR)

    // ---------- the name on the hills ----------
    const name = spell('TROMS', stage), S = 6.2, H = S * 1.42, MID = [-0.5, -4.6], R = 0.24, raw = seen(land.ground, eye), lawns: [number, number, number, number][] = [[YARD.x + 0.1, YARD.z + 0.75, 1.75, YARD.y]]
    /** Every bun, two and two beside each other, in the order of the pen. */
    const spots: { x: number; y: number; l: number; pair: number; u: number }[] = []; let pairs = 0
    for (const s of name.strokes) {
      const N = 120, at = Array.from({ length: N + 1 }, (_, i) => { const p = s.at(i / N); return [p.x * S, p.y * H] }), far = [0]; for (let i = 1; i <= N; i++) far.push(far[i - 1] + Math.hypot(at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]))
      const n = Math.round(far[N] / (R * 2.12)); for (let k = 0; k <= n; k++) { const i = Math.max(0, far.findIndex((d) => d >= (k / n) * far[N] - 1e-6)), a = at[Math.max(0, i - 2)], c = at[Math.min(N, i + 2)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l; let some = false; for (const e of [-1, 1]) { const x = (at[i][0] + nx * e * R * 1.06) / S, y = (at[i][1] + ny * e * R * 1.06) / H; if (spots.some((q) => Math.hypot((q.x - x) * S, (q.y - y) * H) < R * 1.7)) continue; spots.push({ x, y, l: s.letter, pair: pairs, u: 0 }); some = true } if (some) pairs++ }
    }
    for (let l = 0; l < 5; l++) { const mine = spots.filter((q) => q.l === l); mine.forEach((q, i) => (q.u = i / mine.length)) }
    const flat = (x: number, y: number): [number, number] => [MID[0] + x * S, MID[1] - y * H], reach = around(spots.map((q) => raw(...flat(q.x, q.y)))), lawn = bedding(land.ground, reach, 0.8, 0.3, 0.75, lawns), look = seen(lawn.floor, eye), page = ink(name.strokes, name.strokes.map(() => 0), name.wide, 1)
    const lie = spots.map((q) => look(...flat(q.x, q.y))), taken = (x: number, z: number, r: number) => reach(x, z) < r
    // What stands under a letter waits somewhere else.
    for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live && o.position.lengthSq() > 0.1 && taken(o.position.x, o.position.z, 0.75)) away(root, o)
    land.aside((x, z) => Math.hypot(x - YARD.x, z - YARD.z - 0.75) < 1.9 || taken(x, z, 0.5))

    // ---------- the county in the snow, and how far the light has come ----------
    const sunAt = { value: V(0, 6, -21) }, g = { level: { value: 0 }, wave: { value: 0 }, glare: { value: 0 }, sunAt, page: { value: page.map }, hills: { value: chart((x, z) => land.ground(x, z) / 2.8, 196, 140) }, mine: { value: chart((x, z) => (own(x, z) ? 1 : 0), 84, 60) } }
    const u = repaint(stage, land, 'troms hungry', { bed: lawn.bed, ...g }, {
      head: 'uniform float level,wave,glare;uniform vec3 sunAt;uniform sampler2D page,mine,hills;varying float vSh;',
      // Real shadows of real mountains, from wherever the sun is.
      shape: 'vSh=1.;{vec3 L=normalize(sunAt-w);for(int i=1;i<10;i++){vec3 s=w+L*(.12+.3*float(i));vSh=min(vSh,smoothstep(-.16,.04,s.y-texture2D(hills,uvOf(s.xz)).r*2.8));}}',
      color: `float flat1=smoothstep(.42,.56,up),kind=home.z;vec3 snow=vec3(.93,.95,1.);c=mix(c,snow,there*(kind==0.?.94*flat1:kind==1.?.55:kind==3.?.95*smoothstep(.5,.6,up)*step(.2,up):0.));
        vec3 n=normalize(cross(dFdx(w),dFdy(w))),L=normalize(sunAt-w);float ours=texture2D(mine,uvOf(w.xz)).r,need=.5*(1.-smoothstep(.1,1.5,w.y))+.5*smoothstep(-15.,13.,w.z),lit=smoothstep(need-.09,need+.09,level*1.2-.1)*there,face=smoothstep(.02,.5,dot(n,L)),s=lit*vSh*face*mix(.4,1.,ours);
        vec2 f=${look.glsl.replaceAll('at.', 'w.')},m=vec2((f.x-(${MID[0].toFixed(2)}))/${S.toFixed(2)},(${MID[1].toFixed(2)}-f.y)/${H.toFixed(3)}),v=${page.uv('m.x', 'm.y')};float name=0.,rim=0.,halo=0.;
        if((kind==0.||kind==4.)&&v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){float k=texture2D(page,v).r,on=wave;name=(1.-smoothstep(.09,.1,k))*on;rim=(1.-smoothstep(.122,.14,k))*on-name;halo=(1.-smoothstep(.1,.24,k))*on;c=mix(c,mix(vec3(1.,.50,.03),vec3(1.,.78,.22),1.-smoothstep(.0,.07,k)),name);}
        glow=c*mix(vec3(1.,.55,.20),vec3(1.,.70,.32),level)*s*(.72+.1*level)*(1.-.8*halo);c*=mix(vec3(1.),vec3(.42,.52,.92),halo*(1.-name)*.75)*mix(vec3(1.),mix(vec3(.66,.76,1.),vec3(1.,.86,.62),s),lit*(1.-name));
        c=mix(c,vec3(.42,.13,.03),rim*.9);glow=mix(glow,vec3(0.),rim)+name*vec3(1.,.42,.03)*(.38+.22*glare)+vec3(1.,.6,.2)*glare*.13*ours*(1.-name);`,
    }), sea = mirror(root, 18.4)

    // ---------- the sun ----------
    const sun = hungrySun(kit, root), X0 = MID[0], RIDGE = -19.5

    // ---------- the yard in Tromsø ----------
    const yard = kit.live(root, YARD.x, YARD.y, YARD.z), Q = 0.2, wear = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }), crust = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: '#c8720f', emissiveIntensity: 0 }), solid = (p: T.Object3D, s: T.BufferGeometry, m: T.Material) => { const o = new T.Mesh(s, m); o.userData.keep = true; o.castShadow = true; p.add(o); return o }
    const last = kit.live(yard, 0.16, 0, 0.12), lastBun = solid(last, bun(28), crust), lastCoat = solid(last, coat(40), wear), halves = [0, 1].map((i) => { const h = kit.live(root), m = solid(h, half(), crust); m.position.x = 0; m.rotation.y = i ? 0 : Math.PI; return h }); last.scale.setScalar(Q)
    const baker = hand(kit, yard, '#f7f5ef', { trousers: '#59606c', hat: '#ffffff', tall: true }, 0.86), kid = hand(kit, yard, '#f2c230', { trousers: '#c8372d', hat: '#c8372d' }, 0.66); baker.g.position.set(-0.36, 0, 0.02)
    const pot = kit.live(yard); kit.disk(pot, '#8f979f', 0.085, 0.11, 0, 0, 0, 0.075, 14); kit.disk(pot, CHOC, 0.075, 0.012, 0, 0.105, 0); kit.rod(pot, '#5a4636', [-0.08, 0.08, 0], [-0.2, 0.1, 0], 0.013); const pour = kit.live(yard); kit.rod(pour, CHOC, [0, 0, 0], [0, -1, 0], 0.02)
    const drawing = kit.live(kid.arms[1], 0.02, -0.19, 0.01); kit.rod(drawing, '#a8714a', [0, -0.05, 0], [0, 0.3, 0], 0.01); kit.box(drawing, '#fbf8ef', 0.25, 0.21, 0.012, 0, 0.26, 0); { const face = kit.live(drawing, 0, 0.365, 0.009); kit.disk(face, '#ffc62e', 0.05, 0.006, 0, 0, 0, 0.05, 16).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i * 0.785; kit.rod(face, '#ff9a2a', [Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0], [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0], 0.006) } for (const s of [-1, 1]) kit.ball(face, '#6a3310', 0.007, s * 0.018, 0.012, 0.007); kit.rod(face, '#6a3310', [-0.018, -0.016, 0.007], [0.018, -0.016, 0.007], 0.004) }
    kit.rod(yard, '#33394a', [-0.98, 0, -0.2], [-0.98, 0.72, -0.2], 0.013); kit.ball(yard, kit.lit('#ffe2a0'), 0.045, -0.98, 0.74, -0.2); const lamp = kit.halo(yard, '#ffb85c', 1.5, -0.98, 0.74, -0.2, { always: true, strength: 0.6 })

    // ---------- everybody else ----------
    const buns = crowd(root, bun(), spots.length, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: '#c8720f', emissiveIntensity: 0 })), coats = crowd(root, coat(10), spots.length, wear), warm = buns.mesh.material as T.MeshStandardMaterial
    type Runner = { path: T.Vector3[]; to: T.Vector3; stand: T.Vector3; go: number; come: number; yaw: number; size: number; at: number; now: T.Vector3; mine: number[]; l: number }
    const load = homes.map(() => 0), used: T.Vector3[] = [], wet = (a: { x: number; z: number }, c: T.Vector3) => { let n = 0; for (let i = 1; i < 12; i++) if (lawn.floor(lerp(a.x, c.x, i / 12), lerp(a.z, c.z, i / 12)) < 0.02) n++; return n }
    const runners: Runner[] = Array.from({ length: pairs }, (_, i) => {
      const mine = spots.flatMap((q, k) => (q.pair === i ? [k] : [])), mid = mine.reduce((v, k) => v.add(lie[k]), V()).divideScalar(mine.length)
      // They stand next to the letter and never on it, on the side that is nearer to us.
      let stand = mid.clone(); for (let k = 3; k < 160; k++) { const d = 0.12 * Math.sqrt(k) + 0.4, a = Math.PI / 2 + k * 2.4, x = mid.x + Math.cos(a) * d, z = mid.z + Math.sin(a) * d; if (taken(x, z, 0.62) || used.some((o) => Math.hypot(o.x - x, o.z - z) < 0.27)) continue; const y = lawn.floor(x, z); if (y < 0.03) continue; stand = V(x, y, z); break } used.push(stand)
      const near = homes.map((h, k) => ({ h, k, d: Math.hypot(h.x - stand.x, h.z - stand.z) + load[k] * 0.35 })).sort((a, c) => a.d - c.d).slice(0, 9).map((o) => ({ ...o, d: o.d + wet(o.h, stand) * 1.6 })).sort((a, c) => a.d - c.d)[0]; load[near.k]++
      const from = near.h, far = Math.hypot(from.x - stand.x, from.z - stand.z), come = DROP - 0.35 - 0.5 * dice(i, 2)
      return { path: Array.from({ length: 25 }, (_, k) => { const x = lerp(from.x, stand.x, k / 24), z = lerp(from.z + 0.2, stand.z, k / 24); return V(x, lawn.floor(x, z), z) }), to: mid, stand, go: come - far / 3 - 0.2 * dice(i, 5), come, yaw: Math.atan2(stand.x - from.x, stand.z - from.z), size: 0.7 + 0.16 * dice(i, 6), at: dice(i, 7), now: V(), mine, l: spots[mine[0]].l }
    })
    // And a few in the yard, who run past the baker.
    const BY: [number, number, number][] = [[-1.3, -0.5, 0.1], [-1.2, -0.98, 0.55], [-1.5, -0.45, 1.0], [-1.25, -0.58, 1.5], [1.0, -0.66, 0.35]], people = folk(root, pairs + BY.length, COATS, HATS), extra = crowd(root, coat(12), BY.length, wear)

    const p = V(), q = new T.Quaternion(), s3 = V(), tmp = V(), mouth = V(), burst = V(), UP = V(0, 1), at = V(), ONE = new T.Quaternion(), hot = [new T.Color('#152450'), new T.Color('#2f5fb4'), new T.Color('#4d4a86'), new T.Color('#ffc27e')], sky = [new T.Color(), new T.Color()], hex = (c: T.Color) => `#${c.getHexString()}`
    const eaten = (l: number, u2: number) => EAT[l] + 0.03 + 0.36 * u2, FLY = 0.36, level = (t: number) => 0.13 * ramp(t, MELT - 0.35, MELT + 0.4) + 0.155 * EAT.reduce((s, e) => s + ramp(t, e + 0.35, e + 0.8), 0) + 0.1 * ramp(t, BURP, BURP + 0.3)
    const wide = { turn: 0, pitch: PITCH, near: NEAR, target: AIM }, z = tall ? 0.62 : 1, close = (dx: number, dy: number, turn: number, pitch: number, near: number) => ({ turn, pitch, near: near * z, target: [YARD.x + dx + (tall ? 0.13 : 0), YARD.y + dy, YARD.z] as [number, number, number] })

    return {
      seconds: END,
      cues: [
        ...music(sound), // it is in appetite.ts, and every bite is in there too
        [DROP, () => { for (let i = 0; i < lie.length; i += 9) sparks.burst(lie[i], { n: 3, colors: ['#ffffff', '#cfdcff'], up: 0.9, speed: 0.7, gravity: 3, life: 0.6, size: 0.09 }) }],
        ...EAT.map((e): Cue => [e + 0.72, () => sparks.burst(mouth, { n: 7, colors: ['#ffe08a', '#ffc93a'], up: 1.5, speed: 2.6, gravity: 5, life: 0.7, size: 0.12 })]),
        [CRACK, () => sparks.burst(V(YARD.x + 0.16, YARD.y + 0.2, YARD.z + 0.15), { n: 14, colors: ['#ffc93a', '#f8dda0'], up: 0.7, speed: 0.4, gravity: 3, life: 0.6, size: 0.018 })],
        [PLUMP, () => { for (let i = -4; i < 5; i++) sparks.burst([X0 + i * 1.7, 1.6, RIDGE + 1], { n: 7, colors: ['#ffffff', '#ffe6c0'], up: 2.4, speed: 1.6, gravity: 4, life: 1.1, size: 0.28 }) }],
      ],
      shots: [{ at: 0, ...close(0.02, 0.44, -6, 7, 0.04) }, { at: b(7.4), ...close(0.02, 0.46, -2, 8, 0.043) }, { at: b(11), ...wide }, { at: FED - 0.1, ...wide }, { at: b(35), ...close(0.04, 0.5, 0, 2, 0.031) }, { at: GULP + 0.05, ...close(0.04, 0.51, 3, 2, 0.032) }, { at: BURP + 0.1, ...wide }, { at: END, ...wide }],
      light: (t) => { const k = level(t), day = Math.min(1, k), dawn = ramp(t, PEEK, MELT); sky[0].lerpColors(hot[0], hot[1], day); sky[1].lerpColors(hot[2], hot[3], Math.max(0.45 * dawn, Math.min(1, day * 1.3))); return { night: lerp(0.9, 0.6, day), sky: [hex(sky[0]), hex(sky[1])], sun: day > 0.3 ? '#ffd2a0' : '#a9b8ff', much: 0.94 * hold(t, 0, 1, END - 0.8, END), dim: 1 } },
      play(t) {
        const grow = hold(t, 0, 0.25, END - 0.35, END), day = level(t), near = t > FED + 0.35 && t < BURP
        u.there.value = u.apart.value = hold(t, 0, 0.7, END - 0.5, END); g.level.value = day; g.wave.value = ramp(t, BURP + 0.06, BURP + 0.3); g.glare.value = hold(t, BURP, BURP + 0.18, BURP + 0.3, BURP + 1.2); sea.time.value = t; sea.color.value.setRGB(1, 0.6, 0.22); sea.power.value = 0.95 * smooth(part(day, 0.45, 1)) * hold(t, 0, 1, END - 0.6, END)

        // ---------- the sun ----------
        const bite = EAT.reduce((n, e) => (t >= e ? n + 1 : n), 0) - 1, e0 = bite >= 0 ? t - EAT[bite] : 9, fatOf = (k: number) => [0.02, 0.2, 0.38, 0.56, 0.74, 0.9][k], swell = bite < 0 ? 0 : part(e0, 0.38, 0.62), fat = bite < 0 ? fatOf(0) : lerp(fatOf(bite), fatOf(bite + 1), pop(swell)) + 0.1 * ramp(t, GULP + 0.1, GULP + 0.5), r = lerp(4.4, 6.5, Math.min(1.1, fat))
        const up = ramp(t, PEEK, PEEK + b(2.6)), lean = hold(t, EAT[0] - 0.4, EAT[0], FED, FED + 0.4), L = EAT.map((_, l) => { const m2 = spots.filter((o) => o.l === l); return m2.reduce((s, o) => s + o.x, 0) / m2.length * S }), tx = bite < 0 ? L[0] : lerp(L[Math.max(0, bite - 1)], L[bite], ramp(e0, -0.02, 0.22)), heave = ramp(t, HEAVE, PLUMP - 0.18) * (1 - part(t, PLUMP - 0.14, PLUMP) ** 2), jolt = boing(t, PLUMP, 17, 3.4)
        const mood: Mood = { fat, lid: 0.5, look: [0, -0.6], brow: 0.6, open: 0, wide: 0.24, smile: -0.7, cheeks: [0, 0], blush: 0, nose: 0 }
        at.set(X0 + lean * tx * 0.55, lerp(-7.5, 3.4, up) - 0.5 * fat + 1.2 * lean + 1.9 * heave + 0.5 * jolt, -22.5 + 3 * lean)
        const nb = hold(t, FED + 0.2, b(35), GULP + 0.2, BURP - 0.05); if (nb) at.lerp(tmp.set(YARD.x - (tall ? 1.6 : 5.6), tall ? 4 : 3.65, -14), nb)
        sun.g.position.copy(at); sun.g.rotation.set(lerp(-0.36 + 0.3 * lean, 0.02, nb), 0, 0.05 * Math.sin(t * 1.7) + lerp(-0.006 * lean * tx, -0.1, nb)); const rr = lerp(r, 3.4, nb)
        const sniff = hold(t, SNIFF, SNIFF + 0.12, MELT + 0.3, MELT + 0.6), awake = ramp(t, MELT - 0.1, MELT + 0.25)
        mood.nose = sniff * (0.5 + 0.5 * Math.sin(t * 17)); mood.lid = lerp(0.55 + 0.1 * Math.sin(t * 1.3), 0.02, awake); mood.look = [lerp(0.5 * Math.sin(t * 2), 0, awake), lerp(-0.5, -1, awake)]; mood.smile = lerp(-0.8, 0.7, awake); mood.wide = lerp(0.2, 0.42, awake); mood.open = 0.32 * hold(t, MELT + 0.2, MELT + 0.5, EAT[0], EAT[0] + 0.1)
        if (bite >= 0 && t < FED + 0.4) { const inn = hold(e0, -0.02, 0.1, 0.5, 0.58), chew = hold(e0, 0.5, 0.56, 0.74, 0.8) + (bite === 4 ? hold(e0, 0.7, 0.75, 1.6, 1.8) : 0); mood.open = Math.max(inn, 0.12 * chew * (0.5 + 0.5 * Math.sin(t * 25))); mood.wide = lerp(0.42, 0.5, inn); mood.cheeks = [chew * (0.7 + 0.3 * Math.sin(t * 25)), chew * (0.7 - 0.3 * Math.sin(t * 25))]; mood.lid = 0.62 * chew; mood.look = [0.9 * (tx / 12) * (1 - lean * 0.5), -0.9]; mood.brow = 0.5 }
        if (near && t < GULP + 0.35) { const got = t > GULP - 0.02, beg = 1 - ramp(t, CRACK - 0.1, CRACK + 0.1), wob = Math.sin(t * 21) * beg; mood.lid = got ? 0.95 : 0.02; mood.brow = lerp(0.7, 1.15, beg); mood.look = [tall ? 0.3 : 0.75, -0.75]; mood.smile = got ? 1 : lerp(0.9, -0.75, beg); mood.wide = got ? 0.36 : lerp(0.46, 0.2 + 0.02 * wob, beg); mood.open = got ? 0 : hold(t, THROW, THROW + 0.2, GULP - 0.1, GULP - 0.01); mood.cheeks = got ? [0.55, 0.55] : [0, 0]; mood.blush = got ? 0.8 : 0.3 * beg }
        if (t >= GULP + 0.35) { const fill = hold(t, GULP + 0.3, BURP - 0.1, BURP, BURP + 0.08), out = hold(t, BURP - 0.02, BURP + 0.05, BURP + 0.42, BURP + 0.55), oops = hold(t, OOPS, OOPS + 0.15, HEAVE - 0.25, HEAVE), strain = hold(t, HEAVE, HEAVE + 0.2, PLUMP - 0.1, PLUMP), glad = ramp(t, PLUMP + 0.15, PLUMP + 0.4); mood.cheeks = [fill + 0.8 * strain, fill + 0.8 * strain]; mood.open = out; mood.wide = lerp(0.3 - 0.1 * strain, 0.46, Math.max(out, glad)); mood.smile = lerp(0.2 + 0.5 * oops - 0.8 * strain, 1, glad); mood.lid = lerp(0.35 * fill + 0.75 * out + 0.6 * strain, 0.42, glad); mood.brow = lerp(0.4 + 0.5 * oops - 1.1 * strain, 0.5, glad); mood.look = [oops * Math.sin((t - OOPS) * 9), lerp(0, 0.8, strain) - 0.4 * (1 - strain)]; mood.blush = Math.max(oops, 0.5 * glad, strain) }
        sun.pose(mood, rr, t); const wob = 0.05 * boing(t, BURP, 20, 3) + 0.15 * jolt + (bite >= 0 && t < FED + 0.5 ? 0.05 * boing(e0, 0.4, 24, 5) : 0); sun.g.scale.set(1 + wob, 1 - wob, 1); sun.g.updateMatrixWorld(true); sun.head.localToWorld(mouth.set(0, -0.36, 0.95)); if (t <= BURP + 0.05) burst.set(X0, 0.6, -16.5)
        // Its hands: over the ridge first, then at table, then on the stomach.
        for (const i of [0, 1]) {
          const s = i ? 1 : -1, hang = V(s * sun.size.x * 1.12, -0.42 * rr, 0.5 * rr), ridge = V(X0 + s * 4.2, lerp(-1.5, 2.1 + 0.12 * Math.sin(t * 14 + i) * hold(t, HANDS + 0.4, PEEK, PEEK + 0.5, PEEK + 0.9), ramp(t, HANDS + 0.18 * i, HANDS + 0.28 + 0.18 * i)), RIDGE + 1.2), rest = hang.applyMatrix4(sun.g.matrixWorld)
          let turn = s * 0.25, tilt = 0.5; p.copy(ridge); const loose = ramp(t, EAT[0] - 0.5, EAT[0] - 0.1); p.lerp(rest, loose); turn = lerp(turn, -s * 0.5 * Math.sin(t * 8.4 + i * 3), loose); tilt *= 1 - loose
          const pat = hold(t, BURP + 0.55, BURP + 0.8, HEAVE, HEAVE + 0.2) + ramp(t, PLUMP + 0.35, PLUMP + 0.6), cover = i ? 0 : hold(t, OOPS - 0.12, OOPS + 0.05, HEAVE - 0.2, HEAVE), beat = Math.abs(Math.sin(((t - b(43)) * Math.PI) / B))
          p.lerp(tmp.set(s * 0.68 * rr, -0.5 * rr, (0.78 + 0.14 * beat) * rr).applyMatrix4(sun.g.matrixWorld), pat * (1 - cover)); turn = lerp(turn, s * 0.9, pat); p.lerp(tmp.set(-0.05 * rr, -0.36 * rr, 1.02 * rr).applyMatrix4(sun.g.matrixWorld), cover); turn = lerp(turn, -0.9, cover)
          if (near) { const beg = 1 - ramp(t, CRACK, CRACK + 0.2); p.set(s * lerp(0.75, 0.2, beg) * rr * (i && !beg ? 1.1 : 1), -0.72 * rr, 0.95 * rr).applyMatrix4(sun.g.matrixWorld); turn = s * lerp(0.5, 0.18, beg) }
          sun.hand(i, p, turn, rr * lerp(0.75, 0.95, Math.min(1, fat)), tilt)
        }
        sunAt.value.set(at.x, lerp(4.5, 15, Math.min(1, day)), -22)

        // ---------- buns ----------
        warm.emissiveIntensity = crust.emissiveIntensity = 0.75 * ramp(t, MELT, MELT + 0.6) * (1 - 0.6 * Math.min(1, day))
        runners.forEach((o, i) => {
          // They run, they wait for the beat with their arms up, and then: down.
          const k = part(t, o.go, o.come), far = k * 24, j = Math.min(23, Math.floor(far)), gone = eaten(o.l, spots[o.mine[0]].u), run = k > 0 && k < 1 ? 1 : 0, down = part(t, DROP - 0.13 + 0.05 * o.at, DROP + 0.05 * o.at), cheer = hold(t, MELT + 0.4 + 0.5 * o.at, MELT + 0.7 + 0.5 * o.at, EAT[0] - 0.2, EAT[0] + 0.1) + hold(t, gone, gone + 0.15, gone + 0.8, gone + 1.1) + hold(t, BURP + 0.15 + 0.25 * o.at, BURP + 0.35 + 0.25 * o.at, END, END + 1), ups = Math.min(1, cheer), cold = hold(t, DROP + 0.5, DROP + 0.9, MELT, MELT + 0.4)
          o.now.lerpVectors(o.path[j], o.path[j + 1], far - j); o.now.y += (run ? 0.05 * Math.abs(Math.sin(t * 13 + o.at * 9)) : 0) + 0.2 * ups * Math.abs(Math.sin((t / B) * Math.PI + (t < EAT[0] ? o.at * 3 : 0))) + 0.5 * hop(t, PLUMP + 0.02, PLUMP + 0.42)
          const arms = Math.max(down < 1 ? 1 - 0.75 * down : 0.25 * (1 - ramp(t, DROP + 0.2, DROP + 0.5)), ups, 0.3 * cold), toBun = Math.atan2(o.to.x - o.stand.x, o.to.z - o.stand.z), yaw = k < 1 ? o.yaw : lerp(o.yaw, toBun, ramp(t, o.come, o.come + 0.15)), away2 = t < DROP + 0.6 ? yaw : t < BURP - 0.6 ? lerp(toBun, Math.PI + 0.5 * (o.at - 0.5), ramp(t, DROP + 0.6, DROP + 0.9)) : lerp(Math.PI, 0.6 * (o.at - 0.5), ramp(t, BURP - 0.5, BURP))
          people.put(i, o.now, away2, t < o.go ? 0 : o.size * grow, { step: t * 13 + o.at * 9, stride: 0.95 * run, arms, tip: 0.16 * run + 0.5 * hop(t, DROP - 0.13, DROP + 0.35), roll: 0.09 * cold * Math.sin(t * 9 + o.at * 20) })
          o.mine.forEach((n, h) => {
            const c = spots[n], off = eaten(c.l, c.u), f = part(t, off, off + FLY), melt = MELT + 0.5 * ((c.x / name.wide) + 0.5) + 0.12 * dice(n, 3), m = part(t, melt, melt + 0.3), shake = 1 + 0.12 * boing(t, melt + 0.28, 22, 7)
            p.copy(o.now); p.y += o.size * (0.56 + h * 0.5) + 0.03 * Math.sin(t * 13 + o.at * 9 + 1); p.x += Math.sin(o.yaw) * 0.06; p.lerp(lie[n], down * down); q.copy(ONE); let size = t < o.go ? 0 : R * lerp(0.86, 1, down), sq = 1 + 0.35 * boing(t, DROP + 0.05 * o.at, 26, 8) * (down >= 1 ? 1 : 0)
            if (f > 0) { const e = f * f * (2.2 - 1.2 * f); p.copy(lie[n]).lerp(mouth, e); p.y += 3.4 * hop(f, 0, 1) * (1 - 0.4 * f); q.setFromAxisAngle(tmp.set(1, 0, 0.4).normalize(), -f * 7); size = f >= 1 ? 0 : lerp(R, R * 1.9, f); sq = 1 }
            buns.put(n, p, q, s3.set(size * (2 - sq) * shake, size * sq * shake, size * (2 - sq) * shake).multiplyScalar(Math.max(grow, 0.001)))
            // The chocolate slides down and stays as a dark edge in the snow, until there is nothing left to stand round.
            const left = 1 - ramp(t, off, off + 0.22), wide2 = 1 + 0.42 * smooth(m); p.copy(m > 0 ? lie[n] : p); if (m > 0) p.y += 0.012; coats.put(n, p, m > 0 ? ONE : q, m < 1 || left > 0 ? s3.set((m > 0 ? R : size * (2 - sq)) * wide2 * (m > 0 ? left : 1), (m > 0 ? R : size * sq) * Math.max(0.09, 1 - 0.93 * m * m), (m > 0 ? R : size * (2 - sq)) * wide2 * (m > 0 ? left : 1)).multiplyScalar(Math.max(grow, 0.001)) : 0)
          })
        })
        // What was too much comes out again: crumbs, over the whole county.
        if (t > BURP) lie.forEach((_, n) => { const s = t - BURP - 0.12 * dice(n, 41), a = (dice(n, 42) - 0.5) * 2.5, v = 6 + 15 * dice(n, 43); p.copy(burst).add(tmp.set(Math.sin(a) * v * s, (2 + 7 * dice(n, 44)) * s - 7 * s * s, Math.cos(a) * v * s)); buns.put(n, p, q.setFromAxisAngle(UP, n), s < 0 || p.y < 0 ? 0 : (0.1 + 0.13 * dice(n, 45)) * ramp(s, 0, 0.1)) })
        buns.send(); coats.send()

        // ---------- the yard ----------
        const here = t < b(11) || near; yard.scale.setScalar(Math.max(0.01, grow)); (lamp.material as T.SpriteMaterial).opacity = 0.6 * (1 - 0.7 * Math.min(1, day))
        BY.forEach(([x, dz, from], i) => { const s = Math.sign(-x), k = t < b(11) ? part(t, from, from + 1.9) : -1, xx = lerp(x, -x * 1.2, k); p.set(YARD.x + xx, 0, YARD.z + dz - 0.25 * Math.max(0, k)); p.y = Math.max(YARD.y * 0.5, lawn.floor(p.x, p.z)) + 0.03 * Math.abs(Math.sin(t * 13 + i)); const on = k > 0 && k < 1; people.put(pairs + i, p, (s * Math.PI) / 2, on ? 0.8 * hold(k, 0, 0.06, 0.94, 1) : 0, { step: t * 13 + i, stride: 0.95, arms: 1, tip: 0.14 }); p.y += 0.47; extra.put(i, p, ONE, on ? Q * hold(k, 0, 0.06, 0.94, 1) : 0) }); people.send(); extra.send()
        baker.g.visible = kid.g.visible = here || true
        // The baker pours, and wipes a forehead. The child shows what it is all for.
        const tip = hold(t, 0.35, 0.65, 1.5, 1.75), cover2 = part(t, 0.65, 1.55), split = part(t, CRACK - 0.02, CRACK + 0.12), leave = ramp(t, b(6.5), b(9))
        baker.g.rotation.y = lerp(1.1, 0.35, ramp(t, 1.7, 2.1)); baker.g.visible = t < FED; pot.visible = baker.g.visible; const hx = lerp(-0.2, -0.02, tip), hy = lerp(0.2, 0.4, tip); pot.position.set(hx, hy, 0.14); pot.rotation.z = -1.5 * tip; pot.position.y += 0.06 * tip; pour.visible = tip > 0.7 && cover2 < 1; pour.position.set(hx + 0.13, hy + 0.06, 0.14); pour.scale.set(1, 0.2, 1)
        baker.g.updateMatrix(); const inv = tmp.set(0, 0, 0) && baker.g.matrix.clone().invert(); baker.arms.forEach((a, i) => { const done = ramp(t, 1.8, 2.05); if (i === 0 && done > 0.99) { a.quaternion.identity(); a.scale.set(1, 1, 1); a.rotation.set(-2.5 - 0.12 * Math.sin(t * 9), 0, -0.4) } else grip(a, V(hx - 0.16 + 0.03 * i, hy + 0.12, 0.14 + (i ? 0.06 : -0.06)).applyMatrix4(inv)) })
        const melted = ramp(t, MELT, MELT + 0.5); last.visible = t < CRACK; lastBun.scale.setScalar(1); lastCoat.visible = t > 0.65 && melted < 1; lastCoat.scale.set(lerp(0.5, 1, ramp(cover2, 0, 0.6)) * (1 + 0.4 * melted), Math.max(0.05, 1 - melted), lerp(0.5, 1, ramp(cover2, 0, 0.6)) * (1 + 0.4 * melted)); lastCoat.position.y = 1.27 * (1 - ramp(cover2, 0.1, 1)); if (cover2 < 1) lastCoat.scale.y = Math.max(0.03, ramp(cover2, 0.1, 1))
        // The last bun. No. No! Well … half.
        const guard = near ? 1 - ramp(t, CRACK - b(1.4), CRACK - b(0.8)) : 0, no = guard * hold(t, b(35), b(35.4), b(36.6), b(37)), take = near ? hold(t, CRACK - b(0.9), CRACK - 0.12, CRACK, CRACK + 0.2) : 0, offer = near ? ramp(t, CRACK + 0.12, CRACK + 0.42) : 0, eat = near ? hold(t, GULP + 0.02, GULP + 0.12, END, END + 1) : 0
        if (!near) { kid.g.position.set(0.52, 0.03 * Math.abs(Math.sin(t * 8.4)) * (1 - leave), 0.2); kid.g.rotation.set(0, lerp(-0.35, Math.PI + 0.5, ramp(t, 1.9, 2.25)), 0); kid.arms[1].rotation.set(-2.6 - 0.1 * Math.sin(t * 8.4), 0, 0.25); kid.arms[0].rotation.set(-0.4 - 1.2 * hold(t, 2.05, 2.3, 3, 3.3), 0, 0)
          // The child turns round, the drawing does not: seen from the edge it is only a line.
          kid.arms[1].getWorldQuaternion(drawing.quaternion).invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(0, stage.facing(), -0.12 + 0.1 * Math.sin(t * 8.4), 'YXZ'))) }
        else { kid.g.position.set(lerp(0.12, 0.4, ramp(t, CRACK - b(1.5), CRACK - b(0.9))), 0.04 * hop(t, CRACK - 0.05, CRACK + 0.25), lerp(-0.16, 0.06, ramp(t, CRACK - b(1.5), CRACK - b(0.9)))); kid.g.rotation.set(0, lerp(lerp(Math.PI + 0.35, 0.25, hold(t, b(36.4), b(36.8), 99, 100)) + 0.35 * no * Math.sin(t * 17), lerp(-1.4, -0.5, offer), 1 - guard), 0); kid.arms.forEach((a, i) => a.rotation.set(-1.5 * take - 2.7 * offer * (i ? 0.45 : 1) * (1 - (i ? 0 : ramp(t, THROW + 0.05, THROW + 0.2))), 0, (i ? 1 : -1) * 1.45 * guard)) }
        drawing.visible = !near && t < FED
        halves.forEach((h, i) => {
          h.visible = near && t >= CRACK && !(i === 0 && t > GULP); if (!h.visible) return
          kid.g.updateMatrix(); const fly = part(t, THROW, GULP), own2 = i === 1
          p.copy(last.position).add(tmp.set((i ? 0.07 : -0.07) * split, 0, 0)); tmp.set(own2 ? 0.2 : -0.07, own2 ? 0.18 : 0.55, own2 ? 0.15 : 0.12).applyMatrix4(kid.g.matrix); p.lerp(tmp, offer); if (own2) p.lerp(tmp.set(0.03, 0.27, 0.19).applyMatrix4(kid.g.matrix), eat); p.add(YARD); let size = Q * lerp(1, 0.86, offer)
          if (!own2 && fly > 0) { p.lerp(mouth, fly * fly); p.y += 0.5 * hop(fly, 0, 1); size = lerp(size, 1.1, fly * fly) }
          h.position.copy(p); h.rotation.set(0, lerp(0, own2 ? 0.7 : 0.6, offer), own2 ? 0.1 * eat * Math.sin(t * 25) : fly * 6); h.scale.setScalar(size * (own2 ? 1 - 0.25 * ramp(t, GULP + 0.1, GULP + 0.6) : 1))
        })
      },
    }
  },
})
