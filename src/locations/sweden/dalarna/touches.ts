import { defineTouches, gallery } from '@/engine/touches'
import { cart, hops, shuttle, stopBy, walker } from '@/engine/things'
import { brush } from '@/ui/arrivals'
import { dalaHorse } from '@/locations/sweden/dalarna/models'

export default defineTouches({
  arrival: brush('#c23a1c', ['#fff8ea', '#24539c', '#f3bf2b', '#3c8b4c', '#d8481c', '#d8481c'], { rows: 7 }), found: 'fiddle',
  // Falun: copper for the roofs, and red paint from what was left.
  under(c) {
    const a = gallery(c, { from: -50, to: 40, deep: 0.16, fall: 0.1 }), b = gallery(c, { from: 36, to: -38, deep: 0.42, fall: 0.08 })
    shuttle(c, a, [cart(c, '#b3402a'), cart(c, '#c98a4a'), cart(c, '#b3402a')], { seconds: 24, rest: 4 }); walker(c, b)
  },
  // It has not been painted yet, and hops off to see about that.
  wait(c) { const g = c.kit.live(c.root), h = dalaHorse(c.kit, g, 0.8, { parts: true }); h.coat.visible = h.flowers.visible = false; return stopBy(c, { g, walk: (k) => { h.position.y = 0.16 * Math.abs(Math.sin(k)); h.rotation.z = 0.1 * Math.sin(2 * k) }, act: (t, k) => { if (k > 0 && k < 1) h.position.y = 0.14 * hops(t - 1.5, 3) } }, { pace: 5, turn: 0 }) },
})
