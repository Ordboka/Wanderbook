import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { ink } from '@/engine/landscape'
import { arc, bends, spell, type Pen, type Stroke } from '@/engine/letters'
import { NOISE, dust, show, type Tint } from '@/engine/lights'
import { defineFinale, type Cue, type Shot } from '@/engine/party'
import { V, crowd, mould } from '@/engine/stagecraft'
import { music } from './polar'
import { clear, footing, isTall } from './stage'

/** Letters as the sun would go: one pull where it can be done, and round where a pen would have a corner. */
const SUNNY: Record<string, [wide: number, draw: Pen]> = {
  N: [0.68, () => [bends(0.06, [0, 0], [0, 1.2], [0.68, -0.2], [0.68, 1])]],
  O: [0.76, (p) => [arc(p(), 0.38, 0.5, 0.38, 0.5, 90, 450)]],
  R: [0.6, () => { const p = bends(0.14, [0, 0], [0, 1], [0.3, 1]); arc(p, 0.3, 0.74, 0.28, 0.26, 90, -90); bends(0.05, [0.3, 0.48], [0.03, 0.48], [0.6, 0]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  D: [0.68, () => { const p = bends(0.14, [0, 0], [0, 1], [0.24, 1]); arc(p, 0.24, 0.5, 0.44, 0.5, 90, -90); return [p.lineTo(0, 0) as T.Path] }],
  A: [0.7, (p) => [bends(0.06, [0, 0], [0.35, 1.13], [0.7, 0]), p([0.14, 0.33], [0.56, 0.33])]],
  L: [0.52, () => [bends(0.14, [0, 1], [0, 0], [0.52, 0])]],
}
/** Seconds per beat, and when the first one is. Everything goes by it. */
const B = 0.42, ONE = 2, T_ = (beat: number) => ONE + beat * B
/** From inland, looking west: this is where the letters are read from. */
const EYE = V(-0.4, 13.6, -26), WEST = 190.5
/** Where the Arctic Circle leaves the map. The gap between the R and the D stands behind it. */
const CIRCLE = [11.35, 15.2]
/** How much of each letter is under the horizon when it is written. */
const SUNK = [0, 0, 0, 0.15, 0.32, 0.46, 0.58, 0.7]
const GONE = 16, PRESS = 20, FIRE = 20.5, HOOK = 26, PULL = 27, LAST = 31, UP = 34, WAKE = 36.4, END = 19.5
const mixed = new T.Color(), into = new T.Color(), blend = (a: string, b: string, k: number) => `#${mixed.set(a).lerp(into.set(b), k).getHexString()}`
/** The sky, from golden to black and back to morning. */
const SKY: [zenith: string, horizon: string, sun: string][] = [['#5f79b4', '#ff9f5e', '#ffb469'], ['#4a4a92', '#e9735c', '#ff9a78'], ['#1b2558', '#5a5fa0', '#93a4e8'], ['#081130', '#24447f', '#8fb0f5'], ['#2f74c4', '#8fb4d8', '#ffe0ac']]
const tone = (k: number, i: number) => { const a = Math.min(3, Math.floor(k)); return blend(SKY[a][i], SKY[a + 1][i], k - a) }

export default defineFinale({
  text: 'On the shortest day the sun shines for about three hours in Helgeland, south of the Arctic Circle. In Andenes, at the other end of Nordland, it goes down around 28 November and stays down until the middle of January. Nobody has tried ropes yet.',
  source: 'https://en.wikipedia.org/wiki/Nordland',

  // Seen from the mountains inland the sun goes down in the sea behind the coast. It writes the name along the horizon, south to north, and north of the Arctic Circle it no longer gets up high enough: the letters drown, and the last one is gone together with the sun. At the real rocket range somebody has five rockets and five ropes.
  show(stage) {
    const { kit, root, sound, sparks, works, perform } = stage, tall = isTall(), K = tall ? 1.5 : 1, S = 4.6, H = S * K, name = spell('NORDLAND', stage, SUNNY), foot = footing(stage)
    clear(stage, [30, 0, 30, 0])

    // ---------- where the letters stand ----------
    // Each just behind the rim of the map, turned to the eye. What is below the horizon is hidden by the sea in front of it, as it is in life.
    const mine = Array.from({ length: 8 }, (_, i) => { const ss = name.strokes.filter((s) => s.letter === i), xs = ss.flatMap((s) => Array.from({ length: 25 }, (_, k) => s.at(k / 24).x)), x0 = Math.min(...xs), x1 = Math.max(...xs), mid = (x0 + x1) / 2; return { mid, wide: x1 - x0, x1, x0, strokes: ss.map((s): Stroke => ({ letter: i, long: s.long * lerp(1, K, 0.8), at: (k) => { const p = s.at(k); return p.set(p.x - mid, (p.y + 0.5) * K) }, way: (k) => s.way(k) })) } })
    const gap = (mine[2].x1 + mine[3].x0) / 2, rim = (a: number) => { const u = Math.sin(a), v = Math.cos(a), A = (u / 28.5) ** 2 + (v / 17.1) ** 2, b = (EYE.x * u) / 28.5 ** 2 + (EYE.z * v) / 17.1 ** 2, c = (EYE.x / 28.5) ** 2 + (EYE.z / 17.1) ** 2 - 1; return (-b + Math.sqrt(b * b - A * c)) / A }
    const zero = Math.atan2(CIRCLE[0] - EYE.x, CIRCLE[1] - EYE.z), BEHIND = 0.8
    const letters = mine.map((m, i) => {
      let a = zero; for (let k = 0; k < 4; k++) a = zero - ((m.mid - gap) * S) / (rim((zero + a) / 2) + BEHIND)
      const r = rim(a) + BEHIND, at = V(EYE.x + Math.sin(a) * r, 0, EYE.z + Math.cos(a) * r), right = V(-Math.cos(a), 0, Math.sin(a)), low = SUNK[i] ? -0.25 - SUNK[i] * H : 0.42
      const starts: number[] = []; let sum = 0; for (const s of m.strokes) { starts.push(sum); sum += s.long }
      return { ...m, a, at, right, low, starts, long: sum, yaw: a + Math.PI }
    })
    const STAND = 0.42
    /** A spot of a letter in the world. `out` lifts it towards the eye. */
    const spot = (i: number, x: number, y: number, base: number, out = V(), near = 0) => { const l = letters[i]; return out.copy(l.at).addScaledVector(l.right, x * S).add(tmp.set(-Math.sin(l.a) * near, base + y * S, -Math.cos(l.a) * near)) }, tmp = V()

    // ---------- the pen ----------
    /** When letter `i` is begun and done. In between the sun is on its way to the next. */
    const from = (i: number) => T_(i * 2), till = (i: number) => T_(i * 2 + 1.7), swift = (k: number) => lerp(k, smooth(k), 0.35)
    const inked = (i: number, t: number) => swift(part(t, from(i), till(i))) * letters[i].long
    const tip = (i: number, d: number, out: T.Vector3) => { const l = letters[i], j = Math.max(0, l.starts.findLastIndex((s) => s <= d + 1e-6)), s = l.strokes[j], p = s.at(Math.min(1, (d - l.starts[j]) / s.long)); return spot(i, p.x, p.y, l.low, out, 0.12) }
    const a = V(), b = V(), c = V(), BED = [-0.02, 0.29]
    const pen = (t: number, out: T.Vector3) => {
      if (t < from(0)) { tip(0, 0, a); const k = part(t, 0, from(0)); return spot(0, -0.9 * (1 - k) ** 1.4, 0, 0.42 + 6.2 * (1 - smooth(k)), out, 0.12) }
      const i = Math.min(7, Math.floor((t - ONE) / (2 * B)))
      if (t <= till(i)) return tip(i, inked(i, t), out)
      tip(i, letters[i].long, a)
      if (i === 7) return out.lerpVectors(a, spot(7, BED[0], BED[1] * 1, letters[7].low, b, 0.12), ramp(t, till(7), T_(GONE + 0.6)))
      const k = part(t, till(i), from(i + 1)); tip(i + 1, 0, b); return out.lerpVectors(a, b, smooth(k)).setY(lerp(a.y, b.y, smooth(k)) - 0.25 * hop(k, 0, 1))
    }

    // ---------- light ----------
    const time = { value: 0 }, ember = { value: 1 }, disc = { value: V() }, tint = (s: string) => ({ value: new T.Color(s) })
    const sheets = letters.map((l) => {
      const { map, W, H: tallness } = ink(l.strokes.map((s): Stroke => ({ ...s, at: (k) => { const p = s.at(k); return p.setY(p.y - K / 2) } })), l.starts, l.wide, K), head = { value: 0 }
      const m = show(root, new T.Mesh(new T.PlaneGeometry(W * S, tallness * S).translate(0, (K / 2) * S, 0), new T.ShaderMaterial({
        transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { map: { value: map }, head, time, ember, high: tint('#ffe27a'), mid: tint('#ffae3a'), low: tint('#f2541b') },
        vertexShader: 'varying vec2 v;varying float y;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
        // White gold high up and red near the horizon, like the sun itself, and with the grain of something that was moving.
        fragmentShader: `${NOISE}varying vec2 v;varying float y;uniform sampler2D map;uniform float head,time,ember;uniform vec3 high,mid,low;
        void main(){vec4 q=texture2D(map,v);float d=q.r,age=head-q.g;if(d>.24||age<-.02)discard;
          float fresh=exp(-max(age,0.)*2.),grain=cloud(vec2(q.g*2.6-time*.25,d*62.)),wide=.074+.02*fresh+.012*(cloud(vec2(q.g*5.,time*.6))-.5),core=1.-smoothstep(wide-.03,wide+.008,d),halo=pow(1.-smoothstep(.05,.235,d),2.);
          float up=y/${H.toFixed(2)};vec3 c=mix(mix(low,mid,smoothstep(.0,.38,up)),high,smoothstep(.3,1.,up));
          vec3 body=mix(c*(.8+.4*grain),vec3(1.,.985,.9),clamp(fresh*.9+(1.-smoothstep(.0,.06,d))*(.25+.4*grain),0.,1.));body=mix(mix(low,c,.35),body,smoothstep(wide+.004,wide-.035,d));body=mix(body*vec3(.92,.58,.5),body,ember);
          gl_FragColor=vec4(mix(mix(low,c,.3)*mix(.75,1.,ember),body,core),max(core,halo*mix(.4,.6,ember))*smoothstep(-.02,.02,age));
          #include <colorspace_fragment>
        }`,
      })), 3)
      m.rotation.y = l.yaw; return { m, head }
    })
    const mouth = { value: 0 }, look = { value: 0 }, power = { value: 0 }, sun = show(root, new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { face: mouth, open: look, power },
      vertexShader: 'varying vec2 v;void main(){v=position.xy*3.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float face,open,power;
      float line(float d){return smoothstep(.065,.035,abs(d));}
      void main(){float r=length(v),disc=1.-smoothstep(.96,1.02,r),halo=pow(max(0.,1.-r/3.6),2.6);
        vec3 c=mix(vec3(1.,.97,.8),vec3(1.,.72,.22),smoothstep(.2,1.05,r));c=mix(c,mix(vec3(1.,.86,.36),vec3(1.,.62,.16),smoothstep(-.7,1.,r-v.y*.5)),face);
        vec2 l=v-vec2(-.36,.16),e=v-vec2(.36,.2);
        float ink=line(length(l)-.17)*step(l.y,.0)+mix(line(length(e)-.17)*step(e.y,.0),line(length(e)-.2)*step(e.y,.1)+line(e.y-.1)*step(abs(e.x),.19)+1.-smoothstep(.075,.1,length(e-vec2(-.02,-.02))),step(.5,open));
        ink+=line(length(v-vec2(0.,mix(-.18,-.52,step(.5,open))))-.19)*(open>.5?step(-.42,v.y):step(v.y,-.24));
        vec3 eye=vec3(1.)*step(.5,open)*(1.-smoothstep(.17,.2,length(e)))*step(e.y,.1);c=mix(c,vec3(1.),eye*face);
        c=mix(c,vec3(.36,.09,.03),clamp(ink,0.,1.)*face);c+=vec3(.25,-.06,-.06)*face*(exp(-dot(v-vec2(-.62,-.14),v-vec2(-.62,-.14))*24.)+exp(-dot(v-vec2(.62,-.14),v-vec2(.62,-.14))*24.));
        gl_FragColor=vec4(mix(vec3(1.,.55,.18),c,disc),power*max(disc,halo*.6));
        #include <colorspace_fragment>
      }`,
    })), 4)
    // What it does to the sky around it, and to the water in front.
    const flare = { sun: disc, glow: { value: 0 }, day: { value: 0 }, warm: tint('#ff8a3c') }, wall = show(root, new T.Mesh(new T.PlaneGeometry(96, 40), new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: flare,
      vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: 'varying vec3 w;uniform vec3 sun,warm;uniform float glow,day;void main(){float x=dot(w.xz-sun.xz,vec2(-.983,.182)),y=w.y-max(sun.y,-1.)*1.16+2.2,h=max(w.y+2.,0.);float a=.24*exp(-(x*x+y*y*1.6)/30.)+.3*exp(-x*x/240.-h*h/9.);gl_FragColor=vec4(warm*a*glow*smoothstep(-7.,-3.,w.y),1.);\n#include <colorspace_fragment>\n}',
    })), 0)
    wall.position.set(EYE.x + Math.sin(0.183) * 50, 8, EYE.z + Math.cos(0.183) * 50); wall.rotation.y = Math.PI + 0.183
    const lit = { value: letters.map(() => 0) }, seat = { value: letters.map((l) => new T.Vector2(l.at.x, l.at.z)) }, road = { sun: disc, glow: flare.glow, time, lit, seat, gold: tint('#ff9a3a') }
    const sea = show(root, new T.Mesh(new T.CircleGeometry(1, 80).rotateX(-Math.PI / 2).scale(28.3, 1, 16.95), new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: road,
      vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `${NOISE}varying vec2 p;uniform vec3 sun,gold;uniform float glow,time,lit[8];uniform vec2 seat[8];
      float ray(vec2 s,float w){vec2 a=normalize(p-cameraPosition.xz),b=normalize(s-cameraPosition.xz);float x=a.x*b.y-a.y*b.x;return exp(-x*x/(w*w));}
      void main(){float far=length(p-cameraPosition.xz),n=cloud(vec2(dot(p,vec2(.98,-.18))*1.5+sin(p.y+time)*.3,dot(p,vec2(.18,.98))*4.5-time*1.6)),g=smoothstep(.42,.75,n);
        float a=glow*ray(sun.xz,.035)*(.12+.8*g);
        for(int i=0;i<8;i++)a+=lit[i]*ray(seat[i],.042)*exp(-length(p-seat[i])*.23)*(.05+.42*g);
        gl_FragColor=vec4(gold*a,1.);
        #include <colorspace_fragment>
      }`,
    })), 1)
    sea.position.y = 0.045

    // ---------- the Arctic Circle ----------
    const seaside = V(CIRCLE[0], 0, CIRCLE[1]), inland = V(0.4, 0, -11.9), DASH = 46, dash = crowd(root, new T.BoxGeometry(1, 0.03, 0.13), DASH, new T.MeshBasicMaterial({ color: '#e8fbff' })), along = Math.atan2(-(inland.z - seaside.z), inland.x - seaside.x), high = (x: number, z: number) => Math.max(0, ...[-0.25, 0, 0.25].flatMap((u) => [-0.2, 0, 0.2].map((v) => foot(x + u, z + v))))
    const marks = Array.from({ length: DASH }, (_, i) => { const p = V().lerpVectors(seaside, inland, (i + 0.5) / DASH), u = V().lerpVectors(seaside, inland, i / DASH), w = V().lerpVectors(seaside, inland, (i + 1) / DASH), h0 = high(u.x, u.z), h1 = high(w.x, w.z); return { p: p.setY((h0 + h1) / 2 + 0.1), q: new T.Quaternion().setFromEuler(new T.Euler(0, along, Math.atan2(h1 - h0, u.distanceTo(w)), 'YXZ')) } })
    const board = kit.live(root); board.position.set(CIRCLE[0] - 4.1, 0, CIRCLE[1] - 5.4); board.rotation.y = Math.PI + zero; { const m = kit.sign(board, 'ARCTIC CIRCLE', 0.72, 0, 0.7, 0, { bg: '#ffffff', ink: '#1d3f73' }).material as T.MeshStandardMaterial; m.emissive.set('#9fc4dd'); m.emissiveMap = m.map; m.emissiveIntensity = 0.6 } for (const s of [-1, 1]) kit.rod(board, '#dfe6ea', [s * 2, -0.2, -0.07], [s * 2, 1.05, -0.07], 0.035)

    // ---------- five rockets at Andøya ----------
    const LEFT = V(-26.98, 0, -0.02), RIGHT = V(-27.2, 0, 0.5), pads = [0, 1, 2, 3, 4].map((i) => { const p = V().lerpVectors(LEFT, RIGHT, i / 4); return p.setY(Math.max(0.1, foot(p.x, p.z)) + 0.05) })
    for (const p of pads) { kit.disk(root, '#8f959c', 0.06, 0.2, p.x, p.y - 0.2, p.z); kit.rod(root, '#c8372d', [p.x + 0.055, p.y, p.z], [p.x + 0.055, p.y + 0.42, p.z], 0.008); for (const y of [0, 0.02]) kit.ring(root, '#e6bd84', 0.05, 0.011, p.x - 0.09, p.y - 0.03 + y, p.z).rotation.x = Math.PI / 2 }
    const ship = mould((g) => { kit.lathe(g, '#f7f4ec', [[0.03, 0], [0.042, 0.04], [0.042, 0.34], [0.034, 0.42], [0, 0.52]], 0, 0, 0, 12); kit.disk(g, '#c8372d', 0.0435, 0.05, 0, 0.27, 0); kit.lathe(g, '#c8372d', [[0.036, 0.4], [0.03, 0.44], [0, 0.525]], 0, 0, 0, 12); for (let i = 0; i < 4; i++) { const f = kit.group(g); f.rotation.y = (i * Math.PI) / 2; kit.cut(f, '#c8372d', [[0.038, 0.16], [0.1, 0.02], [0.1, -0.03], [0.038, 0.02]], 0.012) } })
    { const n = ship.attributes.normal, c = ship.attributes.color; for (let i = 0; i < n.count; i++) { const l = 0.66 - 0.3 * n.getX(i) - 0.12 * n.getZ(i); c.setXYZ(i, c.getX(i) * l, c.getY(i) * l, c.getZ(i) * l * 1.08) } } // lit by hand: they have to be seen in the dark
    const fleet = crowd(root, ship, 5, new T.MeshBasicMaterial({ vertexColors: true })), fires = crowd(root, new T.ConeGeometry(0.036, 0.3, 10).rotateX(Math.PI).translate(0, -0.15, 0), 5, new T.MeshBasicMaterial({ color: '#ffd98a' })), smoke = dust(root, 5 * 34)
    const LINKS = 16, rope = crowd(root, new T.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0), 5 * LINKS, new T.MeshBasicMaterial({ color: '#e6bd84' })), knot = crowd(root, new T.TorusGeometry(1, 0.22, 6, 18), 5, new T.MeshBasicMaterial({ color: '#e6bd84' }))
    /** Where the rope holds on: a corner or a bend at the very top, that is still above the water. */
    const HOLD = letters.slice(3).map((l) => l.strokes[0].at([0.36, 0, 0.5, 0.325, 0.36][l.strokes[0].letter - 3]).clone())
    const fire = (i: number) => T_(FIRE + i * 0.5), hook = (i: number) => T_(HOOK + i * 0.2), ORDER = [0, 1, 2, 3, 4], UPDIR = V(0, 1, 0), ROPE = 2.9, BIG = 3.7
    /** How far letter `i` is still under. It comes in three heaves, and the last one hardly at all. */
    const raise = (i: number, t: number) => { if (i < 3) return 1; const j = i - 3, s = j < 4 ? T_(PULL + j) : T_(LAST), step = j < 4 ? B / 3 : B * 0.75, n = j < 4 ? 3 : 4; let k = 0; for (let h = 0; h < n; h++) k += [[0.3, 0.33, 0.37], [0.16, 0.16, 0.2, 0.48]][j < 4 ? 0 : 1][h] * smooth(part(t, s + h * step, s + h * step + step * 0.8)); return k }
    const base = (i: number, t: number) => { const l = letters[i]; if (i < 3) return l.low; const j = i - 3, done = j < 4 ? T_(PULL + j + 1) : T_(UP); return lerp(l.low, STAND, raise(i, t)) + 0.05 * Math.sin(t * 47 + i) * hold(t, T_(HOOK + 0.8), T_(PULL), done - 0.05, done) + 0.3 * boing(t, done - 0.03, 15, 5) }
    const pull = [0, 1, 2, 3, 4].map((j) => V(letters[j + 3].right.x * (0.1 + 0.05 * (j - 2)), 1, letters[j + 3].right.z * 0.1 - 0.08).normalize()), hooked = (j: number, t: number, out: T.Vector3) => spot(j + 3, HOLD[j].x, HOLD[j].y, base(j + 3, t), out, 0.2)
    const strain = (j: number, t: number, out: T.Vector3) => hooked(j, t, out).addScaledVector(pull[j], ROPE + 0.12 * Math.sin(t * 31 + j * 2) * ramp(t, hook(j), T_(PULL)))
    const ways = pads.map((p, j) => { const e = strain(j, hook(j), V()), r = letters[j + 3].right; return new T.CatmullRomCurve3([p, p.clone().add(V(0.05, 1.6, 0.1)), V(-23.5, 4.6 + 0.3 * j, 5 + 0.7 * j), e.clone().addScaledVector(r, 5).add(V(0, 1.6 - 0.4 * j, -2.5)), e.clone().addScaledVector(r, 0.9).add(V(0, -1.3, -0.5)), e], false, 'centripetal') }), LONG = ways.map((w) => w.getLength())
    const flown = (j: number, t: number) => { const k = part(t, fire(j), hook(j)); return k < 0.25 ? 1.2 * k * k : lerp(0.075, 1, 1 - (1 - (k - 0.25) / 0.75) ** 1.25) }, OFF = T_(UP + 0.5)
    const fly = (j: number, t: number, at: T.Vector3, way: T.Vector3) => {
      if (t < hook(j)) { const k = flown(j, t); ways[j].getPointAt(k, at); ways[j].getTangentAt(k, way); return }
      strain(j, Math.min(t, OFF), at); way.copy(ways[j].getTangentAt(1, b)).lerp(pull[j], ramp(t, hook(j), hook(j) + 0.3)).normalize()
      if (t > OFF) at.addScaledVector(pull[j], 6 * part(t, OFF, OFF + 0.9) ** 1.6)
    }
    const burstAt = (j: number) => OFF + 0.24 + j * 0.09

    // ---------- the one who has the button ----------
    const boss = kit.person(root, -26.98, 0.14, -0.27, { coat: '#e9a23b', trousers: '#2f4a6b', hat: '#c8372d', size: 0.72, turn: -1.35 }), box = kit.live(root, -27.112, 0.13, -0.24), bar = kit.live(box); box.rotation.y = -1.35; kit.box(box, '#c8372d', 0.12, 0.13, 0.08); kit.rod(bar, '#3a3f48', [0, 0, 0], [0, 0.09, 0], 0.01); kit.rod(bar, '#3a3f48', [-0.075, 0.09, 0], [0.075, 0.09, 0], 0.014)
    kit.ball(root, '#8f9488', 0.2, -27.05, 0.02, -0.25, 0.115, 0.15); const lamp = kit.live(root, -26.86, 0.1, -0.16); kit.rod(lamp, '#4a4f58', [0, 0, 0], [0, 0.62, 0], 0.01); kit.ball(lamp, kit.lit('#ffe6ae'), 0.03, 0, 0.63, 0); kit.halo(lamp, '#ffc27a', 1.5, 0, 0.6, 0, { always: true, strength: 0.5 })

    // ---------- in bed ----------
    const cap = kit.live(root); { const R = [[0.95, -0.12], [0.94, 0.12], [0.86, 0.4], [0.7, 0.68], [0.5, 0.94], [0.3, 1.16]] as const; R.slice(1).forEach(([w, y], i) => kit.lathe(cap, i % 2 ? '#fff4e4' : '#d8432f', [[R[i][0], R[i][1]], [w, y]], 0, 0, 0, 20)); kit.tube(cap, '#d8432f', [[-0.05, 1.05, 0], [0.3, 1.42, 0], [0.8, 1.3, 0], [1.12, 0.7, 0]], 0.24); kit.ball(cap, '#fff4e4', 0.24, 1.17, 0.42, 0) }

    // ---------- the camera ----------
    const FULL = 71.25 * (tall ? Math.max(1, 1.38 / (innerWidth / innerHeight)) ** 0.85 : 1), wide = (turn: number, pitch: number, dist: number, target: T.Vector3): Omit<Shot, 'at'> => ({ turn, pitch, near: dist / FULL, target: target.toArray() as [number, number, number] })
    const ray = V(Math.sin(((WEST - 180) * Math.PI) / 180), 0, Math.cos(((WEST - 180) * Math.PI) / 180)), mid = V(EYE.x, 0, EYE.z).addScaledVector(ray, 39.5), whole = tall ? wide(WEST, 23, 124, mid.clone().setY(-3)) : wide(WEST, 18.6, 42.6, mid)
    const shots: Shot[] = [{ at: 0, turn: 0, pitch: 43, near: 59 / 71.25, target: [-3, 0, -1.2] }]
    if (tall) { shots.push({ at: ONE - 0.1, ...wide(WEST, 17, 62, spot(0, 0.4, 0, 1.2)) }); for (let k = 0.4; k <= GONE; k += 0.4) { pen(T_(k), c); let x = 0, z = 0; for (let q = -5; q <= 5; q++) { pen(T_(k + q * 0.22), c); x += c.x / 11; z += c.z / 11 } shots.push({ at: T_(k), ...wide(WEST, 17, 62, V(x, 1.2, z)) }) } }
    else shots.push({ at: ONE + 0.1, ...whole, turn: WEST - 2 }, { at: T_(GONE + 0.7), ...whole })
    const andenes = wide(246, 9, 4, V(-27.05, 0.55, 0.2)); shots.push({ at: T_(19), ...andenes }, { at: T_(21.2), ...andenes, turn: 243 }, { at: T_(24.2), ...wide(212, 13, tall ? 52 : 34, V(-14, 2.4, 9)) }, { at: T_(26.6), ...(tall ? wide(WEST, 16, 84, V(-3, 1.5, 16)) : whole) }, ...(tall ? [{ at: T_(UP - 1.6), ...wide(WEST, 16, 84, V(-3, 1.5, 16)) }, { at: T_(UP + 0.4), ...whole }] : [{ at: T_(UP), ...whole }]), { at: END, ...whole })

    /** 0 golden, 1 dusk, 2 blue, 3 night, 4 morning. */
    const hour = (t: number) => ramp(t, T_(4), T_(8)) * 0.8 + ramp(t, T_(7), T_(12)) * 1.1 + ramp(t, T_(12), T_(17)) * 1.1 + ramp(t, T_(WAKE - 0.5), T_(WAKE + 1.3))
    const p = V(), q = new T.Quaternion(), dir = V(), size = V(), last = V(), soot = V(), FLAME: Tint = [1, 0.62, 0.25], ASH: Tint = [0.5, 0.42, 0.5]
    const cues: Cue[] = [
      ...music(sound, ONE, B, (k) => (pen(T_(k), c).y - STAND) / H),
      [T_(WAKE), () => perform('coastroad')],
      ...letters.slice(3).map((l, j): Cue => [j < 4 ? T_(PULL + j) : T_(UP - 1), () => sparks.burst(l.at.clone().setY(0.3).add(V(0, 0, -1)), { n: 34, colors: ['#ffffff', '#bfe6f5', '#ffd9a0'], up: 3.4, speed: 2.4, gravity: 6, size: 0.12, spread: 0.8 })]),
      ...ORDER.map((j): Cue => [burstAt(j), () => { fly(j, burstAt(j), a, b); works.burst(a.clone(), { n: 70, r: 2.3, colors: ['#ff7a1f', '#ffb000', '#ff3f5f'], life: 0.95, size: 0.17 }) }]),
    ]
    return {
      seconds: END, cues, shots,
      light(t) { const h = hour(t), dark = h > 3 ? 4 - h : h / 3; return { night: 0.92 * ramp(dark, 0.12, 0.95), sky: [tone(h, 0), tone(h, 1)], sun: tone(h, 2), much: ramp(t, 0.1, 1.6), dim: 1 - 0.25 * dark } },
      play(t) {
        const awake = ramp(t, T_(WAKE), T_(WAKE + 0.35)), bed = t > T_(GONE), night = hold(t, T_(GONE - 2), T_(GONE + 1), T_(UP - 0.5), T_(WAKE + 0.5)); time.value = t; ember.value = 1 - 0.62 * night
        letters.forEach((l, i) => { const { m, head } = sheets[i], y = base(i, t); m.position.set(l.at.x, y, l.at.z); head.value = inked(i, t) + (t > till(i) ? 9 * part(t, till(i), till(i) + 1.5) : 0); m.visible = t >= from(i); lit.value[i] = part(t, from(i), till(i)) * (0.5 + 0.3 * ember.value) * part(y + H, 0, H) })

        // ---------- the sun ----------
        if (bed && t > T_(GONE + 0.6)) spot(7, BED[0], BED[1], base(7, t), p, 0.14); else pen(t, p)
        disc.value.copy(p); const r = bed ? lerp(0.5, 1.05, ramp(t, T_(GONE + 1), T_(GONE + 2))) : 0.86; sun.position.copy(p); sun.rotation.set(0, letters[7].yaw, 0); sun.quaternion.setFromRotationMatrix(facing.lookAt(EYE, p, UPDIR)); sun.scale.setScalar(r * 3.6); power.value = ramp(t, 0.2, 1.2)
        mouth.value = t > T_(GONE + 1) ? 1 : 0; look.value = t > T_(WAKE) && !(t > T_(WAKE + 1.5) && t < T_(WAKE + 1.75)) ? 1 : 0; flare.glow.value = ramp(t, 1.4, 2.3) * (t < T_(GONE + 3) ? smooth(part(p.y, -2.6, 1.5)) : ramp(t, T_(LAST + 1.5), T_(UP)) * 0.3 + 0.1 * awake)
        cap.visible = t > T_(GONE + 2); cap.position.copy(p).add(tmp.set(0, r * 0.62, 0)).addScaledVector(letters[7].right, -r * 0.16); cap.scale.setScalar(r * 0.72); cap.rotation.set(0, letters[7].yaw, 0.2 + 0.05 * Math.sin(t * 2) + 0.25 * boing(t, T_(UP), 12, 3), 'YXZ')

        // ---------- the line on the map ----------
        marks.forEach(({ p: at, q: turn }, i) => dash.put(i, at, turn, size.set(0.42, 1, 1).multiplyScalar(Math.max(1e-3, pop(part(t, T_(5) + i * 0.018, T_(5) + i * 0.018 + 0.25)) * (1 - ramp(t, T_(GONE), T_(GONE + 1))))))); dash.send(); dash.mesh.visible = t > T_(5) && t < T_(GONE + 1)
        const up = pop(part(t, T_(5.4), T_(6.4))) * (1 - ramp(t, T_(GONE), T_(GONE + 1))); board.visible = up > 0.01; board.scale.setScalar(Math.max(0.01, up))

        // ---------- rockets and ropes ----------
        ORDER.forEach((j) => {
          fly(j, t, a, dir); const lit = t > fire(j) - 0.12 && t < burstAt(j), grow = lerp(1, BIG, ramp(t, fire(j) + 0.25, hook(j) - 0.7)), live = t < burstAt(j), scale = live ? grow : 0
          if (t > fire(j) && t < hook(j) && flown(j, t) < 0.02) dir.set(0, 1, 0)
          q.setFromUnitVectors(UPDIR, dir); fleet.put(j, a, q, scale); fires.put(j, a, q, size.set(grow, grow * (0.8 + 0.35 * Math.sin(t * 60 + j)) * (t > T_(PULL) ? 1.5 : 1), grow).multiplyScalar(lit ? 1 : 0.001))
          // The rope follows the way the rocket took, until its loop is over the letter. Then it goes tight.
          const tie = ramp(t, hook(j) - 0.1, hook(j) + 0.3), loose = part(t, OFF, OFF + 0.7), thick = lerp(0.006, 0.055, ramp(t, fire(j) + 0.25, hook(j) - 0.7)), k = flown(j, t); hooked(j, t, b); if (t > OFF) b.copy(a).addScaledVector(pull[j], -ROPE); last.copy(a)
          for (let n = 0; n < LINKS; n++) {
            const e = (n + 1) / LINKS; ways[j].getPointAt(Math.max(0, k - (e * lerp(0.6, ROPE + 0.4, ramp(t, fire(j), hook(j)))) / LONG[j]), p); c.lerpVectors(a, b, e); c.y -= 0.5 * Math.sin(e * Math.PI) * (1 - ramp(t, hook(j) + 0.1, T_(PULL - 0.2))); p.lerp(c, t < hook(j) - 0.1 ? 0 : tie)
            if (loose) p.y -= loose * loose * 5 * e
            const long = Math.max(1e-3, p.distanceTo(last)); q.setFromUnitVectors(UPDIR, dir.subVectors(p, last).divideScalar(long)); rope.put(j * LINKS + n, last, q, size.set(thick, long, thick).multiplyScalar(loose < 1 && live ? 1 : 0.001)); last.copy(p)
          }
          q.setFromAxisAngle(UPDIR, letters[j + 3].yaw); knot.put(j, last, q, loose < 1 && live ? lerp(0.03, 0.42, ramp(t, fire(j) + 0.5, hook(j))) : 0.001)
          for (let n = 0; n < 34; n++) { const age = ((t * 1.0 + dice(j, n)) % 1) * 0.75, s = t - age, on = s > fire(j) - 0.1 && s < burstAt(j); if (on) { fly(j, s, soot, dir); const g = lerp(1, BIG, ramp(s, fire(j) + 0.25, hook(j) - 0.7)); soot.addScaledVector(dir, -(0.1 + age * 1.1) * g * 0.55); soot.x += (dice(n, 3) - 0.5) * age * 0.5 * g; soot.z += (dice(n, 7) - 0.5) * age * 0.5 * g; smoke.put(j * 34 + n, soot, (0.1 + 0.3 * age) * g, age < 0.2 ? FLAME : ASH, (1 - age / 0.75) * (age < 0.2 ? 0.9 : 0.4)) } else smoke.put(j * 34 + n, UPDIR, 0, ASH, 0) }
        })
        fleet.send(); fires.send(); rope.send(); knot.send(); smoke.send()

        // ---------- the button ----------
        const push = ramp(t, T_(PRESS) - 0.12, T_(PRESS)); bar.position.y = 0.12 - 0.075 * push; const bend = hold(t, T_(18.6), T_(19.4), T_(PRESS + 0.5), T_(PRESS + 1.2)); boss.g.rotation.x = 0.1 * bend + 0.14 * push * bend; boss.armL.rotation.x = boss.armR.rotation.x = -lerp(1.6, 1.15, push) * bend - 2.9 * ramp(t, T_(PRESS + 0.8), T_(PRESS + 1.4)); boss.head.rotation.x = -0.5 * ramp(t, T_(PRESS + 1), T_(PRESS + 2))
      },
    }
  },
})
const facing = new T.Matrix4()
