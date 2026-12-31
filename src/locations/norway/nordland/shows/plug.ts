import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { NOISE } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { ink } from '@/engine/landscape'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { cod } from '../models'
import { clear, footing, isTall, offing, seen, spelt } from '../stage'

export const title = 'Somebody was having a bath'

/** Somebody from the bottom of the sea, in a bath cap, with a brush. About 1 tall, faces +z. */
function merman(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), green = '#7fb59a', dark = '#4f8a78', body = kit.live(g); kit.lathe(body, green, [[0.0, 0.2], [0.22, 0.24], [0.25, 0.42], [0.2, 0.62], [0.1, 0.72], [0, 0.73]], 0, 0, 0, 14); kit.ball(body, '#a8d3b6', 0.17, 0, 0.42, 0.1, 0.19, 0.13)
  kit.lathe(body, '#f7f4ec', [[0.2, 0.08], [0.27, 0.1], [0.265, 0.4], [0.235, 0.41]], 0, 0, 0, 14); kit.box(body, '#e2643a', 0.545, 0.03, 0.3, 0, 0.13, 0) // a towel, he has manners
  const head = kit.live(g, 0, 0.84, 0.02); kit.ball(head, green, 0.19, 0, 0, 0, 0.18, 0.17); kit.ball(head, '#d9a07a', 0.05, 0, -0.01, 0.17, 0.065, 0.06); for (const s of [-1, 1]) { kit.ball(head, '#fffaf0', 0.05, s * 0.075, 0.05, 0.14); kit.ball(head, '#241d2b', 0.022, s * 0.07, 0.05, 0.185); kit.rod(head, '#3f6f5a', [s * 0.02, 0.095, 0.185], [s * 0.13, 0.145, 0.16], 0.015) } for (let i = 0; i < 9; i++) { const a = lerp(-1.25, 1.25, i / 8); kit.cone(head, dark, 0.045, 0.2 + 0.09 * Math.cos(a), Math.sin(a) * 0.14, -0.1, 0.08 + Math.cos(a) * 0.06, 6).rotation.set(Math.PI, 0, a * 0.3) }
  kit.ball(head, '#f08aa8', 0.2, 0, 0.09, -0.02, 0.14, 0.185); kit.ring(head, '#fff', 0.182, 0.02, 0, 0.09, -0.01).rotation.x = Math.PI / 2 - 0.12; for (let i = 0; i < 7; i++) kit.ball(head, '#fff', 0.024, 0.15 * Math.cos(i * 2.4) * (0.5 + 0.06 * i), 0.2 - 0.012 * i, 0.13 * Math.sin(i * 2.4) * (0.5 + 0.06 * i))
  const arms = [-1, 1].map((s) => { const a = kit.live(g, s * 0.21, 0.6, 0.02); kit.rod(a, green, [0, 0, 0], [s * 0.05, -0.28, 0], 0.055); kit.ball(a, green, 0.065, s * 0.055, -0.31, 0); return a }), legs = [-1, 1].map((s) => { const l = kit.live(g, s * 0.1, 0.18, 0); kit.rod(l, green, [0, 0, 0], [0, -0.14, 0], 0.055); kit.ball(l, dark, 0.09, 0, -0.16, 0.06, 0.025, 0.14); return l })
  const brush = kit.live(arms[1], 0.055, -0.31, 0); kit.rod(brush, '#c79a63', [0, -0.08, 0.02], [0, 0.1, 0.42], 0.018); kit.box(brush, '#c79a63', 0.09, 0.03, 0.16, 0, 0.1, 0.46); kit.box(brush, '#fffaf0', 0.08, 0.05, 0.15, 0, 0.05, 0.46)
  return { g, head, arms, legs, brush }
}
/** A bathtub on lion feet, along x, 1.3 long. */
function bathtub(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), shell: [number, number][] = [[0.0, 0.1], [0.3, 0.12], [0.42, 0.24], [0.48, 0.5], [0.53, 0.52], [0.5, 0.55], [0.44, 0.5], [0.38, 0.27], [0.28, 0.17], [0, 0.16]], tub = kit.lathe(g, '#fffdf6', shell, 0, 0, 0, 26); tub.scale.x = 1.45; (tub.material as T.Material).side = T.FrontSide
  for (const x of [-0.42, 0.42]) for (const z of [-0.22, 0.22]) kit.ball(g, '#e2b04a', 0.06, x, 0.05, z, 0.07); const foam = kit.live(g); for (let i = 0; i < 26; i++) { const a = dice(i, 1) * TAU, r = Math.sqrt(dice(i, 2)) * 0.36; kit.ball(foam, i % 4 ? '#ffffff' : '#dff2fa', 0.075 + 0.05 * dice(i, 3), Math.cos(a) * r * 1.4, 0.47, Math.sin(a) * r) } kit.tube(g, '#e2b04a', [[-0.78, 0.0, 0], [-0.8, 0.6, 0], [-0.7, 0.74, 0], [-0.58, 0.66, 0]], 0.025); return { g, foam }
}

