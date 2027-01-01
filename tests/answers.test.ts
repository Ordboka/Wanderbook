import { expect, test } from 'vitest'
import { first, kept, known, pack, points, quickly, record, replay, shade, unpack } from '@/engine/answers'

const hill = known((x: number, z: number) => (x > 40 ? 0.12 : Math.sin(x * 0.3) * Math.cos(z * 0.2))), dry = known((x: number, z: number) => hill(x, z) > 0)
const walk = (n: number, ask: (x: number, z: number) => unknown, from = 0) => Array.from({ length: n }, (_, i) => ask(from + i * 0.5, i % 7))

test('answers come back the same, packed and unpacked', () => {
  let first: unknown[] = [], second: unknown[] = []
  const all = () => [...walk(300, hill), ...walk(50, dry), hill(0, 3)], tape = record(() => { first = all() })
  replay(unpack(pack(tape)), () => { second = all() })
  expect(second).toEqual(first)
  expect(first.length).toBe(tape.values.length) // what `dry` asks of `hill` is not written down as well
  walk(300, hill).forEach((y, i) => expect(Math.abs((y as number) - (first[i] as number))).toBeLessThan(1e-3))
  expect(first.slice(300, 350).every((v) => typeof v === 'boolean')).toBe(true)
})
test('land stays land, and what comes back often is exact', () => {
  const low = known((x: number, _z: number) => (x < 20 ? 1e-7 : x < 40 ? -1e-7 : 0.123456789)); let got: number[] = []
  record(() => { got = walk(300, low) as number[] })
  expect(got[0]).toBeGreaterThan(0); expect(got[50]).toBeLessThan(0); expect(got.at(-1)).toBe(0.123456789)
})
test('other questions, more of them or fewer: then it is all worked out again', () => {
  const tape = record(() => { walk(200, hill) })
  for (const other of [() => walk(200, hill, 1), () => walk(201, hill), () => walk(199, hill)]) {
    expect(() => replay(tape, other)).toThrow()
    expect(quickly(tape, other)).toEqual(other())
  }
  expect(hill(1, 1)).toBe(Math.sin(0.3) * Math.cos(0.2)) // and afterwards it is just the question again
})
test('a place that changes gets its answers once', () => {
  let asked = 0; const deep = known((x: number, _z: number) => { asked++; return x / 3 }), all = () => walk(100, deep)
  const tape = unpack(pack({ ...record(all), once: true })); asked = 0
  quickly(tape, all); expect(asked).toBe(0)
  quickly(tape, all); expect(asked).toBe(100)
})
test('colours, courses and the first free spot', () => {
  const tint = shade((x: number, _z: number) => (x * 7919) % 0x1000000), zero = known((_x: number) => -0); let worked = 0
  const all = () => [walk(200, (x, z) => tint(Math.floor(x * 991), z)), points<[number, number]>(2, () => { worked++; return [[1, 2], [3, -4.5]] }), points<[number]>(1, () => []), first(3, 90, (i) => i % 41 === 0), first(60, 70, () => false), zero(1)]
  let a: unknown, b: unknown; const tape = record(() => { a = all() })
  replay(unpack(pack(tape)), () => { b = all() })
  expect(b).toEqual(a); expect((a as unknown[]).slice(1)).toEqual([[[1, 2], [3, -4.5]], [], 41, 70, 0]); expect(worked).toBe(1)
  expect((a as number[][])[0].every(Number.isInteger)).toBe(true)
})
test('what is kept after the first visit is passed over on the next', () => {
  const visit = () => { let made = 0; const land = kept(() => { made++; return walk(70, hill) }); return { land, all: () => [walk(40, hill), land(), walk(90, hill, 5), land()], made: () => made } }
  const a = visit(), tape = record(() => { a.all() }), packed = unpack(pack(tape)), b = visit(); expect(tape.keeps).toBe(true)
  let one: unknown, two: unknown; replay(packed, () => { one = b.all() }); replay(packed, () => { two = b.all() })
  expect(two).toEqual(one); expect(b.made()).toBe(1)
  // It was there already when the answers were written down, but is not here.
  const late = record(() => { a.all() }), c = visit(); replay(late, () => { c.all() }); expect(c.made()).toBe(1)
})
