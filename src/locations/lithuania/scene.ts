import { sketch } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { PARENT } from '@/engine/beyond'
import { within } from '@/engine/border'
import { TAU, dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { dress, shuttle } from '../sweden/land'
import { ttLine } from '../sweden/vehicles'
import { friends } from './friends'
import { ISLE, farmed, ground, may, sandy } from './ground'
import place from './location'
import { balloon, baroque, birch, farm, fisher, kurenas, pine, train } from './models'
import { secrets } from './secrets'
import { sights } from './sights'
import around from './terrain.json'

const CODES: Record<string, string> = { Latvia: 'LV', Belarus: 'BY', Poland: 'PL', Russia: 'RU' }

export default defineScene(place, {
  view: { yaw: -4, pitch: 49, distance: 52, target: [0, 0, 1.6], portrait: { yaw: -4, pitch: 54, distance: 60, target: [0.4, 0, -0.5] } },
  sky: { day: ['#62a8dc', '#eaf3ea'] },
  build({ kit, root, sound, sparks, secret, act, every, locate, country, beyond, waters }) {
    const land = ground(), { at, floor } = land
    kit.island(root, { ...ISLE, top: kit.water('#2f7ba0', '#86c9d2'), soil: '#8a7358', rock: '#77706c' })
    const lines = dress(kit, root, land, { tint: may, sea: ['#2f7ba0', '#86c9d2'], abroad: [['LATVIJA', 56.62, 23.2, 1.15, 0], ['БЕЛАРУСЬ', 54.15, 26.5, 1.0, 58], ['POLSKA', 53.98, 22.2, 1.0, -22], ['РОССИЯ', 54.74, 21.75, 0.8, 0]] })
    locate(land.locate)
    // Everything out there leads to the map of Europe, and says whose it is.
    const lands = around.neighbours.flatMap(({ name, rings }) => rings.map((ring) => ({ code: CODES[name], ring: (ring as [number, number][]).map(([e, s]): P2 => { const lat = around.lat0 - s / 110.9; return at(lat, around.lon0 + e / (111.32 * Math.cos((lat * Math.PI) / 180))) }) })))
    country((x, z) => (land.own(x, z) ? undefined : lands.find(({ ring }) => within(ring, x, z))?.code)); beyond({ ...land, whose: () => PARENT })

    // ---------- the shows need their places before anything grows ----------
    const world = { kit, root, sound, sparks, secret, act, every }
    sights(world); secrets(world); friends(world)
    for (const k of ['hoops', 'soup', 'books', 'masks', 'oak', 'trakai'] as const) { const q = land.spot(k); land.keep(q.x, q.z + q.r + 0.3, 0.5) }

    // Nothing grows in front of the brothers' window either.
    { const q = land.spot('cottage'); for (const d of [0.75, 1.3, 1.9]) land.keep(q.x + 0.343 * d, q.z - 0.94 * d, 0.45) }

    // ---------- towns and farms ----------
    const spit = (x: number, z: number) => sandy(x, z) && x < at(55.6, 21.18)[0]
    for (const h of land.homes) (spit(h.x, h.z) ? fisher : farm)(kit, root, h.x, h.z, { y: h.y - 0.02, turn: h.turn, i: h.i })
    // A church in the towns that are known for theirs. There is one in nearly all of them.
    ;[[54.92, 24.02, '#f7efe4'], [55.96, 25.52, '#c2603f'], [55.75, 24.28, '#f4d9a8'], [55.95, 23.24, '#ffffff'], [55.985, 22.32, '#f4e6c8'], [55.53, 25.18, '#c2603f'], [54.42, 23.95, '#f7efe4'], [55.27, 22.2, '#eec3b0'], [56.22, 24.83, '#ffffff']].forEach(([a, b, c], i) => { const [x, z] = land.clearing(a as number, b as number, 0.26), g = kit.group(root, x, floor(x, z) - 0.02, z); g.scale.setScalar(0.72); g.rotation.y = 0.4 * (dice(i, 2) - 0.5); baroque(kit, g, c as string, i % 2 ? '#8d4a3a' : '#b8553a') })
    // Haystacks on their poles, the way they still make them in the south-east.
    ;[[54.3, 25.1], [54.2, 24.75], [54.45, 25.6], [55.05, 25.7], [55.3, 25.9], [55.75, 25.75], [55.6, 22.9], [55.75, 22.6]].forEach(([a, b]) => { const [x, z] = land.clearing(a, b, 0.24); for (let i = 0; i < 3; i++) { const u = x + 0.15 * Math.cos(i * 2.1), v = z + 0.13 * Math.sin(i * 2.1), y = floor(u, v) - 0.01; kit.lathe(root, i % 2 ? '#d9bf6a' : '#cdb35c', [[0.07, 0], [0.08, 0.06], [0.05, 0.14], [0, 0.19]], u, y, v, 9); kit.rod(root, '#7a5a3c', [u, y + 0.15, v], [u, y + 0.24, v], 0.006) } })

    // ---------- pine in the south and on the spit, birch and oak and spruce in the rest, and hardly a tree among the fields ----------
    const [, south] = at(54.55, 24)
    land.plant(1150, (x, z, m, i) => {
      const dry = sandy(x, z), wild = 0.5 + 0.5 * Math.sin(x * 0.9 + 2) * Math.sin(z * 0.75 + 1); if (!dry && dice(i, 1) > (farmed(x, z, m) ? 0.1 : 0.45 + 0.55 * wild)) return
      const size = 0.42 + 0.2 * dice(i, 2), kind = dice(i, 6)
      if (dry || (z > south && kind < 0.75) || kind < 0.18) return (a, b, y) => pine(kit, root, a, y, b, size, i)
      if (kind < 0.45) return (a, b, y) => birch(kit, root, a, y, b, size * 0.95, i)
      if (kind < 0.72) return (a, b, y) => kit.tree(root, a, b, size * 0.85, y, ['#6f9f48', '#7fae54', '#5f8f42'][i % 3])
      return (a, b, y) => kit.spruce(root, a, b, size, y, { color: ['#2f6b4a', '#3a7650'][i % 2] })
    }, { room: 0.25 })

    // ---------- traffic ----------
    const cars = ['#c8402f', '#f0ead8', '#3f78b5', '#e2a93a', '#4f8a5a', '#2f3440', '#9aa3ab', '#7a3f5a'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.35); return g }), express = train(kit, root, 4), roads = [lines.a1, lines.a2, lines.a6, lines.a12]
    const p = (a: number, b: number) => { const [x, z] = at(a, b); return new T.Vector3(x, 0, z) }, boats = [0, 1, 2].map(() => kurenas(kit, root, 0.62)), gulls = Array.from({ length: 5 }, (_, i) => kit.gull(root, 0, 0, 0, 0.5, i % 2 ? '#ffffff' : '#e8ecec')), clouds = [[-13, 7.2, -11, 1.3], [16, 6.8, -9, 1.1], [-17, 6.4, 9, 1]].map(([x, y, z, s]) => ({ g: kit.cloud(root, x, y, z, s), x }))
    const flown = [['#c1272d', '#fdb913'], ['#ffffff', '#3f78b5'], ['#006a44', '#fdb913', '#c1272d']].map((c) => balloon(kit, root, c, 0.95)), v = land.spot('vilnius'), bay = p(55.42, 21.21), coast = p(55.8, 20.72), ferry = kit.live(root)
    ttLine(kit, ferry); ferry.scale.setScalar(2.6)
    waters('klaipeda', { lane: sketch([[-28, -3.6], [-25, -4.6], [-22.9, -6.1], [-21.75, -7.3, 'Klaipėda']]), size: 2.4, far: 1.4 })
    every((t) => {
      roads.forEach((l, i) => { shuttle([cars[i * 2]], l, t + i * 11, 0.55, undefined, 0.48, 0.055); shuttle([cars[i * 2 + 1]], l, t + i * 9 + l.way.long, 0.5, undefined, 0.48, 0.055) }); shuttle(express, lines.sea, t + 14, 0.9)
      boats.forEach((b, i) => { const a = t * (0.09 + 0.015 * i) + i * 2.1, r = 0.22 + 0.13 * i; b.position.set(bay.x + Math.cos(a) * r, 0.01, bay.z + Math.sin(a) * r * 1.9); b.rotation.set(0.05 * Math.sin(t + i), -Math.atan2(Math.cos(a) * 1.9, -Math.sin(a)), 0, 'YXZ'); b.vane.rotation.y = 0.3 * Math.sin(t * 0.8 + i) })
      // The ferry from Karlshamn, waiting for room at the quay in Klaipėda.
      { const a = t * 0.05; ferry.position.set(coast.x + 0.2 + Math.cos(a) * 0.5, 0.01, coast.z + 3.2 + Math.sin(a) * 1.4); ferry.rotation.y = -Math.atan2(Math.cos(a) * 1.4, -Math.sin(a) * 0.5) }
      // Vilnius is one of the few capitals where they may fly over the middle of town.
      flown.forEach((b, i) => { const a = t * 0.035 + i * 2.1; b.position.set(v.x + 1.4 + Math.cos(a) * (1.5 + 0.3 * i), 2.6 + 0.5 * i + 0.25 * Math.sin(t * 0.3 + i), v.z - 1.9 + Math.sin(a) * 1.0); b.fire.scale.setScalar(0.01 + ramp(Math.sin(t * 0.9 + i * 2), 0.4, 0.7)) })
      gulls.forEach((b, i) => { const a = t * 0.4 + (i * TAU) / 5; b.position.set(coast.x + Math.cos(a) * (1 + i * 0.1), 1.3 + 0.2 * Math.sin(t * 0.6 + i), coast.z + Math.sin(a)); b.rotation.y = -a - Math.PI / 2; b.flap(t * 7 + i) }); clouds.forEach(({ g, x }, i) => (g.position.x = lerp(x - 0.7, x + 0.7, 0.5 + 0.5 * Math.sin(t * 0.05 + i))))
    })
  },
})
