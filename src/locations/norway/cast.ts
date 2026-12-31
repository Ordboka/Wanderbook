// One from every county, for the celebrations of the whole country. All about 0.55 tall, and they face +x. `go(k, much)` lets them walk, dance or play: k grows as they move, and much 0 is standing still.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { snekke } from './agder/parts'
import { dancer, hat } from './buskerud/models'
import { elk, skier } from './innlandet/models'
import { cod, critter } from './nordland/models'
import { reindeer } from './shared'
import { pennant, type County } from './stage'
import { guitar, moustache } from './trondelag/parts'

export interface Player { g: T.Group; go(k: number, much?: number): void; /** Something of theirs to turn: a head, an arm. */ head?: T.Object3D; armL?: T.Object3D; armR?: T.Object3D }
export type Who = County | 'svalbard'

const human = (kit: Kit, p: T.Object3D, look: Parameters<Kit['person']>[4]) => { const g = kit.live(p), who = kit.person(g, 0, 0, 0, { ...look, turn: Math.PI / 2 }); return { g, who } }
/** Arms that stay where they are, legs that walk. */
const stroll = (who: ReturnType<Kit['person']>, k: number, much: number, armL?: number, armR?: number) => { who.walk(k, 0.75 * much); if (armL !== undefined) who.armL.rotation.x = armL + 0.1 * Math.sin(k * 2) * much; if (armR !== undefined) who.armR.rotation.x = armR + 0.1 * Math.cos(k * 2) * much; who.g.position.y = 0.035 * Math.abs(Math.sin(k)) * much }

