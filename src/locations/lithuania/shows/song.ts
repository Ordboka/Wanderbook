import * as T from 'three'
import { meaning } from '@/core/language'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { lyrics } from '@/engine/lyrics'
import { defineFinale, type Cue, type Shot } from '@/engine/party'
import { V, crowd, mould } from '@/engine/stagecraft'
import type { Voice } from '@/engine/sound'
import { doll, limb } from '../../sweden/shared'
import { ground, mound } from '../ground'
import { hush, name, repaint } from '../stage'

export const title = 'Very quietly at first'
const TOWNS: [number, number][] = [[54.9, 23.93], [55.5, 25.6], [55.735, 24.35], [55.93, 23.31], [55.7, 21.25], [54.56, 23.34], [54.4, 24.05], [55.98, 22.25], [55.25, 22.29], [55.95, 25.6], [54.02, 23.98], [56.31, 22.34]]
/** “Lietuva brangi” by Juozas Naujalis (1869–1934), for four voices, note for note as it was printed: three beats to the bar, and it begins on the third. The second half is sung twice. Where from: the source below, pages 17 and 18. */
const FIRST = [
  '69/74:2 71/71:3/69:2 69/69:2 67/67:2 66/64 66 67/71:2 71/69 69:1.5 68:.5/69:2 66',
  '69/66:2 62/62:3/62:2 62/62:2 62/61:2 62/61 62 64/64:2 64/64 62:1.5 62:.5/61:2 62',
  '57/57:2 59/55:3/54:2 57/59:2 59/57:2 57/57 57 59/55:2 55/57 59:1.5 59:.5/57:2 57',
  '57/50:2 55/43:2 47/50:2 54/52:2 52/45:2 50/55 54 52/52:2 50/49 47:1.5 52:.5/45:2 50',
], SECOND = [
  '62 66 69/74:2 74/73 76:1.5 74:.5/73:2 71/64 66 67/71:2 71/69 69:1.5 67:.5/67:3/66:3',
  '62 62 64/62:2 66/67 67:1.5 66:.5/64:2 62/64 63 64/64:2 64/64 62:1.5 62:.5/61:3/62:3',
  '50 57 57/54:2 59/59 59:1.5 58:.5/54:2 54/59 59 59/55:2 55/57 59:1.5 59:.5/57:3/57:3',
  '50 50 49/47:2 47/52 49:1.5 54:.5/47:2 47/55 54 52/52:2 50/49 47:1.5 52:.5/45:3/50:3',
], BPM = 96, GO = 2.6, at = (beat: number) => GO + (beat * 60) / BPM

