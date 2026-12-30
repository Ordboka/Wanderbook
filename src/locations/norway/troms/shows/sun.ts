import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { eyeOf, ink, seen } from '@/engine/landscape'
import { spell } from '@/engine/letters'
import { mirror } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, mould } from '@/engine/stagecraft'
import { doll } from '../../more-romsdal/parts'
import { homes, own } from '../ground'
import { bedding, chart, clear, county, face, grip, hand, repaint, writer } from '../stage'

export const title = 'The sun has not eaten since November'

export default defineFinale({
  text: 'The bakers in Tromsø have a bun for the dark as well. While the sun is away they sell mørketidsboller, “dark-time buns”: vanilla cream inside, dark chocolate all over. When the sun is back, so is the yellow kind.',
  source: 'https://no.wikipedia.org/wiki/Solboller',

  // Noon in January, and dark. A baker in Tromsø puts out buns with dark chocolate. Then the sun looks over the real mountains in the south for a few minutes: the first light writes the name on the high plain behind them, runs down one valley after the other to the sea, and the chocolate melts. Somebody small thinks that the sun looks hungry.
  show(stage) {
    const { kit, root, sound } = stage, LAID = 1.7, RISE = 3, WRITE = 4.7, WRITTEN = 8.9, FLOW = 8.4, MELT = 11.2, THROW = 13.2, GULP = 14.4, DOWN = 15.1, AGAIN = 16.5, END = 18.9
    clear(stage); const land = county(stage), YARD = V(-2.55, 0.16, 8.75), AIM: [number, number, number] = [-1.6, 0.6, -3.6], PITCH = 36, NEAR = 0.66

    // ---------- the county in the snow, before and after the light ----------
    const name = spell('TROMS', stage), S = 3.75, TALL = 1.3, MID = [-5.2, -12.7], pen = writer(name.strokes, WRITE, WRITTEN, 0.1), page = ink(name.strokes, pen.starts, name.wide, 1), look = seen((x, z) => land.ground(x, z), eyeOf(AIM, PITCH, NEAR)), lawn = bedding(land.ground, () => 9, 0, 0.1, 0.2, [[YARD.x, YARD.z, 0.95, YARD.y]])
    const g = { sun: { value: 0 }, front: { value: -30 }, far: { value: -1 }, page: { value: page.map }, mine: { value: chart((x, z) => (own(x, z) ? 1 : 0), 280, 200) } }, u = repaint(stage, land, 'troms sun', { bed: lawn.bed, ...g }, {
      head: 'uniform float sun,front,far;uniform sampler2D page,mine;float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}',
      color: `float flat1=smoothstep(.42,.56,up),kind=home.z;vec3 snow=vec3(.93,.95,1.);c=mix(c,snow,there*(kind==0.?.92*flat1:kind==1.?.55:kind==3.?.95*smoothstep(.5,.6,up)*step(.2,up):0.));
        float ours=texture2D(mine,uvOf(w.xz)).r,line=w.z-1.4*w.y+2.6*no(w.xz*.55),lit=smoothstep(front+.9,front-.9,line)*ours*sun*there;
        vec3 at=w;vec2 f=${look.glsl},n=vec2((f.x-(${MID[0].toFixed(2)}))/${S.toFixed(2)},(${MID[1].toFixed(2)}-f.y)/${(S * TALL).toFixed(4)}),v=${page.uv('n.x', 'n.y')};float ink=0.,halo=0.;
        if(kind==0.&&v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){vec2 k=texture2D(page,v).rg;float done=smoothstep(k.g-.02,k.g+.05,far);ink=(1.-smoothstep(.072,.088,k.r))*done;halo=(1.-smoothstep(.07,.23,k.r))*done;}
        vec3 gold=mix(vec3(1.,.50,.20),vec3(1.,.72,.36),min(1.,w.y*.8));glow=c*gold*lit*(.5+.5*up)*.8;c=mix(c,c*vec3(1.,.86,.7),lit);
        ink*=sun*there;c=mix(c,vec3(1.,.5,.08),ink);glow=mix(glow,vec3(1.,.42,.05)*.75,ink)+vec3(.9,.42,.14)*halo*.4*sun*there*(1.-ink);`,
    }), sea = mirror(root, 18.4)
    land.aside((x, z) => Math.hypot(x - YARD.x, z - YARD.z) < 1.3)

    // ---------- the sun, a lot closer than people think ----------
    const sun = kit.live(root), SUN = V(-1.5, 0, -25), disc = kit.lit('#ffd23c'), look3 = kit.live(sun); kit.mesh(look3, new T.SphereGeometry(4.1, 48, 32), disc); look3.rotation.x = -0.42
    const shine = kit.halo(sun, '#ffb347', 19, 0, 0, 0, { always: true, strength: 0.6 }), INK = kit.lit('#8a4a12'), lids = kit.live(look3), eyes = kit.live(look3), mouth = kit.live(look3, 0, 0.75, 3.95); for (const s of [-1, 1]) { kit.tube(lids, INK, [[s * 1.75, 2.05, 3.2], [s * 1.3, 1.8, 3.5], [s * 0.85, 2.05, 3.55]], 0.09); kit.ball(eyes, kit.lit('#ffffff'), 0.5, s * 1.25, 2, 3.3); kit.ball(eyes, INK, 0.26, s * 1.2, 1.98, 3.72) } kit.ball(mouth, INK, 0.62, 0, 0, 0, 0.6, 0.25)

    // ---------- the baker in Tromsø, and everybody else ----------
    const yard = kit.live(root, YARD.x, YARD.y, YARD.z), R = 0.062, bunShape = mould((b) => { kit.ball(b, '#e9a84a', 1, 0, 0.62, 0, 0.66); kit.ball(b, '#f6d79a', 0.985, 0, 0.5, 0, 0.42); kit.ball(b, '#ffd91f', 0.56, 0, 1.17, 0, 0.2) }), choc = mould((b) => { kit.ball(b, '#3a1d12', 1.05, 0, 0.7, 0, 0.67); for (let i = 0; i < 6; i++) kit.ball(b, '#3a1d12', 0.2, Math.cos(i * 1.05 + 0.3) * 0.96, 0.42 - 0.12 * (i % 2), Math.sin(i * 1.05 + 0.3) * 0.96, 0.32) })
    kit.box(yard, '#a8714a', 1.02, 0.035, 0.4, 0, 0.185, 0); kit.box(yard, '#f4f1ea', 0.96, 0.008, 0.35, 0, 0.22, 0); for (const x of [-0.45, 0.45]) for (const z of [-0.15, 0.15]) kit.box(yard, '#8a5a3a', 0.04, 0.2, 0.04, x, 0, z)
    const lamps = [-0.72, 0.78].map((x) => { kit.rod(yard, '#33394a', [x, 0, -0.3], [x, 0.62, -0.3], 0.013); kit.ball(yard, kit.lit('#ffe2a0'), 0.04, x, 0.64, -0.3); return kit.halo(yard, '#ffb85c', 1.3, x, 0.64, -0.3, { always: true, strength: 0.6 }) })
    const glow = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: '#c26a10', emissiveIntensity: 0 }), lie = Array.from({ length: 14 }, (_, i) => V(-0.42 + (i % 7) * 0.14, 0.228, i < 7 ? -0.08 : 0.08)), LAST = 13, buns = crowd(yard, bunShape, 14, glow), coats = crowd(yard, choc, 14, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 })), loose = kit.live(root), looseCoat = kit.live(loose), warm = lie.map((_, i) => MELT + 0.05 * i + 0.25 * dice(i, 2))
    { const b = new T.Mesh(bunShape, glow), c = new T.Mesh(choc, coats.mesh.material); b.userData.keep = c.userData.keep = true; loose.add(b); looseCoat.add(c) }
    const baker = hand(kit, yard, '#f7f5ef', { trousers: '#59606c', hat: '#ffffff', tall: true }, 0.74), kid = hand(kit, yard, '#f2c230', { trousers: '#c8372d', hat: '#c8372d' }, 0.55); baker.g.position.set(0.72, 0, 0.1); kid.g.position.set(0.36, 0, 0.36)
    const COLORS = ['#c8372d', '#3f78b5', '#4f8a5a', '#8a5a9c', '#e07a2a', '#2f6f7a'], folk = Array.from({ length: 6 }, (_, i) => { const h = hand(kit, yard, COLORS[i], { hat: ['#f4f1ea', '#e9b23b', '#33638c', '#c8372d'][(i * 3) % 4], trousers: '#2f3648' }, 0.58 + 0.12 * dice(i, 4)); h.g.position.set(-0.78 + 0.05 * dice(i, 6) + (i < 3 ? -0.02 : 0.24) + (i % 3) * 0.02, 0, -0.1 + (i % 3) * 0.27 + (i < 3 ? 0 : 0.42)); if (i > 2) h.g.position.set(-0.52 + (i - 3) * 0.26, 0, 0.42 + 0.08 * (i % 2)); return h })
    // In the villages they come out of their houses when the light is there.
    const out = homes.filter((h, i) => i % 2 === 0 && Math.hypot(h.x - YARD.x, h.z - YARD.z) > 1.4).flatMap((h) => { for (const [dx, dz] of [[0.02, 0.27], [0.24, 0.1], [-0.24, 0.1]]) { const y = land.ground(h.x + dx, h.z + dz); if (y > 0.04 && Math.abs(y - Math.max(0.1, land.ground(h.x, h.z))) < 0.16) return [V(h.x + dx, y, h.z + dz)] } return [] }), people = ['#e2453a', '#2a6fc0', '#e9b23b'].map((c) => crowd(root, mould((b) => void doll(kit, b, c, { hat: '#f4f1ea' })), Math.ceil(out.length / 3)))

    const p = V(), q = new T.Quaternion(), s3 = V(), UP = V(0, 1, 0), tmp = V(), wide = { turn: 0, pitch: PITCH, near: NEAR, target: AIM }, yard3: [number, number, number] = [YARD.x + 0.12, YARD.y + 0.38, YARD.z], END3 = lie[LAST]
    const high = (t: number) => -6 + 6.3 * ramp(t, RISE, 7.6) + 0.35 * boing(t, GULP, 9, 3) - 6.6 * ramp(t, DOWN, DOWN + 1.1) + 4.8 * hold(t, AGAIN, AGAIN + 0.35, END - 1, END)
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 260, to: 400, dur: 4, vol: 0.05 })], [0.3, () => sound.tune('57:2 60:2', { bpm: 120, voice: 'glass', vol: 0.05 })], [LAID, () => sound.note(48, { voice: 'wood', dur: 0.15, vol: 0.2 })], [2.25, () => { sound.note(70, { voice: 'wood', dur: 0.06, vol: 0.2 }); sound.glide(620, 420, { dur: 0.25, vol: 0.06, delay: 0.1 }) }],
        chord(sound, RISE + 0.3, [38, 45], { dur: 3, vol: 0.05 }), chord(sound, WRITE, [38, 50, 57, 62], { dur: 2.4, vol: 0.045 }), chord(sound, 7, [43, 50, 59, 67], { dur: 2, vol: 0.045 }), ...name.strokes.flatMap((s, i): Cue[] => [0, 0.5].map((k, j) => [pen.when(pen.starts[i] + k * s.long), () => sound.note([62, 66, 69, 74, 71, 74, 78, 81][(i * 2 + j) % 8], { voice: 'glass', dur: 0.9, vol: 0.09 })])),
        chord(sound, FLOW + 0.5, [38, 50, 57, 62, 66], { dur: 3, vol: 0.05 }), ...Array.from({ length: 16 }, (_, i): Cue => [FLOW + 0.5 + i * 0.16, () => sound.note(62 + [0, 4, 7, 9, 12, 16, 19, 21][i % 8] + (i > 7 ? 7 : 0), { voice: 'glass', dur: 0.5, vol: 0.055 })]), [FLOW + 0.6, () => sound.tune('62:.5 66:.5 69:.5 74:1 71:.5 74:.5 78:2', { bpm: 150, voice: 'brass', vol: 0.07 })],
        ...warm.filter((_, i) => i % 2).map((s, i): Cue => [s + 0.2, () => { sound.note(74 + [0, 2, 4, 7, 9, 12, 14][i], { voice: 'glass', dur: 0.4, vol: 0.08 }); sound.glide(500, 180, { dur: 0.18, vol: 0.05 }) }]), [THROW, () => sound.glide(300, 1100, { dur: 1, vol: 0.07 })],
        [GULP, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.35 }); sound.glide(380, 80, { dur: 0.3, vol: 0.12 }); sound.tune('74:.5 78:.5 81:1', { bpm: 240, voice: 'bell', vol: 0.08, delay: 0.2 }) }],
        [DOWN, () => sound.tune('69:2 66:2 62:3', { bpm: 190, voice: 'organ', vol: 0.05 })], [AGAIN, () => { sound.glide(180, 620, { dur: 0.3, type: 'triangle', vol: 0.12 }); sound.tune('81:.5 86:.5 90:2', { bpm: 260, voice: 'bell', vol: 0.09, delay: 0.25 }) }], [AGAIN + 0.7, () => sound.glide(92, 62, { dur: 0.45, type: 'sawtooth', vol: 0.06 })], chord(sound, AGAIN + 0.3, [38, 50, 57, 62, 66], { dur: 1.8, vol: 0.045 }),
      ],
      shots: [{ at: 0, turn: -8, pitch: 24, near: 0.075, target: yard3 }, { at: RISE - 0.3, turn: -6, pitch: 24, near: 0.075, target: yard3 }, { at: WRITE + 0.5, ...wide }, { at: MELT - 0.9, ...wide }, { at: MELT + 0.15, turn: -6, pitch: 24, near: 0.075, target: yard3 }, { at: THROW + 0.15, turn: -4, pitch: 21, near: 0.085, target: [YARD.x + 0.1, YARD.y + 0.5, YARD.z] }, { at: GULP - 0.15, ...wide }, { at: END, ...wide }],
      light: (t) => { const day = part(high(t), -4.6, -0.2); return { night: lerp(0.86, 0.5, day), sky: day > 0.3 ? ['#3f62b8', '#ffb978'] : ['#172a63', '#8a78a8'], sun: day > 0.3 ? '#ffc28a' : '#a9b8ff', much: 0.92 * hold(t, 0, 1.2, END - 0.9, END), dim: 1 } },
      play(t) {
        const y = high(t), day = part(y, -4, -0.3), beam = ramp(y, -5.2, -1.5); u.there.value = u.apart.value = hold(t, 0, 1.1, END - 0.5, END); g.sun.value = beam; g.far.value = t < WRITE ? -1 : pen.far(t) + 0.05; g.front.value = lerp(-22, 21, part(t, FLOW, MELT + 0.6)); sea.time.value = t; sea.color.value.setRGB(1, 0.55, 0.22); sea.power.value = 0.6 * beam * ramp(t, FLOW + 1.6, MELT + 0.6)
        sun.position.set(SUN.x, y, SUN.z); look3.rotation.z = 0.05 * Math.sin(t * 2) * day; (shine.material as T.SpriteMaterial).opacity = 0.62 * part(y, -5.4, -1); sun.scale.set(1 - 0.05 * boing(t, GULP, 16, 3), 1 + 0.08 * boing(t, GULP, 16, 3), 1); lamps.forEach((h) => ((h.material as T.SpriteMaterial).opacity = 0.6 * (1 - 0.8 * ramp(t, MELT - 0.3, MELT + 0.5) * day)))
        // It eats with its eyes open, and chews.
        const awake = t > THROW + 0.45, gape = hold(t, GULP - 0.6, GULP - 0.25, GULP, GULP + 0.08), chew = hold(t, GULP + 0.1, GULP + 0.2, DOWN - 0.05, DOWN + 0.2) + hold(t, AGAIN + 0.3, AGAIN + 0.5, END, END + 1); eyes.visible = awake; lids.visible = !awake; mouth.scale.set(0.6 + 0.9 * gape + 0.12 * chew * Math.sin(t * 19), 0.22 + 1.9 * gape + 0.3 * chew * Math.abs(Math.sin(t * 9.5)), 1)
        glow.emissiveIntensity = 0.2 * day * ramp(t, MELT - 0.2, MELT + 0.6)
        for (let i = 0; i < 14; i++) { const k = part(t, warm[i], warm[i] + 0.75), gone = i === LAST && (t < LAID || t > THROW - 0.7); p.copy(lie[i]); p.y += 0.05 * hop(t, warm[i] + 0.45, warm[i] + 0.8); q.setFromAxisAngle(UP, dice(i, 7) * 6); buns.put(i, p, q, gone ? 0 : R * (0.96 + 0.1 * pop(k))); const slump = k * k; coats.put(i, p, q, k < 1 && !gone ? s3.set(R * (1 + 0.28 * slump), R * Math.max(0.05, 1 - 1.05 * slump), R * (1 + 0.28 * slump)) : 0) } buns.send(); coats.send()

        // ---------- the last one goes on the table. No, not yet ----------
        const put = ramp(t, 0.7, LAID), no = hold(t, 2.05, 2.25, 2.7, 3), glad = hold(t, MELT + 0.5, MELT + 0.8, THROW - 0.9, THROW - 0.6), wow = hold(t, AGAIN + 0.1, AGAIN + 0.4, END, END + 1); baker.g.rotation.y = lerp(lerp(-1.6, -0.9, no), -2.8, ramp(t, 3, 3.6) * (1 - hold(t, MELT - 0.3, MELT, THROW - 0.2, THROW + 0.2))); baker.g.position.y = 0.05 * glad * Math.abs(Math.sin(t * 9))
        loose.visible = t < LAID || (t > THROW - 0.7 && t < GULP); looseCoat.visible = t < LAID; loose.rotation.set(0, 0, 0)
        if (t < LAID) { baker.g.updateMatrix(); p.set(0.02, 0.36, 0.25).applyMatrix4(baker.g.matrix).lerp(END3, put); p.y += 0.12 * hop(put, 0, 1); loose.position.copy(p).add(YARD); loose.scale.setScalar(R); baker.arms.forEach((a, i) => { tmp.copy(p).applyMatrix4(baker.g.matrix.clone().invert()); tmp.x += (i ? 1 : -1) * 0.08; grip(a, tmp) }) }
        else baker.arms.forEach((a, i) => { a.quaternion.identity(); a.scale.set(1, 1, 1); a.rotation.set(-0.35 - (i ? 0.95 : 0) * no - 0.35 * no * (i ? Math.sin(t * 15) : 0) - 2.3 * glad - 2 * wow, 0, 0) })
        const reach = hold(t, 1.7, 2.1, 2.25, 2.45), take = hold(t, THROW - 1, THROW - 0.7, THROW - 0.7, THROW - 0.4), swing = ramp(t, THROW - 0.6, THROW - 0.2) * (1 - ramp(t, THROW - 0.12, THROW + 0.12)), away = ramp(t, 3, 3.5); kid.g.position.y = 0.05 * Math.min(1, glad + wow) * Math.abs(Math.sin(t * 10)) + 0.06 * hop(t, THROW - 0.12, THROW + 0.2)
        kid.g.rotation.set(0, lerp(lerp(-2.75, -3, away), -2.6, take), 0); kid.arms.forEach((a, i) => a.rotation.set(-0.3 - 1.3 * (reach + take) * i - 2.2 * Math.min(1, glad + wow) - (i ? 2.5 * swing : 0), 0, 0))
        if (t > THROW - 0.7 && t < GULP) { const fly = part(t, THROW, GULP), lift = ramp(t, THROW - 0.7, THROW - 0.3); kid.g.updateMatrix(); p.copy(END3).lerp(tmp.set(0.1, 0.62, 0.02).applyMatrix4(kid.g.matrix), lift).add(YARD); loose.position.lerpVectors(p, tmp.set(SUN.x, y + 2.3, SUN.z + 4.3), fly); loose.position.y += 5.2 * hop(fly, 0, 1); loose.scale.setScalar(lerp(R, 0.95, fly ** 0.7)); loose.rotation.x = -fly * 11 }

        // ---------- everybody waits, everybody shines ----------
        folk.forEach(({ g: f, arms }, i) => { const cold = hold(t, 0, 0.3, MELT - 0.5, MELT + 0.3), up = Math.min(1, glad + wow); f.position.y = 0.02 * cold * Math.max(0, Math.sin(t * 8 + i * 2)) + 0.06 * up * Math.abs(Math.sin(t * 9 + i)); if (t < 3.4) face(f, 0, 0); else f.rotation.y = Math.PI + 0.15 * (i - 2.5); if (t > MELT - 0.4 && t < THROW) face(f, 0, 0); f.rotation.z = 0.05 * cold * Math.sin(t * 4 + i); arms.forEach((a, k) => a.rotation.set(-0.35 - 2.4 * up - 0.5 * cold, 0, cold * (k ? -0.5 : 0.5))) })
        out.forEach((o, i) => { const lit = FLOW + ((o.z + 13) / 34) * (MELT + 0.6 - FLOW) + 0.25, k = pop(part(t, lit, lit + 0.25)) * (1 - ramp(t, END - 0.5, END - 0.1)), dark = hold(t, DOWN + 0.7, DOWN + 1, AGAIN + 0.1, AGAIN + 0.3); people[i % 3].put(Math.floor(i / 3), p.copy(o).setY(o.y + 0.07 * (1 - dark) * Math.abs(Math.sin(t * 8 + i))), q.setFromAxisAngle(UP, Math.PI * (1 - 0.8 * dice(i, 3))), t < lit ? 0 : 0.56 * k) }); people.forEach((c, j) => { for (let k = Math.ceil((out.length - j) / 3); k < c.n; k++) c.put(k, p, q, 0); c.send() })
      },
    }
  },
})
