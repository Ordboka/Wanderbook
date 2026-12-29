// The globe. Europe is in full colour, the other continents are pale: they are there, but nobody has built them yet.
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice } from '@/engine/ease'
import { makeGlobe, toward } from '@/engine/globe'
import data from './land.json'
import place from './location'

const R = 10, PALE = '#b3bba0', ROCK = '#a0a890', TOP = '#d3d6c8', LAND = 0.12
/** Mountains: how high, how far apart in degrees, and where they run. */
const RANGES: [high: number, step: number, line: [lat: number, lon: number][]][] = [
  [0.42, 3.4, [[62, -146], [60, -135], [52, -120], [44, -111], [37, -107], [28, -105], [20, -100]]], // Alaska, the Rockies, Mexico
  [0.46, 3.2, [[8, -74], [0, -78], [-9, -76], [-16, -69], [-24, -67], [-33, -70], [-44, -72], [-51, -73]]], // the Andes
  [0.55, 3, [[36, 71], [33, 78], [29, 85], [28, 92], [30, 98]]], [0.34, 3.6, [[42, 75], [44, 84], [48, 90], [51, 97], [54, 108]]], // Himalaya, Tian Shan, Altai
  [0.3, 4, [[35, 47], [30, 53]]], [0.28, 3.6, [[32, -5], [35, 3]]], [0.36, 4, [[12, 38], [7, 38], [0, 36], [-4, 36]]], [0.26, 4, [[-30, 29], [-26, 30]]], // Zagros, Atlas, East Africa, Drakensberg
  [0.24, 4, [[-19, 145], [-28, 151], [-36, 148]]], [0.3, 3, [[-42, 172], [-45, 168.5]]], [0.24, 4, [[60, 133], [66, 138]]], [0.3, 6, [[-78, 162], [-84, 175]]],
]
/** Woods: the middle, how wide in degrees, how many trees. */
const WOODS: [lat: number, lon: number, wide: number, n: number][] = [[-4, -62, 11, 34], [1, 20, 8, 24], [55, -100, 13, 26], [48, -78, 7, 12], [61, 100, 15, 34], [62, 125, 9, 16], [0, 114, 4, 9], [21, 101, 5, 9]]
/** Where the signs of the pale continents hang. */
const SIGNS: [id: string, lat: number, lon: number][] = [['africa', 9, 20], ['asia', 42, 95], ['north-america', 45, -100], ['south-america', -12, -57], ['oceania', -25, 135], ['antarctica', -82, 60]]

