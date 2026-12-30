import { defineTouches, flutter } from '@/engine/touches'
import { petals } from '@/ui/arrivals'

const ROSES = ['#e0607a', '#f09aa8', '#c93a55', '#f7c3c9']
export default defineTouches({ arrival: petals(ROSES, { size: 1.15 }), found: 'trumpet', build: (c) => flutter(c, 56, ROSES, { r: 0.24, seed: 6 }) })
