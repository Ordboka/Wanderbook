import type { Landmark } from '@/engine/world'

// The whole continent is the way in, so there is only a small foot for its sign.
const landmark: Landmark = (kit, g) => { kit.disk(g, '#fffdf5', 0.12, 0.05) }
export default landmark
