import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp, smooth } from '@/engine/ease'
import { coat } from '@/engine/landscape'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, away } from '@/engine/stagecraft'
import { cast, type Who } from '../cast'
import { COUNTIES, atlas, clear, isTall, land, score, views, type County } from '../stage'

export const title = 'Morning Mood, for fifteen counties and a triangle'

/** From the south to the north, and where each of them stands. */
const SEATS: [County, number, number][] = [['agder', -16.4, 16.9], ['rogaland', -18.2, 14.6], ['telemark', -14.3, 14.7], ['vestfold', -11.95, 15.5], ['ostfold', -9.7, 15.4], ['oslo', -10.9, 13.1], ['akershus', -9.1, 13], ['buskerud', -12.9, 12], ['vestland', -17, 9.7], ['innlandet', -10.4, 8.6], ['more-romsdal', -14.4, 4.9], ['trondelag', -8.9, 1.9], ['nordland', -3.6, -6.6], ['troms', 1.9, -14], ['finnmark', 8, -16.6]]
const HUES = ['#ff4a5e', '#ffffff', '#5b8dff']
const WAVE = 'vec3 w=position;w.z+=.35*sin(w.x*.55+time*1.1)+.18*sin(w.x*1.3-time*1.7);w.y+=.12*sin(w.x*.8+time*.9);'

