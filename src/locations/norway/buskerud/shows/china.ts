import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { goat } from '../models'
import { RIM } from '../parts'
import { HOUSE, NAME, TREE, bedding, beside, chart, clear, county, grip, inside, isTall, repaint, route, seen, trace } from '../stage'

export const title = 'The goat drank the paint'

/** From the blue works over the river in Numedal and along the border, to where there is something left to paint. */
const RIDE: P2[] = [[12.75, 2.75], [12.0, 3.8], [11.0, 4.9], [9.6, 6.3], [7.6, 7.0], [5.0, 7.2], [2.0, 7.35], [-1.5, 7.5], [-4.2, 7.9]]
const LAGEN: P2[] = [[9.95, 5.12], [10.88, 5.71], [11.82, 6.27]], RIVER: P2[] = [[7.6, 3.7], [9.01, 4.55], ...LAGEN, [12.87, 6.6]]

export default defineFinale({
  text: 'Not all of the blue from Blaafarveværket was meant to be seen. It went to potteries and glassworks, of course, but also to paper mills. A little blue in the paper makes it look whiter. Nobody has recommended it for goats.',
  source: 'https://snl.no/Blaafarveværket',

  // A goat drinks the paint of a china painter at the real blue works, and sneezes. The whole county turns into blue and white china. The land next door is still blank, so she takes the goat and paints the name on it.
  show(stage) {
    const { kit, root, sound, target, perform } = stage, tall = isTall(), SNEEZE = 2.3, UP = 3.0, GO = 3.45, NEAR = 5.7, DONE = 12.2, STOP = 12.8, DAB = 14.0, PING = 16.3, AGAIN = 17.1, END = 19.5
    clear(stage, [-7, 5.5, 13, 13]); const land = county(stage), mine = inside(), p = V(), a = V(), b = V(), q = new T.Quaternion(), HIGH = V(0, 1, 0)

    // ---------- the name on the empty land, and the way there ----------
    const name = onLand(stage, NAME, land.ground, { at: [1.2, 10.1], wide: 12.2 }), S = name.size, W = name.wide / 2, first = name.strokes[0].at(0), B0 = name.put(first.x - 0.25, first.y - 0.02), way = route([...RIDE, [B0.x, B0.z]], name, pen(name.strokes, 0.22), { up: (x, z) => 0.4 * Math.max(0, 1 - (beside(RIVER, x, z) / 0.5) ** 2), lift: 0.35 })
    const ink = trace(way.way.filter((s) => s.on && s.d > way.T0).map((s) => [s.x, s.z, s.d]), 0.75), { bed, floor } = bedding(land, ink.near, 0.94, 0.3, 0.74), LAST = name.put(W + 0.42, -0.06), stop = V(LAST.x + 0.35, floor(LAST.x + 0.35, LAST.z), LAST.z)
    land.aside((x, z, kind) => ((kind === TREE || kind === HOUSE) && beside(RIDE, x, z) < (kind === TREE ? 0.2 : 0.35) ? 0 : -1))
    const works = target('blue'), at = V().setFromMatrixPosition(works.matrixWorld), own = { value: chart((x, z) => (mine(x, z) ? 1 : 0)) }, u = { ink: ink.map, box: ink.box, bed, own, now: { value: 0 }, head: { value: 0 }, there: { value: 0 } }
    const spread = `float wave(vec2 p){return smoothstep(0.,.5,(now-${SNEEZE.toFixed(2)})*(5.+(now-${SNEEZE.toFixed(2)})*2.6)-distance(p,vec2(${at.x.toFixed(2)},${at.z.toFixed(2)}))+.9*ns(p*1.3))*there;}`
    repaint(stage, land, 'buskerud china', u, {
      head: `uniform sampler2D ink,bed,own;uniform vec4 box;uniform float now,head,there;${spread}
        vec3 china(vec3 c){float l=dot(c,vec3(.3,.55,.15));return mix(mix(vec3(.012,.035,.26),vec3(.075,.19,.62),smoothstep(.0,.22,l)),vec3(.93,.95,.98),smoothstep(.2,.62,l));}`,
      shape: 'vec2 at=home.z==1.||home.z==3.?home.xy:w.xz;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>=0.)w.y-=1.4*there;',
      color: `float k=wave(w.xz);if(k>0.){vec3 n=china(c);
        if(home.z==0.){float l=dot(c,vec3(.3,.55,.15)),in1=smoothstep(.45,.55,texture2D(own,uvOf(w.xz)).r);vec3 white=vec3(.93,.95,.975)*(.965+.035*step(.5,h1(floor(w.xz*3.))));
          vec3 pic=mix(vec3(.06,.17,.58),vec3(.40,.55,.87),smoothstep(.08,.30,l+.05*(ns(w.xz*4.)-.5)));pic=mix(pic,vec3(.90,.94,.99),smoothstep(.34,.62,l));n=mix(white,pic,in1);
          vec2 o=vec2((w.x*${Math.cos(RIM.turn).toFixed(4)}-w.z*${Math.sin(RIM.turn).toFixed(4)})/${RIM.squeeze},w.x*${Math.sin(RIM.turn).toFixed(4)}+w.z*${Math.cos(RIM.turn).toFixed(4)});float r=length(o),f=atan(o.y,o.x)*9.5493;
          vec2 g=vec2((fract(f)-.5)*2.75,r-25.25);float gr=length(g),ga=atan(g.y,g.x),petal=.34+.13*cos(ga*5.);float rim=max(max(1.-smoothstep(.05,.08,abs(r-26.35)),1.-smoothstep(.02,.05,abs(r-24.25))),max((1.-smoothstep(petal-.03,petal,gr))*smoothstep(.1,.13,gr),1.-smoothstep(.045,.075,abs(g.y-.34*sin(f*6.2832+1.57)))*1.));
          if(r>24.1)n=mix(white,vec3(.06,.16,.58),rim);
          vec2 d=rd(ink,box,w.xz);float e=${(0.088 * S).toFixed(4)}*(.93+.2*ns(vec2(d.y*2.2,3.))),got=(1.-smoothstep(e-.02,e+.012,d.x))*smoothstep(0.,.12,head-d.y);float hair=ns(vec2(d.x*46.,d.y*1.7))*.5+.5*smoothstep(.35,1.,d.x/e);n=mix(n,mix(vec3(.05,.15,.60),vec3(.008,.03,.27),hair),got);}
        c=mix(c,n,k);glow=k*vec3(.018,.025,.05);}`,
      lamp: 'float k=wave(w.xz);c=mix(c,vec3(.05,.12,.45),k);',
      water: 'float k=wave(vSea.xz);c=mix(c,mix(vec3(.02,.07,.46),vec3(.45,.6,.93),smoothstep(.08,.5,c.g)),k);',
    })

    // ---------- the painter, her brush, her bucket, and the goat ----------
    const K = 1.05, she = kit.person(root, 0, 0, 0, { coat: '#f4f1ea', trousers: '#3b4d7a', hair: '#a8542c' }), apron = kit.live(she.g); kit.box(apron, '#c8553d', 0.15, 0.17, 0.02, 0, 0.12, 0.095); kit.ball(she.head, '#a8542c', 0.05, 0, 0.17, -0.05); kit.ball(she.head, '#c8372d', 0.022, 0.04, 0.17, -0.02)
    const brush = kit.live(root); kit.rod(brush, '#e2b04a', [0, 0.1, 0], [0, 0.72, 0], 0.014); kit.disk(brush, '#c9ccd2', 0.026, 0.05, 0, 0.08, 0, 0.022, 8); const tip = kit.cone(brush, '#1c3fae', 0.034, 0.13, 0, -0.04, 0, 9); tip.rotation.x = Math.PI; tip.position.y = 0.09
    const pail = kit.live(root); kit.disk(pail, '#fbfbf8', 0.1, 0.13, 0, 0, 0, 0.12, 16); const rest = kit.live(pail); kit.disk(rest, kit.lit('#1f46c8'), 0.108, 0.012, 0, 0, 0, 0.108, 16)
    const SIZE = 0.95, billy = goat(kit, root, SIZE, '#fbfaf6'), beard = kit.live(billy.b); kit.ball(beard, '#2348c4', 0.05, 0.315, 0.445, 0, 0.034, 0.04); kit.cone(beard, '#2348c4', 0.036, 0.22, 0.275, 0.425, 0, 6).rotation.x = Math.PI
    const FLOWERS: [number, number, number, number][] = [[0.03, 0.32, 1, 0.062], [-0.11, 0.27, 1, 0.05], [0.12, 0.25, 1, 0.042], [-0.02, 0.21, 1, 0.034], [-0.17, 0.33, 1, 0.034], [0.18, 0.37, 1, 0.034]], decor = FLOWERS.map(([x, y, , r]) => { const g = kit.live(billy.b), k = 1 - ((x / 0.2) ** 2 + ((y - 0.27) / 0.13) ** 2) * 0.55; g.position.set(x, y, -(0.112 * Math.sqrt(Math.max(0.2, k)) + 0.004)); g.rotation.set(0.5 * ((y - 0.27) / 0.13), Math.PI - 1.2 * x, 0); for (let i = 0; i < 6; i++) { const w = (i / 6) * TAU; kit.ball(g, '#1c3fae', r * 0.42, Math.cos(w) * r * 0.62, Math.sin(w) * r * 0.62, 0, r * 0.42, 0.007) } kit.ball(g, '#fbfaf6', r * 0.27, 0, 0, 0.006, r * 0.27, 0.007); return g })
    const vine = kit.live(billy.b); for (const [x0, y0, x1, y1] of [[-0.09, 0.22, -0.16, 0.2], [0.07, 0.2, 0.15, 0.2], [0.1, 0.33, 0.14, 0.31]] as const) kit.rod(vine, '#3b63d8', [x0, y0, -0.108], [x1, y1, -0.092], 0.007)
    // Blue hooves leave prints wherever the brush is lifted.
    const HOOVES = way.way.filter((s, i) => i % 8 === 0 && !s.on && s.d > way.T0).map((s, i) => ({ s, i })), prints = crowd(root, mould((g) => kit.ball(g, '#2348c4', 0.036, 0, 0, 0, 0.012, 0.027)), HOOVES.length + 14), mist = crowd(root, mould((g) => kit.ball(g, '#2f55d8', 0.05)), 70)

    const local = (x: number, z: number) => works.localToWorld(V(x, 0, z)), goat0 = local(-0.22, 1.12), pail0 = local(0.2, 1.06), she0 = local(0.98, 0.62); for (const o of [goat0, pail0, she0]) o.y = Math.max(at.y, land.ground(o.x, o.z)); works.updateMatrixWorld(true); const FACE = 0.05, cupAt = works.localToWorld(V(0.82, 0.62, 0.58))
    const far = (t: number) => (t < NEAR ? way.T0 * (0.97 * pace(t, GO, NEAR, 0.1) + 0.03 * part(t, NEAR - 0.2, NEAR)) : way.T0 + (way.LONG - way.T0) * pace(t, NEAR, DONE, 0.05)), over = (d: number, out = V()) => { const s = way.at(d); return out.set(s.x, floor(s.x, s.z) + s.up, s.z) }
    // The goat is a little ahead of the brush. Behind the last letter it goes on for a few steps.
    const nose = (t: number, out: T.Vector3) => { const d = far(t); out.set(0, 0, 0); for (let i = -2; i <= 2; i++) { over(Math.min(way.LONG, d + 0.42 + i * 0.09), a); out.add(a) } out.divideScalar(5); const from = ramp(t, GO, GO + 0.4); if (from < 1) out.lerp(goat0, 1 - from); const l = ramp(t, DONE - 0.15, STOP); if (l > 0) { out.lerp(stop, l); out.y = floor(out.x, out.z) } return out }
    const wide: [number, number, number] = [1.4, 0.4, 7.4], start: [number, number, number] = [at.x + 0.22, at.y + 0.42, at.z + 0.72], end: [number, number, number] = [stop.x + 0.05, stop.y + 0.4, stop.z]
    const TUNE = [67, 71, 74, 79, 78, 74, 71, 74, 69, 72, 76, 81, 79, 76, 72, 74]
    return {
      seconds: END,
      cues: [
        ...beat(0.2, 0.24, 5, (i) => sound.glide(260 + 30 * (i % 2), 190, { dur: 0.12, vol: 0.09 })), [1.35, () => sound.tune('62:.5 61:1', { bpm: 170, voice: 'wood', vol: 0.12 })], ...[1.62, 1.95].map((s, i): [number, () => void] => [s, () => sound.glide(300 + 90 * i, 520 + 150 * i, { dur: 0.22, type: 'triangle', vol: 0.06 })]),
        [SNEEZE, () => { sound.hiss({ from: 2600, to: 350, dur: 0.6, vol: 0.32 }); sound.glide(900, 180, { dur: 0.3, type: 'sawtooth', vol: 0.05 }) }], ...beat(SNEEZE + 0.15, 0.13, 18, (i) => sound.note(67 + [0, 4, 7, 12, 16, 19][i % 6] + (i > 11 ? 5 : 0), { voice: 'glass', dur: 0.9, vol: 0.055 })), [UP, () => sound.glide(240, 520, { dur: 0.2, vol: 0.07 })],
        ...beat(GO + 0.1, 0.105, 84, (i) => sound.note(i % 4 === 0 ? 60 : 72, { voice: 'wood', dur: 0.04, vol: i % 4 === 0 ? 0.11 : 0.06 })), ...beat(NEAR, 0.21, 31, (i) => { sound.note(TUNE[i % 16], { voice: 'glass', dur: 0.6, vol: 0.085 }); if (i % 4 === 0) sound.note([43, 47, 45, 50][(i >> 2) % 4], { voice: 'wood', dur: 0.5, vol: 0.12 }) }), ...beat(NEAR, 0.84, 8, (i) => sound.hiss({ from: 1800, to: 2600 - 100 * i, dur: 0.6, vol: 0.05 })),
        chord(sound, DONE, [55, 59, 62, 67], { dur: 1, vol: 0.04 }), [STOP + 0.25, () => sound.tune('72:.5 69:.5', { bpm: 200, voice: 'wood', vol: 0.11 })], ...FLOWERS.map((_, i): [number, () => void] => [DAB + i * 0.33, () => { sound.note([79, 83, 86, 88, 91, 95][i], { voice: 'glass', dur: 0.5, vol: 0.1 }); sound.hiss({ from: 2200, to: 1500, dur: 0.1, vol: 0.06 }) }]),
        [PING, () => { sound.note(96, { voice: 'glass', dur: 2, vol: 0.16 }); sound.note(103, { voice: 'glass', dur: 1.6, vol: 0.07 }); perform('blue') }], ...[AGAIN, AGAIN + 0.35].map((s, i): [number, () => void] => [s, () => sound.glide(300 + 90 * i, 520 + 150 * i, { dur: 0.22, type: 'triangle', vol: 0.06 })]), [AGAIN + 0.75, () => sound.note(40, { voice: 'wood', dur: 0.15, vol: 0.2 })], [AGAIN + 1, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 230, voice: 'glass', vol: 0.09 })],
      ],
      shots: seen(tall, [
        { at: 0, turn: 4, pitch: 20, near: 0.068, high: 0.07, target: start }, { at: SNEEZE, turn: 0, pitch: 22, near: 0.065, high: 0.07, target: start }, { at: SNEEZE + 1.1, turn: -4, pitch: 32, near: 0.2, high: 0.22, target: [at.x - 1.5, 0.4, at.z + 0.8] }, ...follow((t) => nose(t, V()), GO + 0.9, NEAR - 0.6, (t) => ({ turn: -10, pitch: lerp(36, 46, ramp(t, GO, NEAR)), near: lerp(0.28, 0.86, ramp(t, GO, NEAR - 0.8)), high: lerp(0.28, 0.86, ramp(t, GO, NEAR - 0.8)), off: [2 * ramp(t, GO, NEAR - 0.8), 0, -3.4 * ramp(t, GO, NEAR - 0.8)] })),
        { at: NEAR + 1.6, turn: -13, pitch: 48, near: 0.44, high: 0.4, target: wide }, { at: DONE - 0.5, turn: -13, pitch: 46, near: 0.4, high: 0.39, target: [wide[0], wide[1], wide[2] + 0.8] }, { at: DONE + 0.2, turn: -13, pitch: 46, near: 0.4, high: 0.39, target: [wide[0], wide[1], wide[2] + 0.8] },
        { at: STOP + 0.9, turn: -18, pitch: 22, near: 0.062, high: 0.07, target: end }, { at: PING + 0.35, turn: -18, pitch: 21, near: 0.058, high: 0.066, target: end }, { at: AGAIN + 0.8, turn: -16, pitch: 22, near: 0.06, high: 0.07, target: end }, { at: END - 0.9, turn: -13, pitch: 47, near: 0.44, high: 0.4, target: [wide[0] + 0.4, wide[1], wide[2] + 0.4] }, { at: END, turn: -13, pitch: 47, near: 0.44, high: 0.4, target: [wide[0] + 0.4, wide[1], wide[2] + 0.4] },
      ]),
      light: (t) => ({ night: 0, sky: ['#7fb0e6', '#f4f6fb'], sun: '#fff8ea', much: 0.75 * ramp(t, SNEEZE, SNEEZE + 1.5) * (1 - ramp(t, END - 0.6, END)) }),
      play(t) {
        const d = far(t); u.now.value = t; u.head.value = t > NEAR ? d : 0; u.there.value = hold(t, 0, 0.3, END - 0.3, END)
        // The goat. It has no regrets.
        const inhale = Math.max(hold(t, 1.55, SNEEZE - 0.08, SNEEZE - 0.05, SNEEZE), hold(t, AGAIN, AGAIN + 0.65, AGAIN + 0.72, AGAIN + 0.85)), out = hold(t, SNEEZE - 0.02, SNEEZE + 0.05, SNEEZE + 0.2, SNEEZE + 0.5), gallop = hold(t, GO, GO + 0.15, STOP - 0.25, STOP), sip = hold(t, -1, 0, 1.15, 1.4)
        nose(t, billy.g.position); nose(t + 0.05, a); nose(t - 0.05, b); a.sub(b).setY(a.y * 0.6); if (t > GO + 0.05 && t < STOP - 0.1 && a.length() > 0.01) steer(q, a); else q.setFromAxisAngle(HIGH, t < GO + 0.1 ? FACE - 0.05 : lerp(0, Math.PI - 0.25, ramp(t, STOP - 0.1, STOP + 0.5))); billy.g.quaternion.copy(q)
        billy.trot(gallop * t * 24); billy.b.position.y += 0.05 * Math.abs(Math.sin(t * 12)) * gallop - 0.03 * out; billy.b.rotation.z = -0.26 * sip + 0.25 * inhale - 0.42 * out + 0.03 * Math.sin(t * 13) * sip + 0.1 * gallop * Math.sin(t * 24); billy.b.rotation.x = 0.14 * Math.sin(t * 60) * hold(t, PING, PING + 0.02, PING + 0.05, PING + 0.35) * 0.3; beard.visible = t > 0.35; billy.g.scale.setScalar(SIZE * (1 + 0.08 * inhale))
        decor.forEach((g, i) => { const k = pop(part(t, DAB + i * 0.33, DAB + 0.18 + i * 0.33)); g.visible = t > DAB + i * 0.33; g.scale.setScalar(Math.max(0.01, k)) }); vine.visible = t > PING - 0.4
        pail.position.copy(pail0); pail.visible = t < NEAR; rest.position.y = lerp(0.115, 0.02, part(t, 0.1, 1.2)); rest.scale.setScalar(lerp(1.05, 0.9, part(t, 0.1, 1.2)))

        // She paints a cup, wants more blue, rides, and tidies up after both of them.
        const sit = hold(t, UP + 0.2, UP + 0.35, STOP + 0.1, STOP + 0.4), climb = part(t, UP, UP + 0.4), off = part(t, STOP + 0.1, STOP + 0.55), side = V(stop.x + 0.42, 0, stop.z + 0.16); side.y = floor(side.x, side.z); const seat = p.set(-0.05, 0.215, 0).applyQuaternion(billy.g.quaternion).multiplyScalar(SIZE).add(billy.g.position); seat.y += 0.05 * Math.abs(Math.sin(t * 12)) * gallop
        if (t < STOP + 0.1) she.g.position.lerpVectors(she0, seat, climb); else she.g.position.lerpVectors(seat, side, off); she.g.position.y += 0.35 * hop(climb, 0, 1) + 0.2 * hop(off, 0, 1); she.g.scale.setScalar(K * 0.92)
        const head = Math.atan2(a.set(1, 0, 0).applyQuaternion(billy.g.quaternion).x, a.z), before = lerp(-1.75, -1.15, ramp(t, 1.2, 1.45)), after = -1.35 + 0.9 * ramp(t, PING + 0.15, PING + 0.4) * (1 - ramp(t, AGAIN + 0.1, AGAIN + 0.35)); const turn = climb <= 0 ? before : off <= 0 ? head : lerp(Math.PI / 2, Math.PI * 2 + after, off); she.g.rotation.set(0, turn, 0)
        for (const [l, s] of [[she.legL, -1], [she.legR, 1]] as const) l.rotation.set(-0.35 * sit, 0, s * 0.95 * sit); she.head.rotation.set(0.12 * hold(t, 1.4, 1.6, SNEEZE, SNEEZE + 0.1), 0, 0.16 * hold(t, PING + 0.3, PING + 0.6, AGAIN, AGAIN + 0.2)); she.head.position.y = 0.36 + 0.05 * hop(t, SNEEZE, SNEEZE + 0.35)
        // The brush: on the cup, on the land, on the goat.
        const dabs = part(t, DAB - 0.15, DAB + 1.9), n = Math.min(5, Math.max(0, Math.floor((t - DAB + 0.12) / 0.33))), onGoat = hold(t, STOP + 0.6, DAB - 0.1, PING - 0.15, PING + 0.1); she.g.updateMatrix(); const hand = V(0.12, 0.3, 0.2).applyMatrix4(she.g.matrix)
        const point = V(); if (t < 1.25) point.copy(cupAt).add(b.set(0, 0.03 * Math.sin(t * 9), 0.03 * Math.cos(t * 9))); else if (t < GO) { point.copy(hand).add(b.set(0, 0.34, 0)); point.lerp(cupAt, 1 - ramp(t, 1.25, 1.5)) } else if (t < STOP) { over(d, point); point.y += 0.03; if (t < NEAR) point.y += 0.25; b.copy(hand).add(V(0, 0.34, 0)); point.lerp(b, Math.max(1 - ramp(t, GO, NEAR - 0.1), ramp(t, DONE, DONE + 0.3))) } else { billy.g.updateMatrixWorld(true); decor[n].getWorldPosition(b); b.z += 0.03 + 0.06 * Math.abs(Math.sin(((t - DAB) / 0.33) * Math.PI)) * (dabs < 1 ? 1 : 0); point.copy(hand).add(V(0.02, 0.34, 0)).lerp(b, onGoat) }
        a.copy(hand).sub(point); const reach = Math.max(0.3, a.length()); brush.position.copy(point); brush.quaternion.setFromUnitVectors(HIGH, a.normalize()); brush.scale.set(1, Math.max(0.75, (reach + 0.16) / 0.72), 1)
        const inv = she.g.matrix.clone().invert(); grip(she.armR, a.copy(hand).applyMatrix4(inv)); if (gallop > 0.1) grip(she.armL, b.set(-0.07, 0.17, 0.2)); else { she.armL.scale.setScalar(1); she.armL.rotation.set(-0.3, 0, -0.5 - 0.5 * hold(t, 1.45, 1.6, UP, UP + 0.1)) }
        // Not again.
        const hush = hold(t, AGAIN + 0.3, AGAIN + 0.6, END, END + 1); if (hush > 0) { billy.g.updateMatrixWorld(true); billy.b.localToWorld(a.set(0.36, 0.47, 0.02)); she.g.position.lerp(V(a.x + 0.16, she.g.position.y, stop.z + 0.3), hush); she.g.rotation.y = turn - 0.75 * hush; she.g.updateMatrix(); a.applyMatrix4(she.g.matrix.clone().invert()); grip(she.armL, a) }

        HOOVES.forEach(({ s, i }) => { over(s.d, p); p.y = floor(p.x, p.z) + 0.008; p.z += i % 2 ? 0.075 : -0.075; prints.put(i, p, q.identity(), d > s.d + 0.35 ? 1 : 0) })
        for (let i = 0; i < 14; i++) { const k = i / 13; p.set(lerp(LAST.x - 0.35, stop.x - 0.1, k), 0, stop.z + (i % 2 ? 0.07 : -0.07)); p.y = floor(p.x, p.z) + 0.008; prints.put(HOOVES.length + i, p, q.identity(), t > lerp(DONE, STOP, k) ? 1.25 : 0) } prints.send()
        // One sneeze.
        billy.b.updateWorldMatrix(true, false); if (t < GO) billy.b.localToWorld(b.set(0.34, 0.46, 0)); for (let i = 0; i < mist.n; i++) { const k = part(t, SNEEZE + 0.12 * dice(i), SNEEZE + 0.7 + 0.5 * dice(i, 1)), w = dice(i, 2) * TAU, r = 1.6 * (1 - (1 - k) ** 2) * (0.3 + 0.7 * dice(i, 3)); p.set(b.x + r * (0.75 + 0.4 * Math.cos(w)), b.y + r * 0.55 * Math.sin(w) + 0.25 * k, b.z + r * 0.8 * Math.cos(w * 1.7)); mist.put(i, p, q.identity(), k > 0 && k < 1 ? (0.6 + 1.6 * k) * (1 - k * k) : 0) } mist.send()
      },
    }
  },
})
