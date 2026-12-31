// What the tune of a find is played on. The tune stays the same everywhere, so that people know what it means; the
// instrument is one that belongs there. Every one of them is a list of waves: nothing here is a recording.
import type { Tone } from './sound'

/** `pace` is how much longer the notes take, `down` how many octaves lower they are. */
export interface Playing extends Tone { pace?: number; down?: number }
const def = <const K extends string>(all: Record<K, Playing>) => all as Record<K, Playing>

export const instruments = def({
  /** A fiddle: a bow that needs a moment to bite, and a finger that trembles. */
  fiddle: { waves: [['sawtooth', 1, 0.5], ['sawtooth', 1.004, 0.32], ['triangle', 2, 0.2]], bow: 0.045, shake: [6, 14], tone: ['lowpass', 3400, 1.2], pace: 1.25, vol: 0.9 },
  /** The Hardanger fiddle has strings under the strings, which nobody touches and which hum along. */
  hardanger: { waves: [['sawtooth', 1, 0.42], ['sawtooth', 1.005, 0.28], ['sine', 1.5, 0.12, 1.4], ['sine', 0.5, 0.2, 1.4], ['sine', 3, 0.06, 1.8]], bow: 0.04, shake: [6.5, 16], tone: ['lowpass', 3800, 1.4], pace: 1.35, vol: 0.9 },
  /** A nyckelharpa: a fiddle with keys. They click. */
  keyharp: { waves: [['sawtooth', 1, 0.4], ['sawtooth', 0.997, 0.3], ['sine', 0.5, 0.25, 1.1], ['sine', 1.5, 0.08, 1.5]], bow: 0.03, knock: [1800, 0.05, 0.02], tone: ['lowpass', 2900, 1], pace: 1.3, vol: 0.9 },
  /** A silver coin that lands on a counter. */
  coin: { waves: [['sine', 2, 0.55, 0.5], ['sine', 5.43, 0.4, 0.34], ['sine', 8.93, 0.22, 0.2], ['sine', 5.51, 0.2, 0.3]], knock: [6500, 0.12, 0.012], vol: 0.8 },
  /** A wet finger on the rim of a glass. */
  rim: { waves: [['sine', 1, 0.75], ['sine', 1.003, 0.3], ['sine', 2.32, 0.05]], bow: 0.13, tail: 0.7, shake: [4.5, 5], pace: 2.1, vol: 1.1 },
  icicle: { waves: [['sine', 2, 0.5, 0.35], ['sine', 5.8, 0.28, 0.14], ['sine', 9.4, 0.12, 0.07]], knock: [7500, 0.08, 0.01], vol: 0.85 },
  cowbell: { waves: [['square', 1, 0.3, 0.2], ['square', 1.49, 0.26, 0.16], ['sine', 2.9, 0.2, 0.3]], tone: ['bandpass', 1300, 0.9], knock: [2400, 0.1, 0.02], down: 1, pace: 1.35, vol: 1.6 },
  /** The gong of a tram, struck twice. */
  tram: { waves: [['sine', 1, 0.6, 0.5], ['sine', 2.41, 0.42, 0.4], ['sine', 3.89, 0.26, 0.24], ['sine', 5.2, 0.12, 0.12]], knock: [3600, 0.12, 0.015], again: 0.085, pace: 1.75, vol: 0.85 },
  bicycle: { waves: [['sine', 2, 0.5, 0.2], ['sine', 5.1, 0.4, 0.12], ['sine', 7.7, 0.2, 0.08]], knock: [6000, 0.08, 0.008], again: 0.055, pace: 1.5, vol: 0.75 },
  ship: { waves: [['sine', 1, 0.7, 1.1], ['sine', 2, 0.4, 0.8], ['sine', 3.01, 0.32, 0.5], ['sine', 4.24, 0.2, 0.3], ['sine', 6.1, 0.1, 0.14]], knock: [3200, 0.1, 0.015], pace: 1.5, vol: 0.8 },
  church: { waves: [['sine', 0.5, 0.4, 1.8], ['sine', 1, 0.6, 1.4], ['sine', 1.19, 0.32, 1], ['sine', 1.5, 0.2, 0.7], ['sine', 2, 0.42, 0.8], ['sine', 2.66, 0.16, 0.4]], down: 1, pace: 2.2, vol: 0.85 },
  piano: { waves: [['triangle', 1, 0.75, 0.8], ['sine', 2, 0.32, 0.5], ['sine', 3.01, 0.14, 0.3], ['sine', 4.03, 0.07, 0.2]], knock: [900, 0.09, 0.02], pace: 1.3, vol: 1 },
  /** Plucked strings on a board: the langeleik here, the kanklės in Lithuania. */
  zither: { waves: [['triangle', 1, 0.6, 0.9], ['sine', 2, 0.35, 0.7], ['sine', 3, 0.25, 0.5], ['sine', 5, 0.12, 0.25]], knock: [2600, 0.07, 0.012], pace: 1.4, vol: 1 },
  /** An electric guitar, with the fifth on top and too much of everything. */
  guitar: { waves: [['sawtooth', 1, 0.42], ['square', 1.003, 0.26], ['sawtooth', 1.498, 0.3]], bow: 0.006, tail: 0.35, tone: ['lowpass', 2300, 2.2], knock: [1500, 0.1, 0.02], down: 2, pace: 1.6, vol: 0.85 },
  /** A jaw harp has one string of steel. The melody is in the mouth, among the overtones. */
  jawharp: { waves: [['sawtooth', 1, 1]], drone: 36, bow: 0.004, tail: 0.25, tone: ['bandpass', 0, 13], knock: [1200, 0.04, 0.015], pace: 1.7, vol: 4.8 },
  /** A horn from a goat or a ram. */
  horn: { waves: [['sawtooth', 1, 0.42], ['triangle', 1, 0.45], ['sine', 2, 0.12]], bow: 0.07, tail: 0.2, tone: ['lowpass', 1100, 1.6], down: 1, pace: 1.9, vol: 1.2 },
  trumpet: { waves: [['sawtooth', 1, 0.5], ['sawtooth', 1.003, 0.3], ['square', 1, 0.1]], bow: 0.025, tail: 0.12, shake: [5.5, 16], tone: ['bandpass', 1700, 0.6], pace: 1.45, vol: 1.2 },
  foghorn: { waves: [['sawtooth', 1, 0.5], ['sawtooth', 1.008, 0.4], ['square', 0.5, 0.3]], bow: 0.05, tail: 0.3, tone: ['lowpass', 620, 1.5], down: 2, pace: 2, vol: 1.5 },
  steam: { waves: [['square', 1, 0.22], ['square', 1.26, 0.16], ['triangle', 1.5, 0.35]], bow: 0.035, tail: 0.15, breath: 0.14, tone: ['lowpass', 2700, 0.8], pace: 1.6, vol: 0.9 },
  /** A flute cut from willow in spring. */
  willow: { waves: [['sine', 1, 0.8], ['sine', 2, 0.12], ['triangle', 3, 0.04]], bow: 0.03, tail: 0.1, shake: [5.2, 12], breath: 0.1, pace: 1.35, vol: 1 },
  accordion: { waves: [['square', 1, 0.2], ['sawtooth', 1.007, 0.24], ['sawtooth', 0.994, 0.24], ['square', 2, 0.07]], bow: 0.035, tail: 0.08, tone: ['lowpass', 3000, 0.7], pace: 1.4, vol: 0.95 },
  organ: { waves: [['sine', 1, 0.6], ['sine', 2, 0.35], ['sine', 3, 0.15], ['sine', 4, 0.12], ['sine', 0.5, 0.45]], bow: 0.03, tail: 0.45, pace: 1.7, vol: 1 },
  choir: { waves: [['sawtooth', 1, 0.4], ['sawtooth', 1.006, 0.35], ['sawtooth', 0.993, 0.35]], bow: 0.09, tail: 0.35, shake: [5, 18], tone: ['bandpass', 760, 1.6], down: 1, pace: 2, vol: 2.2 },
  /** Two stones, or a stone and a mountain. */
  stone: { waves: [['sine', 1, 0.6, 0.12], ['sine', 2.71, 0.45, 0.07], ['sine', 5.2, 0.15, 0.03]], knock: [3000, 0.25, 0.02], vol: 1.3 },
  wood: { waves: [['triangle', 1, 0.9, 0.18], ['sine', 3.93, 0.25, 0.06]], knock: [1700, 0.18, 0.018], vol: 1.1 },
  anvil: { waves: [['sine', 1, 0.45, 0.6], ['sine', 2.76, 0.45, 0.5], ['sine', 5.4, 0.3, 0.3], ['sine', 8.9, 0.15, 0.15]], knock: [4200, 0.25, 0.02], pace: 1.4, vol: 0.8 },
  tin: { waves: [['square', 1, 0.2, 0.09], ['sine', 1.71, 0.45, 0.13], ['sine', 2.93, 0.36, 0.1], ['sine', 4.6, 0.2, 0.06]], knock: [2600, 0.22, 0.03], pace: 1.15, vol: 1.2 },
  /** Drops into still water. */
  drop: { waves: [['sine', 1, 0.9, 0.16], ['sine', 2, 0.1, 0.08]], bend: [0.55, 0.05], pace: 1.35, vol: 1.2 },
  sonar: { waves: [['sine', 1, 0.8, 1.3], ['sine', 2.01, 0.12, 0.6]], bow: 0.012, pace: 1.9, vol: 0.9 },
  /** A long wave radio, dots and all. */
  radio: { waves: [['square', 1, 0.24], ['sine', 1, 0.4]], bow: 0.004, tail: 0.02, tone: ['bandpass', 1500, 0.7], pace: 1.1, vol: 1.1 },
  /** A wooden boat with one cylinder: tonk, tonk, tonk. */
  tonk: { waves: [['triangle', 1, 0.9, 0.12], ['sine', 0.5, 0.6, 0.1], ['square', 2, 0.1, 0.03]], knock: [380, 0.5, 0.05], down: 2, pace: 1.75, vol: 1.7 },
})
export type Instrument = keyof typeof instruments
