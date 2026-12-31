import { defineScene } from '@/core/types'
import { TAU, dice, lerp } from '@/engine/ease'
import { dress, shuttle } from '../land'
import { flag, home } from '../shared'
import { train } from '../vehicles'
import { goteborg } from './goteborg'
import { ground, june, plain, salt } from './ground'
import place from './location'
import { church, paternoster, sailboat, skara, skerry, spare, stream } from './models'
import { secrets } from './secrets'
import { sights } from './sights'

export default defineScene(place, {
  // From the south-west: rock and sea on the left, the lake at the back, and the plain in the middle.
  view: { yaw: 9, pitch: 49, distance: 46, target: [-3.8, 0, -1.3], portrait: { yaw: 0, pitch: 52, distance: 55, target: [-0.6, 0, 0] } },
  sky: { day: ['#62b1e2', '#ffeedd'] },
  air: ['waves', 'gulls', 'lark'],
  nearby: { cranes: 'cranes', falls: 'waterfall', lobster: 'snekke', kinnekulle: 'cuckoo', belt: 'car', lacko: 'jackdaws' },
  build({ kit, root, sound, sparks, secret, act, hear, every, locate, beyond }) {
    const land = ground(), { spot, floor } = land
    kit.island(root, { r: land.rim, top: kit.water('#2f86b0', '#7fccd8'), soil: '#2c6d92', rock: '#8a7470' })
    const lines = dress(kit, root, land, { tint: june, lake: ['#2a74a6', '#8acbdc'], abroad: [['NORGE', 59.2, 11.55, 0.7, 20]] })
    locate(land.locate); beyond(land)

    // ---------- houses, forest, fields and the churches between them ----------
    // Not in front of the castle, and not where the cars drive.
    const none = [[spot('lacko').x + 0.25, spot('lacko').z + 0.95, 0.62], [8.56, -2.77, 0.35]]
    for (const h of land.homes) if (none.every(([x, z, r]) => Math.hypot(h.x - x, h.z - z) > r)) home(kit, root, salt(h.x, h.z) ? (h.i % 4 === 3 ? 'shed' : 'bohus') : h.i % 7 === 4 ? 'ochre' : h.i % 6 === 3 ? 'shed' : 'falu', h.x, h.z, { y: h.y - 0.02, turn: h.turn, i: h.i })
    { const [x, z] = land.clearing(58.386, 13.4, 0.36); skara(kit, root, x, floor(x, z) - 0.02, z) }
    for (const [i, [lat, lon]] of ([[58.25, 12.75], [58.42, 12.86], [58.15, 13.15], [58.62, 12.15], [58.1, 13.85], [57.6, 13.15], [58.62, 14.05]] as const).entries()) { const [x, z] = land.clearing(lat, lon, 0.28); church(kit, root, x, floor(x, z) - 0.02, z, 0.85, i % 2 ? '#4d4a50' : '#6b4a40') }
    land.keep(spot('yard').x, spot('yard').z, 0.75)
    for (const [k, r] of [['lacko', 0.55], ['tanum', 0.5], ['falls', 0.5], ['aqueduct', 0.4]] as const) { const q = spot(k); land.keep(q.x, q.z + q.r + r, r) }
    { // The gorge gives its water back to the river a little further down.
      const q = spot('falls'), a = [q.x + 0.02, q.z + 1.02], w = land.way('gota').pts.reduce((m, p) => (Math.abs(p.z - a[1] - 1.1) < Math.abs(m.z - a[1] - 1.1) ? p : m)), pts = Array.from({ length: 25 }, (_, i) => { const k = i / 24, u = 1 - k, x = u * u * a[0] + 2 * u * k * a[0] + k * k * w.x, z = u * u * a[1] + 2 * u * k * (a[1] + 0.75) + k * k * w.z; return { x, z, y: lerp(q.y + 0.05, floor(x, z) + 0.022, Math.min(1, k * 4)), w: lerp(0.3, 0.1, Math.min(1, k * 2.5)) } })
      stream(kit, root, kit.water('#2f86b0', '#9fd6e0'), pts); pts.forEach((p, i) => { if (i % 3 === 0) land.keep(p.x, p.z, 0.16) })
    }
    land.plant(1050, (x, z, m, i) => {
      const s = salt(x, z), open = plain(x, z, m); if (s > 0.6 || dice(i, 1) > (s ? 0.35 : open ? 0.13 : 0.8 + 0.2 * Math.sin(x * 1.3) * Math.sin(z * 1.1))) return
      const size = 0.34 + 0.2 * dice(i, 2)
      if (dice(i, 6) > (open || s ? 0.25 : m > 180 ? 0.86 : 0.62)) return (a, b, y) => kit.tree(root, a, b, size * 0.95, y, ['#7fb24f', '#6fa348', '#93c05a'][i % 3])
      return (a, b, y) => kit.spruce(root, a, b, size, y, { color: ['#2f6b4a', '#2a5b43', '#3a7350'][i % 3] })
    })

    // ---------- the sea: skerries, the red lighthouse, sails ----------
    const wet = (x: number, z: number, r: number) => [0, 1, 2, 3, 4, 5, 6, 7].every((k) => land.height(x + r * Math.cos(k * 0.785), z + r * Math.sin(k * 0.785)) <= 0), harbour = spot('lobster')
    for (let i = 0, n = 0; i < 1600 && n < 74; i++) { const x = lerp(-17, -6.5, dice(i, 31)), z = lerp(-12, 8, dice(i, 32)), r = 0.07 + 0.13 * dice(i, 33); if (!land.inside(x, z) || !wet(x, z, r + 0.05) || wet(x, z, 1.1) || Math.hypot(x - harbour.x, z - harbour.z) < 1.75 || Math.hypot(x + 8.3, z - 8.3) < 1.7 || (z > 6.2 && z < 8.2)) continue; n++; skerry(kit, root, x, z, r, i) }
    { const [x, z] = land.at(57.9, 11.33); paternoster(kit, root, x, z) }
    const { cars: tramcars, ferry, trams, stroll } = goteborg(kit, root), sails = [0, 1, 2, 3, 4].map((i) => sailboat(kit, root, ['#ffffff', '#2f5a8a', '#ffffff', '#b8322c', '#f4efe3'][i])), gulls = Array.from({ length: 7 }, (_, i) => kit.gull(root, 0, 0, 0, 0.55, i % 3 ? '#ffffff' : '#e3e7e8')), clouds = [[-12, 6.6, -9, 1.2], [8, 6.6, -14, 1.2], [14, 6.2, 4, 1]].map(([x, y, z, q]) => kit.cloud(root, x, y, z, q))
    for (const [first] of tramcars) hear(first, 'tram')
    flag(kit, root, harbour.x - 0.74, 0.12, harbour.z - 0.02, 0.5)

    // ---------- trains on their real lines, and cars ----------
    const express = train(kit, root, 'sj', 4), locals = [train(kit, root, 'vast', 3), train(kit, root, 'vast', 2), train(kit, root, 'vast', 1)], coast = train(kit, root, 'oresund', 3), cars = ['#c8402f', '#f0ead8', '#3f78b5', '#e2a93a', '#4f8a5a', '#2f3440', '#dfe3e4', '#7a4a94'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.42); return g })
    let spared = false
    every((t) => {
      if (!spared) { spare(root); spared = true }
      shuttle(express, lines.stambanan, t + 6, 0.75, [0.5, lines.stambanan.way.long - 0.5]); shuttle(locals[0], lines.norge, t + 20, 0.6, [0.5, lines.norge.way.long - 0.5]); shuttle(locals[1], lines.bohus, t + 3, 0.5, [0.4, lines.bohus.way.long - 0.4]); shuttle(locals[2], lines.kinne, t + 9, 0.45, [0.5, lines.kinne.way.long - 0.4]); shuttle(coast, lines.vastkust, t + 2, 0.6, [0.5, lines.vastkust.way.long - 0.5])
      ;[lines.e6, lines.e20, lines.r40, lines.r26].forEach((l, i) => { shuttle([cars[i * 2]], l, t + i * 9, 0.55, undefined, 0.48, 0.03); shuttle([cars[i * 2 + 1]], l, t + i * 9 + l.way.long, 0.5, undefined, 0.48, 0.03) })
      sails.forEach((b, i) => { const [x, z, r] = [[-15.4, -5.4, 0.9], [-14.6, 0.6, 1.0], [-12.4, 4.2, 1.1], [-10.2, 10.2, 0.9], [-15, -8.8, 0.8]][i], a = t * 0.09 * (i % 2 ? 1 : -1) + i * 1.7, d = i % 2 ? 1 : -1; b.position.set(x + Math.cos(a) * r, 0, z + Math.sin(a) * r * 1.3); b.rotation.set(0.1 * Math.sin(t * 0.7 + i), Math.atan2(-Math.cos(a) * 1.3 * d, -Math.sin(a) * d), 0, 'YXZ') })
      gulls.forEach((b, i) => { const a = t * 0.4 + i * (TAU / 7), far = i < 4; b.position.set((far ? harbour.x : -8.6) + Math.cos(a) * (1.0 + 0.12 * i), 1.25 + 0.2 * Math.sin(t * 0.6 + i), (far ? harbour.z : 7.2) + Math.sin(a) * 0.9); b.rotation.y = -a - Math.PI / 2; b.flap(t * 7 + i) }); clouds.forEach((q, i) => { q.position.x += 0.0012 * Math.sin(t * 0.05 + i) })
      ferry(t); trams(t); stroll(t)
    })

    const world = { kit, root, sound, sparks, secret, act }
    sights(world); secrets(world)
  },
})
