import * as T from 'three'
import { hold, lerp, part, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { NOISE, heaven, ink, mirror, page, show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { canvas } from '../munch'

export const title = 'The sky that Munch saw'
export default defineFinale({
  text: 'Both skies belong to [Edvard Munch](munch). It took him about twenty years to get from The Scream to The Sun. Here it took three seconds, but then he did have to paint them by hand.',
  source: 'https://en.wikipedia.org/wiki/The_Sun_(Munch)',

  // The painted one. The evening turns into The Scream, and the scream turns into The Sun.
  show({ root, sound, sky, facing, reach, perform }) {
    const RED = 1, SCREAM = 5.6, HUSH = 7.6, RISE = 8.6, WRITE = 11.6, DONE = 14.6, END = 19.6
    const name = spell('OSLO', { sky, facing, reach }), air = heaven({ sky, facing, reach }), sea = mirror(root, 24.6)
    const uniforms = canvas(root)

    // The name, with a broad brush: dark blue, with the light of the sun along one side.
    const { tex, X, Y } = ink(name), sheet = page(name, X, -0.8, 0.8), brush = { tex: { value: tex }, reveal: { value: 0 }, power: { value: 1 }, time: { value: 0 } }
    show(root, new T.Mesh(sheet.shape, new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: brush, vertexShader: 'attribute vec2 spot;varying vec2 v;void main(){v=spot;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `${NOISE}
        varying vec2 v;uniform sampler2D tex;uniform float reveal,power,time;const vec2 S=vec2(${X.toFixed(4)},${Y.toFixed(4)});
        float pen(vec2 p){return texture2D(tex,(p+S)/(2.*S)).r;}
        void main(){
          float beat=floor(time*5.);vec2 p=v+.03*vec2(cloud(v*7.+beat*3.1)-.5,cloud(v*7.+9.+beat*1.7)-.5);
          float d=pen(p),hair=cloud(vec2(v.x*30.+v.y*22.,v.x*7.-v.y*9.)),on=smoothstep(0.,.5,reveal*(2.*S.x+.9)-(v.x+S.x)-.35*hair);
          float body=smoothstep(.1,.24,d-.12*(1.-hair)),light=smoothstep(.04,.4,pen(p+vec2(.035,-.035))-d+.12);
          vec3 c=mix(vec3(.07,.12,.36),vec3(.13,.3,.62),hair);c=mix(c,vec3(1.,.86,.45),light*.75*step(d,.72));
          float rim=smoothstep(.015,.09,d)*(1.-body);
          gl_FragColor=vec4(mix(vec3(1.,.95,.72),c,body),max(body,rim*.75)*on*power);
        }`,
    })), 1)

    const pad = (at: number, dur: number, vol: number, ...n: number[]): Cue => [at, () => n.forEach((k) => sound.note(k, { voice: 'organ', dur, vol }))]
    const warm = new T.Color(1, 0.36, 0.12), gold = new T.Color(1, 0.84, 0.45)
    return {
      seconds: END,
      cues: [
        pad(0.2, 2.6, 0.05, 38, 45), pad(2.4, 2.2, 0.055, 38, 45, 53), pad(4.2, 1.7, 0.06, 37, 44, 53, 56),
        ...[[1.2, 74], [1.9, 77], [2.6, 76], [3.3, 73], [3.9, 74], [4.4, 80], [4.8, 79], [5.1, 82]].map(([s, n]): Cue => [s, () => sound.note(n, { voice: 'glass', dur: 0.9, vol: 0.06 })]),
        [SCREAM - 1.2, () => sound.hiss({ from: 200, to: 1600, dur: 1.4, vol: 0.09 })],
        [SCREAM, () => { for (const [a, b, c] of [[620, 1180, 1130], [655, 1240, 1190], [585, 1110, 1010]]) { sound.glide(a, b, { dur: 0.7, vol: 0.05 }); sound.glide(b, c, { dur: 1.3, vol: 0.045, delay: 0.55 }) } [37, 38, 43, 44].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.8, vol: 0.06 })) }],
        // One breath. Then the morning.
        pad(RISE, 2.2, 0.05, 38, 50, 57), pad(RISE + 1.6, 2.2, 0.06, 38, 50, 57, 62, 66), pad(WRITE + 0.6, 2, 0.065, 43, 50, 55, 59, 67), pad(WRITE + 2, 1.4, 0.065, 45, 52, 57, 61, 64),
        [RISE + 0.2, () => sound.tune('62:1 66:1 69:1 74:2 73:1 74:1 78:3', { bpm: 170, voice: 'glass', vol: 0.075 })], [WRITE, () => sound.tune('79:1 78:1 76:1 74:2 76:1 78:1 81:3', { bpm: 170, voice: 'glass', vol: 0.08 })],
        ...[0, 1, 2, 3].map((i): Cue => [WRITE + 0.3 + i * 0.7, () => sound.hiss({ from: 1700, to: 900, dur: 0.55, vol: 0.06 })]),
        [DONE, () => { perform(); [38, 50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'organ', dur: 4.4, vol: 0.065 })); sound.tune('74:.5 78:.5 81:.5 86:3', { bpm: 220, voice: 'bell', vol: 0.11 }) }],
      ],
      shots: [{ at: 0, turn: -7, pitch: 24, near: 0.72, target: [2, 1, 4] }, { at: 3.6, turn: -3, pitch: 11, near: 0.92 }, { at: SCREAM + 0.4, turn: 0, pitch: 7, near: 0.84 }, { at: HUSH + 0.4, turn: 2, pitch: 8, near: 0.95 }, { at: DONE, pitch: 9, near: 0.98 }, { at: END, pitch: 13 }],
      light(t) {
        const day = ramp(t, RISE, RISE + 2.6)
        return { night: lerp(0.85, 0.12, day), sky: day < 0.5 ? ['#5a1620', '#c8542a'] : ['#6fb0d0', '#ffe6a8'], sun: day < 0.5 ? '#ff6a3a' : '#ffd98a', dim: lerp(lerp(0.4, 0.75, ramp(t, RED, 4)) + 0.4 * hold(t, SCREAM, SCREAM + 0.2, HUSH - 0.6, HUSH), 1.1, day), much: 0.88 * hold(t, 0.3, 3, END - 1.6, END) * (1 - 0.75 * hold(t, HUSH, RISE, RISE, RISE + 1)) }
      },
      play(t) {
        air.aim(); name.lay(0.46, 0.4); sheet.lay()
        const out = 1 - ramp(t, END - 1.7, END - 0.05), day = ramp(t, RISE, RISE + 3.2)
        uniforms.time.value = t * 0.9 + 1.4 * ramp(t, SCREAM - 0.4, HUSH); uniforms.power.value = ramp(t, RED - 0.6, 4.2); uniforms.fade.value = out; uniforms.storm.value = hold(t, SCREAM - 1.4, SCREAM + 0.3, HUSH - 0.7, RISE + 0.4)
        uniforms.sun.value = part(t, RISE, RISE + 4) ** 1.4; uniforms.glow.value = hold(t, DONE - 0.3, DONE + 0.2, DONE + 0.4, DONE + 2.4)
        brush.time.value = t; brush.reveal.value = ramp(t, WRITE, DONE); brush.power.value = out ** 1.5
        sea.time.value = t; sea.front.value.set(air.front.x, air.front.z); sea.color.value.copy(warm).lerp(gold, day); sea.power.value = (0.95 * ramp(t, RED, 4) - 0.35 * hold(t, HUSH, RISE, RISE + 0.4, RISE + 2)) * out
      },
    }
  },
})
