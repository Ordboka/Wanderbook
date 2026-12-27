// The colours of the northern lights over Tromsø, and a way to make room for a show.
import { along, type Bands } from '@/engine/lights'

/** The lights that always hang here stand back while a show says so, in every frame. */
export const resident = { hidden: 0 }

/** From left to right. */
export const BANDS: Bands = [[0, [0.2, 1, 0.55]], [0.5, [0.15, 0.8, 1]], [0.75, [0.5, 0.32, 1]], [1, [1, 0.28, 0.62]]]
export const spectrum = (k: number) => along(BANDS, k)
