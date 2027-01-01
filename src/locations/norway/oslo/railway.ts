// Oslo S and everything that runs there. What it looks like: https://en.wikipedia.org/wiki/Oslo_Central_Station
import * as T from 'three'
import { carries } from '@/core/voyage'
import { lerp, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { curved, onRails, type Lane } from '@/engine/lane'
import * as vehicles from '@/locations/norway/vehicles'

/** Along the rails, counted from the back of the hall: where the trains are out of sight under the roof, its east end, the platforms, where they stop, and where four tracks have become three and then two. */
const GONE = 1, HALL = 1.72, PLATFORM: P2 = [1.72, 5.4], STOP = 5.15, THROAT = 7.15, BRIDGE = 8.45, EAST: P2 = [10.1, 11.4]
/** How far a track is to the south of the middle, at the platforms, under the ring road and on the open line. */
const TRACKS = { in: [-0.66, -0.27, -0.13], west: [-0.22, -0.27, -0.27], out: [0.22, 0, 0.13], south: [0.66, 0.49, 0.49] } as const
/** The ways between them: the trains that go on through the town use the two tracks in the middle, and keep to the right. `back` is for those that leave again from the northern platform, and the last three run to and from the south. */
const WAYS = { home: [-0.22, -0.27, -0.13], back: [-0.66, -0.27, 0.13], away: [0.22, 0.49, 0.49], over: [-0.22, 0.25, 0.25], up: [0.66, 0.25, 0.25] } as const
const TRACKS_END = [-0.66, 0.66], THROUGH = [-0.22, 0.22]
/** The Follo line really is a tunnel nearly all the way to Ski. Here it is in the open until the foot of Ekeberg. https://en.wikipedia.org/wiki/Follo_Line */
const FOLLO: P2[] = [[15.9, 4.47], [16.42, 4.84], [16.74, 5.45], [16.74, 6.2], [16.3, 7.15], [15.35, 8.1], [13.9, 9.1], [12.35, 9.95], [11.2, 10.5]], MOUTH: P2 = [12.35, 9.95]

/** The tunnel under the town comes out again at Skøyen, and the line goes on beside the motorway towards Drammen. https://en.wikipedia.org/wiki/Oslo_Tunnel The first bit is still inside. */
const WEST: P2[] = [[-13.2, -4.98], [-14.1, -4.76], [-15, -4.5], [-16, -4.05], [-17, -3.25], [-18, -2.2], [-19.2, -1.2], [-20.6, -0.4], [-22, 0.15], [-24.2, 0.85]]
/** How long a train is out of sight under the town: shorter than it really would be. And along the line in the west: its mouth, and where the last carriage stops at Skøyen. */
const UNDER = 8, WESTMOUTH = 0.93, SKOYEN = 1.55

const curve = (line: P2[]) => { const c = new T.CatmullRomCurve3(line.map(([x, z]) => new T.Vector3(x, 0, z))); c.arcLengthDivisions = 600; return c }
const spot = (c: T.Curve<T.Vector3>, s: number, off = 0): P2 => { const u = Math.min(1, Math.max(0, s / c.getLength())), v = c.getPointAt(u), d = c.getTangentAt(u); return [v.x - d.z * off, v.z + d.x * off] }

/** The lines, worked out before anything is built, so that the houses can keep away. `tracks` is the way out to the east. */
export function survey(tracks: P2[]) {
  const middle = curve([[7, 2.86], ...tracks]), long = middle.getLength()
  const line = ([a, b, c]: readonly number[], to = long, then: P2[] = []) => { const n = Math.ceil(to / 0.3); return curve([...Array.from({ length: n + 1 }, (_, i) => { const s = (i / n) * to; return spot(middle, s, lerp(lerp(a, b, ramp(s, PLATFORM[1], THROAT)), c, ramp(s, ...EAST))) }), ...then]) }
  const follo = line([0.37, 0.37, 0.37], BRIDGE, FOLLO), far = follo.getLength(), beside = (off: number) => Array.from({ length: 41 }, (_, i) => spot(follo, lerp(BRIDGE + 0.35, far, i / 40), off))
  const lines = { in: line(TRACKS.in), west: line(TRACKS.west, THROAT), out: line(TRACKS.out), south: line(TRACKS.south, BRIDGE, beside(0.12)) }
  const ways = { home: line(WAYS.home), back: line(WAYS.back), away: line(WAYS.away, BRIDGE, beside(0.12)), over: line(WAYS.over, BRIDGE, beside(-0.12)), up: line(WAYS.up, BRIDGE, beside(-0.12)) }
  const west = curve(WEST), circle = (c: T.Curve<T.Vector3>, s: number, off: number, r: number): [number, number, number] => [...spot(c, s, off), r], pair = [0.13, -0.13].map((off) => curve(Array.from({ length: 41 }, (_, i) => spot(west, (i / 40) * west.getLength(), off))))
  return { middle, long, lines, ways, follo, west, pair, wayWest: WEST.slice(1), south: [spot(middle, BRIDGE, 0.37), ...FOLLO.slice(0, -1)], keep: [...Array.from({ length: 11 }, (_, i): [number, number, number] => [...spot(middle, 0.2 + i * 0.6), 1.5 - 0.035 * i]), ...[-1.35, 1.35].map((off): [number, number, number] => [...spot(middle, 6.15, off), 1.05]), circle(west, 2, 0, 1.15), circle(west, 3, 0, 1.15)] }
}

export function railway(kit: Kit, root: T.Object3D, G: number, { middle, long, lines, ways, follo, west, pair }: ReturnType<typeof survey>, every: (f: (t: number) => void) => void, waters: (id: string, chart: { lane: Lane; size: number; far: number; across?: boolean }) => void) {
  const STONE = '#8f887e', IRON = '#4f4c4a', WHITE = '#f6f1e4', dir = (s: number, c: T.Curve<T.Vector3> = middle) => { const d = c.getTangentAt(Math.min(1, s / c.getLength())); return Math.atan2(-d.z, d.x) }
  const along = (c: T.Curve<T.Vector3>, from: number, to: number, off = 0, step = 0.25) => { const n = Math.ceil((to - from) / step); return Array.from({ length: n + 1 }, (_, i) => spot(c, lerp(from, to, i / n), off)) }

  // ---------- the ground and the rails ----------
  const half = (s: number) => lerp(lerp(0.98, 0.6, ramp(s, PLATFORM[1], THROAT)), 0.28, ramp(s, ...EAST)), edge = (side: 1 | -1) => Array.from({ length: 90 }, (_, i) => { const s = lerp(0.9, long, i / 89); return spot(middle, s, side * half(s)) })
  kit.area(root, STONE, [...edge(1), ...edge(-1).reverse()], { y: G + 0.02, h: 0.046 })
  kit.path(root, STONE, along(follo, BRIDGE - 0.3, follo.getLength() - 0.9), 0.56, { y: G + 0.064 })
  for (const c of Object.values(lines)) for (const s of [-0.05, 0.05]) kit.path(root, IRON, along(c, HALL - 0.1, c === lines.south ? c.getLength() - 0.9 : c.getLength(), s), 0.024, { y: G + 0.072 })
  for (const [c, from, to] of [[ways.away, 5.1, THROAT + 0.2], [ways.over, 5.1, ways.over.getLength() - 0.9], [ways.up, 5.1, THROAT + 0.2], [ways.back, EAST[0] - 0.1, EAST[1] + 0.1]] as const) for (const s of [-0.05, 0.05]) kit.path(root, IRON, along(c, from, to, s), 0.024, { y: G + 0.071 })

  // ---------- the platforms ----------
  const [P0, P1] = PLATFORM, place = (s: number, off: number, y = G) => { const [x, z] = spot(middle, s, off), g = kit.group(root, x, y, z); g.rotation.y = dir(s); return g }
  for (const off of [-0.88, -0.44, 0, 0.44, 0.88]) {
    const wide = off % 0.88 ? 0.19 : 0.12
    for (let s = P0 + 0.15; s < P1; s += 0.3) { const g = place(s, off); kit.box(g, '#a9a296', 0.32, 0.1, wide, 0, 0.05, 0); kit.box(g, '#d9d3c6', 0.325, 0.012, wide, 0, 0.15, 0); for (const e of [-1, 1]) kit.box(g, '#f2ead2', 0.325, 0.003, 0.012, 0, 0.162, e * (wide / 2 - 0.02)) }
    if (wide < 0.15) continue
    for (let s = P0 + 0.2; s < 4.4; s += 0.4) { const g = place(s, off); kit.box(g, '#8a5546', 0.41, 0.028, 0.27, 0, 0.47, 0); kit.box(g, '#6f4338', 0.41, 0.03, 0.07, 0, 0.498, 0); kit.box(g, '#5d626b', 0.022, 0.31, 0.022, 0, 0.16, 0) }
    for (const [s, coat, turn] of [[4.65, '#d8573c', 0.4], [4.95, '#2f6fa0', 2.6], [5.2, '#e0a63c', 1.2]] as const) kit.person(place(s + off * 0.2, off), 0, 0.16, 0, { coat: off > 0 ? coat : { '#d8573c': '#5b8f6a', '#2f6fa0': '#8a5a9e', '#e0a63c': '#33405a' }[coat], size: 0.34, turn })
  }

  // ---------- the hall over the ends of the tracks, and the old station in front ----------
  const ids = ['bergen', 'sorland', 'dovre', 'roros', 'gothenburg', 'stockholm'], hall = carries(place(HALL - 0.8, 0), ...ids), L = 1.6, D = 2
  kit.box(hall, '#6a6560', L, 0.56, D); kit.box(hall, '#4d4945', L + 0.06, 0.07, D + 0.06, 0, 0.54, 0)
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) kit.box(hall, kit.window, 0.19, 0.26, 0.02, (i - 2.5) * 0.25, 0.16, s * (D / 2 + 0.004))
  // Ridge after ridge along the tracks, with glass on the north side.
  for (let i = 0; i < 5; i++) { const z = (i - 2) * 0.4, roof = kit.group(hall, 0, 0.61, z); roof.rotation.y = Math.PI / 2; kit.cut(roof, '#57524e', [[-0.2, 0], [0.2, 0], [0, 0.17]], L); const glass = kit.box(kit.group(hall, 0, 0.7, z - 0.104), '#a9c4cf', L - 0.16, 0.012, 0.16); glass.rotation.x = -0.705 }
  // The two tracks in the middle go on through the hall, into the tunnel under the town. The others end here, before a glass wall.
  for (const off of TRACKS_END) { const g = place(HALL + 0.2, off); kit.box(hall, '#b9d0d8', 0.02, 0.42, 0.33, L / 2 + 0.004, 0.06, off); for (const k of [-0.1, 0, 0.1]) kit.box(hall, '#57524e', 0.03, 0.42, 0.014, L / 2 + 0.006, 0.06, off + k); kit.box(g, '#c8372d', 0.05, 0.06, 0.2, 0, 0.1, 0); kit.box(g, '#f6f1e4', 0.055, 0.02, 0.2, 0, 0.12, 0); for (const k of [-1, 1]) kit.box(g, '#4b5058', 0.12, 0.1, 0.03, -0.04, 0.05, k * 0.06) }
  for (const off of THROUGH) { kit.box(hall, '#23262c', 0.02, 0.4, 0.33, L / 2 + 0.004, 0.04, off); kit.box(hall, '#f0b43c', 0.03, 0.025, 0.33, L / 2 + 0.006, 0.45, off) }
  const old = carries(kit.group(root, 6.8, G, 3.5), ...ids); old.rotation.y = -Math.PI / 2 + dir(0.5); oldStation(kit, old, WHITE)

  // ---------- Akrobaten, the white bridge for people between Grønland and Barcode ----------
  { const g = place(6.15, 0), top = 0.56, N = -1.05, S = 1.05
    kit.box(g, '#fbfaf6', 0.2, 0.035, S - N, 0, top, 0)
    for (const e of [-1, 1]) { kit.box(g, '#fbfaf6', 0.012, 0.012, S - N, e * 0.095, top + 0.16, 0); for (let i = 0; i < 10; i++) { const z = lerp(N, S, i / 10), w = (S - N) / 10; kit.rod(g, '#fbfaf6', [e * 0.095, top + 0.03, i % 2 ? z : z + w], [e * 0.095, top + 0.165, i % 2 ? z + w : z], 0.007) } }
    for (const e of [-1, 1]) { kit.box(g, '#e3e6e6', 0.16, top, 0.06, 0, 0, e * 0.98); for (let i = 0; i < 9; i++) kit.box(g, '#e9ebea', 0.18, top * (1 - i / 9), 0.055, 0, 0, e * (1.06 + i * 0.055)) } }

  // ---------- the mouth of the Follo line ----------
  const mouth = (c: T.Curve<T.Vector3>) => { let best = 0, d = Infinity; for (let s = BRIDGE, end = c.getLength(); s < end; s += 0.05) { const [x, z] = spot(c, s), q = Math.hypot(x - MOUTH[0], z - MOUTH[1]); if (q < d) { d = q; best = s } } return best }, MOUTHAT = mouth(lines.south)
  { const at = mouth(follo), [x, z] = spot(follo, at), g = kit.group(root, x, G, z); g.rotation.y = dir(at, follo); kit.box(g, '#b9b2a6', 0.16, 0.5, 0.78, 0.08, 0, 0); kit.box(g, '#8fb56c', 1.1, 0.06, 0.84, 0.58, 0.48, 0); kit.box(g, '#8fb56c', 1, 0.49, 0.72, 0.62, 0, 0); kit.box(g, '#23252b', 0.02, 0.4, 0.58, -0.004, 0.02, 0) }

  // ---------- Skøyen, where the tunnel under the town comes out ----------
  kit.path(root, STONE, along(west, WESTMOUTH, west.getLength()), 0.62, { y: G + 0.064 })
  for (const c of pair) for (const s of [-0.05, 0.05]) kit.path(root, IRON, along(c, WESTMOUTH, c.getLength(), s), 0.024, { y: G + 0.072 })
  { const [x, z] = spot(west, WESTMOUTH), g = kit.group(root, x, G, z); g.rotation.y = dir(WESTMOUTH, west); kit.box(g, '#b9b2a6', 0.16, 0.5, 0.78, -0.08, 0, 0); kit.box(g, '#8fb56c', 0.9, 0.48, 0.74, -0.58, 0, 0); kit.box(g, '#9cc278', 0.96, 0.05, 0.84, -0.54, 0.48, 0); kit.box(g, '#23252b', 0.02, 0.41, 0.58, 0.004, 0.02, 0) }
  for (const side of [-1, 1]) for (let s = SKOYEN - 0.35; s < SKOYEN + 2.3; s += 0.3) { const [x, z] = spot(west, s, side * 0.37), g = kit.group(root, x, G, z); g.rotation.y = dir(s, west); kit.box(g, '#a9a296', 0.32, 0.1, 0.15, 0, 0.05, 0); kit.box(g, '#d9d3c6', 0.325, 0.012, 0.15, 0, 0.15, 0); if (s > SKOYEN + 0.3 && s < SKOYEN + 1.6) { kit.box(g, '#dfe5e6', 0.31, 0.022, 0.2, 0, 0.45, 0); kit.box(g, '#5d626b', 0.02, 0.29, 0.02, 0, 0.16, side * 0.05) } }
  { const [x, z] = spot(west, SKOYEN + 0.1, 0.4), g = kit.group(root, x, G + 0.16, z); kit.rod(g, '#5d626b', [0, 0, 0], [0, 0.34, 0], 0.012); kit.sign(g, 'Skøyen', 0.12, 0, 0.36, 0.01, { bg: '#1f3c66', ink: '#ffffff', font: '700 84px Helvetica, Arial, sans-serif' }); kit.person(root, ...([spot(west, SKOYEN + 1.9, 0.37)].map(([a, b]): [number, number, number] => [a, G + 0.16, b])[0]), { coat: '#8a5a9e', size: 0.34, turn: 2 }) }

  // ---------- the trains ----------
  const size = { len: 0.64, h: 0.22, w: 0.2, y: 0.03 }, GAP = 0.69, Y = G + 0.075, SPEED = 0.75, BRAKE = 2.2
  /** How far from the platform a train is, `s` seconds before it stops or after it has left. */
  const off = (s: number) => { const slow = (2 * BRAKE) / SPEED; return s < slow ? (SPEED * s * s) / (2 * slow) : BRAKE + SPEED * (s - slow) }
  /** How long it takes to drive `far` from one stop to the next, and how far somebody has come after `s` seconds of it. */
  const SLOW = (2 * BRAKE) / SPEED, trip = (far: number) => (far - 2 * BRAKE) / SPEED + 2 * SLOW, hop = (s: number, far: number) => (s < trip(far) / 2 ? off(Math.max(0, s)) : far - off(Math.max(0, trip(far) - s)))
  const v = new T.Vector3(), w = new T.Vector3()

  // One timetable for all of them. It is the real one in small, for a weekday in January 2027 (https://transitous.org): of six trains under the town one goes to the airport and one or two are local trains, and the rest go farther.
  // The red and the silver trains, type 69 and 72, have only the local line L2, between Spikkestad and Ski: the new ones for it are late (https://no.wikipedia.org/wiki/Type_77_(motorvognsett)). The green Flirts have all the long ones (https://www.norsketog.no/en/lines/ostlandet).
  // Most trains go on through Oslo S to the other side of the town. The ones from Stavanger turn back here, and so do some from Drammen. The ones from Bergen go on, empty, to the yard at Lodalen, east of the station.
  /** Seconds between two trains the same way under the town, how many there are before it all begins again, and where the first carriage in the east stands at Oslo S and at Skøyen. */
  const BEAT = 26, BEATS = 13, ROUND = BEAT * BEATS, OSLO = STOP - 0.3, WESTERN = -UNDER - SKOYEN
  type Way = { east: T.CatmullRomCurve3; west?: T.CatmullRomCurve3; end: number }
  const way = (east: T.CatmullRomCurve3, west?: T.CatmullRomCurve3, end = east.getLength()): Way => ({ east, west, end }), under = (c: T.CatmullRomCurve3, west?: T.CatmullRomCurve3) => way(c, west, mouth(c) + 0.5)
  const E = way(lines.out, pair[1]), S = under(ways.away, pair[1]), fromE = way(ways.home, pair[0]), fromS = under(ways.over, pair[0]), again = way(lines.out, pair[0]), N = way(lines.in), backN = way(ways.back), Q = under(ways.up), backQ = under(lines.south)
  /** Comes in along the first way, stops at each of `stops`, and leaves along the second. `from` and `to` are 1 in the east and -1 in the west, and `at` is when it stops at Oslo S. */
  type Trip = { at: number; ways: [Way, Way]; from: 1 | -1; to: 1 | -1; stops: number[] }
  const there = (beat: number, w: Way, stops = [WESTERN, OSLO]): Trip => ({ at: beat * BEAT, ways: [w, w], from: -1, to: 1, stops }), home = (beat: number, w: Way, stops = [OSLO, WESTERN]): Trip => ({ at: beat * BEAT - 1, ways: [w, w], from: 1, to: -1, stops })
  const turn = (beat: number, stops = [WESTERN, OSLO, WESTERN]): Trip => ({ at: beat * BEAT, ways: [E, again], from: -1, to: -1, stops }), ends = (beat: number, a: Way, b: Way): Trip => ({ at: beat * BEAT + 12, ways: [a, b], from: 1, to: 1, stops: [OSLO] })
  /** What the train says on its way east, and on its way west. */
  type Train = [name: vehicles.Rail, cars: number, to: vehicles.To | undefined, trips: Trip[], ...voyages: string[]]
  const LOCAL: vehicles.To = ['L2 Ski', 'L2 Spikkestad'], trains: Train[] = [
    ['local', 3, LOCAL, [there(0, S), home(5, fromS)]], ['local', 3, LOCAL, [there(10, S), home(3, fromS)]], ['silver', 4, LOCAL, [there(6, S), home(0, fromS)]],
    ['vy', 4, ['RE11 Eidsvoll', 'RE11 Skien'], [there(1, E), home(6, fromE)]], ['vy', 4, ['RE10 Lillehammer', 'RE10 Drammen'], [there(7, E), home(1, fromE)]], ['vy', 4, ['R12 Eidsvoll', 'R12 Kongsberg'], [there(11, E), home(4, fromE)]],
    ['vy', 4, ['R13 Dal', 'R13 Drammen'], [there(5, E), home(11, fromE)]], ['vy', 4, ['R13 Oslo S', 'R13 Drammen'], [turn(12)]], ['vy', 4, ['R21 Moss', 'R21 Stabekk'], [there(3, S), home(8, fromS)]],
    ['flytoget78', 4, ['Oslo Lufthavn', 'Drammen'], [there(2, E), home(7, fromE)]], ['flytoget', 3, undefined, [there(8, E), home(2, fromE)]],
    ['bergen', 4, undefined, [there(4, E, [OSLO]), home(10, fromE, [OSLO])]], ['sorlandet', 4, undefined, [turn(9, [OSLO])]],
    ['dovre', 4, undefined, [ends(7, N, backN)]], ['vy', 4, ['RE30 Gjøvik', 'RE30 Oslo S'], [ends(2, N, backN)]], ['vy', 4, ['Stockholm C', 'Oslo S'], [ends(11, N, backN)], 'stockholm'],
    ['vy', 4, ['RE20 Malmö C', 'RE20 Oslo S'], [ends(1, Q, backQ), ends(5, Q, backQ)], 'gothenburg'], ['vy', 4, ['R22 Rakkestad', 'R22 Oslo S'], [ends(8, Q, backQ)]],
  ]
  /** Where the first carriage in the east is, `s` seconds after the train has stopped at Oslo S, and whether it is on its way out. */
  const drive = ({ from, to, stops }: Trip, s: number): [number, boolean] => {
    const me = stops.indexOf(OSLO), wait = stops.map((x) => (x !== OSLO ? 3 : from === to ? 8 : 5)); let t = s
    for (let i = me; i > 0; i--) t += wait[i - 1] + trip(Math.abs(stops[i] - stops[i - 1]))
    if (t < 0) return [stops[0] + from * off(-t), false]
    for (let i = 0; ; i++) {
      if (t < wait[i]) return [stops[i], i >= me && s >= wait[me] - 2]
      t -= wait[i]; if (i === stops.length - 1) return [stops[i] + to * off(t), true]
      const far = stops[i + 1] - stops[i], long = trip(Math.abs(far)); if (t < long) return [stops[i] + Math.sign(far) * hop(t, Math.abs(far)), i >= me]
      t -= long
    }
  }
  for (const [name, n, to, trips, ...voyages] of trains) {
    // Behind an engine the train has one at each end, and only the one in front is to be seen.
    const draw = vehicles.consist(kit, name, { ...size, to }, ...voyages), cars = Array.from({ length: n }, () => kit.live(root)), bodies = cars.map((g, i) => (draw.hauled && (!i || i === n - 1) ? [i, n - 1 - i] : [i]).map((k) => { const c = kit.live(g); draw(c, k, n); return c }))
    cars.forEach((g) => { g.userData.turns = true })
    every((t) => {
      const [trip, s] = trips.map((trip): [Trip, number] => [trip, ((((t + 20 - trip.at) % ROUND) + ROUND * 1.5) % ROUND) - ROUND / 2]).reduce((a, b) => (Math.abs(b[1]) < Math.abs(a[1]) ? b : a)), [at, out] = drive(trip, s), { east, west, end } = trip.ways[out ? 1 : 0], sign = trip.from === trip.to ? (out ? trip.to : -trip.from) : trip.to
      cars.forEach((g, i) => {
        const x = at - i * GAP, d = -x - UNDER, c = x > 0 ? east : west!, long = x > 0 ? 1 : -1, far = x > 0 ? x : d
        g.visible = x > 0 ? x > GONE && x < end : !!west && d > WESTMOUTH - 0.45 && d < west.getLength(); if (!g.visible) return
        const all = c.getLength(); c.getPointAt(Math.min(1, far / all), v); c.getTangentAt(Math.min(1, far / all), w)
        g.position.set(v.x, Y, v.z); g.rotation.y = Math.atan2(-long * w.z, long * w.x); g.scale.setScalar(Math.max(0.01, Math.min(1, (all - far) * 2)))
        vehicles.says(g, sign > 0 ? 0 : 1); if (bodies[i].length > 1) bodies[i].forEach((b, k) => { b.visible = k === (trip.to > 0 ? 0 : 1) })
      })
    })
  }

  // The journeys follow the same rails.
  const rail = (c: T.CatmullRomCurve3, deep?: (d: number) => number) => { const { long, at } = curved(c, G + 0.08); return { long, at: (d: number) => ({ ...at(d), ...(deep && { deep: deep(d) }) }) } }, oslo = (c: T.CatmullRomCurve3): [number, number, string][] => [[...spot(c, 3.6), 'Oslo']]
  /** Under the town, by way of the National Theatre. */
  const TOWN = curve([spot(lines.west, 0), [3, 0.9], [-3.7, -1.5], [-9, -4.2], spot(pair[0], 0)])
  for (const id of ['bergen', 'sorland']) waters(id, { lane: onRails([[rail(lines.west, (d) => HALL - 0.2 - d), spot(lines.west, 5), spot(lines.west, 0)], [rail(TOWN, () => 1)], [rail(pair[0], (d) => WESTMOUTH - d), spot(pair[0], 0)]], oslo(lines.west)), size: 1.9, far: 2, across: true })
  for (const id of ['dovre', 'roros', 'stockholm']) waters(id, { lane: onRails([[rail(lines.out), spot(lines.out, 2.2)]], oslo(lines.out)), size: 1.9, far: 2 })
  waters('gothenburg', { lane: onRails([[rail(lines.south, (d) => d - MOUTHAT - 0.1), spot(lines.south, 2.2)]], oslo(lines.south)), size: 1.9, far: 2, across: true })
}

