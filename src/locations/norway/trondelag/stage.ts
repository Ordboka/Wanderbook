// The ground of the county as the celebration needs it.
import { readRelief, type ReliefData } from '@/engine/relief'
import { AWAY, RIM } from './ground'
import data from './relief.json'

let land: ReturnType<typeof readRelief> | undefined
/** The ground without the roads and yards of the scene: right for the pale land and the hills, where the shows are. */
export const bare = (x: number, z: number) => Math.max(0, (land ??= readRelief(data as ReliefData, { perKm: 0.135, rise: 1.15, rim: RIM.r - 0.05, squeeze: RIM.squeeze, turn: RIM.turn, center: [63.75, 11.05], away: AWAY, bank: 0.1 })).height(x, z))
