// Whoever sails the whole coast, from Bergen and all the way here, is met by half the town with flags.
import * as T from 'three'
import { bake } from '@/engine/bake'
import { TAU, dice, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'

type Doll = (p: T.Object3D, coat: string, dress?: { trousers?: string; hat?: string; hair?: string; skirt?: string }) => T.Object3D
const COATS = ['#c8372d', '#2f5fa8', '#e9b23b', '#5b9a63', '#8a5a9e', '#d9744a', '#33506b', '#e6ddcc'], HATS = ['#33506b', '#c8372d', '#f4f4ef', '#e9b23b', '#4b573b']
/** The front row along the quay, the second row behind it, and those who ran ahead to where they see her bow: x, z. */
const SPOTS: P2[] = [...Array.from({ length: 10 }, (_, i): P2 => [2.17, -0.52 + i * 0.38]), ...Array.from({ length: 9 }, (_, i): P2 => [1.92, -0.33 + i * 0.38])]

/** Nobody is there before the first `greet`. `land` is how high the ground is under the crowd. */
export function welcome(kit: Kit, root: T.Object3D, doll: Doll, land: number) {
  let crowd: { g: T.Object3D; arm: T.Object3D; i: number }[] | undefined, landed = Infinity
  const gather = () => {
    const all = kit.live(root)
    crowd = SPOTS.map(([x, z], i) => {
      const child = i % 5 === 3, g = doll(all, COATS[(i * 3) % COATS.length], { hat: i % 3 ? HATS[i % HATS.length] : undefined, hair: ['#6d4630', '#c9a05a', '#3a2c26'][i % 3], skirt: i % 4 === 1 ? '#5a4a5e' : undefined })
      bake(g)
      g.position.set(x + 0.05 * (dice(i, 1) - 0.5), land, z + 0.08 * (dice(i, 2) - 0.5)); g.rotation.y = Math.PI / 2 + 0.7 * (dice(i, 3) - 0.5); g.scale.setScalar(child ? 0.9 : 1.25)
      const arm = kit.live(g, i % 2 ? 0.08 : -0.08, 0.32, 0)
      kit.rod(arm, COATS[(i * 3) % COATS.length], [0, 0, 0], [0, 0.17, 0.03], 0.028); kit.ball(arm, '#f0c09a', 0.03, 0, 0.18, 0.03)
      const flag = kit.flag(arm, 0, 0.14, 0.03, { h: 0.62 }); flag.scale.setScalar(0.62); flag.rotation.y = 1.35
      bake(arm)
      return { g, arm, i }
    })
    const banner = kit.group(all, 1.62, land, 1.1); banner.rotation.y = Math.PI / 2
    for (const s of [-1, 1]) kit.rod(banner, '#f2efe8', [s * 1.32, 0, 0], [s * 1.32, 1.42, 0], 0.025)
    kit.sign(banner, 'VELKOMMEN TIL KIRKENES', 0.215, 0, 1.24, 0, { bg: '#1f4f8f', ink: '#ffffff', font: '700 84px system-ui, sans-serif' })
  }
  return {
    /** She is on her way in, or she has `come`. */
    greet(come: boolean) { if (!crowd) gather(); landed = come ? 0 : Infinity },
    update(t: number, dt: number) {
      if (!crowd) return
      landed += dt
      // They wave all the time, and jump for the first while.
      const joy = landed < 60 ? 1 - ramp(landed, 9, 14) : 0
      for (const { g, arm, i } of crowd) { const beat = t * (5.5 + 1.5 * dice(i, 5)) + i * 1.9; arm.rotation.z = (0.42 + 0.14 * joy) * Math.sin(beat); arm.rotation.x = 0.12 * Math.sin(t * 3 + i); g.position.y = land + (0.02 + 0.14 * joy * (0.4 + dice(i, 7))) * Math.abs(Math.sin(((t * 1.25 + dice(i, 8)) * TAU) / 2)) }
    },
  }
}