export default defineScene(place, {
  view: { yaw: 10, pitch: 38, distance: 40, portrait: { yaw: 12, pitch: 36, distance: 36 } },
  globe: R,
  build({ kit, root, every, locate, label }) {
    const globe = makeGlobe(kit, root, R, kit.water('#2d7ea8', '#79c7d6', { round: true }))
    locate((lat, lon) => globe.at(lat, lon, LAND))
    const degrees = (list: number[][]) => list.map((outline) => outline.map((v) => v / 10)), south = (outline: number[]) => outline[1] < -60
    globe.land(root, PALE, degrees(data.others).filter((o) => !south(o)), LAND)
    globe.land(root, '#cdd2c6', degrees(data.others).filter(south), LAND)
    // The ice on the Arctic Ocean.
    globe.land(root, '#e4edf0', [[...Array.from({ length: 37 }, (_, i) => [i * 10 - 180, 82 + 2.4 * dice(i % 36, 3)]).flat(), 180, 90, -180, 90]], 0.05)

    // Europe is the way in, all of it.
    const europe = kit.live(root)
    europe.userData.door = 'europe'
    globe.land(europe, '#7fb35f', degrees(data.europe), LAND + 0.015)
    const mountain = (p: T.Object3D, lat: number, lon: number, h: number, rock: string, top: string) => {
      const g = globe.stand(p, lat, lon, LAND - 0.02)
      g.rotateY(dice(lat, lon) * TAU)
      kit.cone(g, rock, h * 0.62, h, 0, 0, 0, 6)
      kit.cone(g, top, h * 0.26, h * 0.42, 0, h * 0.6, 0, 6)
    }
    for (const [lat, lon, h] of [[46.3, 7.5, 0.42], [47, 11.5, 0.38], [42.7, 0.5, 0.26], [61.5, 8, 0.44], [65.5, 14.2, 0.32], [68.5, 18.5, 0.3], [47.5, 25, 0.26], [43, 44, 0.34], [62, 58.5, 0.26], [56, 58, 0.22], [42.5, 21, 0.24]]) mountain(europe, lat, lon, h, '#8d968a', '#f4f8fa')
    const tree = (p: T.Object3D, lat: number, lon: number, h: number, color: string) => { const g = globe.stand(p, lat, lon, LAND); kit.cone(g, color, h * 0.36, h, 0, 0, 0, 6) }
    for (const [lat, lon, wide, n] of [[62, 27, 4, 9], [60, 46, 7, 18], [61, 15, 2, 5], [51, 12, 3, 7], [53, 28, 4, 8]]) for (let i = 0; i < n; i++) { const a = i * 2.4, d = wide * Math.sqrt((i + 0.5) / n); tree(europe, lat + d * Math.sin(a), lon + (d * Math.cos(a)) / Math.cos((lat * Math.PI) / 180), 0.2 + 0.07 * dice(i, lat), dice(i, lon) > 0.5 ? '#3f7a52' : '#4c8a57') }

    for (const [high, step, line] of RANGES) for (let i = 1, n = 0; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]], m = Math.max(1, Math.round(Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos((a[0] * Math.PI) / 180)) / step))
      for (let k = i > 1 ? 1 : 0; k <= m; k++, n++) mountain(root, a[0] + ((b[0] - a[0]) * k) / m + (dice(n, a[1]) - 0.5), a[1] + ((b[1] - a[1]) * k) / m + (dice(n, a[0]) - 0.5), high * (0.7 + 0.5 * dice(n, high)), ROCK, TOP)
    }
    for (const [lat, lon, wide, n] of WOODS) for (let i = 0; i < n; i++) { const a = i * 2.4 + lat, d = wide * Math.sqrt((i + 0.5) / n); tree(root, lat + d * Math.sin(a) * 0.8, lon + (d * Math.cos(a)) / Math.cos((lat * Math.PI) / 180), 0.22 + 0.08 * dice(i, lat), dice(i, lon) > 0.5 ? '#8fa587' : '#9aae90') }
    for (const [id, lat, lon] of SIGNS) label(id, globe.at(lat, lon, LAND))

    // The weather goes around by itself.
    const sky = kit.live(root)
    for (let i = 0; i < 11; i++) { const lat = -58 + 11 * i + 5 * dice(i, 1), g = globe.stand(sky, lat, i * 137.5 + 60, 0.75 + 0.3 * dice(i, 2)); kit.cloud(g, 0, 0, 0, 0.5 + 0.25 * dice(i, 3)).rotation.y = dice(i, 4) * TAU }
    every((t) => { sky.rotation.y = t * 0.012 })

    // The airmail.
    const plane = kit.live(root), nose = kit.live(plane), propeller = kit.live(nose, 0.36, 0.02, 0)
    kit.ball(nose, '#fffdf5', 0.32, 0, 0, 0, 0.085, 0.085)
    kit.box(nose, '#c8202f', 0.15, 0.02, 0.92, 0.05, 0.02, 0)
    for (const s of [-1, 1]) kit.box(nose, '#27408b', 0.152, 0.022, 0.16, 0.05, 0.02, s * 0.3)
    kit.box(nose, '#c8202f', 0.09, 0.016, 0.32, -0.27, 0.03, 0)
    kit.box(nose, '#27408b', 0.1, 0.15, 0.018, -0.28, 0.03, 0)
    kit.box(propeller, '#3a4660', 0.012, 0.22, 0.03, 0, -0.11, 0)
    const axis = toward(52, 152), from = new T.Vector3().crossVectors(axis, new T.Vector3(0, 1, 0)).normalize(), side = new T.Vector3().crossVectors(axis, from), out = new T.Vector3(), ahead = new T.Vector3(), wing = new T.Vector3(), m = new T.Matrix4()
    every((t) => {
      const a = t * 0.09 + 1.2
      out.copy(from).multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a))
      ahead.copy(from).multiplyScalar(-Math.sin(a)).addScaledVector(side, Math.cos(a))
      plane.position.copy(out).multiplyScalar(R + 0.95 + 0.06 * Math.sin(t))
      plane.quaternion.setFromRotationMatrix(m.makeBasis(ahead, out, wing.crossVectors(ahead, out)))
      nose.rotation.x = 0.12 * Math.sin(t * 0.7)
      propeller.rotation.x = t * 24
    })
  },
})
