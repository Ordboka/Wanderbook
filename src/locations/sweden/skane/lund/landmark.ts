import type { Landmark } from '@/engine/world'
import { house, magnolia } from './models'
import { cathedral } from './models'
const landmark: Landmark = (kit, g) => { cathedral(kit, g); void house; void magnolia }
export default landmark
