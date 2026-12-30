// What several of the shows in Dalarna share.
import type * as T from 'three'
import { arc, type spell } from '@/engine/letters'

/** A D that begins and ends at the bottom right: whoever walks along it never has to go back over it. */
export const ROUND_D: NonNullable<Parameters<typeof spell>[2]> = { D: [0.68, (p) => [arc(arc(p(), 0.24, 0.5, 0.44, 0.5, -52, -90).lineTo(0, 0).lineTo(0, 1).lineTo(0.24, 1) as T.Path, 0.24, 0.5, 0.44, 0.5, 90, -52)]] }
