import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { tiles } from '@/ui/arrivals'
import * as T from 'three'

export default defineTouches({
  arrival: tiles(96, (c, s, x, y) => {
    c.fillStyle = ['#2f4f9a', '#a3283a', '#d9a63a', '#2f7f6a', '#5a3a86', '#3f86c4'][(x * 2 + y * 3) % 6]; c.fillRect(0, 0, s, s)
    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s * 0.7); g.addColorStop(0, '#ffffff66'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, s, s)
    c.strokeStyle = '#211d24'; c.lineWidth = s * 0.07; c.strokeRect(0, 0, s, s); c.beginPath(); c.arc(s / 2, s / 2, s * 0.28, 0, 7); c.moveTo(0, s / 2); c.lineTo(s * 0.22, s / 2); c.moveTo(s * 0.78, s / 2); c.lineTo(s, s / 2); c.stroke()
  }),
  found: 'church',
  // The monk from the cathedral takes the air. You can nearly see through him.
  wait(c) {
    const { kit } = c, g = kit.live(c.root), pale = new T.MeshStandardMaterial({ color: '#dfe9f2', transparent: true, opacity: 0.55, depthWrite: false, emissive: '#8fa9c4', emissiveIntensity: 0.4 })
    kit.lathe(g, pale, [[0.17, 0], [0.13, 0.3], [0.09, 0.48], [0.11, 0.56], [0.09, 0.68], [0, 0.72]], 0, 0.06, 0); kit.ball(g, '#4a5262', 0.05, 0.07, 0.62, 0, 0.055, 0.045)
    g.scale.setScalar(1.3)
    return stopBy(c, { g, walk: (k) => { g.position.y += 0.05 + 0.03 * Math.sin(k) } }, { come: 9, pace: 3, turn: 1 })
  },
})
