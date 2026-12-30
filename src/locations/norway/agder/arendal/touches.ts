import { defineTouches, orbit } from '@/engine/touches'
import { boards, porthole } from '@/ui/arrivals'
import { ship } from '@/locations/norway/agder/parts'

export default defineTouches({ arrival: porthole((c, w, h) => boards(c, w, h, '#f1ede2', { n: 14, dark: '#8a8f9455' }), '#c79a3e'), build: (c) => { orbit(c, (g) => { ship(c.kit, g, '#5a3f2e', '#f6f0e0', 2.2); return (t) => { g.rotation.z = 0.06 * Math.sin(t * 0.9) } }, { seconds: 110, y: -3.6, bob: 0.35, far: 1.16 }) } })