export const CAST: Record<Who, (kit: Kit, p: T.Object3D) => Player> = {
  // The man in the wooden boat, on the trailer he bought for it.
  agder(kit, p) {
    const g = kit.live(p), b = snekke(kit, g, '#b9783c', '#3b7ea1', { len: 1.05, hat: '#23356b' }); b.g.position.y = 0.17
    kit.box(g, '#7b838c', 0.7, 0.03, 0.05, 0.05, 0.09, 0); const wheels = [-1, 1].map((s) => { const w = kit.live(g, -0.08, 0.08, s * 0.17); kit.disk(w, '#22202b', 0.08, 0.04, 0, -0.02, 0, 0.08, 12); kit.box(w, '#d5dade', 0.1, 0.045, 0.03, 0, -0.022, 0); w.rotation.x = Math.PI / 2; return w })
    return { g, go(k, much = 1) { b.smoke(k * 0.6, 0.4 + 0.6 * much); b.g.rotation.z = 0.05 * Math.sin(k * 2) * much; wheels.forEach((w) => (w.rotation.y = k * much)) } }
  },
  // The pig that looks after the oil money.
  rogaland(kit, p) {
    const g = kit.live(p), b = kit.live(g), pink = '#f2a0a8', dark = '#d97f8b'
    kit.ball(b, pink, 0.27, 0, 0.32, 0, 0.21, 0.2); kit.ball(b, pink, 0.15, 0.24, 0.38, 0, 0.14, 0.14); kit.disk(b, dark, 0.065, 0.05, 0.37, 0.36, 0, 0.06, 12).rotation.z = -Math.PI / 2
    for (const s of [-1, 1]) { kit.cone(b, dark, 0.06, 0.11, 0.21, 0.47, s * 0.085, 4).rotation.x = s * 0.35; kit.ball(b, '#241d2b', 0.017, 0.355, 0.43, s * 0.062); kit.ball(b, '#8a3b48', 0.012, 0.425, 0.36, s * 0.022) }
    kit.box(b, '#5a2a34', 0.14, 0.012, 0.03, -0.03, 0.525, 0); const coin = kit.disk(b, '#f2c230', 0.085, 0.02, -0.03, 0.56, -0.01, 0.085, 18); coin.rotation.x = Math.PI / 2; kit.tube(b, dark, [[-0.26, 0.36, 0], [-0.33, 0.42, 0.03], [-0.36, 0.36, -0.02], [-0.33, 0.33, 0.02]], 0.015)
    const legs = [[-0.13, -1], [-0.13, 1], [0.13, -1], [0.13, 1]].map(([x, s]) => { const l = kit.live(g, x, 0.17, s * 0.1); kit.disk(l, dark, 0.05, 0.17, 0, -0.17, 0, 0.055, 10); return l })
    return { g, head: b, go(k, much = 1) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.6 * much)); b.position.y = 0.03 * Math.abs(Math.sin(k)) * much; b.rotation.z = 0.05 * Math.sin(k * 2) * much } }
  },
  // Bergen dresses for the weather. Always.
  vestland(kit, p) {
    const { g, who } = human(kit, p, { coat: '#f2c531', trousers: '#2f6f8f', hair: '#a8562a' }), up = kit.live(g, 0.05, 0.42, 0.1)
    kit.ball(who.head, '#f2c531', 0.098, 0, 0.1, -0.02, 0.08); kit.disk(who.head, '#f2c531', 0.13, 0.015, 0, 0.09, -0.02, 0.1, 14)
    kit.rod(up, '#5a4634', [0, -0.12, 0], [0, 0.38, 0], 0.012); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, w = kit.mesh(up, new T.ConeGeometry(0.3, 0.14, 1, 1, true, a, Math.PI / 4).translate(0, 0.32, 0), new T.MeshStandardMaterial({ color: i % 2 ? '#ffffff' : '#d8323a', side: T.DoubleSide, roughness: 0.8 })); w.name = 'gore' }
    return { g, head: who.head, armL: who.armL, armR: who.armR, go(k, much = 1) { stroll(who, k, much, -2.1); up.rotation.set(0.12 * Math.sin(k) * much, k * 0.3 * much, 0.1) } }
  },
  // Molde plays jazz.
  'more-romsdal'(kit, p) {
    const { g, who } = human(kit, p, { coat: '#2b2f45', trousers: '#2b2f45', hair: '#2b2024' }), horn = kit.live(g, 0.1, 0.425, 0), brass = '#e8b33a'
    kit.rod(horn, brass, [0, 0, 0], [0.26, 0.02, 0], 0.013); kit.lathe(horn, brass, [[0.012, 0], [0.02, 0.06], [0.04, 0.1], [0.085, 0.13]], 0.24, 0.02, 0, 14).rotation.z = -Math.PI / 2; kit.tube(horn, brass, [[0.06, 0, 0], [0.05, -0.06, 0], [0.16, -0.06, 0], [0.18, 0, 0]], 0.012); for (const x of [0.09, 0.115, 0.14]) kit.disk(horn, '#f6e2a0', 0.009, 0.05, x, 0.01, 0, 0.009, 6)
    kit.disk(who.head, '#1d1f2c', 0.12, 0.015, 0, 0.12, 0, 0.12, 14); kit.disk(who.head, '#1d1f2c', 0.08, 0.07, 0, 0.12, 0, 0.075, 14)
    return { g, head: who.head, armL: who.armL, armR: who.armR, go(k, much = 1) { stroll(who, k, much, -1.55, -1.55); horn.rotation.z = 0.12 + 0.18 * Math.sin(k) * much; who.head.rotation.x = -0.1 - 0.15 * Math.sin(k) * much } }
  },
  // Trønderrock, with the moustache.
  trondelag(kit, p) {
    const { g, who } = human(kit, p, { coat: '#3a4f7a', trousers: '#2b3a58', hair: '#7a4a26' }); moustache(kit, who.head, 0.075, 0, 0.035, 0.09, '#6a3f20'); kit.ball(who.head, '#7a4a26', 0.075, 0, 0.0, -0.06, 0.1, 0.05)
    const axe = guitar(kit, g); axe.scale.setScalar(0.5); axe.position.set(0.13, 0.27, 0.0); axe.rotation.set(0, Math.PI / 2, 0.35)
    return { g, head: who.head, armL: who.armL, armR: who.armR, go(k, much = 1) { stroll(who, k, much, -1.15); who.armR.rotation.x = -0.9 - 0.35 * Math.sin(k * 2) * much; who.head.rotation.x = 0.35 * Math.max(0, Math.sin(k * 2)) * much } }
  },
  // Lofoten brings a cod.
  nordland(kit, p) {
    const { g, who } = human(kit, p, { coat: '#e0702e', trousers: '#e0702e', hair: '#d8cdb8' }), fish = cod(kit, g, 1.5); fish.position.set(-0.02, 0.56, 0); kit.ball(who.head, '#e0702e', 0.098, 0, 0.1, -0.025, 0.07); fish.position.y = 0.62
    return { g, head: who.head, armL: who.armL, armR: who.armR, go(k, much = 1) { stroll(who, k, much, -2.9, -2.9); fish.rotation.set(0.1 * Math.sin(k) * much, 0, 0.12 * Math.sin(k * 2) * much) } }
  },
  // Tromsø has always been where people leave for the ice, behind dogs.
  troms(kit, p) {
    const g = kit.live(p), dogs = [[0.3, -0.09, '#6f7a88'], [0.36, 0.1, '#3f4654']].map(([x, z, c]) => { const d = critter(kit, g, { coat: c as string, pale: '#f7f6f2', size: 0.72, bushy: true }); d.position.set(x as number, 0, z as number); return d }), sled = kit.live(g, -0.32, 0, 0)
    for (const s of [-1, 1]) { kit.box(sled, '#a8703f', 0.5, 0.02, 0.03, 0, 0, s * 0.09); kit.rod(sled, '#a8703f', [0.24, 0.01, s * 0.09], [0.32, 0.1, s * 0.07], 0.012); kit.rod(sled, '#a8703f', [-0.18, 0.02, s * 0.09], [-0.2, 0.3, s * 0.08], 0.012); kit.rod(g, '#c8372d', [0, 0.1, 0], [0.34, 0.2, s * 0.09], 0.006) }
    kit.box(sled, '#c98a4a', 0.4, 0.02, 0.18, 0.02, 0.08, 0); kit.box(sled, '#c8372d', 0.2, 0.09, 0.15, 0.08, 0.1, 0); const who = kit.person(sled, -0.13, 0.1, 0, { coat: '#3f78b5', turn: Math.PI / 2, size: 0.92 }); kit.ring(who.head, '#f3ead6', 0.09, 0.03, 0, 0.07, 0.01); who.armL.rotation.x = who.armR.rotation.x = -1.1
    return { g, head: who.head, armL: who.armL, armR: who.armR, go(k, much = 1) { dogs.forEach((d, i) => { d.trot(k * 1.3 + i, much); d.tail.rotation.y = 0.5 * Math.sin(k * 2 + i) }); sled.rotation.z = 0.03 * Math.sin(k) * much } }
  },
  finnmark(kit, p) { const g = kit.live(p), d = reindeer(kit, g, 0, 0, 0, { size: 1.1 }); return { g, head: d.head, go(k, much = 1) { d.trot(k, 0.6 * much); d.position.y = 0.03 * Math.abs(Math.sin(k)) * much } } },
  svalbard(kit, p) {
    const g = kit.live(p), b = kit.live(g), fur = '#fbf8ee', dark = '#e9e3d2'
    kit.ball(b, fur, 0.32, -0.04, 0.36, 0, 0.2, 0.19); kit.ball(b, fur, 0.19, 0.18, 0.38, 0, 0.17, 0.15); const head = kit.live(b, 0.33, 0.45, 0); kit.ball(head, fur, 0.125, 0.03, 0.02, 0, 0.1, 0.095); kit.ball(head, fur, 0.075, 0.13, -0.01, 0, 0.05, 0.055); kit.ball(head, '#1b1820', 0.026, 0.205, 0.0, 0, 0.02, 0.026)
    for (const s of [-1, 1]) { kit.ball(head, dark, 0.035, -0.02, 0.11, s * 0.07); kit.ball(head, '#1b1820', 0.014, 0.105, 0.055, s * 0.055) }
    const legs = [[-0.22, -1], [-0.22, 1], [0.18, -1], [0.18, 1]].map(([x, s]) => { const l = kit.live(g, x, 0.27, s * 0.11); kit.rod(l, dark, [0, 0, 0], [0, -0.22, 0], 0.065); kit.ball(l, fur, 0.075, 0.03, -0.24, 0, 0.035, 0.06); return l })
    return { g, head, go(k, much = 1) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.55 * much)); b.position.y = 0.025 * Math.abs(Math.sin(k)) * much; head.rotation.z = 0.1 * Math.sin(k) * much } }
  },
  innlandet(kit, p) { const g = kit.live(p), e = elk(kit, g, { size: 0.82 }); return { g, head: e.head, go(k, much = 1) { e.walk(k, 0.55 * much); e.head.rotation.z = 0.08 * Math.sin(k) * much } } },
  // The one from the painting. It is a parade, but still.
  oslo(kit, p) {
    const g = kit.live(p), b = kit.live(g); kit.lathe(b, '#2b2c3a', [[0, 0], [0.13, 0], [0.09, 0.2], [0.075, 0.33], [0, 0.38]], 0, 0, 0, 12); kit.ball(b, '#e6cf9c', 0.075, 0.02, 0.49, 0, 0.115, 0.08)
    for (const s of [-1, 1]) { kit.ball(b, '#33291f', 0.016, 0.088, 0.52, s * 0.03, 0.02, 0.016); kit.rod(b, '#2b2c3a', [0.0, 0.31, s * 0.08], [0.1, 0.36, s * 0.13], 0.026); kit.rod(b, '#e6cf9c', [0.1, 0.36, s * 0.13], [0.05, 0.47, s * 0.085], 0.02) } kit.ball(b, '#33291f', 0.02, 0.085, 0.44, 0, 0.034, 0.02)
    return { g, head: b, go(k, much = 1) { b.rotation.set(0.12 * Math.sin(k) * much, 0, 0.06 * Math.sin(k * 2) * much); b.position.y = 0.05 * Math.abs(Math.sin(k)) * much } }
  },
  // A child with a flag, as on every 17 May.
  akershus(kit, p) {
    const { g, who } = human(kit, p, { coat: '#c23a2c', trousers: '#23262f', hair: '#e2c06a', size: 0.86 }), f = kit.live(who.armR, 0.03, -0.15, 0.02); pennant(kit, f, 0.42, 0.26); f.rotation.x = 2.5
    return { g, head: who.head, armL: who.armL, armR: who.armR, go(k, much = 1) { stroll(who, k, much, undefined, -2.5); who.armR.rotation.z = 0.35 * Math.sin(k * 1.5) } }
  },
  // Fredrikstad is the town of planks.
  ostfold(kit, p) {
    const { g, who } = human(kit, p, { coat: '#b5452f', trousers: '#4a5468', hair: '#8a5a34' }), wood = kit.live(g, 0, 0.385, 0.1); for (let i = 0; i < 4; i++) kit.box(wood, i % 2 ? '#e0b476' : '#d3a05e', 0.95, 0.028, 0.075, (i % 3) * 0.03, i * 0.029, (i % 2) * 0.01); kit.disk(who.head, '#e2b04a', 0.115, 0.012, 0, 0.12, 0.01, 0.115, 12); kit.ball(who.head, '#e2b04a', 0.09, 0, 0.12, -0.01, 0.07)
    return { g, head: who.head, armL: who.armL, armR: who.armR, go(k, much = 1) { stroll(who, k, much, -2.6); wood.rotation.z = 0.05 * Math.sin(k * 2) * much } }
  },
  // A Viking. Without horns, because they had none.
  vestfold(kit, p) {
    const { g, who } = human(kit, p, { coat: '#7a4a2a', trousers: '#5a5246', hair: '#c98a3a' }); kit.ball(who.head, '#aeb6bf', 0.098, 0, 0.105, -0.01, 0.085); kit.box(who.head, '#aeb6bf', 0.02, 0.07, 0.02, 0, 0.05, 0.088); kit.cone(who.head, '#c98a3a', 0.07, 0.15, 0, -0.1, 0.055, 7).rotation.x = Math.PI
    const shield = kit.live(g, 0.09, 0.27, -0.12); for (const [r, c, d] of [[0.17, '#e2b04a', 0.02], [0.155, '#b3282d', 0.026], [0.045, '#c9ced4', 0.045]] as const) kit.disk(shield, c, r, d, 0, 0, 0, r, 18); shield.rotation.set(-Math.PI / 2, 0, -0.55, 'YXZ')
    return { g, head: who.head, armL: who.armL, armR: who.armR, go(k, much = 1) { stroll(who, k, much, undefined, -0.9); shield.position.y = 0.27 + 0.02 * Math.sin(k * 2) * much } }
  },
  telemark(kit, p) { const g = kit.live(p), s = skier(kit, g, '#c8372d', { hat: '#24304a' }); return { g, head: s.top, armL: s.armL, armR: s.armR, go(k, much = 1) { s.top.rotation.z = -0.35 - 0.2 * Math.sin(k) * much; s.armL.rotation.z = 0.8 * Math.sin(k) * much; s.armR.rotation.z = 0.8 * Math.sin(k) * much; s.g.position.x = 0.05 * Math.sin(k) * much } } },
  // The halling: he kicks a hat off a stick, or carries it until somebody holds one up.
  buskerud(kit, p) {
    const g = kit.live(p), d = dancer(kit, g); d.g.rotation.y = Math.PI / 2; d.g.scale.setScalar(0.72); const h = hat(kit, d.head); h.position.set(0, 0.17, -0.01)
    return { g, head: d.head, armL: d.armL, armR: d.armR, go(k, much = 1) { d.pose({ step: k, amount: 0.6 * much, up: 0.05 * Math.abs(Math.sin(k)) * much, arms: 0.3 + 0.3 * much, kick: 0.55 * Math.max(0, Math.sin(k * 0.5)) ** 6 * much }) } }
  },
}
export const cast = (kit: Kit, parent: T.Object3D, ...who: Who[]) => who.map((w) => Object.assign(CAST[w](kit, parent), { who: w }))
/** From the south to the north, and one more. */
export const ALL: Who[] = ['ostfold', 'akershus', 'oslo', 'buskerud', 'vestfold', 'telemark', 'agder', 'rogaland', 'vestland', 'innlandet', 'more-romsdal', 'trondelag', 'nordland', 'troms', 'finnmark', 'svalbard']
