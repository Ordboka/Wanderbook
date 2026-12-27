import type { Landmark } from '@/engine/world'
import { library } from './library'

const landmark: Landmark = (kit, g) => {
  const model = kit.group(g, 0.08, 0.04, -0.08)
  model.scale.setScalar(0.35)
  model.rotation.y = -0.4 // the folded top leans out to the south-west, towards the opera
  kit.disk(g, '#e8e4da', 0.6, 0.05)
  library(kit, model)
}
export default landmark