export default defineFinale({
  text: 'The whole world hears a Norwegian fjord at sunrise in Morning Mood. But Edvard Grieg wrote it for a scene in Peer Gynt where the sun comes up over the Moroccan desert: Peer has been left behind there, and sits in a tree and defends himself against monkeys.',
  source: 'https://en.wikipedia.org/wiki/Morning_Mood',

  // It is still night. Edvard Grieg taps on his stand. Every note belongs to somebody in another county, and each one sends a ribbon of light into the sky. When all of them play, the ribbons are woven into a flag of northern lights. The polar bear has one single note, and has been counting since the beginning.
  show(stage) {
    const { kit, root, sound, sparks } = stage, tall = isTall(), { floor } = land(), GO = 1.9, STEP = 0.36, TUNE = [79, 76, 74, 72, 74, 76, 79, 76, 74, 72, 74, 76, 79, 76, 79, 81, 76, 81, 79, 76, 74, 72], ALL = GO + TUNE.length * STEP + 0.35, BEAR = ALL + 3.4, TING = BEAR + 2.3, END = TING + 6.6, clock = { t: 0 }
    clear(stage, (x, z) => SEATS.some(([, a, b]) => Math.hypot(x - a, z - b) < 1.15) || Math.hypot(x + 5.6, z - 9.6) < 1.6); away(root, stage.target('slowtv'))

    // ---------- the players ----------
    const spots = SEATS.map(([, x, z]) => V(x, floor(x, z), z)), band = cast(kit, root, ...SEATS.map(([w]) => w as Who)), bear = cast(kit, root, 'svalbard')[0], ICE = V(1.2, 0, -21.2), floe = kit.live(root, ICE.x, 0, ICE.z); kit.disk(floe, '#f4fafd', 1.15, 0.16, 0, -0.04, 0, 1.0, 11)
    const beam = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float h;varying vec3 c;attribute vec3 position2;void main(){h=uv.y;c=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;varying vec3 c;void main(){gl_FragColor=vec4(c*pow(1.-h,1.7)*.42,1.);}' }); beam.vertexShader = beam.vertexShader.replace('attribute vec3 position2;', '')
    const beams = new T.InstancedMesh(new T.CylinderGeometry(0.42, 0.62, 1, 18, 1, true).translate(0, 0.5, 0), beam, 16); beams.userData.keep = beams.userData.live = beams.userData.ghost = true; beams.frustumCulled = false; root.add(beams); for (let i = 0; i < 16; i++) beams.setColorAt(i, new T.Color(i === 15 ? '#7f9fd0' : HUES[i % 3]))
    const triangle = kit.live(root); { const v: [number, number, number][] = [[-0.2, 0, 0], [0.2, 0, 0], [0, 0.34, 0]]; for (let i = 0; i < 3; i++) kit.rod(triangle, '#e6ebf0', v[i], v[(i + 1) % 3], 0.02); kit.rod(triangle, '#c23a2c', [0, 0.34, 0], [0, 0.55, 0], 0.008) } const stick = kit.live(root); kit.rod(stick, '#e6ebf0', [0, 0, 0], [0.26, 0.05, 0], 0.014)

    // ---------- Edvard Grieg, 1.52 m and today a bit more ----------
    const PLACE = V(-5.6, 0, 9.6), master = kit.live(root, PLACE.x, 0.0, PLACE.z), big = 3.1; kit.box(master, '#6b4128', 1.5, 0.35, 1.3, 0, 0, 0); kit.box(master, '#8a5636', 1.6, 0.06, 1.4, 0, 0.35, 0)
    const him = kit.person(master, 0, 0.41, 0, { coat: '#2a2a33', trousers: '#2a2a33', hair: '#e9e6de', size: big }); for (let i = 0; i < 9; i++) { const a = -0.2 + (i / 8) * (Math.PI + 0.4); kit.ball(him.head, '#e9e6de', 0.045, Math.cos(a) * 0.075, 0.03 + 0.045 * Math.sin(i * 2), -Math.sin(a) * 0.07, 0.055, 0.045) } for (const s of [-1, 1]) kit.ball(him.head, '#e9e6de', 0.04, s * 0.032, -0.022, 0.083, 0.017, 0.016); for (const s of [-1, 1]) kit.cut(him.g, '#2a2a33', [[-0.05, 0], [0.05, 0], [0.02, -0.2]], 0.012, s * 0.045, 0.2, -0.085)
    const baton = kit.live(him.armR, 0.0, -0.2, 0.02); kit.rod(baton, '#fbf8f0', [0, 0, 0], [0, -0.05, 0.24], 0.008); const desk = kit.live(master, 0, 0.41, -0.95); kit.rod(desk, '#6b4128', [0, 0, 0], [0, 0.75, 0], 0.035); const sheet = kit.box(desk, '#fbf6e6', 0.62, 0.02, 0.4, 0, 0.75, 0); sheet.rotation.x = 0.5

    // ---------- the land glows where it plays ----------
    const { map, uv } = atlas(), level = new T.DataTexture(new Uint8Array(16 * 4), 16, 1), glow = { map: { value: map }, level: { value: level }, much: { value: 1 } }
    const lit = coat(stage, glow, `vec4 m=texture2D(map,${uv});if(m.a>.5){vec4 l=texture2D(level,vec2((floor(m.r*255.+.5)+.5)/16.,.5));float a=l.a*much;c=vec4(mix(c.rgb,l.rgb,.75),a*.85);glow=.8*a;}`, (x, z) => Math.hypot(x, z) < 27 && floor(x, z) > 0)

    // ---------- the ribbons and what they become ----------
    const W = tall ? 12.5 : 17, H = (W * 16) / 22, SKY = V(tall ? -8.6 : -7.2, tall ? 10.4 : 9.6, -3), aim = new T.Group(); aim.position.copy(SKY); aim.rotation.y = 0.1; root.add(aim); aim.updateMatrixWorld()
    const time = { value: 0 }, shown = { value: 0 }, dim = { value: 1 }, pale = { value: 0 }, curtain = new T.Mesh(new T.PlaneGeometry(W, H, 90, 16), new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { time, shown, dim, pale }, vertexShader: `varying vec2 v;uniform float time;void main(){v=uv;${WAVE}gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}`,
      fragmentShader: `varying vec2 v;uniform float time,shown,dim,pale;float h(float x){return fract(sin(x*91.7)*4375.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
        void main(){vec2 p=vec2(v.x*22.,v.y*16.+.5*n(v.x*9.+time*.7)-.25);if(v.x>shown)discard;float a=n(v.x*46.+time*1.6)*.55+n(v.x*120.-time*2.3)*.3+n(v.x*13.+time*.5)*.35;
        float q=.12,bx=smoothstep(7.-q,7.+q,p.x)*smoothstep(9.+q,9.-q,p.x),by=smoothstep(7.-q,7.+q,p.y)*smoothstep(9.+q,9.-q,p.y),wx=smoothstep(6.-q,6.+q,p.x)*smoothstep(10.+q,10.-q,p.x),wy=smoothstep(6.-q,6.+q,p.y)*smoothstep(10.+q,10.-q,p.y);vec3 c=mix(vec3(.93,.07,.2),vec3(.95,1.,.98),max(wx,wy));c=mix(c,vec3(.1,.27,.95),max(bx,by));
        float edge=smoothstep(0.,.03+.12*n(v.x*34.+time),v.y)*smoothstep(1.,.9-.1*n(v.x*27.-time),v.y)*smoothstep(0.,.012,v.x)*smoothstep(1.,.985,v.x);float front=exp(-(shown-v.x)*16.)*step(shown,.999);gl_FragColor=vec4(c*(.72+.55*a)+front,edge*dim*(mix(.72,.88,pale)+.28*a));}`,
    })); curtain.userData.keep = curtain.userData.ghost = true; curtain.frustumCulled = false; curtain.renderOrder = 4; aim.add(curtain)
    const ribbon = spots.map((s, i) => {
      const row = i / 14, end = V(-W / 2, (row - 0.5) * H * 0.94, 0).applyMatrix4(aim.matrixWorld), left = V(end.x - 3.5 - 2 * dice(i), end.y - 0.6, end.z), c = new T.CubicBezierCurve3(s.clone().setY(s.y + 0.5), s.clone().setY(s.y + 5 + 2 * dice(i, 2)), left, end), n = 60, pos: number[] = [], us: number[] = [], ix: number[] = []
      for (let k = 0; k <= n; k++) { const p = c.getPoint(k / n), wide = lerp(0.16, (H / 15) * 0.5, k / n); pos.push(p.x, p.y - wide, p.z, p.x, p.y + wide, p.z); us.push(k / n, 0, k / n, 1); if (k < n) { const q = k * 2; ix.push(q, q + 2, q + 1, q + 2, q + 3, q + 1) } }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(us, 2)).setIndex(ix), u = { head: { value: 0 }, tail: { value: 0 }, much: { value: 1 }, time, hue: { value: new T.Color(HUES[i % 3]) } }
      const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 v;uniform float time;void main(){v=uv;vec3 w=position;w.y+=.22*sin(uv.x*11.-time*2.)*uv.x*(1.-uv.x)*4.;w.x+=.2*sin(uv.x*8.+time*1.4)*uv.x*(1.-uv.x)*4.;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec2 v;uniform float head,tail,much,time;uniform vec3 hue;void main(){if(v.x>head||v.x<tail)discard;float e=pow(sin(v.y*3.1416),1.4),f=exp(-(head-v.x)*14.);gl_FragColor=vec4(mix(hue,vec3(1.),f*.8)*e*much*(.6+.25*sin(v.x*30.-time*6.)+f),1.);}' }))
      m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; m.renderOrder = 3; root.add(m); return { m, u }
    })
    // Everybody has a note, and later ones come in twice.
    const note = SEATS.map((_, i) => GO + i * STEP), again = TUNE.map((_, i) => ({ at: GO + i * STEP, who: i % 15 })), p = V(), q = new T.Quaternion(), m4 = new T.Matrix4(), size = V(), sun = kit.live(root); kit.ball(sun, kit.lit('#ffdf9a'), 1.7); kit.halo(sun, '#ffb45e', 16, 0, 0, 0, { always: true, strength: 0.7 })
    const wide: [number, number, number] = tall ? [-7.6, 4.2, 2] : [-7.2, 4.6, 0]
    return {
      seconds: END,
      cues: [
        ...[0.7, 0.9, 1.1].map((s): Cue => [s, () => sound.note(86, { voice: 'wood', dur: 0.06, vol: 0.16 })]),
        ...TUNE.map((n, i): Cue => [GO + i * STEP, () => { sound.note(n, { voice: i % 12 < 6 ? 'glass' : 'organ', dur: 0.62, vol: i % 12 < 6 ? 0.12 : 0.085 }); if (i > 11) sound.note(n - 12, { voice: 'brass', dur: 0.4, vol: 0.035 }); if (i % 6 === 0) [48, 55, 60, 64].forEach((k) => sound.note(k + (i === 12 ? 5 : 0), { voice: 'organ', dur: 2, vol: 0.03 + i * 0.0012 })) }]),
        [ALL - 0.5, () => sound.glide(300, 1200, { dur: 0.5, vol: 0.05 })], [ALL, () => { sound.hiss({ from: 500, to: 3200, dur: 0.6, vol: 0.2 }); [36, 43, 48, 55, 60, 64, 67, 72, 76, 79].forEach((n) => sound.note(n, { voice: 'brass', dur: 2, vol: 0.055 })); sound.note(24, { voice: 'wood', dur: 1, vol: 0.4 }) }], ...score(stage, ALL, 166, 3, [{ voice: 'organ', vol: 0.09, bars: ['79 76 74', '72 74 76', '79:2 r:1'] }, { voice: 'organ', vol: 0.05, up: 12, bars: ['79 76 74', '72 74 76', '79:2 r:1'] }]),
        ...[0.5, 0.95, 1.4].map((d): Cue => [BEAR + d, () => sound.hiss({ from: 900, to: 700, dur: 0.05, vol: 0.05 })]), [TING, () => { [96, 103, 108].forEach((n, i) => sound.note(n, { voice: 'glass', dur: 1.8, vol: 0.14 - i * 0.04 })); sparks.burst(V(ICE.x + 0.9, 1.4, ICE.z), { n: 40, colors: ['#ffffff', '#fff0b8'], speed: 1.6, up: 0.8, gravity: 0.6, size: 0.05 }) }],
        ...score(stage, TING + 1.1, 166, 6, [{ voice: 'organ', vol: 0.08, bars: ['79 76 74 72 74 76', '79 76 74 72:2'] }, { voice: 'brass', vol: 0.05, bars: ['60:3|64:3|67:3 57:3|60:3|65:3', '60:3|64:3|67:3 60:2|64:2|72:2'] }, { voice: 'wood', vol: 0.16, bars: ['36:3 41:3', '36:3 36:2'] }]),
      ] as Cue[],
      shots: views(tall, [
        { at: 0, yaw: 150, pitch: 10, near: 0.1, high: 0.112, target: [PLACE.x, 1.25, PLACE.z] }, { at: 1.3, yaw: 140, pitch: 10, near: 0.095, high: 0.104, target: [PLACE.x, 1.3, PLACE.z] }, { at: GO + 0.9, yaw: 30, pitch: 22, near: 0.32, high: 0.368, target: [-11, 1.5, 12] }, { at: GO + 7 * STEP, yaw: 18, pitch: 24, near: 0.44, high: 0.464, target: [-11, 1.5, 9] }, { at: GO + 13 * STEP, yaw: 10, pitch: 22, near: 0.62, high: 0.576, target: [-6.5, 2, 1] },
        { at: ALL - 0.2, yaw: 6, pitch: 15, near: 0.74, high: 0.688, target: wide }, { at: BEAR, yaw: 8, pitch: 14, near: 0.7, high: 0.656, target: wide }, { at: BEAR + 0.9, yaw: 24, pitch: 12, near: 0.1, high: 0.112, target: [ICE.x + 0.35, 0.72, ICE.z] }, { at: TING + 0.45, yaw: 22, pitch: 12, near: 0.092, high: 0.104, target: [ICE.x + 0.35, 0.72, ICE.z] }, { at: TING + 1.7, yaw: 6, pitch: 15, near: 0.74, high: 0.688, target: wide }, { at: END, yaw: 3, pitch: 14, near: 0.78, high: 0.72, target: wide },
      ]),
      light: (t) => ({ night: lerp(1, 0.15, ramp(t, TING + 0.3, TING + 3)), sky: [SUNRISE.sky[0], SUNRISE.sky[1]], sun: SUNRISE.sun, much: ramp(t, TING, TING + 1.5) }),
      play(t) {
        clock.t = t; const off = t > END - 0.05, dawn = ramp(t, TING + 0.1, TING + 2.8), full = ramp(t, ALL - 0.05, ALL + 0.1); time.value = t; dim.value = off ? 0 : 1; pale.value = dawn
        const data = level.image.data as Uint8Array, hue = new T.Color()
        SEATS.forEach(([who], i) => {
          const at = note[i], on = ramp(t, at - 0.03, at + 0.12), puls = Math.max(...again.map((a) => (a.who === i ? hold(t, a.at - 0.02, a.at + 0.05, a.at + 0.15, a.at + 0.7) : 0)), hold(t, ALL, ALL + 0.1, ALL + 0.5, ALL + 2)), c = band[i], s = spots[i]
          c.g.visible = !off; c.g.position.copy(s); c.g.position.y += 0.35 * hop(t, at, at + 0.32) + 0.25 * hop(t, ALL + dice(i) * 0.1, ALL + 0.45) + 0.05 * Math.abs(Math.sin(t * 8.7)) * on; c.g.rotation.y = -Math.PI / 2 + 0.5 + 0.25 * Math.sin(t * 2 + i) * on; c.g.scale.setScalar(1.65 * (0.9 + 0.1 * on)); c.go(t * 8.7 + i, 0.08 + 0.5 * Math.max(puls, full * 0.7) * (1 - hold(t, BEAR - 0.6, BEAR - 0.3, TING, TING + 0.3)))
          const h = 5 * on * (1 - 0.45 * hold(t, ALL, ALL + 0.3, END, END + 1)) * (1 - dawn); beams.setMatrixAt(i, m4.compose(p.copy(s).setY(s.y - 0.05), q.identity(), size.set(1.15, Math.max(0.001, h), 1.15)))
          hue.set(HUES[i % 3]); data.set([hue.r * 255, hue.g * 255, hue.b * 255, 255 * Math.min(1, on * (0.42 + 0.58 * puls))], COUNTIES.indexOf(who) * 4)
          const r = ribbon[i]; r.u.head.value = off ? 0 : 1.02 * smooth(part(t, at, at + 1.6)); r.u.head.value = Math.max(r.u.head.value, off ? 0 : 1.02 * part(t, ALL - 0.4, ALL)); r.u.tail.value = ramp(t, ALL + 0.6, ALL + 2.2); r.u.much.value = (0.75 + 0.5 * puls) * (1 - dawn); r.m.visible = r.u.head.value > 0 && r.u.tail.value < 1
        }); level.needsUpdate = true; glow.much.value = 1 - dawn; lit.visible = !off && dawn < 1; shown.value = part(t, ALL, ALL + 0.3); curtain.visible = shown.value > 0 && !off
        // ---------- one note ----------
        const bow = hold(t, TING + 0.05, TING + 0.3, 999, 1000), hit = ramp(t, TING - 0.16, TING), proud = Math.abs(Math.sin((t - TING) * 7)) * bow * (1 - ramp(t, TING + 1, TING + 1.4)); floe.visible = bear.g.visible = triangle.visible = stick.visible = !off; bear.g.position.set(ICE.x - 0.15, 0.12 + 0.1 * proud, ICE.z); bear.g.scale.setScalar(2); bear.g.rotation.y = -0.45; bear.go(t * 3, 0.04); bear.head!.rotation.set(0, 0.5 * hold(t, BEAR + 0.4, BEAR + 0.5, BEAR + 0.85, BEAR + 0.95) - 0.5 * hold(t, BEAR + 0.9, BEAR + 1, BEAR + 1.3, BEAR + 1.4), 0.12 * Math.sin(t * 2.5) + 0.25 * bow); triangle.position.set(ICE.x + 0.95, 0.95 + 0.1 * proud, ICE.z + 0.45); triangle.rotation.z = 0.2 * Math.sin((t - TING) * 26) * Math.exp(-(t - TING) * 3) * (t > TING ? 1 : 0); triangle.scale.setScalar(1.5); stick.position.set(ICE.x + 0.62 + 0.2 * hit * (1 - bow), 1.0 + 0.1 * proud, ICE.z + 0.5); stick.scale.setScalar(1.4); beams.setMatrixAt(15, m4.compose(p.set(ICE.x + 0.1, 0.1, ICE.z), q.identity(), size.set(2, 7 * ramp(t, BEAR, BEAR + 0.4) * (1 - dawn) + 0.001, 2))); beams.instanceMatrix.needsUpdate = true; beams.visible = !off && dawn < 1
        // ---------- the conductor ----------
        const beat = ((t - GO) / STEP) * Math.PI, busy = hold(t, GO - 0.3, GO, BEAR - 0.7, BEAR - 0.4) + ramp(t, TING + 0.8, TING + 1.1), tap = t < 1.25 ? Math.max(hop(t, 0.6, 0.8), hop(t, 0.8, 1), hop(t, 1, 1.2)) : 0; master.visible = !off; him.g.rotation.y = Math.PI + 0.5 * Math.sin(t * 0.9) * busy; him.armR.rotation.x = -1.3 - 0.75 * busy - 0.7 * Math.sin(beat) * busy + 0.35 * tap; him.armR.rotation.z = 0.3 * Math.cos(beat) * busy; him.armL.rotation.x = -1.0 - 0.6 * busy + 0.5 * Math.sin(beat * 0.5) * busy - 0.8 * full * busy; him.armL.rotation.z = -0.3 * busy; him.head.rotation.x = 0.15 * Math.sin(beat) * busy; him.g.position.y = 0.41 + 0.25 * hop(t, ALL - 0.1, ALL + 0.3)
        sun.visible = t > TING && !off; sun.position.set(13, lerp(-8, 1.8, dawn), -36)
      },
    }
  },
})
