/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { places } from '@/core/registry'
import { dressedBy, mail } from '@/ui/designs'

const fonts = readFileSync('src/ui/fonts.css', 'utf8')
const light = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const onWhite = (hex: string) => 1.05 / (light(hex) + 0.05)

describe.each([['airmail', mail] as const, ...[...places.values()].flatMap((p) => (p.design ? [[p.path, p.design] as const] : []))])('the design of %s', (_, design) => {
  const d = design()
  it('is a drawing without mistakes in it', () => {
    const svg = decodeURIComponent(d.band.slice('url("data:image/svg+xml,'.length, -2))
    expect(svg).toMatch(/^<svg .*height="7[0-9.]+"|^<svg .*height="77/)
    expect(JSON.stringify(d) + svg).not.toMatch(/NaN|undefined|\[object/)
    const css = d.css ?? ''
    expect(css.split('{').length).toBe(css.split('}').length)
  })
  it('says what the pattern and the buttons are', () => {
    expect(d.about).toMatch(/[Bb]utton/)
    expect(d.about.length).toBeLessThanOrEqual(250)
  })
  it('can be read', () => {
    expect(onWhite(d.pen)).toBeGreaterThan(4.5)
    expect(onWhite(d.accent)).toBeGreaterThan(4.5)
  })
  it('uses a font that is shipped with the site', () => {
    if (d.face) expect(fonts).toContain(`@fontsource/${d.face.toLowerCase().replaceAll(' ', '-')}/`)
  })
})

it('counts for everything inside the place, until there is a new one', () => {
  expect(dressedBy(places.get('norway/oslo/sentrum'))?.path).toBe('norway/oslo')
  expect(dressedBy(places.get('norway/oslo/sagene'))?.path).toBe('norway/oslo/sagene')
  expect(dressedBy(places.get('norway/vestland/bergen/bryggen'))?.path).toBe('norway/vestland/bergen')
  expect(dressedBy(undefined)).toBeUndefined()
})
