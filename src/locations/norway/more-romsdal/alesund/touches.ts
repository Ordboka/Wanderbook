import { defineTouches, gallery } from '@/engine/touches'
import { lights, shuttle } from '@/engine/things'
import { hear, tiles } from '@/ui/arrivals'

export default defineTouches({
  arrival: hear('panes', tiles(120, (c, s, x, y) => {
    c.fillStyle = ['#e9d9b8', '#a9c9c4', '#d99a86', '#c9b7d3', '#e5c36f', '#8fb4c9'][(x + y * 2) % 6]; c.fillRect(0, 0, s, s)
    c.strokeStyle = '#3d3532'; c.lineWidth = s * 0.05; c.strokeRect(0, 0, s, s)
    c.beginPath(); c.moveTo(s * 0.5, s); c.bezierCurveTo(s * 0.5, s * 0.6, s * 0.15, s * 0.7, s * 0.2, s * 0.35); c.bezierCurveTo(s * 0.25, 0, s * 0.8, 0.02 * s, s * 0.8, s * 0.35); c.bezierCurveTo(s * 0.85, s * 0.7, s * 0.5, s * 0.6, s * 0.5, s); c.stroke()
  }, { fall: true })),
  under(c) {
    const way = gallery(c, { from: -64, to: 60, deep: 0.2, bend: 0.12, props: null, back: '#3a3f46', floor: '#454a54' })
    lights(c, way, 8)
    shuttle(c, way, ['#2f7fc4', '#f0e9dc', '#c2402f', '#3f9a5a'].map((paint) => (g) => { c.kit.car(g, paint).scale.setScalar(1.15) }), { seconds: 15, rest: 4, gap: 1.9 })
  },
})
