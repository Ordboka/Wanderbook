import { expect, test } from 'vitest'
import { asked, link, places, world } from '@/core/registry'

const at = (address: string) => asked(new URL(address, 'https://example.org')).path

test('every place has an address that leads back to it', () => {
  for (const { path } of places.values()) expect(at(link(path))).toBe(path)
  expect(link(world.path)).toBe('/')
})
test('links from when the place was behind a # go on working', () => {
  for (const { path } of places.values()) expect(at(`/#/${path}`)).toBe(path)
  expect(at('/#norway/oslo')).toBe('norway/oslo')
  expect(at('/?shows#/norway/oslo')).toBe('norway/oslo')
  expect(at('/norway/#/norway/oslo')).toBe('norway/oslo')
})
test('a place that has moved is found by its old address, both ways', () => {
  for (const p of places.values()) for (const old of p.info.was ?? []) if (!old.includes('#')) for (const address of [`/#/${old}`, `/${old}/`]) expect(at(address)).toBe(p.path)
})
test('anything else leads to the globe', () => {
  for (const address of ['/', '/index.html', '/nowhere/', '/#/nowhere', '/%E0%A4%A/', '/#%']) expect(at(address)).toBe('world')
  expect(at('/norway/oslo/#nothing')).toBe('norway/oslo')
})
