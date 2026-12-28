import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { spell, type Pen } from '@/engine/letters'
import { mirror, show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import type { Kit } from '@/engine/kit'
import { longship } from './parts'

const TURNS = 1.3 // of a curl
type P = [x: number, y: number]
/** Letters for a knife in wood, cut like runes: upright staves, slanting branches, and not one curve. The F is the real rune. The first line of a letter lies on top of the others. A line that ends where it began is closed. */
const RUNES: Record<string, [wide: number, ...lines: P[][]]> = {
  V: [0.92, [[0, 1], [0.42, 0.16], [0.84, 1]]],
  E: [0.6, [[0, 1], [0, 0]], [[0, 0.76], [0.5, 1]], [[0, 0.4], [0.4, 0.59]], [[0, 0.02], [0.5, 0.26]]],
  S: [0.54, [[0.54, 0.98], [0, 0.66], [0.54, 0.34], [0, 0.02]]],
  T: [0.72, [[0.36, 0.95], [0.36, 0]], [[0, 0.76], [0.36, 0.95], [0.72, 0.76]]],
  F: [0.48, [[0, 1], [0, 0]], [[0, 0.68], [0.46, 1]], [[0, 0.32], [0.42, 0.61]]],
  O: [0.74, [[0.37, 0.95], [0, 0.5], [0.37, 0.05], [0.74, 0.5], [0.37, 0.95]]],
  L: [0.65, [[0, 1], [0, 0]], [[0, 0.02], [0.5, 0.26]]],
  D: [0.54, [[0, 1], [0, 0]], [[0, 0.93], [0.54, 0.64], [0.54, 0.36], [0, 0.07]]],
}
const CARVED: Record<string, [wide: number, draw: Pen]> = Object.fromEntries(Object.entries(RUNES).map(([c, [wide, ...lines]]) => [c, [wide, (p) => lines.map((l) => p(...l))]]))
const WIDE = 0.088, SPREAD = 2.6 // half a carved line, in letters, and how far its light reaches
/** A smooth bow through the air from `a` over `c` to `b`. */
const bow = (a: T.Vector3, c: T.Vector3, b: T.Vector3, k: number, out: T.Vector3) => out.set(0, 0, 0).addScaledVector(a, (1 - k) ** 2).addScaledVector(c, 2 * k * (1 - k)).addScaledVector(b, k * k)

/** The head of a gripping beast, as on the stem of the ship. Looks along +x, and can bite. */
function beast(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), gold = kit.lit('#ffcf58'), pale = kit.lit('#fff0b4'), dark = kit.lit('#3a1c0c'), fat = (pts: [number, number][], k: number): [number, number][] => { const x = pts.reduce((s, q) => s + q[0], 0) / pts.length, y = pts.reduce((s, q) => s + q[1], 0) / pts.length; return pts.map(([a, b]) => [x + (a - x) * k, y + (b - y) * k]) }
  const part = (o: T.Object3D, pts: [number, number][], z: number) => { kit.cut(o, dark, fat(pts, 1.28), 0.01, 0, 0, z); kit.cut(o, gold, pts, 0.01, 0, 0, z + 0.012) }
  kit.disk(g, dark, 0.135, 0.01, 0, 0, 0.02).rotation.x = Math.PI / 2; kit.disk(g, gold, 0.108, 0.01, 0, 0, 0.034).rotation.x = Math.PI / 2
  part(g, [[-0.02, 0.07], [-0.09, 0.2], [-0.2, 0.22], [-0.14, 0.13], [-0.1, 0.03]], 0.01)
  const up = kit.live(g, 0.02, 0.012, 0.03), low = kit.live(g, 0.02, -0.012, 0.028)
  part(up, [[-0.02, 0.004], [0.13, 0.004], [0.2, -0.012], [0.25, 0.03], [0.22, 0.085], [0.14, 0.07], [0.04, 0.1], [-0.03, 0.09]], 0); part(low, [[-0.03, -0.004], [0.13, -0.004], [0.19, 0.016], [0.2, -0.03], [0.12, -0.06], [-0.03, -0.08]], 0)
  const eye = kit.live(g, 0.015, 0.035, 0.062); kit.disk(eye, dark, 0.05, 0.008).rotation.x = Math.PI / 2; kit.disk(eye, pale, 0.038, 0.008, 0, 0, 0.007).rotation.x = Math.PI / 2; const pupil = kit.live(eye, 0.008, 0, 0.016); kit.disk(pupil, dark, 0.017, 0.006).rotation.x = Math.PI / 2
  return { g, eye, pupil, bite(k: number) { up.rotation.z = 0.55 * k; low.rotation.z = -0.5 * k } }
}

