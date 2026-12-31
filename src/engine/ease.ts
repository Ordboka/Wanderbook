// Small functions for choreography. `t` is seconds into the show unless it says otherwise.
export const TAU = Math.PI * 2
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
/** 0 before `a`, 1 after `b`, straight in between. */
export const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)))
export const smooth = (k: number) => k * k * (3 - 2 * k)
/** 0 before `a`, 1 after `b`, eased. */
export const ramp = (t: number, a: number, b: number) => smooth(part(t, a, b))
/** Up between a and b, holds, down between c and d. */
export const hold = (t: number, a: number, b: number, c: number, d: number) => ramp(t, a, b) * (1 - ramp(t, c, d))
/** A single hop: 0 at `a` and `b`, 1 halfway. */
export const hop = (t: number, a: number, b: number) => { const k = part(t, a, b); return 4 * k * (1 - k) }
/** Pops past 1 and settles. Feed it a part(). */
export const pop = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2
/** A wobble that starts at `a` and dies away. */
export const boing = (t: number, a: number, speed = 20, fade = 5) => (t < a ? 0 : Math.exp((a - t) * fade) * Math.sin((t - a) * speed))
/** The same "random" 0–1 every time, for the same inputs. */
export const dice = (a: number, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
/** Is (dx, dz) nearer than `best`? `Math.hypot` is slow, and the ground asks this of every piece of every road and shore: most of them are not worth measuring. */
export const inReach = (dx: number, dz: number, best: number) => dx * dx + dz * dz <= best * best * 1.000001
