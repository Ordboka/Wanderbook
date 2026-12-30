import { defineTouches, gallery, lantern } from '@/engine/touches'
import { shuttle, stopBy } from '@/engine/things'
import { plodder } from '@/engine/critters'
import { cleft } from '@/ui/arrivals'
import { goat } from '@/locations/norway/more-romsdal/geiranger/models'

export default defineTouches({
  arrival: cleft('#93a08d', '#56645a'),
  // The Lærdal tunnel, with the blue hall halfway.
  under(c) {
    const way = gallery(c, { from: -62, to: 58, deep: 0.24, props: null, back: '#24405e', floor: '#3c4350', high: 0.8 })
    for (let i = 0; i < 7; i++) { const g = c.kit.group(c.root); way.put(g, (i + 0.5) / 7, { up: 0.66, ahead: false }); const hall = Math.abs(i - 3) < 2; lantern(c, g, 0, 0, 0, { color: hall ? '#4fb4ff' : '#ffc56a', size: hall ? 1.5 : 0.8, strength: hall ? 0.85 : 0.5 }) }
    shuttle(c, way, ['#d8402f', '#f0e9dc', '#e2b23b'].map((paint) => (g) => { c.kit.car(g, paint).scale.setScalar(1.15) }), { seconds: 17, rest: 3, gap: 2.4 })
  },
  wait: (c) => stopBy(c, plodder(goat(c.kit, c.root, '#efe9dc', 1.9), 0.09), { pace: 12 }),
})
