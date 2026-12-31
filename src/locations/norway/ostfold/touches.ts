import { defineTouches } from '@/engine/touches'
import { field } from '@/ui/arrivals'

export default defineTouches({
  arrival: field(), found: 'stone',
  // A ship in the ground, under the wheat.
  under(c) {
    const g = c.flank(-8, 0.45, 0.5), { kit } = c, wood = '#7a5636'; g.scale.setScalar(2.2 * Math.max(1, c.reach / 13)) // deep enough for the stems to stay under the sea
    for (let i = 0; i < 5; i++) { const y = -0.42 + i * 0.09, a = 0.75 + i * 0.09; kit.tube(g, i % 2 ? wood : '#6a4a2e', [[-a - 0.12, y + 0.22 + i * 0.03, -0.08], [-a * 0.75, y + 0.05, 0.06], [0, y, 0.14], [a * 0.75, y + 0.05, 0.06], [a + 0.12, y + 0.22 + i * 0.03, -0.08]], 0.05) }
    for (const s of [-1, 1]) kit.tube(g, '#8d6540', [[s * 1.18, 0.12, -0.05], [s * 1.42, 0.45, 0], [s * 1.38, 0.72, 0.02], [s * 1.24, 0.72, 0.02], [s * 1.25, 0.6, 0.02]], 0.04)
    kit.rod(g, wood, [0, -0.1, 0.1], [0, 0.5, 0.1], 0.04); for (let i = 0; i < 7; i++) kit.ball(g, i % 2 ? '#d9b23a' : '#3a3f55', 0.1, -0.72 + i * 0.24, 0.03, 0.19, 0.1, 0.03)
  },
})