export default defineFinale({
  text: 'Under Soviet rule the national song of Lithuania was forbidden. So people sang this one instead, very quietly at first: “Lietuva brangi”, dear Lithuania. The words are by the priest and poet Maironis, and the tune is by Juozas Naujalis, who played the organ in Kaunas.',
  source: 'https://www.spauda2.org/vytis/archive/2001/2001-nr02-VYTIS.pdf',

  // The national song is not in this, because the law says that it may not be used for entertainment. This one is what people sang when they were not allowed to sing that.
  // It is dark, and a girl on the castle hill in Vilnius sings to herself. On the Hill of Crosses the candles are lit for those who are asleep. Then a light goes on in one town after the other, and people come out and walk into the fields with a candle each, in the wind. When it comes to “the blue of your sky” for the second time it is morning: the flax opens all over the country, as blue as what is above it, and there they stand. The girl has company too.
  show(stage) {
    const { kit, root, sound } = stage, land = ground(), tall = typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8, GRAVES = at(16), SKY = at(28), WALK = at(40), DAWN = at(55), LAST = at(67), DONE = at(82), END = DONE + 3.6
    hush(stage); const word = name(stage), v = land.spot('vilnius'), HILL = V(v.x + 0.18, v.y + 0.635, v.z - 0.15), hill = land.spot('crosses')
    const u = repaint(stage, 'song', { hum: { value: 0 }, flax: { value: -9 } }, { map: `float d=distance(w.xz,vec2(${HILL.x.toFixed(2)},${HILL.z.toFixed(2)})),open=smoothstep(0.,2.5,flax-d-1.6*n);
      if(kind==0.&&max(was.r,was.g)-was.b>.16){float field=smoothstep(.3,.52,was.r);vec3 blue=mix(vec3(.05,.13,.52),vec3(.13,.26,.74),nn(w.xz*2.3))*(.92+.12*sin(w.x*1.3+w.z*.7-clock*1.7));blue=mix(blue,vec3(.20,.40,.22),.45*smoothstep(.55,.75,nn(w.xz*11.)));c=mix(c,blue,open*mix(.18,.96,field));glow+=vec3(.10,.14,.35)*exp(-pow((flax-d-1.5)/1.6,2.));}
      if(kind==1.)glow+=c*hum*.35*(.6+.4*sin(home.x*.35+home.y*.2+clock*2.4));` }, (x, z) => (word.blocks(x, z, 0.4) ? WALK - 1 + 2 * dice(x, z) : -1))

    // ---------- she who starts, and those who come up to her ----------
    const top = kit.live(root, HILL.x, HILL.y, HILL.z); top.scale.setScalar(0.5)
    const somebody = (x: number, z: number, size: number, coat: string, skirt: string, hair: string, wreath = false) => { const o = kit.live(top, x, 0, z); o.scale.setScalar(size); const g = doll(kit, o, coat, { skirt, hair }), arms = [-1, 1].map((s) => limb(kit, g, coat, s as 1 | -1)); if (wreath) for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; kit.ball(g, ['#ffffff', '#fdb913', '#3f6fc0'][i % 3], 0.022, 0.095 * Math.cos(a), 0.5, 0.095 * Math.sin(a)) } return { o, g, arms, x, z } }
    const she = somebody(0, 0, 1, '#fbf6ea', '#b3202c', '#e0b45c', true), others = [somebody(-0.42, 0.02, 1.18, '#efe6d2', '#4a5568', '#8a5a34'), somebody(0.4, 0.06, 1.1, '#fbf6ea', '#2f7d4f', '#c9c2b8'), somebody(0.22, 0.3, 0.72, '#fbf6ea', '#3f6fc0', '#a8763f', true), somebody(-0.24, 0.3, 0.66, '#f4ead2', '#7a4a2c', '#e0b45c')]
    const candle = kit.live(she.arms[0], -0.02, -0.21, 0.02); kit.disk(candle, '#fbf1d8', 0.018, 0.12, 0, 0, 0); const flame = kit.live(candle, 0, 0.16, 0); kit.ball(flame, kit.lit('#ffd98a'), 0.03, 0, 0, 0, 0.05); const shine = kit.halo(top, '#ffc56b', 2.2, 0, 0.45, 0.15, { always: true, strength: 0.6 })
    // ---------- a light for everybody who is asleep ----------
    const graves = Array.from({ length: 150 }, (_, i) => { const a = dice(i, 1) * Math.PI * 2, r = 1.08 * Math.sqrt(dice(i, 2)), x = Math.cos(a) * r, z = 0.1 + Math.sin(a) * r * 0.8; return { p: V(hill.x + x, hill.y + mound(x, z) + 0.035, hill.z + z), go: GRAVES - 1.2 + 5 * dice(i, 3) } }), glowing = new T.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false }), lamps = crowd(root, new T.OctahedronGeometry(0.014, 1).scale(1, 1.5, 1), graves.length, glowing), over = [-0.7, 0, 0.7].map((x, i) => { const o = kit.live(root, hill.x + x, hill.y + 0.35, hill.z + 0.25 * (i - 1)); kit.halo(o, '#ffb14e', 2.1, 0, 0, 0, { always: true, strength: 0.4 }); return o })
    // ---------- the towns that answer ----------
    const towns = TOWNS.map(([a, b]) => { const [x, z] = land.at(a, b); return V(x, Math.max(0.03, land.floor(x, z)), z) }), lights = towns.map((p) => { const o = kit.live(root, p.x, p.y + 0.35, p.z); kit.halo(o, '#ffb95e', 4.4, 0, 0, 0, { always: true, strength: 0.7 }); return o }), when = (i: number) => SKY - 0.6 + i * 0.36
    // ---------- the singers ----------
    const person = mould((g) => { kit.mesh(g, new T.ConeGeometry(0.21, 0.42, 7).translate(0, 0.21, 0), '#ffffff'); kit.mesh(g, new T.CylinderGeometry(0.085, 0.12, 0.24, 7).translate(0, 0.42, 0), '#fbf6ea'); kit.mesh(g, new T.IcosahedronGeometry(0.115, 1).translate(0, 0.64, 0), '#f0c9a4'); kit.mesh(g, new T.IcosahedronGeometry(0.12, 1).translate(0, 0.675, -0.03), '#a8763f') }), SKIRTS = ['#ffcf33', '#ffffff', '#e8303c', '#ffcf33', '#ffffff', '#ffe08a']
    const singers = word.strokes.flatMap((s) => { const n = Math.max(1, Math.round(s.long / 0.062)); return Array.from({ length: (n + 1) * 2 }, (_, j) => { const i = Math.floor(j / 2), k = i / n, a = s.at(k), w = s.way(k), o = (j % 2 ? 1 : -1) * 0.034; return { x: a.x, home: word.put(a.x - w.y * o + w.x * (j % 2) * 0.03, a.y + w.x * o + w.y * (j % 2) * 0.03) } }) }).map((s, i) => {
      const from = towns.reduce((a, b) => (b.distanceTo(s.home) + 7 * dice(i, Math.round(b.x * 7)) < a.distanceTo(s.home) + 7 * dice(i, Math.round(a.x * 7)) ? b : a)), long = Math.min(9.5, 4.5 + from.distanceTo(s.home) * 0.5); return { ...s, i, from, long, go: Math.min(DAWN - 0.4 - long, WALK - 4.5 + 6 * dice(i, 2)), side: dice(i, 5) - 0.5 }
    }), n = singers.length, choir = crowd(root, person, n), flames = crowd(root, new T.OctahedronGeometry(0.12, 1), n, glowing); singers.forEach(({ i }) => choir.tint(i, SKIRTS[Math.floor(dice(i, 4) * SKIRTS.length)])); choir.mesh.castShadow = true

    // ---------- the views, and the words that are read from each of them. `near` counts from 48 units away, as in lyrics.ts, and `floor` is how high the words float ----------
    interface Look { yaw: number; pitch: number; near: number; high?: number; target: [number, number, number]; floor: number; down?: number }
    const look: Record<'girl' | 'graves' | 'sky' | 'walk' | 'dawn' | 'people' | 'whole', Look> = {
      girl: { yaw: -10, pitch: 13, near: 0.043, high: 0.056, target: [HILL.x, HILL.y + 0.1, HILL.z], floor: v.y + 0.45, down: tall ? 0.34 : undefined }, graves: { yaw: -6, pitch: 20, near: 0.075, high: 0.1, target: [hill.x, hill.y + 0.3, hill.z], floor: hill.y + 0.12 },
      sky: { yaw: 0, pitch: 27, near: 0.74, high: 0.86, target: [-1.5, 1.4, -1.4], floor: 1 }, walk: { yaw: 6, pitch: 27, near: 0.22, high: 0.3, target: [-3.6, 0.3, -4], floor: 0.6 }, dawn: { yaw: -4, pitch: 45, near: 0.7, high: 0.82, target: [-3.1, 0, -1.6], floor: 1 }, people: { yaw: -14, pitch: 12, near: 0.04, high: 0.054, target: [HILL.x, HILL.y + 0.12, HILL.z + 0.05], floor: v.y + 0.45, down: tall ? 0.34 : undefined }, whole: { yaw: -4, pitch: 44, near: 0.72, high: 0.83, target: [-3.1, 0, -1.4], floor: 1 },
    }
    const shot = (when: number, l: Look, more: Partial<Look> = {}): Shot => { const { yaw, pitch, near, high, target } = { ...l, ...more }; return { at: when, turn: yaw + 4, pitch, near: tall ? ((high ?? near) * 48) / 60 : (near * 48) / 52, target } }
    const sung = ([['Lietuva brangi,| mano tėvyne', 'Dear Lithuania,| my homeland', 0, 15.5, look.girl], ['šalis, kur miega| kapuos didvyriai', 'land where heroes| sleep in their graves', 16, 27.5, look.graves], ['graži tu savo| dangaus mėlyne!', 'how beautiful you are| in the blue of your sky!', 28, 39.5, look.sky], ['Brangi: tiek vargo,| kančių prityrei', 'Dear: so much hardship| and pain you have known', 40, 54.5, look.walk], ['graži tu savo| dangaus mėlyne!', 'how beautiful you are| in the blue of your sky!', 55, 66.5, look.dawn], ['Brangi: tiek vargo,', 'Dear: so much hardship', 67, 72.5, look.people], ['kančių prityrei', 'and pain you have known', 73.9, 81.5, look.whole]] as const).map(([words, en, from, to, l]) => ({ words, en, from: at(from), to: at(to), l }))
    // Over the grass, or over the roofs: every line lies as high as its view needs, so the whole sum is made that much lower and lifted again.
    const words = lyrics(stage, sung.map(({ words, en, from, to, l }) => ({ words, means: meaning('lt', { en }), from, to, yaw: l.yaw, pitch: l.pitch, near: l.near, high: l.high, down: l.down, target: [l.target[0], l.target[1] - l.floor, l.target[2]] })), { clear: true })
    const sing = (from: number, lines: string[], parts: [line: number, voice: Voice, vol: number, up?: number][]): Cue[] => parts.flatMap(([line, voice, vol, up = 0]) => { let beat = from; return lines[line].split('/').map((bar): Cue => { const start = beat; for (const x of bar.split(' ')) beat += +(x.split(':')[1] ?? 1); return [at(start), () => sound.tune(bar.replace(/(^|\s)(\d+)/g, (_, s, k) => `${s}${+k + up}`), { bpm: BPM, voice, vol })] }) }), bars = (lines: string[], a: number, b?: number) => lines.map((l) => l.split('/').slice(a, b).join('/'))
    const q = new T.Quaternion(), e = new T.Euler(), p = V()
    return {
      seconds: END,
      cues: [
        ...sing(0, bars(FIRST, 0, 6), [[0, 'glass', 0.11]]), ...sing(16, bars(FIRST, 6), [[0, 'glass', 0.08], [0, 'organ', 0.03], [1, 'organ', 0.022]]),
        ...sing(28, bars(SECOND, 0, 4), [[0, 'organ', 0.055], [1, 'organ', 0.028], [2, 'organ', 0.03], [3, 'organ', 0.036], [0, 'glass', 0.05]]), ...sing(40, bars(SECOND, 4), [[0, 'organ', 0.06], [1, 'organ', 0.03], [2, 'organ', 0.034], [3, 'organ', 0.042]]),
        ...sing(55, SECOND, [[0, 'organ', 0.075], [1, 'organ', 0.034], [2, 'organ', 0.038], [3, 'organ', 0.048], [0, 'brass', 0.055], [2, 'brass', 0.022], [3, 'brass', 0.036], [0, 'glass', 0.03, 12]]),
        [DAWN - 0.5, () => sound.hiss({ from: 500, to: 1600, dur: 1.8, vol: 0.05 })],
      ],
      shots: [shot(0, look.girl, { near: 0.1, high: 0.12, yaw: -24 }), shot(GO, look.girl), shot(GRAVES - 0.8, look.girl, { yaw: -2 }), shot(GRAVES + 0.8, look.graves), shot(SKY - 0.8, look.graves, { yaw: 2 }), shot(SKY + 1, look.sky), shot(WALK - 0.8, look.sky, { yaw: -4 }), shot(WALK + 0.9, look.walk), shot(DAWN - 1.2, look.walk, { yaw: -2 }), shot(DAWN + 0.7, look.dawn), shot(LAST - 0.9, look.dawn, { yaw: 0 }), shot(LAST + 0.6, look.people), shot(at(72.2), look.people, { yaw: -9 }), shot(at(74.4), look.whole), shot(END, look.whole, { yaw: 0, near: 0.76, high: 0.87 })],
      light: (t) => { const day = ramp(t, DAWN - 1, DAWN + 1.6); return { night: 0.86 * hold(t, 0, 0.9, END, END + 1) * (1 - day), sky: day > 0 ? ['#3f86dc', '#bfe0f7'] : ['#142468', '#4a63b8'], sun: '#fff0cf', much: 0.6 * hold(t, 0, 0.9, END - 0.9, END) } },
      play(t) {
        const day = ramp(t, DAWN - 0.4, DAWN + 1.2), loud = hold(t, DAWN - 0.3, DAWN + 1, DONE - 0.6, DONE + 0.6), bar = Math.sin(((t - DAWN) * BPM * Math.PI) / 180), wind = hold(t, WALK, WALK + 1, DAWN - 1, DAWN), bye = 1 - ramp(t, END - 0.6, END - 0.05)
        u.clock.value = t; u.sway.value = 0.3 * bar * loud + 0.22 * wind * Math.sin(t * 2.3); u.hum.value = loud * (0.5 + 0.5 * Math.abs(bar)); u.flax.value = t < DAWN - 0.4 ? -9 : 46 * part(t, DAWN - 0.4, DAWN + 5) ** 0.85; const line = sung.find((l) => t < l.to) ?? sung[sung.length - 1]; words.at(t, line.l.floor)
        // She looks round to see if anybody has heard it. In the end she has a hand free to conduct with.
        she.arms.forEach((a, k) => a.rotation.set((k ? -0.25 : -1.15) - 0.8 * loud * (k ? 1 : 0.4) - 0.3 * bar * loud, 0, (k ? 1 : -1) * (0.1 + 0.3 * loud + 0.3 * bar * loud))); she.g.rotation.set(0, -0.1 + 0.5 * hold(t, at(6), at(7.5), at(9), at(10)) - 0.55 * hold(t, at(11), at(12), at(13.5), at(15)), 0.05 * Math.sin(t * 2.6))
        others.forEach(({ o, g, arms, x, z }, i) => { const k = part(t, WALK + i * 1.2, WALK + 5 + i * 1.2); o.visible = k > 0; o.position.set(x * lerp(2.4, 1, k), -0.55 * (1 - k) ** 2 - 0.35 * Math.max(0, z - 0.05) + (k < 1 ? 0.03 * Math.abs(Math.sin(t * 8 + i)) : 0), z + 0.5 * (1 - k)); g.rotation.set(0, x > 0 ? -0.25 : 0.25, 0.06 * Math.sin(t * 2.6 + 0.4 * i)); arms.forEach((a, s) => a.rotation.set(-0.3 - 0.5 * loud * Math.max(0, bar), 0, (s ? 1 : -1) * (0.15 + 0.25 * loud))) })
        const lit = 1 - part(t, DAWN + 0.3, DAWN + 0.45); flame.scale.setScalar(Math.max(0.01, lit * (1 + 0.15 * Math.sin(t * 13)))); shine.scale.setScalar(Math.max(0.01, 2.2 * lit))
        graves.forEach(({ p: g, go }, i) => { const k = pop(part(t, go, go + 0.4)) * (1 - ramp(t, DAWN + dice(i, 7), DAWN + 1 + dice(i, 7))); lamps.put(i, g, q.identity(), Math.max(0, k) * (1 + 0.2 * Math.sin(t * 12 + i * 3))) }); lamps.send(); over.forEach((o, i) => { const k = ramp(t, GRAVES + i * 0.8, GRAVES + 3 + i * 0.8) * (1 - day); o.visible = k > 0.02; o.scale.setScalar(Math.max(0.01, k)) })
        lights.forEach((o, i) => { const k = pop(part(t, when(i), when(i) + 0.5)) * lerp(1, 0.55, part(t, when(i) + 0.6, when(i) + 2)) * (1 - ramp(t, WALK + 1, WALK + 6)); o.visible = k > 0.02; o.scale.setScalar(Math.max(0.01, k)) })
        const small = 1 - 0.55 * hold(t, WALK - 0.5, WALK + 0.6, DAWN - 0.6, DAWN + 0.4)
        for (const { i, x, home, from, long, go, side } of singers) {
          const k = part(t, go, go + long), s = pop(part(t, go - 0.2, go + 0.15)) * bye, blown = DAWN + 0.2 + 0.6 * dice(i, 8), glow = s * small * (1 - part(t, blown, blown + 0.15)); p.lerpVectors(from, home, k); p.x += side * 2.4 * hop(k, 0, 1); if (k < 1) p.y = Math.max(0.03, land.floor(p.x, p.z)) + 0.04 * Math.abs(Math.sin(t * 8 + i))
          const lean = 0.14 * bar * loud * k; p.y += 0.06 * Math.abs(bar) * loud * (0.5 + 0.5 * Math.sin(x * 2 - t * 3)); choir.put(i, p, q.setFromEuler(e.set(0, 0.5 * side, lean + 0.1 * wind * (k < 1 ? 1 : 0))), s * 0.58)
          p.y += 0.5 + 0.012 * Math.sin(t * 11 + i); p.x += 0.03 * wind * Math.sin(t * 7 + i) - lean * 0.35; p.z += 0.06; flames.put(i, p, q.identity(), glow > 0.01 ? glow * (0.92 + 0.14 * Math.sin(t * 13 + i * 2)) : 0)
        }
        choir.send(); flames.send()
      },
    }
  },
})
