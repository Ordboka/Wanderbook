import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { WIDE, clear, county, repaint, sheet } from '../stage'

export const title = 'Just one more flower'

export default defineFinale({
  text: 'A painter in a town had to follow the rules of his guild. Out here there was no guild, and the rose painters could paint exactly as they liked. That is how Telemark got a style of its own. It is hard to know when to stop.',
  source: 'https://en.wikipedia.org/wiki/Rosemaling',

  // He was only asked to do the barn door. Then the wall looks bare, and the cow, and after that it is Telemark: hills, lakes and roofs, all in roses.
  // It ends with a sneeze, with a full brush. And then there is one sheep that somebody has forgotten.
  show(stage) {
    const { kit, root, sound, sparks } = stage; clear(stage, [-8, -2, 10, 9])
    const DOOR = 0.45, COW = 2, WALL = 2.65, GO = 3.35, ALL = 6, TICKLE = 7.35, CHOO = 9.15, SPLAT = 9.95, SHEEP = 12.3, DAB = 14.35, FAR = 15.9, END = 18.6
    const land = county(stage), floor = land.ground, name = sheet(stage, land), HX = -1.5, HZ = 7.05, hy = floor(HX, HZ), BX = -2.35, BZ = 6.62
    land.aside((x, z) => (name.near(x, z) < 0.45 ? 1 : Math.hypot((x - HX) * 0.8, z - HZ) < 1.25 ? 2 : -1))

    // ---------- the pattern: every curl grows out of a flower, and no two are the same ----------
    const u = { ink: name.ink, grow: { value: 0 }, tick: { value: 0 }, gone: { value: 0 }, gasp: { value: 0 } }, ROSE = `float far=distance(w.xz,vec2(${HX.toFixed(2)},${HZ.toFixed(2)})),on=(1.-smoothstep(grow-.5,grow,far+.7*ns(w.xz*1.3)))*step(.01,grow);
      vec2 g=w.xz/2.5;g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),q=(fract(g)-.5)*2.5;q+=(vec2(h1(i),h1(i+9.))-.5)*.35;float r=length(q),dir=h1(i+3.)>.5?1.:-1.,a=atan(q.y,q.x)*dir+h1(i+5.)*6.28,R=1.2-.1*gasp,k=clamp(r/R,0.,1.);
      float arm=abs(fract(a/6.2832*2.+log(max(r,.02))*.62)-.5)*2.,thick=.42*(1.-k*k),curl=smoothstep(1.-thick,1.-thick+.07,arm)*step(r,R),light=smoothstep(1.-thick*.38,1.-thick*.38+.05,arm)*step(r,R*.92);
      float petal=.40+.11*cos(a*5.),bud=1.-smoothstep(petal-.02,petal+.01,r),heart=1.-smoothstep(.13,.15,r),rim=bud*smoothstep(petal-.09,petal-.06,r),dots=(1.-smoothstep(.05,.065,length(vec2(r-.62*R,(fract(a/6.2832*14.)-.5)*.5))))*(1.-curl);
      float h=h1(i+11.);vec3 one=h<.34?vec3(.72,.05,.035):h<.67?vec3(.86,.30,.04):vec3(.09,.30,.52),two=h<.34?vec3(.84,.42,.06):h<.67?vec3(.16,.42,.20):vec3(.80,.12,.06),paint=vec3(.02,.09,.135)*(.8+.5*ns(w.xz*2.));
      paint=mix(paint,two,curl);paint=mix(paint,vec3(.95,.82,.5),light*.85);paint=mix(paint,vec3(.95,.75,.35),dots);paint=mix(paint,one,bud);paint=mix(paint,vec3(.96,.86,.66),rim);paint=mix(paint,vec3(.93,.62,.10),heart);`
    const calm = 'float d=name(w);paint=mix(paint,vec3(.010,.045,.075),(1.-smoothstep(.17,.23,d))*gone);'
    repaint(stage, land, 'telemark roses', u, {
      head: `uniform float grow,tick,gone,gasp;${name.glsl}`, shape: 'if(home.w==1.)w.y-=1.7*gone;if(home.w==2.)w.y-=1.7;',
      color: `${ROSE}${calm}float id=h1(floor(home.xy*6.+.5));if(home.z==1.){float s=step(.5,fract(w.y*5.+id*3.));paint=mix(one,vec3(.95,.82,.55),s*.85);}if(home.z==3.){vec2 f=fract(vec2(w.x+w.z,w.y)*5.)-.5;paint=mix(id>.5?vec3(.62,.06,.05):vec3(.05,.22,.38),vec3(.95,.78,.38),1.-smoothstep(.2,.26,length(f)));}c=mix(c,paint,on);`,
      water: `${ROSE}${calm}paint=mix(paint,vec3(.05,.34,.56),.55*(1.-gone*(1.-smoothstep(.17,.23,d))));c=mix(c,paint,on);`,
    })

    // ---------- a barn door, a cow and a man with a big brush ----------
    const barn = kit.live(root, BX, floor(BX, BZ) - 0.03, BZ); kit.house(barn, '#a8402f', 0, 0, { w: 0.9, d: 1, h: 0.62, pitch: 0.42, roof: '#5f5550', chimney: false, door: false }); kit.box(barn, '#8a5a36', 0.36, 0.46, 0.03, 0.0, 0, 0.51); barn.rotation.y = 0.32; barn.scale.setScalar(0.95)
    const bloom = (p: T.Object3D, x: number, y: number, z: number, s: number, c: string, flat = true) => { const g = kit.live(p, x, y, z); for (let i = 0; i < 5; i++) kit.ball(g, c, 0.4, 0.42 * Math.cos(i * 1.2566 + 0.3), 0.42 * Math.sin(i * 1.2566 + 0.3), 0, 0.4, flat ? 0.12 : 0.4); kit.ball(g, '#ffd24a', 0.28, 0, 0, 0.08, 0.28, 0.14); g.userData.s = s; return g }, leaf = (p: T.Object3D, x: number, y: number, z: number, s: number, a: number) => { const g = kit.live(p, x, y, z); kit.tube(g, '#f0c060', [[0, 0, 0], [0.5, 0.35, 0], [1.1, 0.2, 0], [1.2, -0.3, 0], [0.9, -0.4, 0]], 0.09); g.rotation.z = a; g.userData.s = s; return g }
    const pops: { g: T.Object3D; at: number }[] = [], when = (g: T.Object3D, at: number) => { pops.push({ g, at }); return g }
    when(bloom(barn, 0, 0.26, 0.535, 0.1, '#ffffff'), DOOR); when(leaf(barn, 0.03, 0.34, 0.535, 0.1, 0.9), DOOR + 0.35); when(leaf(barn, -0.03, 0.18, 0.535, 0.1, -2.2), DOOR + 0.6)
    ;[[-0.32, 0.18, '#f0b13a'], [0.32, 0.18, '#f0b13a'], [-0.31, 0.47, '#5aa0d8'], [0.31, 0.47, '#5aa0d8'], [0, 0.72, '#ffffff']].forEach(([x, y, c], i) => when(bloom(barn, x as number, y as number, 0.515, 0.085, c as string), WALL + i * 0.09))
    const cx = HX + 0.95, cz = HZ + 0.05, cow = kit.live(root, cx, floor(cx, cz), cz), nod = kit.live(cow, -0.24, 0.36, 0.04); { const hide = '#8f4526'; kit.ball(cow, hide, 0.25, 0, 0.28, 0, 0.15, 0.15); for (const x of [-0.15, 0.15]) for (const z of [-0.08, 0.08]) kit.rod(cow, hide, [x, 0.24, z], [x, 0, z], 0.034); kit.ball(cow, '#f0a9a0', 0.06, 0.08, 0.15, 0, 0.045, 0.06); kit.ball(nod, hide, 0.09, -0.02, 0, 0, 0.085, 0.08); kit.ball(nod, '#f0a9a0', 0.06, -0.09, -0.03, 0.02, 0.048, 0.055); for (const s of [-1, 1]) { kit.ball(nod, '#ffffff', 0.024, -0.05, 0.045, 0.03 + s * 0.045); kit.ball(nod, '#241d2b', 0.014, -0.066, 0.047, 0.034 + s * 0.05); kit.cone(nod, '#efe2c0', 0.018, 0.09, 0, 0.065, s * 0.05, 6).rotation.x = s * 0.5 } }
    when(bloom(cow, -0.09, 0.31, 0.142, 0.085, '#ff8ab0'), COW + 0.15); when(bloom(cow, 0.1, 0.27, 0.142, 0.07, '#ffffff'), COW + 0.27); when(leaf(cow, 0.0, 0.36, 0.14, 0.07, 0.2), COW + 0.38)
    const man = kit.person(root, HX, hy, HZ, { coat: '#3f6fa8', trousers: '#4a4038', hair: '#d9d2c4', size: 1.2 }), hat = kit.live(man.head); kit.ball(hat, '#c8372d', 0.096, 0, 0.1, -0.008, 0.08); kit.ball(hat, '#c8372d', 0.035, 0.03, 0.18, -0.03); kit.ball(man.head, '#e8a88a', 0.026, 0, 0.045, 0.085); kit.tube(man.head, '#d9d2c4', [[-0.055, 0.015, 0.075], [0, 0.03, 0.095], [0.055, 0.015, 0.075]], 0.014); kit.box(man.g, '#fff6df', 0.16, 0.2, 0.02, 0, 0.09, 0.1)
    const brush = kit.live(man.armR, 0.03, -0.15, 0.02); kit.rod(brush, '#e6d3a4', [0, 0.12, -0.04], [0, -0.22, 0.07], 0.014); kit.disk(brush, '#c9d0d8', 0.026, 0.05, 0, -0.26, 0.08); kit.ball(brush, '#fff3d8', 0.05, 0, -0.31, 0.1, 0.08); const palette = kit.live(man.armL, -0.05, -0.15, 0.05); kit.disk(palette, '#c98a4a', 0.12, 0.016, 0, 0, 0); ['#e2453a', '#ffd24a', '#5aa0d8', '#ffffff', '#5fa85a'].forEach((c, i) => kit.ball(palette, c, 0.024, 0.075 * Math.cos(i * 1.2), 0.018, 0.075 * Math.sin(i * 1.2), 0.012))
    const fly = kit.live(root), wings = [-1, 1].map((s) => { const g = kit.live(fly); kit.ball(g, '#ffd24a', 0.05, s * 0.05, 0, 0.012, 0.008, 0.045); kit.ball(g, '#ff9a3c', 0.035, s * 0.04, 0, -0.045, 0.008, 0.03); return g }); kit.rod(fly, '#22202b', [0, 0, 0.05], [0, 0, -0.05], 0.009)
    const sheep = kit.live(root), neck = kit.live(sheep, 0, 0.27, 0.17); for (const [x, y, z, r] of [[0, 0.23, 0, 0.16], [0.07, 0.27, -0.08, 0.1], [-0.07, 0.27, -0.06, 0.1], [0, 0.31, 0.03, 0.1], [0.08, 0.22, 0.07, 0.09], [-0.08, 0.22, 0.07, 0.09]]) kit.ball(sheep, '#fffaf0', r, x, y, z); for (const x of [-0.07, 0.07]) for (const z of [-0.08, 0.08]) kit.box(sheep, '#3a3238', 0.035, 0.12, 0.035, x, 0, z); kit.ball(neck, '#3a3238', 0.07, 0, 0.02, 0.05, 0.075, 0.08); kit.ball(neck, '#fffaf0', 0.06, 0, 0.09, 0.02, 0.04); for (const s of [-1, 1]) { kit.ball(neck, '#ffffff', 0.024, s * 0.035, 0.045, 0.115); kit.ball(neck, '#17141c', 0.012, s * 0.035, 0.045, 0.136); kit.ball(neck, '#3a3238', 0.04, s * 0.085, 0.03, 0.03, 0.016, 0.02) }
    when(bloom(sheep, 0.0, 0.40, 0.05, 0.12, '#e2453a', false), DAB + 0.12)

    // ---------- what comes out of a full brush ----------
    const spots = name.spots(0.2), N = spots.length, id = new T.Quaternion(), drops = crowd(root, new T.IcosahedronGeometry(1, 1), N, new T.MeshStandardMaterial({ roughness: 0.35 })), petals = crowd(root, mould((g) => { for (let i = 0; i < 6; i++) kit.ball(g, '#ffffff', 0.4, 0.5 * Math.cos(i * 1.0472), 0, 0.5 * Math.sin(i * 1.0472), 0.13, 0.4); kit.ball(g, '#f0902a', 0.32, 0, 0.1, 0, 0.16) }), N)
    for (let i = 0; i < N; i++) { drops.tint(i, i % 6 === 0 ? '#ff9a8a' : '#fff6e0'); petals.tint(i, i % 6 === 0 ? '#ffd9cc' : '#fffaf0') }

    const p = V(), q = V(), quat = new T.Quaternion(), euler = new T.Euler(), tip = V(HX + 0.3, hy + 0.75, HZ + 0.25), yard: [number, number, number] = [HX - 0.25, hy + 0.35, HZ - 0.05], nose: [number, number, number] = [HX, hy + 0.5, HZ], pair: [number, number, number] = [HX + 0.42, hy + 0.36, HZ + 0.15]
    // A tune that goes a little faster every time it comes round, because he does.
    const TUNE = ['62:.5 66:.25 69:.25 74:.5 69:.5', '71:.5 69:.25 66:.25 69:1', '67:.5 71:.25 74:.25 73:.5 69:.5', '66:.5 64:.25 66:.25 62:1'], DEEP = [38, 45, 43, 38], run: Cue[] = []; { let at = 0.3; for (let i = 0; at < TICKLE - 0.35; i++) { const b = lerp(0.52, 0.27, ramp(i, 1, 13)), n = i % 4; run.push([at, () => { sound.tune(TUNE[n], { bpm: 60 / b, voice: i > 5 ? 'brass' : 'glass', vol: 0.095 }); for (const k of [0, 1]) { sound.note(DEEP[n] + 7 * k, { voice: 'wood', dur: 0.14, vol: 0.26, delay: k * b }); sound.note(DEEP[n] + 24 + 7 * k, { voice: 'organ', dur: 0.1, vol: 0.05, delay: (k + 0.5) * b }) } }]); at += 2 * b } }
    const waltz = (from: number, bars: number) => beat(from, 0.66, bars, (i) => { const n = i % 4; sound.tune(TUNE[n], { bpm: 60 / 0.33, voice: 'brass', vol: 0.1 }); for (const k of [0, 1]) { sound.note(DEEP[n] + 7 * k, { voice: 'wood', dur: 0.16, vol: 0.28, delay: k * 0.33 }); sound.note(DEEP[n] + 24, { voice: 'organ', dur: 0.12, vol: 0.055, delay: (k + 0.5) * 0.33 }) } })
    return {
      seconds: END,
      cues: [
        ...run, ...pops.filter(({ at }) => at < GO).map(({ at }, i): Cue => [at, () => sound.note(79 + ((i * 4) % 12), { voice: 'wood', dur: 0.06, vol: 0.15 })]), [GO, () => { sound.hiss({ from: 500, to: 2600, dur: ALL - GO, vol: 0.12 }); sound.glide(220, 880, { dur: ALL - GO, vol: 0.045, type: 'triangle' }) }], [ALL - 0.1, () => [50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.2, vol: 0.05 }))],
        // Ah. Ah...
        [TICKLE + 0.35, () => sound.glide(230, 330, { dur: 0.3, vol: 0.09, type: 'triangle' })], [TICKLE + 0.85, () => sound.glide(260, 420, { dur: 0.35, vol: 0.1, type: 'triangle' })], [TICKLE + 1.35, () => sound.glide(300, 640, { dur: 0.4, vol: 0.11, type: 'triangle' })],
        [CHOO, () => { sound.hiss({ from: 4200, to: 500, dur: 0.6, vol: 0.32 }); sound.glide(700, 130, { dur: 0.35, vol: 0.14, type: 'sawtooth' }); sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.4 }); sparks.burst([tip.x, tip.y, tip.z], { n: 40, colors: ['#fff6e0', '#ff9a8a', '#ffd24a'], up: 1.8, speed: 2.2 }) }],
        [SPLAT, () => { for (let i = 0; i < 12; i++) sound.note(41 + ((i * 5) % 12), { voice: 'wood', dur: 0.08, vol: 0.16, delay: i * 0.02 }); sound.hiss({ from: 1300, to: 300, dur: 0.4, vol: 0.24 }); [38, 50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.2, vol: 0.06 })) }], ...waltz(SPLAT + 0.4, 3),
        [SHEEP + 0.35, () => { sound.glide(420, 380, { dur: 0.5, vol: 0.05, type: 'sawtooth' }) }], [SHEEP + 1.2, () => sound.note(62, { voice: 'wood', dur: 0.1, vol: 0.16 })], [SHEEP + 1.5, () => sound.note(61, { voice: 'wood', dur: 0.1, vol: 0.16 })], [DAB + 0.12, () => { sound.note(86, { voice: 'glass', dur: 0.6, vol: 0.1 }); sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.25 }) }], [DAB + 0.6, () => sound.glide(400, 520, { dur: 0.5, vol: 0.05, type: 'sawtooth' })],
        ...waltz(FAR - 0.5, 3), chord(sound, FAR + 1.5, [38, 50, 57, 62, 66, 69, 74], { dur: 1.1 }),
      ],
      shots: [
        { at: 0, turn: 6, pitch: 21, near: 0.068, target: yard }, { at: COW - 0.2, turn: 4, pitch: 22, near: 0.064, target: yard }, { at: GO - 0.2, turn: 2, pitch: 25, near: 0.07, target: [HX, yard[1], HZ] }, { at: GO + 1, turn: 0, pitch: 38, near: 0.2, target: [-0.7, 0.3, 4.6] }, { at: ALL - 0.4, ...WIDE, near: 0.5 }, { at: TICKLE - 0.6, ...WIDE, near: 0.48 }, { at: TICKLE + 0.2, turn: 0, pitch: 17, near: 0.055, target: nose }, { at: CHOO - 0.05, turn: 0, pitch: 16, near: 0.047, target: nose },
        { at: CHOO + 0.55, ...WIDE, near: 0.42 }, { at: SPLAT + 0.2, ...WIDE }, { at: SHEEP - 0.5, ...WIDE, near: 0.37 }, { at: SHEEP + 0.4, turn: 4, pitch: 20, near: 0.052, target: pair }, { at: FAR - 0.45, turn: 2, pitch: 20, near: 0.049, target: pair }, { at: FAR + 0.7, ...WIDE }, { at: END, ...WIDE, near: 0.4 },
      ],
      light: (t) => ({ night: 0, sky: ['#7fb3e0', '#fff0d8'], sun: '#fff4e0', much: 0.7 * hold(t, 0, 0.7, END - 0.4, END + 0.3) }),
      play(t) {
        const out = 1 - ramp(t, END - 0.4, END); u.grow.value = (t < GO ? 0 : 34 * part(t, GO, ALL) ** 1.9) * (out > 0.02 ? 1 : 0) * (0.02 + 0.98 * out); u.tick.value = t; u.gone.value = ramp(t, CHOO + 0.35, SPLAT) * out; u.gasp.value = hold(t, TICKLE + 0.3, CHOO - 0.1, CHOO, CHOO + 0.2)
        pops.forEach(({ g, at }) => { const k = pop(part(t, at, at + 0.22)); g.visible = t > at; g.scale.setScalar(Math.max(0.001, g.userData.s * k)) })

        // Faster and faster.
        const paints = hold(t, DOOR - 0.2, DOOR, DOOR + 0.85, DOOR + 1), sees = hold(t, DOOR + 1, DOOR + 1.15, COW - 0.1, COW), whirl = hold(t, GO - 0.15, GO + 0.15, ALL + 0.2, ALL + 0.6), cows = hold(t, COW - 0.15, COW, COW + 0.45, COW + 0.55), wall = hold(t, WALL - 0.12, WALL, WALL + 0.45, WALL + 0.55), dab = hold(t, DAB - 0.12, DAB + 0.08, DAB + 0.2, DAB + 0.45), look = hold(t, SHEEP + 0.75, SHEEP + 1, FAR + 5, FAR + 6), side = -2.2 * paints - 2.2 * wall + 1.45 * cows + 0.6 * sees
        const ah = hold(t, TICKLE + 0.3, TICKLE + 0.6, TICKLE + 0.7, TICKLE + 0.85) * 0.5 + hold(t, TICKLE + 0.8, TICKLE + 1.1, TICKLE + 1.2, TICKLE + 1.35) * 0.75 + hold(t, TICKLE + 1.3, CHOO - 0.12, CHOO - 0.02, CHOO + 0.03), choo = hold(t, CHOO, CHOO + 0.06, CHOO + 0.3, CHOO + 0.7)
        q.set(HX - 0.32 * (paints + wall), 0, HZ + 0.12 * (paints + wall)); q.x += 0.35 * cows; man.g.position.set(q.x, floor(q.x, q.z) + 0.05 * Math.abs(Math.sin(t * 14)) * whirl + 0.1 * hop(t, CHOO, CHOO + 0.25), q.z - 0.12 * choo); man.g.rotation.set(-0.14 * ah + 0.42 * choo, whirl > 0.02 ? side + (t - GO) * 11 * whirl : side + 1.35 * look, 0, 'YXZ'); man.head.rotation.set(-0.5 * ah + 0.45 * choo + 0.15 * sees + 0.12 * look, 0, 0.2 * sees)
        man.armR.rotation.set(-1.5 * Math.max(paints, cows, wall) - 1.3 * whirl - 0.9 * ah - 1.6 * choo - 1.35 * dab - 0.35 + 0.35 * Math.sin(t * 17) * Math.max(paints, cows, wall), 0, 0.5 * whirl + 0.3 * ah); man.armL.rotation.set(-0.9, 0, -0.35 - 0.5 * whirl); hat.position.y = 0.32 * hop(t, CHOO + 0.02, CHOO + 0.5); hat.rotation.x = 6.28 * part(t, CHOO + 0.02, CHOO + 0.5)
        cow.position.y = floor(cx, cz) + 0.07 * hop(t, COW + 0.1, COW + 0.35) + 0.12 * hop(t, CHOO + 0.05, CHOO + 0.35); nod.rotation.y = -0.5 * hold(t, COW + 0.5, COW + 0.7, GO, GO + 0.3); nod.rotation.z = 0.12 * Math.sin(t * 3)

        const near = ramp(t, TICKLE - 0.3, TICKLE + 0.3), blown = part(t, CHOO, CHOO + 0.4); fly.visible = t > TICKLE - 0.5 && blown < 1; fly.position.set(HX + lerp(0.8, 0, near) + 0.03 * Math.sin(t * 7) * (1 - near), hy + 0.52 + 0.4 * (1 - near) + 0.05 * Math.sin(t * 5) * (1 - near) + 0.9 * blown, HZ + 0.15 + 0.3 * (1 - near) - 0.06 * ah + 1.4 * blown); fly.scale.setScalar(0.7); fly.rotation.set(0.7, 0.2 * Math.sin(t * 3) + 9 * blown, 0); wings.forEach((g, i) => (g.rotation.z = (i ? 1 : -1) * (0.5 + 0.55 * Math.sin(t * 16))))

        spots.forEach((s, i) => { const go = CHOO + 0.03 + 0.05 * dice(i, 1), at = SPLAT - 0.08 + 0.12 * dice(i, 2), k = part(t, go, at), o = part(t, at, at + 0.4); p.lerpVectors(tip, s.p, k); p.y += (2.6 + 1.6 * dice(i, 3)) * hop(k, 0, 1); drops.put(i, p, id, k > 0 && k < 1 ? 0.09 * (0.6 + 0.8 * dice(i, 4)) * (0.4 + k) : 0); p.copy(s.p); p.y += 0.06; petals.put(i, p, quat.setFromEuler(euler.set(0.45, dice(i, 5) * 6, 0.25 * (dice(i, 6) - 0.5))), o > 0 ? 0.2 * (0.85 + 0.3 * dice(i, 7)) * pop(o) * out * (1 + 0.1 * boing(t, at, 16, 3)) : 0) }); drops.send(); petals.send()

        // White from end to end. It is almost an invitation.
        const walk = part(t, SHEEP - 0.5, SHEEP + 0.7), back = 0.12 * hold(t, SHEEP + 1.35, SHEEP + 1.55, DAB - 0.1, DAB), sx = HX + lerp(1.9, 0.72, walk) + back, sz = HZ + 0.4; sheep.visible = t > SHEEP - 0.5; sheep.position.set(sx, floor(sx, sz) + 0.03 * Math.abs(Math.sin(t * 13)) * (walk < 1 ? 1 : 0) + 0.12 * hop(t, DAB + 0.1, DAB + 0.4), sz); sheep.scale.setScalar(1.1 * out + 0.001); sheep.rotation.y = lerp(-1.4, -0.45, ramp(t, SHEEP + 0.5, SHEEP + 0.9)); neck.rotation.set(-0.12, -0.75 * hold(t, SHEEP + 1.15, SHEEP + 1.3, DAB + 0.5, DAB + 0.7), 0.2 * Math.sin(t * 9) * hold(t, DAB + 0.7, DAB + 0.9, FAR + 5, FAR + 6))
      },
    }
  },
})
