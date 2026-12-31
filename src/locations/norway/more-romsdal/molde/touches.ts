import { defineTouches } from '@/engine/touches'
import { petals } from '@/ui/arrivals'

const ROSES = ['#e0607a', '#f09aa8', '#c93a55', '#f7c3c9']
export default defineTouches({ arrival: petals(ROSES, { size: 1.15 }), found: 'trumpet' })