export default defineFinale({
  text: 'The whirlpools of Saltstraumen can be five metres deep. All that churning lifts the fish up towards the surface, and the birds come for the fish. That is probably why people settled here too, about 10,000 years ago.',
  source: 'https://www.lifeinnorway.net/saltstraumen-maelstrom/',

  // Off Bodø, where the water of Saltstraumen comes out, a fisherman gets a very heavy bite: it is the plug. The sea sinks along the whole coast, the boats sit down on the bottom, and what lay there comes to light: the name, and somebody in a bathtub. He wants his water back.
  show(stage) {
    const { kit, root: world, sound, sparks, perform } = stage, tall = isTall(), BITE = 1.0, POP = 2.8, DRY = 7.6, SEEN = 8.4, UP = 9.6, THERE = 12.2, TAKE = 12.8, BACK = 14.1, FULL = 15.7, FISH = 15.7, END = 19.5
    clear(stage, [-28, 0.2, 28, 17], 'reef', 'utrost', 'boat')
    const MID = tall ? [3.4, 10.4] : [5.3, 10.2], name = onLand(stage, spelt(tall), () => 0.02, { at: [MID[0], MID[1]], wide: tall ? 9.4 : 23 }), S = name.size
    /** Everybody by the hole is at the scale of the map, in a small world of their own with the hole in the middle. */
    const SMALL = 0.72, SPOT = V(-2.5, 0, 2.2), root = kit.live(world, SPOT.x, 0, SPOT.z), HOLE = V(), BOAT = V(-1.15, 0, 0.25), TUB = V(2.7, 0.03, 1.35), out = (v: T.Vector3) => v.clone().multiplyScalar(SMALL).add(SPOT); root.scale.setScalar(SMALL)

    // ---------- the bottom of the real sea ----------
    // The further from land, the deeper. The water leaves the shores first, so every fjord and every island shows its foot.
    const written = ink(name.strokes, name.strokes.map(() => 0), name.wide, name.tall), u = { k: { value: 0 }, time: { value: 0 }, clear: { value: 0 }, far: { value: offing(footing(stage)) }, name: { value: written.map } }, bed = new T.Mesh(new T.PlaneGeometry(58, 36).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `${NOISE}varying vec2 p;uniform float k,time,clear;uniform sampler2D far,name;
      float letter(vec2 q){vec2 l=vec2(q.x-${MID[0].toFixed(3)},-(q.y-${MID[1].toFixed(3)}))/${S.toFixed(4)},uv=${written.uv('l.x', 'l.y')};return any(greaterThan(abs(uv-.5),vec2(.5)))?9.:texture2D(name,uv).r;}
      // How deep: 0 at the shore, 1 far out. Banks and channels in between.
      float deep(vec2 q){float f=texture2D(far,q*vec2(1./57.,1./35.)+.5).r,n=cloud(q*.55+3.)*.6+cloud(q*1.4)*.28+cloud(q*3.7)*.12,l=letter(q);return clamp((1.-exp(-f/3.4))*.82+(n-.5)*.5*smoothstep(0.,1.2,f),0.,1.)*(1.-.45*smoothstep(.26,.1,l));}
      void main(){
        if(length(p/vec2(1.,.6))>28.4)discard;
        float d=deep(p),e=k-d;if(e<-.05)discard;
        vec2 h=vec2(.05,0.);vec3 n=normalize(vec3((deep(p+h.xy)-deep(p-h.xy))*15.,1.,(deep(p+h.yx)-deep(p-h.yx))*15.));float sun=clamp(dot(n,normalize(vec3(-.55,.75,.35))),0.,1.)/.75;
        float grain=cloud(p*7.)*.6+cloud(p*19.)*.4,rip=.5+.5*sin(p.y*15.+p.x*3.+5.*cloud(p*1.1)),weed=smoothstep(.52,.66,cloud(p*1.7+9.)*.7+cloud(p*6.)*.3);
        vec3 bed=mix(vec3(.62,.53,.35),vec3(.80,.72,.52),grain*.6+rip*.4);bed=mix(bed,vec3(.24,.33,.31),smoothstep(.2,.85,d)*.85);bed=mix(bed,vec3(.25,.27,.10),weed*.7);bed*=.35+.68*sun;
        // Pools that stay behind, and the line where the water is just now.
        float pool=smoothstep(.61,.64,cloud(p*.9+20.)*.75+cloud(p*3.)*.25)*smoothstep(.02,.1,e);bed=mix(bed,vec3(.13,.40,.52),pool*.85);
        bed*=mix(.62,1.,smoothstep(.02,.3,e));float edge=smoothstep(-.05,-.01,e)*(1.-smoothstep(.0,.03,e));vec3 c=mix(vec3(.10,.42,.55),bed,smoothstep(-.012,.012,e));c=mix(c,vec3(.94,.99,1.),edge*(.65+.35*cloud(p*5.+time)));
        // Back again, and clear as glass above the reef.
        float net=pow(1.-abs(sin(p.x*2.1+5.*cloud(p*1.1+time*.3))*sin(p.y*2.5+5.*cloud(p*.9-time*.25))),7.);c=mix(c,mix(vec3(.16,.60,.66),vec3(.75,.97,.95),net*.3),clear*.94);float near=1.-smoothstep(.09,.23,letter(p));
        gl_FragColor=vec4(c*.96,smoothstep(-.05,-.03,e)*mix(1.,near*.72,clear));
        #include <colorspace_fragment>
      }` })); bed.position.y = 0.022; bed.userData.keep = bed.userData.ghost = true; bed.frustumCulled = false; world.add(bed)
    // Boats all along the coast, which will have to sit down for a while.
    const afloat = ([[-10.2, 3.2, 0.9], [-1.4, 5.6, 1.2], [8.6, 4, 0.8], [15.2, 4.2, 1.1], [20.2, 3.4, 1], [-15.5, 5.2, 1], [-7.6, 0.9, 0.8]] as const).map(([x, z, size], i) => { const g = kit.boat(world, x, z, { len: 0.62, color: ['#c8553d', '#f4efe2', '#2f6f9e', '#e6b84a'][i % 4] }); g.userData.live = true; g.scale.setScalar(size); return { g, turn: i * 1.9, when: 0 } })
    // The whirlpool, a funnel that turns.
    const spin = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: u.time, power: { value: 0 } }, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `${NOISE}varying vec2 p;uniform float time,power;void main(){float r=length(p),a=atan(p.y,p.x),s=sin(a*3.+9.*log(r+.06)-time*9.),t=sin(a*5.+14.*log(r+.05)-time*12.);vec3 c=mix(vec3(.02,.10,.17),vec3(.16,.50,.64),smoothstep(.05,.8,r));c=mix(c,vec3(.93,.99,1.),smoothstep(.55,.95,s)*.75+smoothstep(.8,1.,t)*.35);c=mix(c,vec3(.01,.03,.06),1.-smoothstep(.08,.17,r));gl_FragColor=vec4(c,power*(1.-smoothstep(.8,1.,r)));
        #include <colorspace_fragment>
      }` })); spin.userData.keep = spin.userData.ghost = true; spin.position.set(HOLE.x, 0.05, HOLE.z); spin.renderOrder = 2; root.add(spin)
    const drain = kit.live(root, HOLE.x, 0.03, HOLE.z); kit.disk(drain, '#c9d2d6', 0.34, 0.03, 0, 0, 0, 0.32, 28); kit.disk(drain, '#17222c', 0.24, 0.012, 0, 0.024, 0, 0.24, 24); for (const a of [0, 1]) kit.box(drain, '#c9d2d6', a ? 0.03 : 0.48, 0.014, a ? 0.48 : 0.03, 0, 0.028, 0)

    // ---------- the name: a reef of dark mussels, weed and stars ----------
    const dot = dots(name.strokes, 0.058), stones = crowd(world, new T.IcosahedronGeometry(0.075, 0), dot.length * 2, new T.MeshStandardMaterial({ roughness: 0.55, flatShading: true })), weed = crowd(world, new T.ConeGeometry(0.03, 0.2, 5).translate(0, 0.1, 0), dot.length), stars = crowd(world, mould((g) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.ball(g, '#ffffff', 0.05, Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05, 0.022, 0.03).rotation.y = -a } }), 26); stones.mesh.castShadow = true
    ;(weed.mesh.material as T.MeshStandardMaterial).vertexColors = false; (weed.mesh.material as T.MeshStandardMaterial).needsUpdate = true
    const reef = dot.flatMap((d, i) => [-1, 1].map((s) => { const nx = -Math.sin(d.turn), ny = Math.cos(d.turn), off = s * (0.033 + 0.02 * dice(i, s + 3)); return { at: name.put(d.x + nx * off, d.y + ny * off), size: (1 + 0.6 * dice(i, s + 9)) * (S / 1.75), turn: dice(i, s) * 6, i: i * 2 + (s > 0 ? 1 : 0) } })); reef.forEach(({ i }) => stones.tint(i, ['#23324f', '#2c3d63', '#1d2940', '#34305a', '#28506a'][Math.floor(dice(i, 7) * 5)])); dot.forEach((_, i) => weed.tint(i, i % 3 ? '#c4622a' : '#d9882f')); for (let i = 0; i < stars.n; i++) stars.tint(i, i % 2 ? '#ff7a4a' : '#ffb0a0')
    // Fish that did not see that coming.
    const flop = Array.from({ length: 7 }, (_, i) => { const f = cod(kit, world, 0.7, i % 2 ? '#7c8a5c' : '#8d9a6b'); f.userData.at = V(MID[0] - S * name.wide * 0.45 + (i * S * name.wide * 0.9) / 6, 0.08, MID[1] + (i % 2 ? 1 : -1) * S * (name.tall / 2 + 0.22)); return f })

    // ---------- the fisherman ----------
    const smack = kit.boat(root, 0, 0, { len: 1.9, color: '#c8553d', cabin: '' }); kit.box(smack, '#8a6a4c', 1.2, 0.02, 0.42, -0.15, 0.2, 0); kit.box(smack, '#fffaf0', 0.2, 0.06, 0.5, -0.65, 0.2, 0); const man = kit.person(smack, 0.05, 0.21, 0, { coat: '#e9b23b', trousers: '#c98f1f', hat: '#2f6f9e', size: 1.55, turn: Math.PI / 2 }), rod = kit.live(smack, 0.27, 0.62, 0), cane = kit.live(rod); kit.rod(cane, '#4a3324', [-0.1, -0.03, 0], [0.45, 0.32, 0], 0.017); const tipA = kit.live(cane, 0.45, 0.32, 0); kit.rod(tipA, '#6b4a34', [0, 0, 0], [0.35, 0.26, 0], 0.011); const tip = kit.live(tipA, 0.35, 0.26, 0); kit.disk(cane, '#c9d2d6', 0.045, 0.05, 0.02, -0.05, 0)
    const plug = kit.live(root); kit.disk(plug, '#3a3f48', 0.2, 0.1, 0, 0, 0, 0.27, 20); kit.disk(plug, '#4d545f', 0.28, 0.035, 0, 0.1, 0, 0.26, 20); kit.ring(plug, '#dfe6ea', 0.06, 0.014, 0, 0.18, 0); const links = crowd(root, new T.TorusGeometry(0.036, 0.011, 5, 10), 40, new T.MeshStandardMaterial({ color: '#e6edf0', metalness: 0.2, roughness: 0.4 }))
    const him = merman(kit, root), tub = bathtub(kit, root); tub.g.position.copy(TUB); tub.g.rotation.y = -0.2; him.g.scale.setScalar(1.1); const thanks = cod(kit, root, 1.5, '#7f94a8'), arm = kit.live(root); kit.rod(arm, '#7fb59a', [0, -0.5, 0], [0, 0.42, 0], 0.075); kit.ball(arm, '#7fb59a', 0.1, 0, 0.47, 0)

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), a = V(), b = V(), WAY = new T.CatmullRomCurve3([TUB.clone().add(V(-0.75, 0, 0.45)), V(1.3, 0.03, 0.4), HOLE.clone().add(V(0.35, 0.03, -0.62))], false, 'centripetal')
    const wide: [number, number, number] = tall ? [3, 0, 6] : [2.4, 0, 3.6], view = { turn: 0, pitch: tall ? 52 : 44, near: tall ? 0.44 : 0.66, target: wide }, at = (x: number, y: number, z: number) => out(V(x, y, z)).toArray() as [number, number, number], boatShot = at(-0.4, 0.6, 0)
    /** How low the water has to be before this bit of the reef looks out. */
    const shows = (v: T.Vector3) => 0.34 + 0.07 * Math.sin(v.x * 1.1) + 0.04 * Math.cos(v.z * 2 + v.x * 0.4)
    return {
      seconds: END,
      cues: [
        [0.2, () => sound.tune('67:.5 69:.5 71:.5 67:.5', { bpm: 170, voice: 'wood', vol: 0.12 })], ...beat(BITE, 0.13, 13, (i) => sound.note(70 - (i % 3), { voice: 'wood', dur: 0.03, vol: 0.1 })), [BITE + 0.3, () => sound.glide(140, 300, { dur: POP - BITE - 0.35, type: 'sawtooth', vol: 0.05 })],
        [POP, () => { sound.glide(180, 1100, { dur: 0.12, vol: 0.25 }); sound.note(40, { voice: 'wood', vol: 0.4, dur: 0.2 }); sparks.burst(out(V(0, 0.2, 0)), { n: 50, colors: ['#ffffff', '#a9ddec'], up: 3, speed: 1.6 }) }],
        [POP + 0.3, () => sound.hiss({ from: 1000, to: 220, dur: 4, vol: 0.2 })], ...beat(POP + 0.6, 0.36, 11, (i) => { sound.glide(260 - i * 13, 120, { dur: 0.16, vol: 0.12 }); sound.glide(150, 300 - i * 9, { dur: 0.12, vol: 0.1, delay: 0.17 }) }), [DRY - 0.4, () => { sound.glide(90, 420, { dur: 0.35, type: 'sawtooth', vol: 0.08 }); sound.glide(430, 80, { dur: 0.5, type: 'sawtooth', vol: 0.07, delay: 0.36 }) }],
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Cue => [POP + 1.7 + i * 0.36, () => sound.note([60, 64, 67, 72, 71, 67, 74, 76][i], { voice: 'glass', dur: 1, vol: 0.08 })]),
        [SEEN + 0.35, () => sound.tune('79:.3 79:.3 74:.8', { bpm: 230, voice: 'brass', vol: 0.05 })], [UP - 0.2, () => sound.glide(130, 90, { dur: 0.5, type: 'sawtooth', vol: 0.09 })], ...beat(UP + 0.25, 0.2, 10, (i) => sound.note(i % 2 ? 43 : 47, { voice: 'wood', dur: 0.09, vol: 0.26 })), [THERE, () => { sound.glide(150, 110, { dur: 0.25, type: 'sawtooth', vol: 0.1 }); sound.glide(170, 95, { dur: 0.35, type: 'sawtooth', vol: 0.1, delay: 0.3 }) }],
        [BACK, () => { sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.45 }); sound.glide(700, 160, { dur: 0.12, vol: 0.2 }) }], [BACK + 0.2, () => sound.hiss({ from: 250, to: 1300, dur: 1.7, vol: 0.18 })], [FULL, () => perform('boat')], chord(sound, FULL, [48, 55, 60, 64, 67, 72], { dur: 3, vol: 0.05 }), [FISH, () => { sound.hiss({ from: 1500, to: 400, dur: 0.4, vol: 0.14 }); sparks.burst(out(V(0, 0.1, 0)), { n: 26, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 1 }) }], [FISH + 0.75, () => { sound.note(52, { voice: 'wood', dur: 0.1, vol: 0.35 }) }], [FISH + 1, () => sound.complete()],
      ],
      shots: seen(tall, [
        { at: 0, turn: 12, pitch: 17, near: 0.12, high: 0.1, target: boatShot }, { at: POP + 0.3, turn: 8, pitch: 21, near: 0.13, high: 0.11, target: boatShot }, { at: POP + 2.4, ...view }, { at: DRY + 0.1, ...view }, { at: SEEN + 0.5, turn: 6, pitch: 22, near: 0.12, high: 0.1, target: at(1.9, 0.6, 0.9) }, { at: UP - 0.1, turn: 6, pitch: 22, near: 0.12, high: 0.1, target: at(1.9, 0.6, 0.9) },
        { at: THERE - 0.2, turn: -8, pitch: 21, near: 0.12, high: 0.1, target: at(-0.2, 0.55, -0.1) }, { at: BACK + 0.15, turn: -8, pitch: 22, near: 0.13, high: 0.1, target: at(-0.2, 0.55, -0.1) }, { at: FISH, turn: 6, pitch: 22, near: 0.14, high: 0.1, target: at(-0.3, 0.5, 0) }, { at: FISH + 1.1, turn: 6, pitch: 21, near: 0.125, high: 0.1, target: at(-0.3, 0.5, 0) }, { at: FISH + 2.4, ...view }, { at: END, ...view },
      ]),
      light: (t) => ({ night: 0, sky: ['#5fa4dc', '#e9f4f2'], sun: '#fff2d6', much: 0.7 * hold(t, 0, 0.6, END - 0.8, END) }),
      play(t) {
        const low = pop0(part(t, POP + 0.35, DRY - 0.2)), fill = ramp(t, BACK + 0.15, FULL), bottom = ramp(t, POP + 0.5, DRY - 0.5) * (1 - fill), end = ramp(t, END - 0.2, END)
        u.time.value = t; u.k.value = -0.06 + 1.12 * low - 1.3 * end; u.clear.value = fill; bed.visible = t > POP + 0.3
        afloat.forEach(({ g, turn }, i) => { const sat = hold(t, POP + 1 + 0.25 * i, POP + 1.35 + 0.25 * i, BACK + 0.7, FULL); g.rotation.set(0.42 * sat * (i % 2 ? 1 : -1) + 0.05 * Math.sin(t * 2 + i) * (1 - sat) + 0.12 * boing(t, POP + 1.35 + 0.25 * i, 14, 5), turn, 0, 'YXZ'); g.position.y = 0.02 * Math.sin(t * 1.7 + i) * (1 - sat) }); spin.visible = t > POP && t < DRY + 0.1 || (t > BACK && t < BACK + 0.4); spin.scale.setScalar(Math.max(0.01, 1.7 * hold(t, POP, POP + 0.5, DRY - 0.9, DRY))); (spin.material as T.ShaderMaterial).uniforms.power.value = hold(t, POP, POP + 0.2, DRY - 0.3, DRY)
        drain.visible = t > POP + 1.2; const gone = 1 - end
        // As the water sinks, the highest stones show first, from the hole outwards.
        reef.forEach(({ at, size, turn, i }) => { const near = shows(at), k = ramp(low, near - 0.02, near + 0.16); p.copy(at); p.y = -0.14 + 0.2 * k; stones.put(i, p, q.setFromEuler(e.set(turn, turn * 2, 0)), k < 0.02 ? 0.001 : size * gone) }); stones.send()
        dot.forEach((d, i) => { const on = i % 3 !== 1, at = reef[i * 2].at, near = shows(at), k = ramp(low, near + 0.05, near + 0.2), lies = 1.25 * (1 - fill); p.copy(at); p.y = 0.12; weed.put(i, p, q.setFromEuler(e.set(lies * Math.cos(i * 2.4) + 0.3 * fill * Math.sin(t * 2.2 + d.x * 3), 0, lies * Math.sin(i * 2.4) + 0.3 * fill * Math.cos(t * 1.8 + i))), on && k > 0.02 ? 0.9 * k * gone : 0.001) }); weed.send()
        for (let i = 0; i < stars.n; i++) { const r = reef[Math.floor(((i + 0.5) / stars.n) * reef.length)], near = shows(r.at), k = ramp(low, near + 0.1, near + 0.2); p.copy(r.at); p.y = 0.17; stars.put(i, p, q.setFromEuler(e.set(0, i, 0)), k > 0.02 ? 1.25 * k * gone : 0.001) } stars.send()
        flop.forEach((f, i) => { const at = f.userData.at as T.Vector3, on = bottom > 0.8; f.visible = low > 0.9 && t < FULL; f.position.copy(at); f.position.y = 0.06 + (on ? 0.22 * Math.abs(Math.sin(t * 8 + i * 2)) ** 3 : 0.1) ; f.rotation.set(1.3 * (1 - fill), i * 1.3 + (on ? 0.4 * Math.sin(t * 8 + i) : 0), on ? 0.6 * Math.sin(t * 16 + i) : 0, 'YXZ'); f.position.x += fill * 2.5; f.scale.setScalar(0.85 * (1 - ramp(fill, 0.7, 1)) + 0.001) })

        // ---------- the fisherman and his catch ----------
        const pulls = hold(t, BITE, BITE + 0.2, POP - 0.05, POP + 0.02), fall = hold(t, POP, POP + 0.18, POP + 0.7, POP + 1.1), stuck = hold(t, DRY - 0.9, DRY - 0.5, BACK + 0.4, BACK + 1.2), whirl = hold(t, POP + 0.6, POP + 1.6, DRY - 1.5, DRY - 0.6)
        smack.position.set(BOAT.x, 0.03 + 0.025 * Math.sin(t * 2.2) * (1 - stuck) + 0.03 * stuck, BOAT.z); smack.rotation.set(0.24 * stuck + 0.08 * Math.sin(t * 11) * whirl, 0.1 * Math.sin(t * 2) * whirl, -0.1 * pulls - 0.02 * Math.sin(t * 24) * pulls + 0.12 * fall, 'YXZ')
        man.g.rotation.set(-0.35 * pulls - 0.75 * fall, Math.PI / 2, 0, 'YXZ'); man.g.position.set(0.05 - 0.2 * fall, 0.21, 0); const scared = hold(t, THERE - 0.6, THERE - 0.2, BACK + 0.6, BACK + 1), hug = hold(t, FISH + 0.6, FISH + 0.75, END + 1, END + 2); man.armL.rotation.x = man.armR.rotation.x = -1.35 - 0.25 * Math.sin(t * 16) * pulls * 0.4 - 0.8 * fall - 0.9 * scared; man.head.rotation.set(-0.15 * scared + 0.25 * hold(t, POP + 1, POP + 1.4, UP, THERE - 0.6), lerp(0, 0.7 * Math.sin(t * 2.4), hold(t, DRY - 1, DRY - 0.6, UP, UP + 0.4)), 0); man.head.position.y = 0.36 - 0.05 * scared
        const bend = pulls * (0.75 + 0.06 * Math.sin(t * 26)); rod.rotation.z = 0.2 * pulls + 0.55 * fall + 0.1 * Math.sin(t * 2) * (1 - pulls); tipA.rotation.z = -1.5 * bend; cane.rotation.z = -0.25 * bend; rod.visible = t < THERE + 0.7 && hug < 0.1; smack.updateMatrixWorld(true); tip.getWorldPosition(a); root.worldToLocal(a)
        const held = ramp(t, POP, POP + 0.35), took = ramp(t, TAKE, TAKE + 0.25), put = ramp(t, BACK - 0.35, BACK), dangle = V(a.x + 0.06 * Math.sin(t * 5) * (1 - stuck), Math.max(0.25, a.y - 0.62 + 0.1 * boing(t, POP + 0.35, 14, 2)), a.z + 0.06 * Math.cos(t * 4) * (1 - stuck)); plug.visible = t > POP - 0.01; if (held < 1) dangle.lerp(HOLE, 1 - held)
        // ---------- the one from the bath ----------
        const wade = ramp(t, UP + 0.15, THERE), out = ramp(t, UP - 0.1, UP + 0.2), sink = ramp(t, BACK + 0.3, BACK + 1.1), cross = hold(t, THERE - 0.1, THERE + 0.1, TAKE - 0.1, TAKE), stepping = hold(t, UP, UP + 0.2, THERE - 0.15, THERE); him.g.visible = t > POP + 2 && sink < 1; tub.g.visible = t > POP + 2 && fill < 0.98; const under = ramp(low, 0.55, 0.85)
        if (out <= 0) { him.g.position.copy(TUB).add(V(0.1, 0.12 - 0.6 * (1 - under), 0)); him.g.rotation.set(0, lerp(0.15, -0.35 * Math.sin((t - SEEN) * 3), hold(t, SEEN + 0.2, SEEN + 0.4, UP - 0.4, UP - 0.2)), 0) } else { WAY.getPointAt(wade, p); WAY.getTangentAt(Math.min(0.999, wade), b); if (out < 1) p.lerpVectors(V(TUB.x + 0.1, 0, TUB.z), p, out).setY(0.03 + 0.5 * hop(out, 0, 1)); him.g.position.copy(p); him.g.position.y += 0.07 * Math.abs(Math.sin(t * 15.7)) * stepping - 1.3 * sink; const to = Math.atan2(BOAT.x + 0.3 - p.x, BOAT.z - p.z), walkTo = Math.atan2(b.x, b.z); him.g.rotation.set(0, wade < 1 ? walkTo : to + 0.2, 0); if (put > 0) him.g.rotation.x = 0.7 * hold(t, BACK - 0.35, BACK - 0.05, BACK + 0.2, BACK + 0.4) }
        tub.g.position.y = TUB.y - 0.62 * (1 - under) - 0.75 * fill; tub.foam.scale.y = 1; const scrub = hold(t, POP + 2, POP + 2.2, SEEN + 0.1, SEEN + 0.25); him.legs.forEach((l, i) => (l.rotation.x = (i ? 1 : -1) * 0.9 * Math.sin(t * 15.7) * stepping)); him.arms[1].rotation.set(-2.5 * scrub - 1.3 * cross - 0.7 * stepping, 0, 0.35 * scrub * Math.sin(t * 13) + 0.5 * cross * Math.sin(t * 19)); him.arms[0].rotation.set(-0.5 * scrub - 1.6 * hold(t, TAKE - 0.15, TAKE, BACK + 0.1, BACK + 0.3) + 0.6 * Math.sin(t * 15.7) * stepping, 0, 0); him.head.rotation.set(-0.12 * cross, 0, 0.12 * Math.sin(t * 19) * cross)
        him.g.updateMatrixWorld(true); him.arms[0].localToWorld(b.set(-0.055, -0.42, 0.05)); root.worldToLocal(b); plug.position.copy(dangle).lerp(b, took).lerp(HOLE.clone().setY(0.02), put); plug.rotation.set(0.25 * Math.sin(t * 4) * (1 - put) * (1 - stuck * 0.7), t * 0.6 * (1 - put), 0)
        const line = t < POP ? HOLE.clone().setY(0.02) : plug.position.clone().add(V(0, 0.2, 0)), n = t < POP ? 40 : 14; for (let i = 0; i < 40; i++) { const k = i / (n - 1), on = k <= 1 && rod.visible && took < 0.5; p.lerpVectors(a, line, Math.min(1, k)); links.put(i, p, q.setFromEuler(e.set(0, i % 2 ? Math.PI / 2 : 0, 0)), on && (t > BITE + 0.1 || i % 2) ? (t < POP ? 0.75 : 1) : 0.001) } links.send()
        // Everybody friends again.
        const up = hold(t, FISH - 0.05, FISH + 0.25, FISH + 1.3, FISH + 1.7), toss = part(t, FISH + 0.3, FISH + 0.75), wave = hold(t, FISH + 0.6, FISH + 0.8, FISH + 1.2, FISH + 1.4); arm.visible = up > 0.01; arm.position.set(HOLE.x + 0.5, -0.45 + 0.5 * up, HOLE.z); arm.rotation.z = 0.5 * hop(toss, 0, 1) + 0.45 * Math.sin(t * 13) * wave
        thanks.visible = t > FISH - 0.02; const lap = V(BOAT.x + 0.3, 0.72, BOAT.z + 0.02); p.set(HOLE.x + 0.5, 0.62 * up, HOLE.z); if (toss > 0) p.lerp(lap, toss).setY(lerp(0.62, 0.72, toss) + 0.7 * hop(toss, 0, 1)); thanks.position.copy(p); thanks.rotation.set(0, toss < 1 ? 0.4 : Math.PI / 2, toss < 1 ? toss * 7 + 1.2 : 0.35 * Math.sin(t * 17) * (1 - ramp(t, FISH + 1.6, FISH + 2.2)))
      },
    }
  },
})
/** Fast at first, then slower, as a bath empties seen from the top. */
const pop0 = (k: number) => 1 - (1 - k) ** 1.25