export default defineFinale({
  text: 'Few graves with a Viking ship in them have ever been found, and three lie in this one small county: Oseberg, Gokstad and Borre. The carvers could not leave a plank alone, so animals grip each other all the way up the stem. We let them out for a moment.',
  source: 'https://lbg.ac.at/news/new-viking-age-ship-burial-discovered-in-vestfold/',

  // A farmer digs a little too deep, and the ship under his feet takes him along. Its horn wakes the two other hills. Three ships, three golden animals, one name: and when it is written, it turns out to be alive.
  show({ kit, root, sound, sparks, sky, facing, reach, target, perform }) {
    const OPEN = 2.35, SAIL = 6.5, DONE = 11.7, PULL = 14.8, HOME = 15.8, DIVE = 17, SHUT = 17.5, END = 19.9, V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    const name = spell('VESTFOLD', { sky, facing, reach }, CARVED), sheet = kit.live(root), M = V(8.35, 0.27, -6), gold = kit.lit('#ffc84a'), glint = kit.live(root); glint.scale.x = 0.88; const sea = mirror(glint)

    // ---------- the three hills ----------
    const spiral = (p: T.Object3D, r: number, thick: number, tail = true) => { const v = Array.from({ length: 34 }, (_, i) => { const k = i / 33, a = -Math.PI / 2 + k * TURNS * 2 * Math.PI, q = r * (1 - 0.7 * k); return V(Math.cos(a) * q, r + Math.sin(a) * q, 0) }); if (tail) v.unshift(V(-r * 1.4, -r * 0.35, 0), V(-r * 0.7, -r * 0.1, 0)); return kit.mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(v), 60, thick, 7), gold) }
    // Oseberg, Borre, Gokstad. The scene takes its Oseberg away for a while. The two others get a bigger hill over the one that is there, full of light.
    const hills = ([[M, 0.62, 0.46, OPEN, DIVE], [V(7.25, 0.27, -10.25), 0.64, 0.5, OPEN + 1.75, DIVE + 0.1], [V(1.5, 0.27, 7.35), 0.6, 0.46, OPEN + 2.3, DIVE + 0.2]] as const).map(([at, R, HIGH, open, dive], n) => {
      const hill = kit.live(root, at.x, at.y, at.z), inner: T.Object3D[] = [], lids = [0, 1].map((i) => {
        const hinge = kit.live(hill), cap = kit.group(hinge); hinge.rotation.y = 0.5 + i * Math.PI; const g = kit.live(hinge, -R, 0, 0); cap.position.x = R; g.add(cap)
        kit.mesh(cap, new T.LatheGeometry([[R, 0], [R * 0.9, HIGH * 0.36], [R * 0.62, HIGH * 0.8], [R * 0.28, HIGH], [0.0001, HIGH]].map(([a, b]) => new T.Vector2(a, b)), 14, Math.PI, Math.PI), '#7fae55')
        const face = kit.live(cap); inner.push(face); kit.cut(face, '#6a4a34', [[-R, 0], [R, 0], [R * 0.9, HIGH * 0.36], [R * 0.62, HIGH * 0.8], [R * 0.28, HIGH], [-R * 0.28, HIGH], [-R * 0.62, HIGH * 0.8], [-R * 0.9, HIGH * 0.36]], 0.02, -0.014, -0.004).rotation.y = Math.PI / 2
        return g
      })
      const pit = kit.live(hill); inner.push(pit); kit.disk(pit, '#4b3426', R * 0.94, 0.02); if (n) kit.ball(pit, gold, R * 0.76, 0, 0, 0, HIGH * 0.88); else kit.disk(pit, gold, R * 0.6, 0.026); kit.halo(pit, '#ffc04a', n ? 4.6 : 3.4, 0, 0.3, 0, { always: true, strength: 0.8 })
      return { hill, at, lids, inner, R, HIGH, open, dive, n }
    })
    const HIGH = 0.46, mound = hills[0].hill, left = kit.live(mound, 0.12, HIGH - 0.03, 0.02); spiral(left, 0.13, 0.03); kit.rod(left, gold, [-0.17, -0.2, 0], [-0.15, 0, 0], 0.03)
    const peeker = beast(kit, mound)

    // ---------- the ships and the farmer ----------
    const ships = (['#c33b2e', '#2f7d6b', '#2f5fa0'] as const).map((sail, n) => {
      const ship = longship(kit, root, { wood: ['#6b4227', '#4a3a30', '#7a5534'][n], light: ['#a8713f', '#96794f', '#c08e55'][n], sail })
      for (const s of [-1, 1]) { const c = kit.live(ship, s * 0.965, 0.6, 0); c.rotation.y = s > 0 ? Math.PI : 0; const g = spiral(c, 0.17, 0.026, false); g.position.set(-0.03, 0.03, 0) } // both ends in gold
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = -0.8 + i * 0.2; kit.ball(ship, gold, 0.018, x, 0.2 + 0.5 * Math.abs(x) ** 6, s * 0.235 * (1 - Math.abs(x) ** 2.6)) }
      const oars = [-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => { const g = kit.live(ship, -0.42 + i * 0.2, 0.2, s * 0.2); kit.rod(g, '#d2a468', [0, 0, 0], [0, -0.18, s * 0.5], 0.012); kit.box(g, '#d2a468', 0.05, 0.12, 0.015, 0, -0.28, s * 0.5); return { g, s } }))
      return { ship, oars, n }
    }), ship = ships[0].ship
    const man = kit.person(root, 0, 0, 0, { coat: '#3f64a8', trousers: '#5a4632', hair: '#a5532f', hat: '', size: 1 }), spade = kit.live(man.armR, 0.03, -0.14, 0.05)
    kit.disk(man.head, '#d9bd7a', 0.15, 0.018, 0, 0.115, 0, 0.15, 14); kit.disk(man.head, '#d9bd7a', 0.085, 0.07, 0, 0.12, 0, 0.07, 12); kit.ball(man.head, '#a5532f', 0.05, 0, 0.02, 0.06, 0.045) // a straw hat and a beard
    kit.rod(spade, '#b98a52', [0, 0.18, 0], [0, -0.3, 0], 0.014); kit.box(spade, '#8d98a0', 0.12, 0.15, 0.015, 0, -0.44, 0)

    // ---------- the carving ----------
    // Three tips of gold, one from each ship, start together and finish together. Between two strokes they fly in a curve.
    interface Leg { i: number; from: number; long: number; at(k: number, out: T.Vector3): T.Vector3 }
    const paper = (i: number, k: number, out: T.Vector3) => { const p = name.strokes[i].at(k); return out.set(p.x, p.y, 0.02) }
    const pens = [[0, 1], [2, 3, 4], [5, 6, 7]].map((mine) => {
      const legs: Leg[] = [], own = name.strokes.map((s, i) => ({ s, i })).filter(({ s }) => mine.includes(s.letter)); let sum = 0
      own.forEach(({ s, i }, n) => {
        if (n) {
          const a = paper(i - 1, 1, V(0, 0, 0)), b = paper(i, 0, V(0, 0, 0)), u = name.strokes[i - 1].way(1), w = s.way(0), r = Math.min(0.55, 0.2 + a.distanceTo(b) * 0.4), c = new T.CubicBezierCurve3(a, V(a.x + u.x * r, a.y + u.y * r, 0.25), V(b.x - w.x * r, b.y - w.y * r, 0.25), b), long = c.getLength() * 0.6
          legs.push({ i: -1, from: sum, long, at: (k, o) => c.getPointAt(k, o) }); sum += long
        }
        legs.push({ i, from: sum, long: s.long, at: (k, o) => paper(i, k, o) }); sum += s.long
      })
      const xs = own.flatMap(({ s }) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x))
      return { legs, sum, a: Math.min(...xs), b: Math.max(...xs), at: (d: number, o: T.Vector3) => { const x = Math.min(sum, Math.max(0, d)), l = legs[Math.max(0, legs.findLastIndex((q) => q.from <= x))]; return l.at(Math.min(1, (x - l.from) / l.long), o) }, when: (d: number) => SAIL + (d / sum) * (DONE - SAIL) }
    })
    const pos: number[] = [], us: number[] = [], ss: number[] = [], ls: number[] = [], births: number[] = [], turns: number[] = [], rates: number[] = [], under: number[] = [], above: number[] = []
    const lines = [...'VESTFOLD'].flatMap((c) => (RUNES[c].slice(1) as P[][]).map((line, n) => ({ line, top: !n })))
    for (const { legs, when } of pens) legs.forEach(({ i, from, long }) => {
      if (i < 0) return
      const { line, top } = lines[i], start = name.strokes[i].at(0), v = line.map(([x, y]) => new T.Vector2(x - line[0][0] + start.x, y - line[0][1] + start.y)), last = v.length - 1, round = v[0].distanceTo(v[last]) < 0.01, cap = WIDE * SPREAD
      const ways = v.slice(1).map((q, j) => q.clone().sub(v[j]).normalize()), lean = (j: number) => { const a = ways[j ? j - 1 : last - 1], b = ways[j % last]; return Math.tan(Math.atan2(a.cross(b), a.dot(b)) / 2) } // half of the turn at a corner
      let d0 = 0
      ways.forEach((w, j) => {
        const d1 = d0 + v[j].distanceTo(v[j + 1]), open = [!j && !round, j === last - 1 && !round], first = us.length
        // At a corner the two boards are cut to fit, like a picture frame. There the two bands are as far apart as they can be, at a loose end they meet.
        const w0 = open[0] ? 0 : Math.PI / 2, w1 = w0 + Math.max(1, Math.round((((d1 - d0) / (WIDE * 4.6)) * 2 * Math.PI - (open[0] === open[1] ? 0 : Math.PI / 2)) / Math.PI)) * Math.PI + (open[0] === open[1] ? 0 : Math.PI / 2), rate = (w1 - w0) / (d1 - d0)
        for (const end of [0, 1]) for (const side of [-1, 1]) {
          const d = end ? (open[1] ? d1 + cap : d1 - side * cap * lean(j + 1)) : open[0] ? d0 - cap : d0 + side * cap * lean(j)
          pos.push(v[j].x + w.x * (d - d0) - w.y * cap * side, v[j].y + w.y * (d - d0) + w.x * cap * side, 0); us.push(SPREAD * side); ss.push(d); ls.push(round ? -long : long); births.push(when(from + d)); turns.push(w0 + (d - d0) * rate); rates.push(rate)
        }
        ;(top ? above : under).push(first, first + 1, first + 2, first + 1, first + 3, first + 2); d0 = d1
      })
    })
    const strip = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex([...under, ...above]); for (const [k, v] of [['u', us], ['s', ss], ['len', ls], ['born', births], ['turn', turns], ['rate', rates]] as const) strip.setAttribute(k, new T.Float32BufferAttribute(v, 1))
    const clock = { t: { value: 0 }, off: { value: 0 } }, W = WIDE.toFixed(3)
    // Three layers: the glow, the dark wood, and the gold in it: a rail on each side and two bands that go over and under each other.
    const LAYERS = [
      `float on=exp(-d*d*.62)*.5;gl_FragColor=vec4(vec3(1.,.55,.12)*(1.+.9*hot),on*live);`,
      `float on=1.-smoothstep(1.42-soft,1.42+soft,d);gl_FragColor=vec4(mix(vec3(.15,.07,.05),vec3(.3,.15,.07),.5+.5*sin(a*7.+b*9.)),on*live);`,
      `float y=.47*sin(w),slope=.47*cos(w)*r*${W},n=sqrt(1.+slope*slope);
       float one=abs(a-y)/n,two=abs(a+y)/n,up=step(0.,cos(w)),top=mix(two,one,up),low=mix(one,two,up),half_=.25;
       vec3 deep=vec3(.55,.27,.05),mid=vec3(1.,.7,.2),pale=vec3(1.,.95,.68);float g=soft*.9;
       float lo=1.-smoothstep(half_-g,half_+g*.4,low),hi=1.-smoothstep(half_-g,half_+g*.4,top),gap=1.-smoothstep(half_+.1-g,half_+.1+g,top);
       vec3 c=vec3(.2,.09,.04);c=mix(c,mix(pale*.82,deep,smoothstep(0.,half_,low)),lo);c=mix(c,vec3(.16,.07,.03),gap);c=mix(c,mix(pale,mid*.86,smoothstep(0.,half_,top)),hi);
       if(past>0.)c=vec3(.2,.09,.04);float knob=abs(a)+(l<0.?9.:max(past,min(b,len-b)/${W}));c=mix(c,vec3(.16,.07,.03),1.-smoothstep(.5-g,.5+g,knob));c=mix(c,mix(pale,mid*.86,smoothstep(0.,.42,length(vec2(knob,.1)))),1.-smoothstep(.4-g,.4+g,knob)); float rail=smoothstep(.86-g,.86+g*.3,d);c=mix(c,mix(mid,pale,1.-smoothstep(0.,.13,abs(d-1.02))),rail);
       float sweep=exp(-pow((x-(t-${DONE.toFixed(1)})*7.+${(name.wide / 2 + 0.6).toFixed(2)})*2.4,2.));
       c+=vec3(1.,.75,.35)*(hot*.9+sweep*.75);float on=1.-smoothstep(1.2-soft,1.2+soft*.4,d);gl_FragColor=vec4(c,on*live);`,
    ]
    LAYERS.forEach((body, i) => {
      const m = show(sheet, new T.Mesh(strip, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: i ? T.NormalBlending : T.AdditiveBlending, uniforms: clock, vertexShader: 'attribute float u,s,len,born,turn,rate;varying float a,b,e,l,x,w,r;void main(){a=u;b=s;e=born;l=len;w=turn;r=rate;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,e,l,x,w,r;uniform float t,off;
        void main(){float len=abs(l),past=l<0.?0.:max(max(-b,b-l),0.)/${W};float d=abs(a)+past*.9,soft=max(fwidth(a)*1.1,.001),age=t-e,live=smoothstep(0.,.02,age)*step(off,e),hot=exp(-max(age,0.)*2.4);if(live<.01)discard;
          ${body}}` })), i + 1)
      m.position.z = -0.03 + i * 0.006
    })
    const tips = ships.map(() => { const tip = kit.live(root), curl = kit.live(tip); spiral(curl, 0.1, 0.022).position.y = -0.1; kit.halo(tip, '#ffb63e', 0.75, 0, 0, 0.02, { always: true, strength: 0.7 }); return { tip, curl } })
    // Where a branch ends, an animal begins. The V has one at each end, like a ship.
    const heads = ([[0, 0, 0], [0, 0, 1], [1, 1, 1], [1, 3, 1], [2, 0, 0], [4, 1, 1], [6, 1, 1]] as const).map(([letter, line, end], n) => {
      const s = name.strokes.filter((q) => q.letter === letter)[line], p = s.at(end), w = s.way(end), a = Math.atan2(w.y, w.x) + (end ? 0 : Math.PI), b = beast(kit, sheet), back = Math.cos(a) < -0.01; b.g.position.set(p.x, p.y, 0.03); b.g.rotation.z = a; return { ...b, a, back, at: DONE + 0.15 + n * 0.07, n }
    })

    const m4 = new T.Matrix4(), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), q = new T.Quaternion(), qa = new T.Quaternion(), qb = new T.Quaternion(), UP = V(0, 1, 0)
    const aim = (o: T.Quaternion, way: T.Vector3) => { const x = way.clone().normalize(); if (Math.abs(x.y) > 0.97) x.set(0.24, x.y, 0.1).normalize(); const z = x.clone().cross(UP).normalize(); return o.setFromRotationMatrix(m4.makeBasis(x, z.clone().cross(x), z)) }
    // Out of the hill, down into the sea with a splash, past the islands and up. The two others take the short way.
    const courses = [[V(8.35, -0.75, -6), V(8.6, 1.5, -5.6), V(10, 1.7, -4.4), V(11.7, 0.12, -2.4), V(12.8, 0.1, 1), V(12.6, 0.5, 5.5), V(8.5, 3, 12), V(-1, 5.6, 14)], [V(7.25, -0.75, -10.25), V(7.6, 2, -9.8), V(10, 4.2, -7), V(11, 6.5, -1), V(6, 7, 6)], [V(1.5, -0.75, 7.35), V(1.9, 2, 7.8), V(5, 4.4, 10.5), V(10, 5.6, 9), V(13, 6.4, 2)]].map((v) => new T.CatmullRomCurve3(v, false, 'centripetal'))
    const off = (n: number, t: number) => { const k = part(t, hills[n].open + 0.15, SAIL); return Math.min(1, k ** 1.15 * 0.93 + 0.07 * k) }
    let splash = OPEN + 1; for (let t = OPEN + 0.6; t < SAIL; t += 0.02) if (courses[0].getPointAt(off(0, t)).y < 0.22) { splash = t; break }
    /** Under the name, on a sea that is not there. */
    const parade = (n: number, t: number, o: T.Vector3) => { const k = smooth(part(t, SAIL, DONE + 0.6)), { a, b } = pens[n]; return sheet.localToWorld(o.set(lerp(a + 0.35, b - 0.45, k), -1.28 + 0.045 * Math.sin(t * 2.2 + n * 1.7), 0.4)) }
    const earth = (n: number, up = 1, at: T.Vector3 = M) => sparks.burst([at.x, at.y + 0.4, at.z], { n, colors: ['#6a4a34', '#7fae55', '#8a6248'], up: 2.4 * up, speed: 1.5 * up, gravity: 5, size: 0.08, spread: 0.4 }), glitter = (at: T.Vector3, n: number, k = 1) => sparks.burst(at, { n, colors: ['#ffd76a', '#fff3c4', '#ff9f3a'], up: 1.2 * k, speed: 1.3 * k, gravity: 1.4 * k, size: 0.05 * k, life: 1 })
    const digs = [0.5, 1.15, 1.8], B = (DONE - SAIL) / 16, song = '62:1 69:1 67:.5 65:.5 64:1 65:.5 67:.5 69:1 72:1 69:1 74:1 72:.5 69:.5 67:.5 65:.5 64:1 65:.5 64:.5 62:.5 64:.5 65:1 69:1', horn = (ks: number[], dur: number, vol: number) => ks.forEach((k) => sound.note(k, { voice: 'brass', dur, vol }))
    const stamps = [SHUT + 0.5, SHUT + 0.95], PEEK = SHUT + 1.25, bites = [DONE + 1.15, DONE + 1.55, DONE + 1.95]
    return {
      seconds: END,
      cues: [
        ...digs.map((s, i): Cue => [s, () => { if (i < 2) { sound.hiss({ from: 700, to: 260, dur: 0.16, vol: 0.2 }); sound.note(40, { voice: 'wood', dur: 0.1, vol: 0.14 }) } else { sound.note(86, { voice: 'glass', dur: 0.9, vol: 0.14 }); sound.note(45, { voice: 'wood', dur: 0.3, vol: 0.28 }) } earth(i < 2 ? 7 : 4, 0.6) }]),
        [OPEN - 0.2, () => { sound.glide(38, 75, { dur: 1.2, type: 'sawtooth', vol: 0.12 }); sound.hiss({ from: 130, to: 420, dur: 1.2, vol: 0.26 }) }], [OPEN + 0.25, () => { earth(50); glitter(M.clone().setY(0.7), 40, 1.4) }],
        // A horn that has waited for eleven hundred years. This time somebody answers.
        [OPEN + 0.5, () => horn([38, 50], 1.1, 0.07)], [splash, () => { sound.hiss({ from: 2600, to: 400, dur: 0.9, vol: 0.24 }); const p = courses[0].getPointAt(off(0, splash)); sparks.burst(p.setY(0.1), { n: 60, colors: ['#ffffff', '#a9ddec', '#d9f3fa'], up: 3, speed: 1.7, gravity: 5, size: 0.11, life: 1, spread: 0.5 }) }],
        ...[1, 2].map((n): Cue => [hills[n].open, () => { horn(n === 1 ? [45, 57] : [50, 57, 62], 1.2, 0.065); sound.glide(38, 75, { dur: 0.8, type: 'sawtooth', vol: 0.09 }); sound.hiss({ from: 130, to: 420, dur: 0.8, vol: 0.2 }); earth(34, 1.3, hills[n].at); glitter(hills[n].at.clone().setY(0.8), 26, 1.8) }]),
        [SAIL, () => sound.tune(song, { bpm: 60 / B, voice: 'bell', vol: 0.11 })], [SAIL, () => sound.tune(song.replace(/(\d+)(?=:)/g, (n) => `${+n - 12}`), { bpm: 60 / B, voice: 'wood', vol: 0.07 })],
        ...Array.from({ length: 16 }, (_, i): Cue => [SAIL + i * B, () => { sound.note(i % 2 ? 45 : 38, { voice: 'wood', dur: 0.22, vol: 0.22 }); sound.hiss({ from: 500, to: 900, dur: B * 0.7, vol: 0.035 }); if (i % 4 === 0) for (const k of [[38, 50, 57], [41, 48, 57], [43, 50, 58], [45, 52, 57]][i / 4]) sound.note(k, { voice: 'organ', dur: B * 4, vol: 0.035 }) }]),
        ...Array.from({ length: 24 }, (_, i): Cue => [SAIL + 0.2 + i * 0.21, () => glitter(tips[i % 3].tip.position.clone(), 5, 1.8)]),
        [DONE, () => { [38, 50, 57, 62, 66, 69].forEach((k) => sound.note(k, { voice: 'organ', dur: 2.8, vol: 0.05 })); horn([62, 66, 69, 74], 1.2, 0.035) }], ...heads.map((h, i): Cue => [h.at, () => sound.note([74, 78, 81, 86, 81, 86, 90, 93][i], { voice: 'glass', dur: 0.5, vol: 0.08 })]),
        ...bites.map((s, i): Cue => [s, () => { sound.note(76 + i * 3, { voice: 'wood', dur: 0.06, vol: 0.24 }); sound.note(52, { voice: 'wood', dur: 0.08, vol: 0.2 }); if (i === 2) { perform(); horn([50, 57, 62, 66], 1.1, 0.045) } }]),
        [PULL, () => sound.glide(1100, 160, { dur: HOME - PULL + 0.1, vol: 0.06, type: 'triangle' })], [HOME, () => sound.hiss({ from: 1300, to: 300, dur: 1.3, vol: 0.12 })],
        ...hills.map(({ dive, at }): Cue => [dive, () => { earth(at === M ? 50 : 24, 0.9, at); sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.28 }); sound.hiss({ from: 400, to: 90, dur: 0.5, vol: 0.24 }) }]), [SHUT, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 }); earth(18, 0.6) }],
        // One curl still sticks out. He sees to that. Something has seen him, too.
        [stamps[0], () => { sound.note(50, { voice: 'wood', dur: 0.12, vol: 0.2 }) }], [stamps[0] + 0.2, () => sound.glide(300, 720, { dur: 0.16, vol: 0.09 })], [stamps[1], () => { sound.note(45, { voice: 'wood', dur: 0.2, vol: 0.26 }); sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.26 }); earth(6, 0.5) }],
        [PEEK, () => sound.glide(320, 820, { dur: 0.18, vol: 0.09 })], [PEEK + 0.45, () => sound.tune('86:.4 90:.4', { bpm: 300, voice: 'glass', vol: 0.09 })], [PEEK + 0.78, () => sound.glide(820, 260, { dur: 0.14, vol: 0.09 })],
      ],
      shots: [{ at: 0, turn: 26, pitch: 22, near: 0.085, target: [M.x, 0.75, M.z] }, { at: OPEN, turn: 22, pitch: 22, near: 0.1, target: [M.x, 0.8, M.z] }, { at: splash + 0.1, turn: 8, pitch: 15, near: 0.16, target: [11.4, 0.7, -2.2] }, { at: hills[2].open, turn: 0, pitch: 17, near: 0.44, target: [8, 2.2, 0.5] }, { at: SAIL - 0.2, turn: 0, pitch: 9, near: 1.02 }, { at: DONE, turn: 0, pitch: 9, near: 0.97 }, { at: PULL, turn: -3, pitch: 9, near: 0.95 }, { at: DIVE - 0.1, turn: 20, pitch: 17, near: 0.16, target: [M.x, 0.9, M.z] }, { at: SHUT + 0.4, turn: 27, pitch: 20, near: 0.072, target: [M.x, 0.74, M.z] }, { at: END, turn: 27, pitch: 19, near: 0.062, target: [M.x, 0.72, M.z] }],
      light: (t) => ({ night: 0.55 * hold(t, 1.6, SAIL - 0.8, PULL, DIVE + 0.2), sky: ['#232a5e', '#ee8a55'], sun: '#ff9d5c', much: 0.92 * hold(t, 0.6, SAIL - 1.4, PULL + 0.6, END - 0.6) }),
      play(t) {
        target('oseberg').userData.away = true; name.lay(0.5, 0.42); sheet.position.copy(name.middle); m4.makeBasis(name.right, name.rise, c.crossVectors(name.right, name.rise)); sheet.quaternion.setFromRotationMatrix(m4); sheet.scale.setScalar(name.size); sheet.updateWorldMatrix(true, false)
        const pull = part(t, PULL, HOME) ** 1.4; clock.t.value = t; clock.off.value = pull ? pens[0].when(pull * pens[0].sum) + 0.001 : 0
        sea.time.value = t; sea.power.value = 0.7 * hold(t, SAIL, DONE, PULL, HOME); sea.color.value.setRGB(1, 0.62, 0.2); sea.front.value.set(Math.sin(facing()), Math.cos(facing()))

        let shake = 0
        for (const { hill, at, lids, inner, open: from, dive, n } of hills) {
          const open = ramp(t, from - 0.1, from + 0.6) * (1 - ramp(t, dive + 0.1, dive + 0.5)), s = 0.02 * Math.sin(t * 60) * hold(t, from - 0.45, from - 0.1, from + 0.3, from + 0.8); if (!n) shake = s
          hill.visible = !n || (t > from - 0.45 && t < dive + 0.5); if (n) hill.scale.y = Math.max(0.01, Math.min(1, part(t, from - 0.45, from - 0.15), 1 - part(t, dive + 0.45, dive + 0.5) * 0.5))
          lids.forEach((g, i) => (g.rotation.z = 1.75 * open + (i ? 1 : -1) * s)); hill.position.y = at.y + Math.abs(s); for (const f of inner) f.visible = open > 0.01
        }

        // The ships: out of the ground, along their part of the name, and home again.
        const pulled = ramp(t, HOME, HOME + 0.7), join = ramp(t, SAIL - 1.2, SAIL), size: number[] = []
        for (const { ship, oars, n } of ships) {
          const { open, dive, at: home } = hills[n], big = name.size * 0.52, back = part(t, HOME - 0.25, dive + 0.1), u = off(n, t), curve = courses[n]
          curve.getPointAt(u, a); aim(qa, curve.getTangentAt(u, b)); let k = lerp(0.6, big, smooth(part(u, n ? 0.12 : 0.4, 1)))
          parade(n, t, b); qb.copy(sheet.quaternion).multiply(q.setFromAxisAngle(c.set(0, 1, 0), -0.28)); a.lerp(b, join); qa.slerp(qb, join)
          if (back) { const e = smooth(back), from = a.clone(), end = V(home.x, -1, home.z), over = V(lerp(a.x, home.x, 0.45), Math.max(a.y, 5) + 2, lerp(a.z, home.z, 0.45)), way = over.clone().sub(from).multiplyScalar(1 - e).add(end.clone().sub(over).multiplyScalar(e)); bow(from, over, end, e, a); aim(qb, way); qa.slerp(qb, ramp(back, 0.05, 0.4)); k = lerp(big, 0.55, smooth(part(e, 0, 0.85))) }
          ship.visible = t > open && t < dive + 0.25; ship.position.copy(a); ship.quaternion.copy(qa); ship.rotateX(0.07 * Math.sin(t * 2.6 + n) * join); ship.rotateZ(0.06 * Math.sin(t * 2.2 + 1 + n * 1.7) * join); ship.scale.setScalar(k); ship.updateWorldMatrix(true, false); size.push(k)
          const set = ramp(t, open + 0.8, open + 1.8) * (1 - pulled); ship.rig.scale.y = Math.max(0.05, ramp(t, open + 0.4, open + 1.1) * (1 - pulled)); ship.cloth.scale.set(1 + 4.5 * set, Math.max(0.05, set), 1)
          oars.forEach(({ g, s }) => { const row = t * 5.2; g.visible = (join > 0.02 || (!n && t > splash)) && !back; g.rotation.set(s * 0.16 * Math.cos(row), 0.5 * Math.sin(row) * s, 0) })

          // Each stem lets go of its curl, and in the end it goes back into it.
          const { tip, curl } = tips[n], pen = pens[n], d = pull ? pull * pen.sum : (pen.sum * (t - SAIL)) / (DONE - SAIL), stem = ship.localToWorld(c.set(0.98, 0.78, 0)).clone(), leave = ramp(t, SAIL - 0.7, SAIL), rest = ramp(t, DONE, DONE + 0.5) * (1 - ramp(t, PULL - 0.5, PULL)), swallow = ramp(t, HOME - 0.05, HOME + 0.3)
          tip.visible = t > SAIL - 0.7 && t < HOME + 0.3; sheet.localToWorld(pen.at(d, tip.position)); if (leave < 1) tip.position.lerp(stem, 1 - leave).addScaledVector(name.rise, 1.4 * hop(leave, 0, 1)); if (rest) tip.position.lerp(stem, rest); if (swallow) tip.position.lerp(stem, swallow)
          tip.quaternion.copy(sheet.quaternion); curl.rotation.z = -t * 9; tip.scale.setScalar(name.size * Math.max(0.01, 1 - 0.9 * rest - 0.9 * swallow))
        }
        // The animals: they open an eye, look around, snap three times, and look at him.
        for (const { g, eye, pupil, bite, a, back, at, n } of heads) {
          const k = pop(part(t, at, at + 0.3)) * (1 - ramp(t, PULL - 0.35, PULL)); g.visible = t > at && k > 0.01; g.scale.set(Math.max(0.01, k), Math.max(0.01, k) * (back ? -1 : 1), Math.max(0.01, k)); g.rotation.z = a + 0.1 * Math.sin(t * 3 + n * 1.3) + 0.16 * bites.reduce((v, s) => v + boing(t, s, 30, 9), 0)
          bite(Math.max(0.12 + 0.12 * Math.sin(t * 2.4 + n), ...bites.map((s) => hop(t, s - 0.3, s + 0.02) * 1.25))); eye.scale.y = Math.max(0.06, ramp(t, at + 0.35, at + 0.5) * (1 - hold(t, bites[2] + 0.4 + 0.05 * n, bites[2] + 0.46 + 0.05 * n, bites[2] + 0.5 + 0.05 * n, bites[2] + 0.58 + 0.05 * n))); pupil.position.set(0.008 + 0.012 * Math.sin(t * 2 + dice(n) * 6), 0.012 * Math.sin(t * 1.3 + n), 0.016)
        }

        // The farmer, who only wanted to know what was in there.
        const aboard = t > OPEN + 0.2 && t < DIVE - 0.12, land = part(t, DIVE - 0.12, SHUT), dig = digs.reduce((v, s) => v + hop(t, s - 0.35, s + 0.15), 0), look = hold(t, SHUT + 0.1, SHUT + 0.2, SHUT + 0.38, SHUT + 0.45), turn = facing() + 0.15, sees = hold(t, PEEK + 0.7, PEEK + 0.82, END, END + 1)
        if (aboard) { ship.localToWorld(man.g.position.set(-0.34, 0.06, 0)); man.g.quaternion.copy(ship.quaternion).multiply(q.setFromAxisAngle(UP, lerp(Math.PI / 2, 0.35, join * (1 - pulled)))); man.g.scale.setScalar(size[0] * lerp(0.75, 0.95, join)) } else {
          man.g.position.set(M.x - 0.02, M.y + HIGH * 0.98 + Math.abs(shake), M.z + 0.04).add(c.set(0.03, 0.75 * hop(land, 0, 1), 0)); if (land && land < 1) man.g.position.x += 0.5 * (1 - land)
          man.g.quaternion.setFromAxisAngle(UP, turn + (t > SHUT ? 1.1 * ramp(t, stamps[1] + 0.05, stamps[1] + 0.2) * (1 - 0.35 * sees) * (1 - 2.4 * sees) - 0.4 * hold(t, SHUT + 0.4, SHUT + 0.48, stamps[1], stamps[1] + 0.15) : -0.7 * (1 - ramp(t, 1.9, 2.1)))); man.g.scale.setScalar(0.72); man.g.position.y -= land > 0 ? HIGH * 0.02 : 0
          if (t > SHUT) man.g.position.x -= 0.16; man.g.position.y += 0.09 * Math.max(...stamps.map((s) => hop(t, s - 0.22, s)))
        }
        const glad = hold(t, DONE + 0.2, DONE + 0.5, PULL - 0.3, PULL), scared = hold(t, OPEN + 0.2, OPEN + 0.5, SAIL - 0.6, SAIL) + hold(t, HOME, HOME + 0.2, DIVE, SHUT), whistle = ramp(t, stamps[1] + 0.12, stamps[1] + 0.25) * (1 - sees)
        man.armR.rotation.set(aboard || t > DIVE - 0.12 ? 0 : -1.15 + 0.75 * dig, 0, 2.7 * Math.min(1, scared) + (2.3 + 0.3 * Math.sin(t * 10)) * glad); man.armL.rotation.set(aboard || t > DIVE - 0.12 ? 0 : -0.8 + 0.6 * dig, 0, -2.7 * Math.min(1, scared)); if (whistle) { man.armR.rotation.x = 0.6 * whistle; man.armL.rotation.x = 0.6 * whistle }
        man.head.rotation.set(0.3 * (t < 2 ? 1 : 0) - 0.4 * hold(t, SAIL, SAIL + 0.6, DONE, DONE + 0.4) - 0.3 * whistle, look * 1.1 * Math.sin((t - SHUT - 0.1) * 16), 0); spade.visible = t < OPEN + 0.3
        const down = 0.75 * part(t, stamps[0] - 0.02, stamps[0] + 0.02) * (1 - ramp(t, stamps[0] + 0.18, stamps[0] + 0.26)) + part(t, stamps[1] - 0.02, stamps[1] + 0.03); left.visible = t > SHUT - 0.02 && down < 0.98; left.position.y = HIGH - 0.03 - 0.36 * down + 0.05 * boing(t, stamps[0] + 0.24, 24, 7); left.scale.setScalar(Math.max(0.01, pop(part(t, SHUT - 0.02, SHUT + 0.15)))); left.rotation.y = turn; left.rotation.z = 0.25 * boing(t, stamps[0] + 0.24, 24, 6)
        // On the other side of the hill, a face comes up.
        const up = pop(part(t, PEEK, PEEK + 0.2)) * (1 - ramp(t, PEEK + 0.78, PEEK + 0.88)) + 0.55 * ramp(t, PEEK + 1.0, PEEK + 1.12); peeker.g.visible = up > 0.02; peeker.g.rotation.y = turn; peeker.g.position.set(0.24, HIGH - 0.38 + 0.4 * up, 0.12).applyAxisAngle(UP, 0); peeker.g.scale.set(-0.95, 0.95, 0.95); peeker.g.rotation.z = 0.25; peeker.bite(0.15); peeker.eye.scale.y = 1 - 0.94 * hold(t, PEEK + 0.42, PEEK + 0.47, PEEK + 0.5, PEEK + 0.57)
      },
    }
  },
})
