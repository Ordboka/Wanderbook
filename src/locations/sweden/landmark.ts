import type { Landmark } from '@/engine/world'
import { flag } from './shared'

// Stands on the map of Europe.
const landmark: Landmark = (kit, g) => { flag(kit, g, 0, 0, 0, 2.2) }
export default landmark
