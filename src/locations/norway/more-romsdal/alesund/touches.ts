import * as T from 'three'
import { defineTouches, gallery, visitor } from '@/engine/touches'
import { lights, plot, shuttle } from '@/engine/things'
import { tiles } from '@/ui/arrivals'
import { hold, ramp } from '@/engine/ease'

export default defineTouches({
  arrival: tiles(120, (c, s, x, y) => {
    c.fillStyle = ['#e9d9b8', '#a9c9c4', '#d99a86', '#c9b7d3', '#e5c36f', '#8fb4c9'][(x + y * 2) % 6]; c.fillRect(0, 0, s, s)
    c.strokeStyle = '#3d3532'; c.lineWidth = s * 0.05; c.strokeRect(0, 0, s, s)
    c.beginPath(); c.moveTo(s * 0.5, s); c.bezierCurveTo(s * 0.5, s * 0.6, s * 0.15, s * 0.7, s * 0.2, s * 0.35); c.bezierCurveTo(s * 0.25, 0, s * 0.8, 0.02 * s, s * 0.8, s * 0.35); c.bezierCurveTo(s * 0.85, s * 0.7, s * 0.5, s * 0.6, s * 0.5, s); c.stroke()
  }, { fall: true }),
  under(c) {
    const way = gallery(c, { from: -64, to: 60, deep: 0.2, bend: 0.12, props: null, back: '#3a3f46', floor: '#454a54' })
    lights(c, way, 8)
    shuttle(c, way, ['#2f7fc4', '#f0e9dc', '#c2402f', '#3f9a5a'].map((paint) => (g) => { c.kit.car(g, paint).scale.setScalar(1.15) }), { seconds: 15, rest: 4, gap: 1.9 })
  },
  // Lunch by the sea. The gull has been waiting for this too.
  wait(c) {
    const { kit } = c, a = (c.front * Math.PI) / 180, [x, y, z] = plot(c), big = c.big
    const man = kit.person(c.root, x, y, z, { coat: '#e2b23b', turn: a }), bun = kit.live(c.root), bird = kit.gull(c.root, 0, 0, 0, big)
    kit.ball(bun, '#d99a4e', 0.09, 0, 0, 0, 0.05, 0.07); kit.box(bun, '#f27d72', 0.17, 0.02, 0.12, 0, -0.01, 0)
    bun.scale.setScalar(big * 0.6)
    const hand = new T.Vector3(x, y + 0.42 * big, z).add(new T.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.2 * big)), fly = visitor(c, bird, [hand.x, hand.y + 0.08 * big, hand.z], { arrive: 5, leave: 5.2, seconds: 9, high: 4 })
    return { seconds: 14, cues: [[4.6, () => c.sound.note(88, { dur: 0.25, vol: 0.12 })]], play(t) {
      const on = hold(t, 0, 0.8, 13, 14)
      man.g.visible = on > 0; man.g.scale.setScalar(big * Math.max(0.01, on))
      fly(t); bird.flap(t * 11)
      bun.visible = t > 0.6 && t < 9
      if (t < 5.1) bun.position.copy(hand); else bun.position.copy(bird.position).setY(bird.position.y - 0.08 * big)
      man.armL.rotation.x = man.armR.rotation.x = t < 5.1 ? -1.25 : -2.6 * hold(t, 5.3, 5.7, 12, 13)
      if (t > 5.4) { man.armR.rotation.z = 0.5 * Math.sin(t * 9) * hold(t, 5.4, 6, 10, 11); man.armL.rotation.z = -man.armR.rotation.z } else man.armL.rotation.z = man.armR.rotation.z = 0
      man.head.rotation.y = 0.9 * ramp(t, 5.4, 6.4) * (1 - ramp(t, 9, 10)); man.head.rotation.x = -0.4 * ramp(t, 4, 5) * (1 - ramp(t, 6, 7))
    } }
  },
})
