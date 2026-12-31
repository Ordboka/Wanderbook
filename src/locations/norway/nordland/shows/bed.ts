import * as T from 'three'
import { boing, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { NOISE, ink, show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { hull, squareSail } from '../models'

export const title = 'He only wants to sleep'

/** Letters as light lies on water: round where a pen would have a corner. */
const SOFT: Record<string, [wide: number, draw: Pen]> = {
  N: [0.68, () => [bends(0.06, [0, 0], [0, 1.2], [0.68, -0.2], [0.68, 1])]],
  R: [0.6, () => { const p = bends(0.14, [0, 0], [0, 1], [0.3, 1]); arc(p, 0.3, 0.74, 0.28, 0.26, 90, -90); bends(0.05, [0.3, 0.48], [0.03, 0.48], [0.6, 0]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  D: [0.68, () => { const p = bends(0.14, [0, 0.5], [0, 1], [0.24, 1]); arc(p, 0.24, 0.5, 0.44, 0.5, 90, -90); bends(0.14, [0.24, 0], [0, 0], [0, 0.5]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  A: [0.7, (p) => [bends(0.06, [0, 0], [0.35, 1.13], [0.7, 0]), p([0.14, 0.33], [0.56, 0.33])]],
  L: [0.52, () => [bends(0.14, [0, 1], [0, 0], [0.52, 0])]],
}
const SEA = 0.03, FAR = 172, AWAY = 186 // how high the sea stands, how far it reaches from the camera, and how far off the sun is
/** Where the bed floats, and the spot in front of it where the name will lie. The camera looks north here: the sea on the left, the coast on the right, Lofoten straight on. */
const BED: [number, number, number] = [-13, 0, 30], NAME: [number, number, number] = [20, 2.5, 30], BIG = 3

export default defineFinale({
  text: 'North of the Arctic Circle the sun does not set in the middle of summer. In Bodø it stays up from 4 June to 8 July, and in Andenes for two whole months. People get a lot done. Sleep is something for the winter.',
  source: 'https://www.visitnorway.com/things-to-do/nature-attractions/midnight-sun/',

  // A man in a bed in a boat waits for the sun to set. It touches the sea and bounces. He tries a sail, he tries a rope. The sun rolls on along the horizon, and its light stays behind on the water as a name.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const DOWN = 3.9, BOUNCE = 4.7, SHADE = 5.2, PEEP = 6.2, THROW = 7.0, PULL = 7.5, SNAP = 9.1, FIRST = 10.1, BEAT = 0.5, LAST = FIRST + 7 * BEAT, REST = LAST + 0.9, CAP = REST + 0.25, ASLEEP = CAP + 0.75, DRAIN = 17.1, END = 19.5
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), name = spell('NORDLAND', { sky, facing, reach }, SOFT), SIZE = 22.6 / name.wide, { tex, X, Y } = ink(name)
    const middles = Array.from({ length: 8 }, (_, i) => { const xs = name.strokes.filter((s) => s.letter === i).flatMap((s) => Array.from({ length: 21 }, (_, k) => s.at(k / 20).x)); return (Math.min(...xs) + Math.max(...xs)) / 2 })
    /** The camera, as the last picture was taken. On a narrow screen it stands further back (`fit`), and the sun gets smaller, so that it still fits the bed. */
    const eye = V(60, 9, 23); let fit = 1
    const tone = (c: string) => ({ value: new T.Color(c) }), sun = { value: V(-1, 0.2, 0) }, round = { value: 0.049 }, u = { sun, round, tex: { value: tex }, time: { value: 0 }, wide: { value: 0 }, haze: tone('#f3bd97'), deep: tone('#2b7299'), glow: { value: 0 }, reveal: { value: -9 }, ink: { value: 0 }, beat: { value: new T.Vector2(0, 0) } }

    // ---------- the sea, out to the horizon ----------
    // A disc that goes where the camera goes, with a rim that stands up as high as the eye. That is what a horizon is.
    const pos: number[] = [], index: number[] = [], RINGS = [0, 12, 30, 60, 110, FAR, FAR], SEG = 96
    RINGS.forEach((r, i) => { for (let j = 0; j <= SEG; j++) { const a = (j / SEG) * Math.PI * 2; pos.push(Math.cos(a) * r, i === RINGS.length - 1 ? 1 : 0, Math.sin(a) * r); if (i && j < SEG) { const k = (i - 1) * (SEG + 1) + j, n = k + SEG + 1; index.push(k, k + 1, n, k + 1, n + 1, n) } } })
    const ocean = show(root, new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(index), new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: u,
      vertexShader: `varying vec3 w;varying float wall;void main(){wall=position.y;w=vec3(cameraPosition.x+position.x,mix(${SEA.toFixed(3)},max(cameraPosition.y,.1),position.y),cameraPosition.z+position.z);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `${NOISE}varying vec3 w;varying float wall;uniform sampler2D tex;uniform vec3 sun,haze,deep;uniform vec2 beat;uniform float time,wide,glow,reveal,ink,round;
      void main(){
        // Where you would hit the water if it went on for ever: on the rim that is far behind the picture.
        vec3 ray=w-cameraPosition;vec2 f=normalize(ray.xz);float low=max(-ray.y,0.)/length(ray.xz),dist=(cameraPosition.y-${SEA.toFixed(3)})/max(low,.0006);vec2 spot=cameraPosition.xz+f*dist;
        // The edge of the water runs out to the horizon itself, and back from it.
        float edge=length(vec2(spot.x,spot.y/.6))+1.6*cloud(spot*.35+time*.3),end=wide/max(1.-smoothstep(27.,480.,wide),.00001);
        if(edge>end)discard;
        // Bands of waves, wide near you and thin far out.
        float rows=32.*log(dist+1.),row=floor(rows),calm=smoothstep(330.,60.,dist);
        vec3 c=mix(deep*.86,deep*1.22,smoothstep(.35,.7,mix(.5,cloud(vec2(spot.y*.16+hash(row)*3.,spot.x*.4-time*.25)),calm)));
        c=mix(c,haze,max(.72*exp(-low*15.),.8*smoothstep(150.,2600.,dist)));
        // The road of light from the sun to you.
        vec2 s=normalize(sun.xz);float off=(f.x*s.y-f.y*s.x)/max(dot(f,s),.05);
        float dash=smoothstep(.36,.62,cloud(vec2(off*46.+hash(row)*40.,row*3.1+time*1.7)))*(.12+.88*sin(fract(rows)*3.1416));dash=mix(.5,dash,calm);
        float band=round*(.75+.5*exp(-low*9.))+.05*low,path=exp(-pow(off/band,2.))*step(0.,dot(f,s));
        vec3 gold=vec3(1.,.62,.2),hot=vec3(1.,.9,.6);
                // The name: what the sun leaves behind on the water. Worked out so that it reads straight from where you are.
        float shine=1.,letter=0.;vec3 word=c;float k=(${NAME[0].toFixed(1)}-cameraPosition.x)/ray.x;
        if(ink>.003&&k>0.){
          vec3 hit=cameraPosition+ray*k;vec2 p=vec2(${NAME[2].toFixed(1)}-hit.z,hit.y-${NAME[1].toFixed(1)})/${SIZE.toFixed(4)};
          p.x+=.006*sin(p.y*14.+time*2.)+.003*sin(p.y*37.-time*2.7);
          if(abs(p.x)<${X.toFixed(4)}&&abs(p.y)<${Y.toFixed(4)}){
            float near=.055*sqrt(-log(max(texture2D(tex,(p+vec2(${X.toFixed(4)},${Y.toFixed(4)}))/vec2(${(2 * X).toFixed(4)},${(2 * Y).toFixed(4)})).r,.0045)));
            shine=1.-.72*ink*(1.-smoothstep(.5,.66,abs(p.y)))*(1.-smoothstep(${(X - 0.32).toFixed(4)},${(X - 0.04).toFixed(4)},abs(p.x)));
            float on=ink*smoothstep(0.,.32,reveal-p.x),new_=exp(-pow((p.x-beat.x)/.42,2.))*beat.y;
            float line=1.-smoothstep(.05,.066,near),soft=exp(-near*near*150.)*(1.-smoothstep(.09,.124,near));
            float lines=.5+.5*sin(p.y*46.+2.*sin(p.x*4.+time*.6)+time*2.),spark=smoothstep(.55,.8,cloud(vec2(p.x*7.,p.y*30.+time*2.4)));
            letter=line*on;word=mix(vec3(1.,.7,.27),vec3(1.,.87,.5),lines);
            word+=vec3(1.,.95,.8)*(.45*spark+.35*new_);c+=on*gold*soft*(.34+.9*new_);
          }
        }
        c+=mix(gold,hot,.25)*path*glow*shine*(.2+1.35*dash);c=mix(c,word,letter);
        float foam=smoothstep(end-2.4,end,edge);c=mix(c,vec3(.93,.98,1.),foam*.85*step(wide,250.)*step(wall,.001));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    })))
    ocean.onBeforeRender = (_r, _s, camera) => { eye.setFromMatrixPosition(camera.matrixWorld); fit = Math.max(1, 1.38 / ((camera as T.PerspectiveCamera).aspect || 1.6)) ** 0.85 }

    // ---------- the sun ----------
    const face = { value: 0 }, lightness = { value: 0 }; show(root, new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { sun, round, face, power: lightness },
      vertexShader: `varying vec2 v;uniform vec3 sun;uniform float round;void main(){v=position.xy*3.4;vec3 d=normalize(sun),a=normalize(cross(d,vec3(0.,1.,0.))),b=cross(a,d);float r=round*${AWAY.toFixed(1)};gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+d*${AWAY.toFixed(1)}+(a*v.x+b*v.y)*r,1.);}`,
      fragmentShader: `varying vec2 v;uniform float face,power;
      float lid(vec2 p){return smoothstep(.055,.03,abs(length(p)-.17))*step(p.y,.02);}
      void main(){float r=length(v),disc=1.-smoothstep(.975,1.01,r),halo=exp(-max(r-1.,0.)*1.9)*(1.-smoothstep(2.4,3.4,r));
        vec3 c=mix(vec3(1.,.93,.6),vec3(1.,.66,.22),smoothstep(-.1,1.05,r*.75-v.y*.35));
        float shut=lid(v-vec2(-.36,.2))+lid(v-vec2(.36,.2))+smoothstep(.055,.03,abs(length(v-vec2(0.,-.1))-.2))*step(v.y,-.2);
        c=mix(c,vec3(.45,.13,.05),clamp(shut,0.,1.)*face);c+=vec3(.3,-.02,-.05)*face*(exp(-dot(v-vec2(-.6,-.12),v-vec2(-.6,-.12))*22.)+exp(-dot(v-vec2(.6,-.12),v-vec2(.6,-.12))*22.));
        gl_FragColor=vec4(mix(vec3(1.,.66,.3),c,disc),power*max(disc,halo*.42));
        #include <colorspace_fragment>
      }`,
    })), 1)
    /** Where the sun is, seen from the camera: how far to the right and how high, both as a slope. `r` is half its size. */
    const where = (t: number, r: number) => {
      const wide = Math.max(12, eye.x - NAME[0]), z = 1 / fit, at = (i: number) => (middles[i] * SIZE) / wide, touch = r * 0.92
      if (t < DOWN) return [-0.2 * z, lerp(0.27 * z + 0.02, touch, part(t, 1, DOWN) ** 1.5)]
      if (t < BOUNCE) return [lerp(-0.2, -0.165, part(t, DOWN, BOUNCE)) * z, touch + 0.085 * z * hop(t, DOWN, BOUNCE)]
      if (t < PEEP) return [lerp(-0.165, -0.104, ramp(t, BOUNCE, SHADE)) * z, touch + 0.012 * hop(t, BOUNCE, BOUNCE + 0.35)]
      if (t < PULL) return [lerp(-0.104, 0.064, ramp(t, PEEP, PEEP + 0.55)) * z, touch + 0.02 * hop(t, PEEP + 0.5, PEEP + 0.75)]
      if (t < SNAP) return [0.064 * z, lerp(touch, -r * 1.5, smooth(part(t, PULL, PULL + 0.95)) + 0.05 * Math.sin(t * 13) * hold(t, PULL, PULL + 0.2, PULL + 0.7, PULL + 0.95))]
      if (t < FIRST) { const k = part(t, SNAP, FIRST); return [lerp(0.064 * z, at(0), smooth(k)), lerp(-r * 1.5, touch, k) + 0.2 * z * hop(k, 0, 1)] }
      if (t < LAST) { const k = (t - FIRST) / BEAT, i = Math.min(6, Math.floor(k)); return [lerp(at(i), at(i + 1), k - i), touch + 0.05 * z * hop(k - i, 0, 1)] }
      if (t < REST) { const k = part(t, LAST, REST); return [lerp(at(7), 0, smooth(k)), lerp(touch, r * 0.66, k) + 0.07 * z * hop(k, 0, 1)] }
      return [0, r * (0.66 + 0.05 * Math.sin((t - REST) * 1.6)) - r * 0.25 * boing(t, ASLEEP, 9, 2.4)]
    }

    // ---------- a bed, a boat, a man ----------
    const boat = kit.live(root, ...BED); boat.userData.keep = true; const deck = kit.live(boat); hull(kit, deck, 2.1); kit.box(deck, '#fbf7ec', 1.15, 0.1, 0.36, -0.12, 0.17, 0); kit.ball(deck, '#ffffff', 0.17, -0.6, 0.31, 0, 0.07, 0.17); kit.box(deck, '#8a5a38', 0.05, 0.42, 0.44, -0.8, 0.12, 0); for (const z of [-0.2, 0.2]) kit.ball(deck, '#e2b04a', 0.035, -0.8, 0.57, z)
    const sail = squareSail(kit, deck, 1.3, 1.42, 0.42); sail.g.position.x = 0.62
    const quilt = kit.live(deck, 0.13, 0.27, 0), PATCH = ['#c8553d', '#f0c96a', '#4f8fb5', '#f4efe2', '#6fa66a']; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) kit.box(quilt, PATCH[(i * 2 + j) % 5], 0.158, 0.09, 0.128, -0.32 + i * 0.16, 0, -0.128 + j * 0.128)
    const waist = kit.live(deck, -0.3, 0.3, 0), man = kit.person(waist, 0, -0.17, 0, { coat: '#f7f2e6', trousers: '#f7f2e6', hair: '#c98a4a', size: 1.05, turn: Math.PI / 2 }); for (const [y, r] of [[0.15, 0.109], [0.21, 0.106], [0.27, 0.092], [0.325, 0.072]]) kit.disk(man.g, '#3f78b5', r, 0.022, 0, y, 0, r * 0.97, 14); for (const a of [man.armL, man.armR]) for (const y of [-0.06, -0.12]) kit.disk(a, '#3f78b5', 0.035, 0.02, 0, y, 0, 0.035, 8); kit.ball(man.head, '#c98a4a', 0.05, 0, 0.02, 0.06, 0.028, 0.035)
    const nightcap = (p: T.Object3D) => { const g = kit.live(p); kit.lathe(g, '#d8432f', [[0.093, 0], [0.09, 0.05], [0.07, 0.12], [0.04, 0.18]], 0, 0, 0, 14); kit.tube(g, '#d8432f', [[0, 0.16, 0], [0.04, 0.23, 0], [0.12, 0.23, 0], [0.17, 0.14, 0]], 0.034); kit.ball(g, '#ffffff', 0.045, 0.18, 0.11, 0); kit.disk(g, '#ffffff', 0.102, 0.035, 0, -0.01, 0, 0.1, 14); return g }
    const cap = nightcap(man.head), flying = nightcap(root); cap.position.set(0, 0.1, -0.02); cap.rotation.z = 0.15; flying.userData.keep = true
    const snore = [0, 1, 2].map(() => { const s = kit.live(boat); s.userData.keep = true; kit.ball(s, '#ffffff', 0.07); return s })
    // The rope is thicker where it is far away, so that you can see it all the way to the sun.
    const LINKS = 26, rope = show(root, new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0), new T.MeshBasicMaterial({ color: '#8a5a2c' }), LINKS)), noose = show(root, new T.Mesh(new T.TorusGeometry(1, 0.045, 6, 40), new T.MeshBasicMaterial({ color: '#8a5a2c' }))), m4 = new T.Matrix4(), turn = new T.Quaternion(), up = V(0, 1, 0), a = V(0, 0, 0), b = V(0, 0, 0), hand = V(0, 0, 0), goal = V(0, 0, 0), dir = V(0, 0, 0)

    const TUNE = [67, 71, 74, 76, 79, 78, 74, 71], BASS = [43, 47, 50, 48, 55, 50, 47, 43]
    const cues: Cue[] = [
      [0.2, () => sound.hiss({ from: 250, to: 1100, dur: 2.2, vol: 0.2 })], [1.7, () => sound.tune('79:1 76:.5 74:1.5 71:1 67:1.5', { bpm: 118, voice: 'glass', vol: 0.09 })], [2.6, () => sound.glide(330, 170, { dur: 0.9, type: 'triangle', vol: 0.09 })],
      [DOWN, () => { sound.glide(140, 520, { dur: 0.45, type: 'triangle', vol: 0.16 }); sound.note(43, { voice: 'wood', vol: 0.25 }) }], [BOUNCE, () => { sound.note(47, { voice: 'wood', vol: 0.2 }); sound.glide(240, 330, { dur: 0.18, type: 'sawtooth', vol: 0.05 }) }],
      [SHADE, () => { sound.hiss({ from: 500, to: 1500, dur: 0.5, vol: 0.15 }); sound.note(55, { voice: 'wood', vol: 0.15 }) }], [PEEP, () => sound.tune('74:.5 76:.5 79', { bpm: 230, voice: 'glass', vol: 0.11 })], [PEEP + 0.62, () => sound.glide(300, 210, { dur: 0.3, type: 'sawtooth', vol: 0.05 })],
      [THROW, () => sound.glide(300, 1100, { dur: 0.42, vol: 0.1 })], [PULL, () => { sound.glide(420, 90, { dur: 1, type: 'triangle', vol: 0.15 }); for (let i = 0; i < 5; i++) sound.note(50 - i * 2, { voice: 'wood', dur: 0.08, vol: 0.14, delay: i * 0.19 }) }], [PULL + 1.05, () => sound.tune('67:1 62:1', { bpm: 130, voice: 'organ', vol: 0.05 })],
      [SNAP, () => { sound.glide(110, 1400, { dur: 0.75, type: 'triangle', vol: 0.17 }); sound.hiss({ from: 400, to: 2600, dur: 0.6, vol: 0.18 }); sparks.burst(V(BED[0], 1.4, BED[2] - 1.4), { n: 30, colors: ['#ffffff', '#ffe2a0'], up: 3, speed: 2.2 }) }],
      ...TUNE.map((n, i): Cue => [FIRST + i * BEAT, () => { sound.note(n, { voice: 'bell', dur: 1.5, vol: 0.13 }); sound.note(n - 12, { voice: 'brass', dur: 0.45, vol: 0.05 }); sound.note(BASS[i], { voice: 'wood', dur: 0.2, vol: 0.2 }) }]),
      [REST, () => { for (const [i, n] of [55, 62, 67, 71, 74, 79].entries()) sound.note(n, { voice: i < 3 ? 'organ' : 'bell', dur: 2.6, vol: 0.07, delay: i * 0.05 }) }], [CAP, () => sound.glide(260, 760, { dur: 0.7, vol: 0.09 })], [ASLEEP, () => { sound.note(43, { voice: 'wood', vol: 0.2 }); sound.tune('83:.5 86:.5 91:1.5', { bpm: 210, voice: 'glass', vol: 0.1 }) }], [ASLEEP + 0.35, () => perform()], [ASLEEP + 0.7, () => sound.complete()], [DRAIN, () => sound.hiss({ from: 900, to: 250, dur: 1.8, vol: 0.14 })],
    ]
    const at = [BED[0], 2.7, BED[2] - 0.4] as [number, number, number], over = [NAME[0], 6, NAME[2]] as [number, number, number]
    const dark = (t: number) => hold(t, PULL + 0.35, PULL + 0.95, SNAP, SNAP + 0.45)

    return {
      seconds: END, cues,
      shots: [{ at: 0, pitch: 42, near: 0.9 }, { at: 2.7, turn: 90, pitch: 2.4, near: 0.3, target: at }, { at: SNAP - 0.15, turn: 90, pitch: 2.4, near: 0.3, target: at }, { at: FIRST + 0.1, turn: 90, pitch: 6.4, near: 0.55, target: over }, { at: DRAIN - 0.2, turn: 90, pitch: 6.4, near: 0.55, target: over }, { at: END - 0.4, turn: 0, pitch: 42, near: 0.86 }],
      light(t) { const d = dark(t), much = ramp(t, 0.3, 2.2) * (1 - ramp(t, DRAIN, END - 0.4)); return { night: 0.62 * d, sky: d > 0.5 ? ['#39407c', '#c98a9a'] : ['#7f8fd0', '#ffc48c'], sun: '#ffbd80', much, dim: 1 - 0.35 * d } },
      play(t) {
        const r = 0.049 / fit ** 0.9, [right, high] = where(t, r), d = dark(t), here = ramp(t, 0.4, 2) * (1 - ramp(t, DRAIN, DRAIN + 1.2)); round.value = r; sun.value.set(-1, high, -right); u.time.value = t; lightness.value = here
        // The water runs over the edge of the model and out to the horizon, and in the end it runs back.
        u.wide.value = t < DRAIN ? 27 + 460 * part(t, 0.15, 2.1) ** 2.6 : 27 + 460 * (1 - part(t, DRAIN + 0.1, DRAIN + 1.7)) ** 2.6; ocean.visible = t > 0.1 && t < DRAIN + 1.75
        u.glow.value = here * smooth(part(high, -r * 1.1, r * 0.6)); u.haze.value.set('#f3bd97').lerp(goalTone.set('#b98aa6'), d); u.deep.value.set('#2b7299').lerp(goalTone.set('#3a5f93'), 0.55 * here).lerp(goalTone.set('#232f5e'), 0.75 * d)
        // One letter for every bounce.
        const wide = Math.max(12, eye.x - NAME[0]), i = Math.min(7, Math.floor((t - FIRST) / BEAT)); u.reveal.value = t < FIRST ? -9 : t < LAST + 0.02 ? Math.max((right * wide) / SIZE + 0.42, i >= 0 ? middles[i] + 0.5 * ramp(t, FIRST + i * BEAT, FIRST + i * BEAT + 0.16) : -9) : 9
        u.ink.value = ramp(t, FIRST - 0.02, FIRST + 0.1) * (1 - ramp(t, DRAIN - 0.5, DRAIN + 0.35)); u.beat.value.set(i >= 0 ? middles[i] : 0, i >= 0 ? Math.exp(-(t - FIRST - i * BEAT) * 3.4) : 0)

        // ---------- the man ----------
        const inn = pop(part(t, 1.0, 1.7)) * (1 - ramp(t, DRAIN + 0.2, DRAIN + 0.9)); boat.visible = inn > 0.01; boat.scale.setScalar(Math.max(0.01, inn * BIG)); const tug = hold(t, PULL, PULL + 0.2, PULL + 0.9, PULL + 1), kick = boing(t, SNAP, 7, 1.5)
        boat.position.y = SEA + 0.07 * Math.sin(t * 1.5) + 0.5 * hop(t, SNAP, SNAP + 0.6); boat.rotation.set(0.03 * Math.sin(t * 1.2) - 0.1 * tug + 0.2 * kick, -Math.PI / 2, 0.025 * Math.sin(t * 1.7) + 0.12 * kick, 'YXZ')
        const lie = hold(t, 3.0, 3.5, DOWN + 0.05, DOWN + 0.35) + hold(t, SHADE + 0.4, SHADE + 0.8, PEEP + 0.45, PEEP + 0.7) + hold(t, PULL + 1.15, PULL + 1.45, SNAP, SNAP + 0.15) + ramp(t, ASLEEP + 0.5, ASLEEP + 1.1); waist.rotation.z = 1.32 * Math.min(1, lie) + 0.12 * Math.sin(t * 24) * hold(t, SNAP, SNAP + 0.1, SNAP + 0.4, SNAP + 0.7); waist.position.y = 0.3 + 0.35 * hop(t, SNAP, SNAP + 0.6); quilt.position.y = 0.27 + 0.02 * Math.sin(t * 2.6) * lie + 0.3 * hop(t, SNAP + 0.05, SNAP + 0.7); quilt.rotation.z = 0.5 * hop(t, SNAP + 0.05, SNAP + 0.7)
        const yawn = hold(t, 2.3, 2.6, 2.9, 3.2), huff = hold(t, BOUNCE - 0.2, BOUNCE, SHADE - 0.1, SHADE) + hold(t, PEEP + 0.65, PEEP + 0.8, THROW - 0.1, THROW), aim = hold(t, THROW - 0.15, THROW, PULL + 0.9, PULL + 1.05), haul = Math.sin(t * 16) * tug, glad = hold(t, PULL + 1.0, PULL + 1.1, PULL + 1.2, PULL + 1.35), rock = hold(t, FIRST, FIRST + 0.4, REST, REST + 0.2), toss = hold(t, CAP - 0.3, CAP - 0.05, CAP + 0.1, CAP + 0.4)
        man.armR.rotation.x = -2.9 * yawn - 1.6 * aim + 0.4 * haul - 2.6 * toss * (t < CAP ? 1.15 : 0.6) - 1.4 * huff - 1.2 * hold(t, SHADE - 0.1, SHADE + 0.05, SHADE + 0.3, SHADE + 0.45) + 0.5 * Math.sin(t * 16) * glad - glad; man.armL.rotation.x = -2.9 * yawn - 1.6 * tug - 0.4 * haul - 1.4 * huff + 0.5 * Math.cos(t * 16) * glad - glad - 1.6 * rock
        man.head.rotation.set(-0.35 * yawn - 0.2 * rock, (lie > 0.5 ? 0 : 0.95 * (hold(t, BOUNCE - 0.1, BOUNCE + 0.1, SHADE - 0.1, SHADE) + hold(t, PEEP + 0.7, PEEP + 0.85, THROW - 0.15, THROW) + glad)) + 0.35 * Math.sin((t - FIRST) * (Math.PI / BEAT)) * rock, 0)
        sail.g.rotation.y = lerp(-0.35, -1.35, hold(t, SHADE - 0.15, SHADE + 0.25, PULL + 0.4, SNAP + 0.4)) + 0.3 * kick; sail.fill(0.8 + 0.2 * Math.sin(t * 1.7) + 0.5 * kick)
        const zz = hold(t, PULL + 1.3, PULL + 1.45, SNAP - 0.1, SNAP) + hold(t, ASLEEP + 0.9, ASLEEP + 1.2, DRAIN, DRAIN + 0.4); snore.forEach((s, j) => { const k = (t * 0.9 + j / 3) % 1; s.visible = zz > 0.02; s.scale.setScalar(Math.max(0.01, zz * (0.4 + 0.8 * k) * Math.sin(k * Math.PI))); s.position.set(-0.75 - 0.2 * k, 0.55 + 0.75 * k, 0.1) })

        // ---------- the rope, and the cap ----------
        dir.copy(sun.value).normalize(); goal.copy(eye).addScaledVector(dir, AWAY - 2); hand.set(-0.08, lerp(0.5, 0.32, hold(t, PULL + 0.95, PULL + 1.15, CAP - 1, CAP - 0.6)), 0.1); deck.updateWorldMatrix(true, false); deck.localToWorld(hand); root.worldToLocal(hand)
        const out = part(t, THROW, PULL - 0.05), roped = t > THROW && t < SNAP + 0.75, slack = part(t, SNAP + 0.05, SNAP + 0.75); rope.visible = noose.visible = roped
        if (roped) {
          const spot = (k: number, v: T.Vector3) => { const e = k * smooth(out), q = Math.max(slack, e), far = q ** 4; v.lerpVectors(hand, goal, far); const s = v.distanceTo(eye); v.y += s * (0.05 * Math.sin(q * Math.PI) * (1 - 1.6 * tug) * (1 - ramp(t, PULL, PULL + 0.2)) + 0.012 * Math.sin(q * 22 - t * 14) * (1 - out)); return s }
          for (let j = 0; j < LINKS; j++) { const s = spot(j / LINKS, a); spot((j + 1) / LINKS, b); const long = Math.max(0.001, b.distanceTo(a)); turn.setFromUnitVectors(up, dir.subVectors(b, a).divideScalar(long)); const w = 0.0024 * s; m4.compose(a, turn, tip.set(w, long, w)); rope.setMatrixAt(j, m4) } rope.instanceMatrix.needsUpdate = true
          const s = spot(1, b), grip = ramp(t, PULL - 0.15, PULL + 0.05); noose.position.copy(b); noose.lookAt(eye); noose.rotateX(1.15 * (1 - grip) + 0.9 * grip); noose.scale.setScalar(Math.max(0.01, s * r * lerp(1.5, 1.06, grip) * Math.max(0.05, smooth(out)))) } else noose.scale.setScalar(0.01)
        const thrown = t > CAP && t < DRAIN + 1.2, fly = smooth(part(t, CAP, ASLEEP)); cap.visible = t < CAP || t > END - 0.2; flying.visible = thrown; face.value = ramp(t, ASLEEP - 0.05, ASLEEP + 0.25)
        if (thrown) { dir.copy(sun.value).normalize(); goal.copy(eye).addScaledVector(dir, AWAY - 6); goal.y += AWAY * r * 0.86; goal.z += AWAY * r * 0.1; const far = fly ** 3; flying.position.lerpVectors(hand, goal, far); flying.position.y += flying.position.distanceTo(eye) * 0.09 * hop(fly, 0, 1); const s = flying.position.distanceTo(eye); flying.scale.setScalar(Math.max(0.01, lerp(3, (AWAY * r * 0.62) / 0.095, far) * lerp(1, 0.01, ramp(t, DRAIN + 0.3, DRAIN + 1.1)))); void s; flying.rotation.set(0, Math.PI / 2, -9 * (1 - fly) + 0.12) }
      },
    }
  },
})
const goalTone = new T.Color(), tip = new T.Vector3()
