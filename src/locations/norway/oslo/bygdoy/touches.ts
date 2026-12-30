import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { boards, porthole } from '@/ui/arrivals'
import { cow } from '@/locations/norway/trondelag/roros/parts'

export default defineTouches({ arrival: porthole((c, w, h) => boards(c, w, h, '#5f3d27', { n: 16 }), '#c79a3e'), found: 'ship', wait: (c) => { const o = cow(c.kit, c.root, '#8f4a30', '#f7efe2', 1.3); return stopBy(c, { g: o, walk: (k) => o.trot(k), act: (t, k) => { o.head.rotation.z = -0.5 * Math.sin(k * Math.PI) ** 2 } }, { pace: 5 }) } })
