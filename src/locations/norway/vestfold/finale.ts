import * as T from 'three'
import { boing, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { longship } from './parts'

const CURL = 0.165, TURNS = 1.3
/** The end of a Viking ship: from a point on the line, inwards and round. `dir` 1 turns to the left. In the order from the eye outwards. */
const eye = (x: number, y: number, way: number, dir: 1 | -1) => {
  const cx = x - Math.sin(way) * CURL * dir, cy = y + Math.cos(way) * CURL * dir, a0 = way - (dir * Math.PI) / 2
  return Array.from({ length: 40 }, (_, i) => { const k = 1 - i / 39, r = CURL * (1 - 0.66 * k); return new T.Vector2(cx + Math.cos(a0 + dir * k * TURNS * 2 * Math.PI) * r, cy + Math.sin(a0 + dir * k * TURNS * 2 * Math.PI) * r) })
}
const joined = (...paths: T.Path[]) => { const p = new T.Path(); paths.forEach((q) => q.curves.forEach((c) => p.curves.push(c))); return p }
/** Letters for a woodcarver. The V is a ship seen from its side: a stem with a curl at each end. */
const CARVED: Record<string, [wide: number, draw: Pen]> = {
  V: [1.02, () => {
    const lean = Math.atan2(0.9, -0.42), left = eye(0.09, 0.9, lean, -1), right = eye(0.93, 0.9, Math.PI - lean, 1).reverse()
    return [joined(new T.Path().setFromPoints(left) as T.Path, bends(0.1, [0.09, 0.9], [0.51, -0.06], [0.93, 0.9]), new T.Path().setFromPoints(right) as T.Path)]
  }],
  E: [0.55, (p) => [bends(0.12, [0.55, 1], [0, 1], [0, 0], [0.55, 0]), p([0.13, 0.52], [0.46, 0.52])]],
  S: [0.6, (p) => [arc(arc(p(), 0.3, 0.765, 0.28, 0.235, 35, 270), 0.3, 0.265, 0.3, 0.265, 90, -155)]],
  T: [0.66, (p) => [p([0, 1], [0.66, 1]), p([0.33, 0.87], [0.33, 0])]],
  F: [0.53, (p) => [bends(0.12, [0.53, 1], [0, 1], [0, 0]), p([0.13, 0.52], [0.44, 0.52])]],
  O: [0.76, (p) => [arc(p(), 0.38, 0.5, 0.38, 0.5, 90, -270)]],
  L: [0.52, () => [bends(0.12, [0, 1], [0, 0], [0.52, 0])]],
  D: [0.68, () => { const p = bends(0.12, [0, 0.5], [0, 1], [0.24, 1]); arc(p, 0.24, 0.5, 0.44, 0.5, 90, -90); bends(0.12, [0.24, 0], [0, 0], [0, 0.5]).curves.forEach((c) => p.curves.push(c)); return [p] }],
}
const WIDE = 0.088, SPREAD = 2.6 // half a carved line, in letters, and how far its light reaches

export default defineFinale({
  text: 'Whoever carved the Oseberg ship could not leave a plank alone: both ends are covered with animals that twist and grip each other all the way up. The real ship left its mound in over 2,000 pieces. We thought it deserved a better exit.',
  source: 'https://no.wikipedia.org/wiki/Osebergskipet',

  // A farmer digs a little too deep. The ship under his feet sets sail with him on board, and the carving on its stem goes on until it has written the whole name.
  show({ kit, root, sound, sparks, sky, facing, reach, target, perform }) {
    const OPEN = 2.35, SAIL = 5.8, DONE = 12.7, PULL = 15, HOME = 16.1, DIVE = 17.4, SHUT = 17.9, END = 19.8, V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    const name = spell('VESTFOLD', { sky, facing, reach }, CARVED), sheet = kit.live(root), M = V(8.35, 0.27, -6)

    // ---------- the mound ----------
    const mound = kit.live(root, M.x, M.y, M.z), R = 0.62, HIGH = 0.46, gold = kit.lit('#ffc84a')
    const inner: T.Object3D[] = [] // the brown insides, hidden while the mound is shut
    const lids = [0, 1].map((i) => {
      const hinge = kit.live(mound, 0, 0, 0), cap = kit.group(hinge); hinge.rotation.y = 0.5 + i * Math.PI; const g = kit.live(hinge, -R, 0, 0); cap.position.x = R; g.add(cap)
      kit.mesh(cap, new T.LatheGeometry([[R, 0], [R * 0.9, HIGH * 0.36], [R * 0.62, HIGH * 0.8], [R * 0.28, HIGH], [0.0001, HIGH]].map(([a, b]) => new T.Vector2(a, b)), 14, Math.PI, Math.PI), '#7fae55')
      const face = kit.live(cap); inner.push(face); kit.cut(face, '#6a4a34', [[-R, 0], [R, 0], [R * 0.9, HIGH * 0.36], [R * 0.62, HIGH * 0.8], [R * 0.28, HIGH], [-R * 0.28, HIGH], [-R * 0.62, HIGH * 0.8], [-R * 0.9, HIGH * 0.36]], 0.02, -0.014, -0.004).rotation.y = Math.PI / 2
      return g
    })
    const pit = kit.live(mound); kit.disk(pit, '#4b3426', R * 0.94, 0.02); kit.disk(pit, gold, R * 0.6, 0.026); kit.halo(pit, '#ffc04a', 3.4, 0, 0.3, 0, { always: true, strength: 0.8 })
    const spiral = (p: T.Object3D, r: number, thick: number, tail = true) => { const v = Array.from({ length: 34 }, (_, i) => { const k = i / 33, a = -Math.PI / 2 + k * TURNS * 2 * Math.PI, q = r * (1 - 0.7 * k); return V(Math.cos(a) * q, r + Math.sin(a) * q, 0) }); if (tail) v.unshift(V(-r * 1.4, -r * 0.35, 0), V(-r * 0.7, -r * 0.1, 0)); return kit.mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(v), 60, thick, 7), gold) }
    const left = kit.live(mound, 0.12, HIGH - 0.03, 0.02); spiral(left, 0.13, 0.03); kit.rod(left, gold, [-0.17, -0.2, 0], [-0.15, 0, 0], 0.03)

    // ---------- the ship and the farmer ----------
    const ship = longship(kit, root, { wood: '#6b4227', light: '#a8713f' })
    for (const s of [-1, 1]) { const c = kit.live(ship, s * 0.965, 0.6, 0); c.rotation.y = s > 0 ? Math.PI : 0; const g = spiral(c, 0.17, 0.026, false); g.position.set(-0.03, 0.03, 0) } // both ends in gold
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = -0.8 + i * 0.2; kit.ball(ship, gold, 0.018, x, 0.2 + 0.5 * Math.abs(x) ** 6, s * 0.235 * (1 - Math.abs(x) ** 2.6)) }
    const oars = [-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => { const g = kit.live(ship, -0.42 + i * 0.2, 0.2, s * 0.2); kit.rod(g, '#d2a468', [0, 0, 0], [0, -0.18, s * 0.5], 0.012); kit.box(g, '#d2a468', 0.05, 0.12, 0.015, 0, -0.28, s * 0.5); return { g, s } }))
    const man = kit.person(root, 0, 0, 0, { coat: '#3f64a8', trousers: '#5a4632', hair: '#a5532f', hat: '', size: 1 }), spade = kit.live(man.armR, 0.03, -0.14, 0.05)
    kit.disk(man.head, '#d9bd7a', 0.15, 0.018, 0, 0.115, 0, 0.15, 14); kit.disk(man.head, '#d9bd7a', 0.085, 0.07, 0, 0.12, 0, 0.07, 12); kit.ball(man.head, '#a5532f', 0.05, 0, 0.02, 0.06, 0.045) // a straw hat and a beard
    kit.rod(spade, '#b98a52', [0, 0.18, 0], [0, -0.3, 0], 0.014); kit.box(spade, '#8d98a0', 0.12, 0.15, 0.015, 0, -0.44, 0)

    // ---------- the carving ----------
    // One tip of gold writes everything, at one steady speed, and flies in a curve from the end of a stroke to the start of the next.
    interface Leg { i: number; from: number; long: number; at(k: number, out: T.Vector3): T.Vector3 }
    const paper = (i: number, k: number, out: T.Vector3) => { const p = name.strokes[i].at(k); return out.set(p.x, p.y, 0.02) }, legs: Leg[] = []
    let sum = 0
    name.strokes.forEach((s, i) => {
      if (i) {
        const a = paper(i - 1, 1, V(0, 0, 0)), b = paper(i, 0, V(0, 0, 0)), u = name.strokes[i - 1].way(1), w = s.way(0), r = Math.min(0.55, 0.2 + a.distanceTo(b) * 0.4), c = new T.CubicBezierCurve3(a, V(a.x + u.x * r, a.y + u.y * r, 0.25), V(b.x - w.x * r, b.y - w.y * r, 0.25), b), long = c.getLength() * 0.6
        legs.push({ i: -1, from: sum, long, at: (k, o) => c.getPointAt(k, o) }); sum += long
      }
      legs.push({ i, from: sum, long: s.long, at: (k, o) => paper(i, k, o) }); sum += s.long
    })
    const tipAt = (d: number, o: T.Vector3) => { const x = Math.min(sum, Math.max(0, d)), l = legs[Math.max(0, legs.findLastIndex((q) => q.from <= x))]; return l.at(Math.min(1, (x - l.from) / l.long), o) }, when = (d: number) => SAIL + (d / sum) * (DONE - SAIL)
    const pos: number[] = [], us: number[] = [], ss: number[] = [], ls: number[] = [], births: number[] = [], thin: number[] = [], faces: number[] = []
    legs.forEach(({ i, from, long }) => {
      if (i < 0) return
      const s = name.strokes[i], round = s.at(0).distanceTo(s.at(1)) < 0.01, cap = WIDE * SPREAD, steps = Math.ceil((long + 2 * cap) / 0.008), first = us.length
      for (let j = 0; j <= steps; j++) {
        const d = -cap + (j / steps) * (long + 2 * cap), k = Math.min(1, Math.max(0, d / long)), p = s.at(k), w = s.way(k), over = d - k * long, slim = i ? 1 : lerp(0.36, 1, Math.min(smooth(part(k * long, 0, 1)), smooth(part((1 - k) * long, 0, 1)))) // towards the eyes of the curls it gets thin
        for (const side of [-1, 1]) { pos.push(p.x + w.x * over - w.y * cap * slim * side, p.y + w.y * over + w.x * cap * slim * side, 0); us.push(SPREAD * side); ss.push(d); ls.push(round ? -long : long); births.push(when(from + k * long)); thin.push(slim) }
        if (j < steps) { const q = first + j * 2; faces.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
      }
    })
    const strip = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(faces); for (const [k, v] of [['u', us], ['s', ss], ['len', ls], ['born', births], ['thin', thin]] as const) strip.setAttribute(k, new T.Float32BufferAttribute(v, 1))
    const clock = { t: { value: 0 }, off: { value: 0 } }, W = WIDE.toFixed(3)
    // Three layers: the glow, the dark wood, and the gold in it: a rail on each side and two bands that go over and under each other.
    const LAYERS = [
      `float on=exp(-d*d*.62)*.5;gl_FragColor=vec4(vec3(1.,.55,.12)*(1.+.9*hot),on*live);`,
      `float on=1.-smoothstep(1.42-soft,1.42+soft,d);gl_FragColor=vec4(mix(vec3(.15,.07,.05),vec3(.3,.15,.07),.5+.5*sin(a*7.+b*9.)),on*live);`,
      `float turns=max(1.,floor(l/${(WIDE * 4.6).toFixed(3)}+.5)),w=b/l*turns*6.2832,y=.47*sin(w),slope=.47*cos(w)*turns*6.2832/l*${W}*c2,n=sqrt(1.+slope*slope);
       float one=abs(a-y)/n,two=abs(a+y)/n,up=step(0.,cos(w)),top=mix(two,one,up),low=mix(one,two,up),half_=.25;
       vec3 deep=vec3(.55,.27,.05),mid=vec3(1.,.7,.2),pale=vec3(1.,.95,.68);float g=soft*.9;
       float lo=1.-smoothstep(half_-g,half_+g*.4,low),hi=1.-smoothstep(half_-g,half_+g*.4,top),gap=1.-smoothstep(half_+.1-g,half_+.1+g,top);
       vec3 c=vec3(.2,.09,.04);c=mix(c,mix(pale*.82,deep,smoothstep(0.,half_,low)),lo);c=mix(c,vec3(.16,.07,.03),gap);c=mix(c,mix(pale,mid*.86,smoothstep(0.,half_,top)),hi);
       if(past>0.)c=vec3(.2,.09,.04);float knob=length(vec2(a,l<0.?9.:max(past,min(b,len-b)/${W}*c2)));c=mix(c,vec3(.16,.07,.03),1.-smoothstep(.5-g,.5+g,knob));c=mix(c,mix(pale,mid*.86,smoothstep(0.,.42,length(vec2(knob,.1)))),1.-smoothstep(.4-g,.4+g,knob)); float rail=smoothstep(.86-g,.86+g*.3,d);c=mix(c,mix(mid,pale,1.-smoothstep(0.,.13,abs(d-1.02))),rail);
       float sweep=exp(-pow((x-(t-${DONE.toFixed(1)})*7.+${(name.wide / 2 + 0.6).toFixed(2)})*2.4,2.));
       c+=vec3(1.,.75,.35)*(hot*.9+sweep*.75);float on=1.-smoothstep(1.2-soft,1.2+soft*.4,d);gl_FragColor=vec4(c,on*live);`,
    ]
    LAYERS.forEach((body, i) => {
      const m = show(sheet, new T.Mesh(strip, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: i ? T.NormalBlending : T.AdditiveBlending, uniforms: clock, vertexShader: 'attribute float u,s,len,born,thin;varying float a,b,e,l,x,c2;void main(){a=u;b=s;e=born;l=len;c2=1./thin;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,e,l,x,c2;uniform float t,off;
        void main(){float len=abs(l),past=l<0.?0.:max(max(-b,b-l),0.)/${W}*c2;if(l<0.&&(b<0.||b>len))discard;float d=length(vec2(a,past)),soft=max(fwidth(a)*1.1,.001),age=t-e,live=smoothstep(0.,.02,age)*step(off,e),hot=exp(-max(age,0.)*2.4);if(live<.01)discard;
          ${body.replaceAll('b/l', 'b/len').replaceAll('(l/', '(len/').replaceAll('6.2832/l*', '6.2832/len*')}}` })), i + 1)
      m.position.z = -0.03 + i * 0.006
    })
    const tip = kit.live(root), curl = kit.live(tip); spiral(curl, 0.1, 0.022).position.y = -0.1; kit.halo(tip, '#ffb63e', 0.75, 0, 0, 0.02, { always: true, strength: 0.7 })

    const course = new T.CatmullRomCurve3([V(8.35, -0.75, -6), V(8.5, 0.7, -5.7), V(9.2, 3, -4.6), V(11, 4.6, 0), V(9.6, 4.4, 6.6), V(3.6, 4.6, 11.4), V(-4.4, 5.2, 11)], false, 'centripetal')
    const m4 = new T.Matrix4(), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), q = new T.Quaternion(), qa = new T.Quaternion(), qb = new T.Quaternion(), UP = V(0, 1, 0)
    const aim = (o: T.Quaternion, way: T.Vector3) => { const x = way.clone().normalize(); if (Math.abs(x.y) > 0.97) x.set(0.24, x.y, 0.1).normalize(); const z = x.clone().cross(UP).normalize(); return o.setFromRotationMatrix(m4.makeBasis(x, z.clone().cross(x), z)) }
    /** Under the name, on a sea that is not there. */
    const parade = (t: number, o: T.Vector3) => { const k = smooth(part(t, SAIL, DONE + 0.6)); return sheet.localToWorld(o.set(lerp(-name.wide / 2 + 0.2, name.wide / 2 - 0.55, k), -1.3 + 0.035 * Math.sin(t * 2.2), 0.4)) }
    const earth = (n: number, up = 1) => sparks.burst([M.x, M.y + 0.4, M.z], { n, colors: ['#6a4a34', '#7fae55', '#8a6248'], up: 2.4 * up, speed: 1.5 * up, gravity: 5, size: 0.08, spread: 0.4 }), glitter = (at: T.Vector3, n: number, k = 1) => sparks.burst(at, { n, colors: ['#ffd76a', '#fff3c4', '#ff9f3a'], up: 1.2 * k, speed: 1.3 * k, gravity: 1.4 * k, size: 0.05 * k, life: 1 })
    const digs = [0.5, 1.15, 1.8], B = (DONE - SAIL) / 16, song = '62:1 69:1 67:.5 65:.5 64:1 65:.5 67:.5 69:1 72:1 69:1 74:1 72:.5 69:.5 67:.5 65:.5 64:1 65:.5 64:.5 62:.5 64:.5 65:1 69:1', horn = (ks: number[], dur: number, vol: number) => ks.forEach((k) => sound.note(k, { voice: 'brass', dur, vol }))
    const stamps = [SHUT + 0.75, SHUT + 1.35]
    return {
      seconds: END,
      cues: [
        ...digs.map((s, i): Cue => [s, () => { if (i < 2) { sound.hiss({ from: 700, to: 260, dur: 0.16, vol: 0.2 }); sound.note(40, { voice: 'wood', dur: 0.1, vol: 0.14 }) } else { sound.note(86, { voice: 'glass', dur: 0.9, vol: 0.14 }); sound.note(45, { voice: 'wood', dur: 0.3, vol: 0.28 }) } earth(i < 2 ? 7 : 4, 0.6) }]),
        [OPEN - 0.2, () => { sound.glide(38, 75, { dur: 1.2, type: 'sawtooth', vol: 0.12 }); sound.hiss({ from: 130, to: 420, dur: 1.2, vol: 0.26 }) }], [OPEN + 0.25, () => { earth(50); glitter(M.clone().setY(0.7), 40, 1.4) }],
        // A horn that has waited for eleven hundred years.
        [OPEN + 0.5, () => horn([38, 50], 1.1, 0.07)], [OPEN + 1.6, () => horn([45, 57], 0.7, 0.07)], [OPEN + 2.3, () => horn([50, 57, 62], 1.3, 0.055)], [OPEN + 1, () => sound.hiss({ from: 400, to: 1400, dur: 2.6, vol: 0.09 })],
        [SAIL, () => sound.tune(song, { bpm: 60 / B, voice: 'bell', vol: 0.12 })], [SAIL, () => sound.tune(song.replace(/(\d+)(?=:)/g, (n) => `${+n - 12}`), { bpm: 60 / B, voice: 'wood', vol: 0.07 })],
        ...Array.from({ length: 16 }, (_, i): Cue => [SAIL + i * B, () => { sound.note(i % 2 ? 45 : 38, { voice: 'wood', dur: 0.22, vol: 0.2 }); sound.hiss({ from: 500, to: 900, dur: B * 0.7, vol: 0.035 }); if (i % 4 === 0) for (const k of [[38, 50, 57], [41, 48, 57], [43, 50, 58], [45, 52, 57]][i / 4]) sound.note(k, { voice: 'organ', dur: B * 4, vol: 0.035 }) }]),
        ...Array.from({ length: 24 }, (_, i): Cue => [SAIL + 0.2 + i * 0.29, () => glitter(tip.position.clone(), 5, 1.6)]),
        [DONE, () => { perform(); [38, 50, 57, 62, 66, 69].forEach((k) => sound.note(k, { voice: 'organ', dur: 2.6, vol: 0.05 })); horn([62, 66, 69, 74], 1.6, 0.035); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 210, voice: 'glass', vol: 0.09 }) }],
        [PULL, () => sound.glide(1100, 160, { dur: HOME - PULL + 0.1, vol: 0.06, type: 'triangle' })], [HOME, () => sound.hiss({ from: 1300, to: 300, dur: 1.3, vol: 0.12 })],
        [DIVE, () => { earth(50, 0.9); sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.3 }); sound.hiss({ from: 400, to: 90, dur: 0.5, vol: 0.28 }) }], [SHUT, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 }); earth(18, 0.6) }],
        // One curl still sticks out. He has seen nothing, and neither have you.
        [stamps[0], () => { sound.note(50, { voice: 'wood', dur: 0.12, vol: 0.2 }) }], [stamps[0] + 0.25, () => sound.glide(300, 720, { dur: 0.16, vol: 0.09 })], [stamps[1], () => { sound.note(45, { voice: 'wood', dur: 0.2, vol: 0.26 }); sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.26 }); earth(6, 0.5) }], [stamps[1] + 0.35, () => sound.tune('74:.5 69:.5 62:1', { bpm: 260, voice: 'glass', vol: 0.09 })],
      ],
      shots: [{ at: 0, turn: 26, pitch: 22, near: 0.085, target: [M.x, 0.75, M.z] }, { at: OPEN, turn: 22, pitch: 22, near: 0.1, target: [M.x, 0.8, M.z] }, { at: OPEN + 1.1, turn: 16, pitch: 16, near: 0.3, target: [M.x, 1.8, M.z] }, { at: SAIL - 0.3, turn: 0, pitch: 9, near: 1.02 }, { at: PULL, turn: -4, pitch: 9, near: 1 }, { at: DIVE - 0.1, turn: 20, pitch: 17, near: 0.16, target: [M.x, 0.9, M.z] }, { at: END, turn: 27, pitch: 21, near: 0.08, target: [M.x, 0.72, M.z] }],
      light: (t) => ({ night: 0.5 * hold(t, 1.6, SAIL - 0.5, PULL, DIVE + 0.4), sky: ['#2b2f63', '#e88a5a'], sun: '#ff9d5c', much: 0.9 * hold(t, 0.6, SAIL - 1, PULL + 0.6, END - 0.3) }),
      play(t) {
        target('oseberg').userData.away = true; name.lay(0.5, 0.42); sheet.position.copy(name.middle); m4.makeBasis(name.right, name.rise, c.crossVectors(name.right, name.rise)); sheet.quaternion.setFromRotationMatrix(m4); sheet.scale.setScalar(name.size); sheet.updateWorldMatrix(true, false)
        const pull = part(t, PULL, HOME) ** 1.4; clock.t.value = t; clock.off.value = pull ? when(pull * sum) + 0.001 : 0

        const open = ramp(t, OPEN - 0.1, OPEN + 0.6) * (1 - ramp(t, DIVE + 0.1, SHUT)), shake = 0.02 * Math.sin(t * 60) * hold(t, 1.9, OPEN - 0.1, OPEN + 0.3, OPEN + 0.8)
        lids.forEach((g, i) => (g.rotation.z = 1.75 * open + (i ? 1 : -1) * shake)); mound.position.y = M.y + Math.abs(shake); pit.visible = open > 0.01; for (const f of inner) f.visible = open > 0.01

        // The ship: out of the ground, round the coast, along the name, and home again.
        const big = name.size * 0.5, out = part(t, OPEN + 0.15, SAIL), join = ramp(t, SAIL - 1.2, SAIL), back = part(t, HOME - 0.25, DIVE + 0.1)
        const u = Math.min(1, out ** 1.15 * 0.93 + 0.07 * out); course.getPointAt(u, a); aim(qa, course.getTangentAt(u, b)); let size = lerp(0.62, big, smooth(part(out, 0.12, 1)))
        parade(t, b); qb.copy(sheet.quaternion).multiply(q.setFromAxisAngle(c.set(0, 1, 0), -0.28)); a.lerp(b, join); qa.slerp(qb, join)
        if (back) { const e = smooth(back); c.set(lerp(a.x, M.x, 0.45), Math.max(a.y, 5) + 2, lerp(a.z, M.z, 0.45)); const from = a.clone(), end = V(M.x, -1, M.z), way = c.clone().sub(from).multiplyScalar(1 - e).add(end.clone().sub(c).multiplyScalar(e)); b.copy(from).multiplyScalar((1 - e) ** 2).addScaledVector(c, 2 * e * (1 - e)).addScaledVector(end, e * e); a.copy(b); aim(qb, way); qa.slerp(qb, ramp(back, 0.05, 0.4)); size = lerp(big, 0.55, smooth(part(e, 0, 0.85))) }
        ship.visible = t > OPEN && t < DIVE + 0.25; ship.position.copy(a); ship.quaternion.copy(qa); ship.rotateX(0.07 * Math.sin(t * 2.6) * join); ship.rotateZ(0.05 * Math.sin(t * 2.2 + 1) * join); ship.scale.setScalar(size); ship.updateWorldMatrix(true, false)
        const set = ramp(t, OPEN + 1, OPEN + 2.2) * (1 - ramp(t, HOME, HOME + 0.6)); ship.rig.scale.y = Math.max(0.05, ramp(t, OPEN + 0.5, OPEN + 1.3) * (1 - ramp(t, HOME, HOME + 0.7))); ship.cloth.scale.set(1 + 4.5 * set, Math.max(0.05, set), 1)
        oars.forEach(({ g, s }) => { const row = t * 5.2; g.visible = join > 0.02 && !back; g.rotation.set(s * 0.16 * Math.cos(row), 0.5 * Math.sin(row) * s, 0) })

        // The tip of the carving leaves the stem, and in the end it goes back into it.
        const d = pull ? pull * sum : (sum * (t - SAIL)) / (DONE - SAIL), stem = ship.localToWorld(c.set(0.98, 0.78, 0)).clone(), leave = ramp(t, SAIL - 0.7, SAIL), rest = ramp(t, DONE, DONE + 0.7) * (1 - ramp(t, PULL - 0.5, PULL)), swallow = ramp(t, HOME - 0.05, HOME + 0.3)
        tip.visible = t > SAIL - 0.7 && t < HOME + 0.3; sheet.localToWorld(tipAt(d, tip.position)); if (leave < 1) tip.position.lerp(stem, 1 - leave).addScaledVector(name.rise, 1.4 * hop(leave, 0, 1)); if (rest) tip.position.lerp(stem, rest); if (swallow) tip.position.lerp(stem, swallow)
        tip.quaternion.copy(sheet.quaternion); curl.rotation.z = -t * 9; tip.scale.setScalar(name.size * Math.max(0.01, 1 - 0.9 * rest - 0.9 * swallow))

        // Mr Rom, who only wanted to know what was in there.
        const aboard = t > OPEN + 0.2 && t < DIVE - 0.12, land = part(t, DIVE - 0.12, SHUT), dig = digs.reduce((v, s) => v + hop(t, s - 0.35, s + 0.15), 0), look = hold(t, SHUT + 0.15, SHUT + 0.3, SHUT + 0.6, SHUT + 0.7), turn = facing() + 0.15
        if (aboard) { ship.localToWorld(man.g.position.set(-0.34, 0.06, 0)); man.g.quaternion.copy(ship.quaternion).multiply(q.setFromAxisAngle(UP, lerp(Math.PI / 2, 0.35, join * (1 - ramp(t, PULL, HOME))))); man.g.scale.setScalar(size * lerp(0.75, 0.95, join)) } else {
          man.g.position.set(M.x - 0.02, M.y + HIGH * 0.98 + Math.abs(shake), M.z + 0.04).add(c.set(0.03, 0.75 * hop(land, 0, 1), 0)); if (land && land < 1) man.g.position.x += 0.5 * (1 - land)
          man.g.quaternion.setFromAxisAngle(UP, turn + (t > SHUT ? -0.55 * ramp(t, SHUT + 0.6, SHUT + 0.75) * (1 - ramp(t, stamps[1] + 0.2, stamps[1] + 0.4)) : -0.7 * (1 - ramp(t, 1.9, 2.1)))); man.g.scale.setScalar(0.72); man.g.position.y -= land > 0 ? HIGH * 0.02 : 0
          if (t > SHUT) man.g.position.x -= 0.16; man.g.position.y += 0.09 * Math.max(...stamps.map((s) => hop(t, s - 0.22, s)))
        }
        const glad = hold(t, DONE + 0.2, DONE + 0.5, PULL - 0.3, PULL), scared = hold(t, OPEN + 0.2, OPEN + 0.5, SAIL - 0.6, SAIL) + hold(t, HOME, HOME + 0.2, DIVE, SHUT), whistle = ramp(t, stamps[1] + 0.3, stamps[1] + 0.5)
        man.armR.rotation.set(aboard || t > DIVE - 0.12 ? 0 : -1.15 + 0.75 * dig, 0, 2.7 * Math.min(1, scared) + (2.3 + 0.3 * Math.sin(t * 10)) * glad); man.armL.rotation.set(aboard || t > DIVE - 0.12 ? 0 : -0.8 + 0.6 * dig, 0, -2.7 * Math.min(1, scared)); if (whistle) { man.armR.rotation.x = 0.6 * whistle; man.armL.rotation.x = 0.6 * whistle }
        man.head.rotation.set(0.3 * (t < 2 ? 1 : 0) - 0.4 * hold(t, SAIL, SAIL + 0.6, DONE, DONE + 0.4) - 0.3 * whistle, look * 1.1 * Math.sin((t - SHUT - 0.15) * 13), 0); spade.visible = t < OPEN + 0.3
        const down = 0.75 * part(t, stamps[0] - 0.02, stamps[0] + 0.02) * (1 - ramp(t, stamps[0] + 0.22, stamps[0] + 0.32)) + part(t, stamps[1] - 0.02, stamps[1] + 0.03); left.visible = t > SHUT - 0.02 && down < 0.98; left.position.y = HIGH - 0.03 - 0.36 * down + 0.05 * boing(t, stamps[0] + 0.3, 24, 7); left.scale.setScalar(Math.max(0.01, pop(part(t, SHUT - 0.02, SHUT + 0.15)))); left.rotation.y = turn; left.rotation.z = 0.25 * boing(t, stamps[0] + 0.3, 24, 6)
      },
    }
  },
})
