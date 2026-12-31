import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, onLand, pen } from '@/engine/stagecraft'
import { doll, limb } from '../parts'
import { HOUSE, bedding, chart, clear, county, isTall, reachOf, repaint, seen, spelt } from '../stage'

export const title = 'Do not eat the mountains'
const DARK = '#8f5528', BREAD = '#c07f42', ICING = '#fffdf8'

export default defineFinale({
  text: 'The people of Bergen have baked a whole town of gingerbread before Christmas every year since 1991. They say it is the largest in the world. Any child under twelve may build a house in it, free of charge. Please do not eat the neighbours.',
  source: 'https://en.wikipedia.org/wiki/Gingerbread_house',

  // A small baker in Bergen shakes a big tin of cinnamon over the nearest house, and it does not stop there: the whole county turns into gingerbread. Eight pairs write a letter each across the hills with a bag of icing. Then one of them has just a little taste of Hornelen, the highest sea cliff in Europe, and is caught by somebody who has been thinking of the same thing.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), SHAKES = [0.75, 1.3, 1.85], SPREAD = 1.95, WRITE = 4.9, DONE = 10.2, NIBBLE = 12.9, CAUGHT = 14.5, CRACK = 15.6, END = 19
    clear(stage, 'sweater', 'telavag'); const land = county(stage)

    // ---------- the county itself, in another recipe ----------
    const name = onLand(stage, spelt(tall), land.ground, tall ? { at: [2.1, 4.1], wide: 9.2 } : { at: [-1.25, 3.7], wide: 20 }), size = name.size, reach = reachOf(name.strokes, name.strokes.map(() => 0), (x, y) => name.put(x, y)), { bed, floor } = bedding(land.ground, reach, 0.85, 0.34, 0.75), put = (x: number, y: number, z = 0, out = V()) => { name.put(x, y, 0, out); return out.setY(floor(out.x, out.z) + z * size) }
    const COOK = V(7.75, 0, 10.0); COOK.y = Math.max(0.05, land.ground(COOK.x, COOK.z)); const clearing = (x: number, z: number) => Math.abs(x - COOK.x - 0.1) < 0.62 && z > COOK.z - 0.35 && z < COOK.z + 1.6
    land.aside((x, z, kind) => (reach(x, z).far < (kind === HOUSE ? 0.44 : 0.36) ? 1 : clearing(x, z) ? 0 : -1))
    // Hornelen, as the scene has put it there. A bite is a ball that takes away what is above its lower half.
    const horn = stage.target('hornelen').position, peak = (x: number) => { const u = x / 1.35; return 2.9 * (1 - 0.62 * Math.abs(u - 0.05) ** 1.9) * (1 - 0.06 * dice(Math.round(u * 8), 4)) }, onTop = (x: number, out = V()) => out.set(horn.x + x * 0.95, horn.y + 0.95 * (peak(x) - 0.03), horn.z - 0.3)
    const BITES = [[-0.04, 0.42], [-0.5, 0.58], [1.04, 0.48]].map(([x, r]) => { const p = onTop(x); return new T.Vector4(p.x, p.y + 0.06, p.z + 0.08, r) }), bites = { value: BITES.map((b) => b.clone().setW(0.001)) }
    const u = { bed, there: { value: 0 }, front: { value: 0 }, apart: { value: 0 }, bites, pools: { value: chart((x, z) => { let s = 0; for (const h of land.houses) { const d = (h.x - x) ** 2 + (h.z - z) ** 2; if (d < 1.2) s += 0.8 * Math.exp(-d / 0.1) } return s }, 336, 240) } }, HORN = `vec2(${horn.x.toFixed(2)},${(horn.z - 0.6).toFixed(2)})`, FROM = `vec2(${COOK.x.toFixed(2)},${(COOK.z - 0.5).toFixed(2)})`
    repaint(stage, land, 'vestland gingerbread', u, {
      head: `uniform sampler2D bed,pools;uniform float there,front,apart;uniform vec4 bites[3];vec2 uvOf(vec2 a){return a*vec2(1./56.,1./40.)+.5;}float grain(vec2 a){return fract(sin(dot(floor(a),vec2(12.99,78.23)))*43758.55);}
        float baked(vec2 a){return smoothstep(0.,.5,front-distance(a,${FROM})-.5*grain(a*5.));}`,
      shape: `vec2 at=home.z==0.||home.z==4.?w.xz:home.xy;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>=0.)w.y-=1.4*(home.w>.5?apart:there);
        for(int i=0;i<3;i++){vec4 b=bites[i];float d=distance(w.xz,b.xz);if(d<b.w)w.y=min(w.y,b.y-sqrt(b.w*b.w-d*d)*(.92+.16*sin(atan(w.z-b.z,w.x-b.x)*7.)));}`,
      color: `float k=baked(home.z==0.||home.z==4.?w.xz:home.xy);vec3 n=normalize(cross(dFdx(w),dFdy(w)));float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),lum=dot(c,vec3(.3,.6,.1)),sat=(hi-lo)/max(hi,.001);
        vec3 bread=lum<.3?mix(vec3(.15,.055,.02),vec3(.47,.21,.065),lum/.3):mix(vec3(.47,.21,.065),vec3(.74,.47,.23),min(1.,(lum-.3)*2.4)),g=bread;bread*=.93+.14*grain(w.xz*9.+w.y*7.);
        if(home.z==0.){g=lum>.62?vec3(1.,.985,.95):bread;g=mix(g,vec3(1.,.985,.95),smoothstep(.085,.06,w.y));}
        else if(home.z==3.)g=abs(n.y)>.35?vec3(1.,.985,.95):mix(bread,vec3(.52,.24,.08),.6);
        else if(home.z==1.)g=grain(home.xy*7.)<.34?vec3(.80,.05,.04):grain(home.xy*7.)<.67?vec3(.95,.60,.04):vec3(.75,.12,.38);
        else if(home.z==5.)g=c.g>c.r?mix(vec3(.05,.30,.08),vec3(1.),.75*step(.78,grain(w.xz*40.+w.y*31.))):bread;
        else g=sat<.3&&lum>.5?vec3(1.,.985,.95):sat>.8&&hi>.35?c*1.05:bread;
        if(home.z==4.&&distance(w.xz,${HORN})<1.9&&n.y>.3&&w.y>1.05)g=vec3(1.,.985,.95);
        for(int i=0;i<3;i++){vec4 b=bites[i];if(b.w>.01&&distance(w,b.xyz)<b.w*1.1)g=mix(vec3(.50,.25,.09),vec3(.30,.12,.035),grain(w.xz*26.+w.y*17.));}
        c=mix(c,g,k*there);glow=vec3(1.,.55,.18)*texture2D(pools,uvOf(w.xz)).r*.5*k*there*(home.z==0.?1.:.4)+c*.10*k*there;`,
      lamp: 'float k=baked(home.z==3.?home.xy:w.xz)*there;c=mix(c,vec3(1.,.72,.3),k);glow=vec3(1.,.62,.2)*mix(.25,1.5,k);',
    })

    // ---------- the icing, and those who squeeze it ----------
    const ice = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, emissive: '#ffffff', emissiveIntensity: 0.42 }), COATS = ['#e2453a', '#3f8fd0', '#f2b632', '#4f9f5a', '#c76ab0', '#ff8a2e', '#5fb0b0', '#8a6fd0'], HAIR = ['#6d4630', '#e0b04a', '#2b2024', '#8a4a24'], SKIN = ['#f0c09a', '#f0c09a', '#8a5a3a', '#e0a878']
    const hatted = (d: T.Object3D) => { kit.disk(d, '#ffffff', 0.085, 0.09, 0, 0.49, -0.015, 0.09, 12); for (let i = 0; i < 5; i++) kit.ball(d, '#ffffff', 0.055, 0.06 * Math.cos(i * 1.257), 0.6, -0.015 + 0.06 * Math.sin(i * 1.257)) }, apron = (d: T.Object3D) => { kit.box(d, '#ffffff', 0.13, 0.17, 0.012, 0, 0.15, 0.1).rotation.x = -0.09 }
    const baker = (i: number, s: number) => { const c = COATS[i % 8], skin = SKIN[(i * 3 + 1) % 4], d = doll(kit, root, c, { hair: HAIR[i % 4], skin, skirt: i % 3 === 1 ? c : undefined }); hatted(d); apron(d); d.scale.setScalar(s); return { d, arms: [-1, 1].map((k) => limb(kit, d, c, k, 0.15, skin)) } }
    const rope = kit.live(root), ids = [...new Set(name.strokes.map((s) => s.letter))], teams = ids.map((l, i) => {
      const strokes = name.strokes.filter((s) => s.letter === l), line = pen(strokes, 0.16), ink = band(rope, strokes, line.starts, ice, { half: 0.066, z: 0.02, round: 8, step: 0.03, put }), bag = kit.live(root); kit.lathe(bag, '#f4f1ea', [[0.012, 0], [0.03, 0.07], [0.14, 0.32], [0.15, 0.42], [0.06, 0.52], [0.075, 0.58], [0, 0.59]], 0, 0, 0, 14); kit.lathe(bag, '#b9c3cb', [[0.012, 0], [0.036, 0.08], [0.03, 0.085]], 0, 0, 0, 10); kit.lathe(bag, COATS[i], [[0.128, 0.285], [0.146, 0.33], [0.152, 0.37]], 0, 0, 0, 14)
      return { line, ink, bag, strokes, kids: [baker(i, 0.8), baker(i + 3, 0.74)], end: Math.min(DONE, WRITE + 1.1 + (line.long / 3.9) * (DONE - WRITE - 1.1)), i }
    })
    rope.traverse((o) => { if (o instanceof T.Mesh && o.position.lengthSq() === 0) o.geometry.computeVertexNormals() })
    const smarties = ['#e2453a', '#f2b632', '#4f9f5a', '#3f8fd0', '#c76ab0', '#ff8a2e'], drops = dots(name.strokes, 0.15).map((d, i, all) => ({ p: put(d.x, d.y, 0.083), at: DONE + 0.1 + 0.05 * dice(i, 2) + (i / all.length) * 1.1 })), sweets = crowd(root, new T.SphereGeometry(0.105, 10, 7).scale(1, 0.55, 1), drops.length, new T.MeshStandardMaterial({ roughness: 0.3 })); drops.forEach((_, i) => sweets.tint(i, smarties[i % 6]))

    // ---------- the tin of cinnamon ----------
    const cook = baker(0, 1.05), tin = kit.live(root); kit.disk(tin, '#c8372d', 0.13, 0.32, 0, -0.16, 0, 0.13, 16); kit.disk(tin, '#fff3dc', 0.133, 0.16, 0, -0.08, 0, 0.133, 16); kit.disk(tin, '#d9dee2', 0.135, 0.05, 0, 0.16, 0, 0.12, 16); for (let i = 0; i < 6; i++) kit.disk(tin, '#5b3a22', 0.016, 0.006, 0.065 * Math.cos(i * 1.047), 0.208, 0.065 * Math.sin(i * 1.047), 0.016, 6)
    kit.tube(tin, '#8f5528', [[-0.05, -0.02, 0.136], [-0.02, 0.03, 0.14], [0.03, 0.02, 0.14], [0.05, -0.04, 0.136]], 0.016)
    const dust = crowd(root, new T.IcosahedronGeometry(0.022, 0), 160, new T.MeshStandardMaterial({ color: '#b0692f', emissive: '#7a4018', emissiveIntensity: 0.5 }))

    // ---------- up on Hornelen ----------
    const dad = doll(kit, root, '#f4f1ea', { hair: '#6d4630', trousers: '#33405a' }), dadArms = [-1, 1].map((s) => limb(kit, dad, '#f4f1ea', s)); hatted(dad); kit.box(dad, '#c8372d', 0.15, 0.19, 0.012, 0, 0.13, 0.102).rotation.x = -0.09; kit.ball(dad, '#6d4630', 0.05, 0, 0.395, 0.075, 0.018, 0.022); dad.scale.setScalar(1.35)
    const thief = baker(4, 0.95), skin = SKIN[(4 * 3 + 1) % 4], cheeks = kit.live(thief.d); for (const s of [-1, 1]) kit.ball(cheeks, skin, 0.045, s * 0.06, 0.405, 0.055); const lump = (s: number) => { const g = kit.live(root); kit.ball(g, BREAD, 0.1 * s, 0, 0, 0, 0.08 * s, 0.07 * s); kit.ball(g, DARK, 0.07 * s, 0.05 * s, -0.03 * s, 0.02 * s, 0.06 * s); kit.ball(g, ICING, 0.085 * s, -0.01 * s, 0.05 * s, 0, 0.04 * s, 0.065 * s); return g }, bite = lump(0.85), chunk = lump(1.35)

    const p = V(), w = V(), q = new T.Quaternion(), cliff: [number, number, number] = [horn.x + 0.45, horn.y + 2.45, horn.z], wide: [number, number, number] = tall ? [2.1, 0.5, 4.3] : [-1.6, 0.5, 4.2], face3: [number, number, number] = [COOK.x + 0.05, COOK.y + 0.42, COOK.z - 0.1]
    const munch = (at: number, n: number, vol = 0.12): Cue[] => Array.from({ length: n }, (_, i) => [at + i * 0.17, () => { sound.hiss({ from: 2600, to: 1100, dur: 0.07, vol }); sound.note(60 - (i % 2) * 3, { voice: 'wood', dur: 0.03, vol: vol * 0.7 }) }]), crumbs = (at: number, b: T.Vector4): Cue => [at, () => { sound.note(72, { voice: 'wood', dur: 0.05, vol: 0.24 }); sound.hiss({ from: 3000, to: 1200, dur: 0.1, vol: 0.18 }); sparks.burst(V(b.x, b.y - 0.1, b.z + 0.1), { n: 14, colors: ['#c07f42', '#8f5528', '#fffdf8'], up: 0.9, speed: 0.8, size: 0.035 }) }]
    // A tune for bakers in a hurry, made up for this.
    const TUNE = '67:.5 72:.5 72:.5 74:.5 76:1 72:.5 76:.5 74:.5 71:.5 67:.5 71:.5 72:1 67:1 69:.5 72:.5 72:.5 77:.5 76:1 72:.5 76:.5 74:.5 76:.5 74:.5 71:.5 72:2', EAT = [NIBBLE + 0.15, NIBBLE + 0.85]
    return {
      seconds: END,
      cues: [
        ...SHAKES.flatMap((at, i): Cue[] => [[at - 0.2, () => sound.hiss({ from: 4200, to: 5200, dur: 0.12, vol: 0.12 })], [at, () => { sound.hiss({ from: 5200, to: 3600, dur: 0.2, vol: 0.16 }); sound.note([72, 76, 79][i], { voice: 'glass', dur: 0.6, vol: 0.11 }) }]]), [SPREAD, () => { sound.hiss({ from: 400, to: 1700, dur: 2.8, vol: 0.14 }); sound.glide(98, 196, { dur: 2.6, type: 'triangle', vol: 0.05 }) }], ...beat(SPREAD + 0.1, 0.13, 20, (i) => sound.note(60 + [0, 4, 7, 12, 16, 12, 7, 4][i % 8] + (i > 11 ? 5 : 0), { voice: 'glass', dur: 0.4, vol: 0.05 })), chord(sound, SPREAD + 2.6, [48, 55, 60, 64], { dur: 0.9, vol: 0.05 }),
        [WRITE, () => sound.tune(TUNE, { bpm: 176 * (6.1 / (DONE - WRITE)), voice: 'glass', vol: 0.085 })], ...beat(WRITE, (DONE - WRITE) / 18, 18, (i) => sound.note(i % 2 ? 60 : [48, 48, 43, 48, 53, 48, 43, 48, 48][i >> 1], { voice: 'wood', dur: 0.1, vol: 0.12 })), ...beat(WRITE, 0.7, 8, () => sound.hiss({ from: 500, to: 900, dur: 0.6, vol: 0.05 })),
        ...beat(DONE + 0.1, 0.05, 24, (i) => sound.note(79 + [0, 5, 9, 12, 16, 17][i % 6], { voice: 'glass', dur: 0.12, vol: 0.05 })), chord(sound, DONE + 1.2, [48, 55, 60, 64, 67, 72], { dur: 1.9 }), [DONE + 1.2, () => { sound.tune('84:.5 88:.5 91:.5 96:2', { bpm: 170, voice: 'bell', vol: 0.07 }); perform('astrup', 'herring') }],
        ...EAT.map((at, i) => crumbs(at, BITES[i])), ...munch(EAT[0] + 0.12, 3), ...munch(EAT[1] + 0.12, 3), [CAUGHT, () => sound.tune('55:.4 54:.8', { bpm: 170, voice: 'brass', vol: 0.09 })], crumbs(CRACK, BITES[2]), ...munch(CRACK + 0.42, 6, 0.14), [CRACK + 0.7, () => sound.tune('67:.5 72:.5 76:.5 79:.5 84:2', { bpm: 230, voice: 'bell', vol: 0.08 })], chord(sound, CRACK + 1.5, [48, 55, 60, 64, 67], { dur: 1.7 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 8, pitch: 25, near: 0.08, target: face3 }, { at: SPREAD, turn: 4, pitch: 26, near: 0.075, target: face3 }, { at: SPREAD + 2.4, turn: 0, pitch: 45, near: 0.6, high: 0.55, target: [0, 0.5, 1.5] }, { at: WRITE + 0.3, turn: 0, pitch: 46, near: 0.56, high: 0.5, target: [0, 0.5, 2] }, { at: WRITE + 2.2, turn: -3, pitch: 44, near: 0.27, high: 0.27, target: [tall ? 2.1 : -5, 0.6, 4] }, { at: DONE - 0.6, turn: 0, pitch: 52, near: 0.46, high: 0.38, target: wide }, { at: NIBBLE - 0.9, turn: 0, pitch: 51, near: 0.46, high: 0.38, target: wide },
        { at: NIBBLE + 0.15, turn: 4, pitch: 22, near: 0.088, high: 0.1, target: cliff }, { at: CRACK + 1.1, turn: -2, pitch: 21, near: 0.082, high: 0.1, target: cliff }, { at: CRACK + 2.5, turn: 0, pitch: 49, near: 0.52, high: 0.5, target: tall ? [0, 0.5, 4] : [-3.3, 0.5, 4.8] }, { at: END, turn: 0, pitch: 49, near: 0.52, high: 0.5, target: tall ? [0, 0.5, 4] : [-3.3, 0.5, 4.8] },
      ]),
      light: (t) => ({ night: 0.88 * hold(t, 0, 0.5, END - 0.4, END + 0.4), sky: ['#1b2550', '#4d4a7a'], sun: '#ffe6c4', much: 0.95 * hold(t, 0, 0.5, END - 0.4, END + 0.4), dim: 1.08 }),
      play(t) {
        u.there.value = hold(t, 0, 0.4, END - 0.35, END); u.front.value = t < SPREAD ? SHAKES.reduce((s, a, i) => s + [0.75, 0.6, 0.7][i] * ramp(t, a + 0.15, a + 0.45), 0) : 2.05 + 36 * part(t, SPREAD, SPREAD + 2.9) ** 1.5; u.apart.value = ramp(t, WRITE - 0.7, WRITE)
        bites.value.forEach((b, i) => { b.w = Math.max(0.001, BITES[i].w * pop(part(t, [EAT[0], EAT[1], CRACK][i], [EAT[0], EAT[1], CRACK][i] + 0.12))) })

        // Shake it, baby baker.
        const jerk = SHAKES.reduce((s, a) => s + hop(t, a - 0.22, a + 0.12), 0), leave = ramp(t, WRITE - 1, WRITE - 0.4); cook.d.visible = tin.visible = t < WRITE - 0.4; cook.d.position.copy(COOK); cook.d.position.y += 0.06 * jerk; cook.d.rotation.set(0.12 * jerk, 2.1 + 0.3 * Math.sin(t * 1.4), 0); cook.d.scale.setScalar(Math.max(0.01, 1.05 * (1 - leave))); cook.arms.forEach((a) => a.rotation.set(-2.5 + 0.5 * jerk, 0, 0))
        tin.position.set(0, 0.58 - 0.07 * jerk, 0.17).applyEuler(cook.d.rotation).add(cook.d.position); tin.rotation.set(2.25 - 0.5 * (1 - jerk), 0, 0); tin.rotation.order = 'YXZ'; tin.rotation.y = cook.d.rotation.y; tin.scale.setScalar(Math.max(0.01, 1 - leave))
        for (let i = 0; i < 160; i++) { const a = SHAKES[i % 3] - 0.05 + 0.12 * dice(i, 1), k = part(t, a, a + 0.7), out = 0.35 + 0.75 * dice(i, 2), turn = cook.d.rotation.y + 1.1 * (dice(i, 3) - 0.5); p.set(COOK.x + Math.sin(turn) * out * k, COOK.y + 0.62 + 0.25 * k - 0.95 * k * k, COOK.z + Math.cos(turn) * out * k); dust.put(i, p, q.identity(), k > 0 && k < 1 ? 1 : 0) } dust.send()

        teams.forEach(({ line, ink, bag, kids, end, i, strokes }) => {
          const k = part(t, WRITE, end), d = k * line.long, over = ramp(t, end + 0.1, end + 0.9), press = k > 0 && k < 1, here = pop(part(t, WRITE - 0.6 + i * 0.04, WRITE - 0.25 + i * 0.04)); line.at(d, w); put(w.x, w.y, 0, p); p.y += 0.12 + Math.max(0, w.z) * size * 0.8; ink.shown(k > 0 ? d : -1)
          // They step out of the letter, bag and all, to have a look at it.
          const home = put((strokes[0].at(0).x + line.at(line.long, w).x) / 2 + (i === 2 ? -0.03 : i === 3 ? 0.1 : i === 7 ? 0.05 : 0), (tall && i < 4 ? 0.68 : tall ? -0.68 : 0) - 0.5 - 0.17); if (over > 0) { p.x = lerp(p.x, home.x, over); p.z = lerp(p.z, home.z, over); p.y = Math.max(0.03, floor(p.x, p.z)) + 0.04 + 0.12 * (1 - over) }
          const squeeze = press ? 0.08 * Math.sin(t * 14 + i) : 0, b = 0.95 * Math.max(0.01, here); bag.position.copy(p); bag.visible = here > 0.02; bag.scale.set(b * (1 - squeeze), b * (1 + 0.5 * squeeze - 0.12 * k), b * (1 - squeeze)); bag.rotation.set(0, 0, 0.08 * Math.sin(t * 6 + i))
          const glad = Math.min(1, hold(t, end + 0.9, end + 1.1, DONE + 2.2, DONE + 2.5) + ramp(t, CRACK + 1.4, CRACK + 1.7))
          kids.forEach(({ d: g, arms }, j) => { const s = j ? 1 : -1, step = press ? 0.03 * Math.abs(Math.sin(t * 13 + j * 1.6 + i)) : 0.06 * Math.abs(Math.sin(t * 13 + j)) * hop(over, 0, 1), x = p.x + s * 0.24, z = p.z - 0.05; g.visible = here > 0.02; g.scale.setScalar((j ? 0.74 : 0.8) * Math.max(0.01, here)); g.position.set(x, Math.max(0.03, floor(x, z)) + step + 0.1 * Math.abs(Math.sin(t * 9 + j + i)) * glad, z); g.rotation.y = -s * 1.15 * (1 - glad); g.rotation.x = 0.1 * (press ? 1 : 0); arms.forEach((a, n) => a.rotation.set(lerp(-1.5 - 1.5 * squeeze, j === n ? -2.8 : -1.4, glad), 0, 0)) })
        })
        drops.forEach(({ p: o, at }, i) => { const k = part(t, at - 0.35, at); sweets.put(i, w.set(o.x, o.y + 1.5 * (1 - k * k) + 0.12 * hop(t, at, at + 0.2), o.z), q.identity(), k > 0 ? 1 : 0) }); sweets.send()

        // Nobody is looking. Except the one who does his rounds.
        const on = t > DONE + 1.5, froze = t > CAUGHT - 0.05, guilt = hold(t, CAUGHT, CAUGHT + 0.12, CRACK + 0.2, CRACK + 0.5), chew = !froze && t > EAT[0] + 0.05 ? 1 : 0, reachOut = EAT.reduce((s, a) => s + hop(t, a - 0.22, a + 0.16), 0); thief.d.visible = on; onTop(0.42, thief.d.position); thief.d.position.y += 0.09 * hop(t, CAUGHT, CAUGHT + 0.22) + 0.05 * Math.abs(Math.sin(t * 9)) * ramp(t, CRACK + 0.7, CRACK + 0.9)
        thief.d.rotation.set(0.3 * reachOut, -0.35 - 0.95 * reachOut + 0.95 * guilt + 0.5 * ramp(t, CRACK + 0.5, CRACK + 0.8) + 0.7 * hold(t, EAT[0] + 0.4, EAT[0] + 0.48, EAT[0] + 0.56, EAT[0] + 0.62), 0); thief.arms.forEach((m, i) => m.rotation.set(chew ? -2.05 - 0.25 * Math.sin(t * 18) + 0.9 * reachOut : -0.3, 0, (i ? -1 : 1) * 0.3 * chew + (i ? 1 : -1) * 0.5 * guilt)); cheeks.visible = t > EAT[0] + 0.3; cheeks.scale.setScalar(t > EAT[1] + 0.3 ? 1.3 : 1.1)
        bite.visible = chew > 0; bite.position.set(0, 0.4 + 0.012 * Math.sin(t * 18), 0.16).applyEuler(thief.d.rotation).multiplyScalar(0.95).add(thief.d.position); bite.scale.setScalar(1 - 0.5 * part((t - EAT[0]) % 0.7, 0.2, 0.6))
        const round = ramp(t, NIBBLE + 0.9, CAUGHT - 0.05), grab = hold(t, CRACK - 0.3, CRACK - 0.05, CRACK + 0.1, CRACK + 0.35), look = hold(t, CAUGHT + 0.45, CAUGHT + 0.58, CAUGHT + 0.7, CAUGHT + 0.8) - hold(t, CAUGHT + 0.8, CAUGHT + 0.9, CRACK - 0.35, CRACK - 0.2), x = lerp(1.3, 0.8, round); onTop(x, dad.position); dad.position.y += 0.05 * Math.abs(Math.sin(t * 11)) * hop(round, 0, 1); dad.visible = on && round > 0; dad.scale.setScalar(1.35 * Math.max(0.01, ramp(round, 0, 0.12)))
        dad.rotation.set(0.35 * grab, lerp(-1.2, -0.75, ramp(t, CAUGHT, CAUGHT + 0.3)) + 0.9 * look + 1.7 * grab + 0.85 * ramp(t, CRACK + 0.25, CRACK + 0.5), 0); const eat = ramp(t, CRACK + 0.15, CRACK + 0.4), hips = hold(t, CAUGHT - 0.1, CAUGHT + 0.1, CAUGHT + 0.6, CRACK - 0.35); dadArms.forEach((m, i) => m.rotation.set((i ? -1.15 : -0.8) * grab - (i ? 1.95 + 0.2 * Math.sin(t * 18) : 1.7) * eat, 0, (i ? 1 : -1) * 0.75 * hips))
        const c = part(t, CRACK, CRACK + 0.35), gone = part(t, CRACK + 0.45, CRACK + 2); chunk.visible = t >= CRACK && gone < 1; p.set(0, 0.36, 0.2).applyEuler(dad.rotation).multiplyScalar(1.35).add(dad.position); chunk.position.set(BITES[2].x, BITES[2].y - 0.1, BITES[2].z + 0.1).lerp(p, c); chunk.position.y += 0.15 * hop(c, 0, 1); chunk.scale.setScalar(Math.max(0.01, 1 - 0.8 * Math.floor(gone * 5) / 5))
      },
    }
  },
})