/** Østbanehallen of 1882: yellow, with tall round-headed windows towards the square and a raised middle. The front is at +z. */
function oldStation(kit: Kit, g: T.Object3D, WHITE: string) {
  const YELLOW = '#e6b858', SLATE = '#5b6068'
  const arch = (x: number, y: number, z: number, w: number, h: number) => { for (const [c, k, o] of [[WHITE, 1.35, 0], [kit.window, 1, 0.006]] as const) { kit.box(g, c, w * k, h, 0.02, x, y, z + o); kit.disk(g, c, (w * k) / 2, 0.02, x, y + h, z + o - 0.01, (w * k) / 2, 14).rotation.x = Math.PI / 2 } }
  const wing = (x: number, w: number, h: number, d: number) => { kit.box(g, '#a79f92', w + 0.03, 0.05, d + 0.03, x, 0, 0); kit.box(g, YELLOW, w, h, d, x, 0.03, 0); kit.box(g, WHITE, w + 0.05, 0.035, d + 0.05, x, h, 0) }
  wing(0, 1.5, 0.44, 0.6); kit.box(g, SLATE, 1.4, 0.06, 0.5, 0, 0.47, 0)
  for (const s of [-1, 1]) { wing(s * 0.72, 0.3, 0.54, 0.68); kit.box(g, SLATE, 0.26, 0.07, 0.6, s * 0.72, 0.57, 0); arch(s * 0.72, 0.13, 0.345, 0.11, 0.2); for (const k of [0.27, 0.43]) arch(s * k, 0.1, 0.305, 0.09, 0.17) }
  wing(0, 0.44, 0.58, 0.7); for (const k of [-0.13, 0, 0.13]) arch(k, 0.08, 0.355, 0.085, 0.27)
  kit.cut(g, YELLOW, [[-0.23, 0], [0.23, 0], [0, 0.15]], 0.68, 0, 0.61, 0); for (const s of [-1, 1]) { const p = kit.box(kit.group(g, s * 0.118, 0.695, 0), SLATE, 0.29, 0.02, 0.74); p.rotation.z = -s * 0.578 }
  for (const [c, r, o] of [[WHITE, 0.05, 0], ['#33394a', 0.038, 0.006]] as const) kit.disk(g, c, r, 0.02, 0, 0.67, 0.335 + o, r, 18).rotation.x = Math.PI / 2
}
