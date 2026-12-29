import type { Landmark } from '@/engine/world'

// Stands on the map of Europe.
const landmark: Landmark = (kit, g) => { kit.flag(g, 0, 0, 0, { h: 2.2 }) }
export default landmark
