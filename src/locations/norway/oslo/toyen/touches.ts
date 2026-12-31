import { defineTouches } from '@/engine/touches'
import { branches } from '@/ui/arrivals'

export default defineTouches({
  arrival: branches('#1f5a34', '#5fa84f', { broad: true }), found: 'wood',
  // The biggest inhabitant of the museum has relatives.
  under(c) {
    const { kit } = c, g = c.flank(-2, 0.36, 1.6), bone = '#efe4cb'; g.scale.setScalar(2.3 * Math.max(1, c.reach / 13)); kit.ball(g, '#6d5f52', 1.45, 0, 0, -0.42, 0.66, 0.5)
    kit.tube(g, bone, [[-1.25, -0.1, 0.08], [-0.75, 0.08, 0.14], [-0.2, 0.2, 0.16], [0.3, 0.22, 0.16], [0.65, 0.36, 0.15]], 0.04); for (let i = 0; i < 15; i++) kit.ball(g, bone, 0.05 - 0.0022 * Math.abs(i - 8), -1.15 + i * 0.12, -0.08 + 0.35 * Math.sin((i / 15) * 1.75), 0.17)
    for (let i = 0; i < 7; i++) kit.tube(g, bone, [[-0.28 + i * 0.1, 0.18, 0.18], [-0.31 + i * 0.1, 0.02, 0.26], [-0.25 + i * 0.1, -0.14, 0.2]], 0.017)
    kit.ball(g, bone, 0.19, 0.84, 0.4, 0.14, 0.13, 0.08); kit.ball(g, bone, 0.15, 1, 0.33, 0.14, 0.055, 0.07); kit.box(g, bone, 0.26, 0.035, 0.08, 0.96, 0.22, 0.15).rotation.z = -0.2; kit.ball(g, '#4a3f38', 0.042, 0.84, 0.44, 0.215); for (let i = 0; i < 5; i++) kit.cone(g, '#fffaf0', 0.016, 0.05, 0.86 + i * 0.05, 0.245, 0.2, 4)
    for (const [x, s] of [[-0.42, 1], [-0.22, -1]]) { kit.rod(g, bone, [x, 0.1, 0.18], [x + 0.16 * s, -0.16, 0.22], 0.035); kit.rod(g, bone, [x + 0.16 * s, -0.16, 0.22], [x + 0.02 * s, -0.4, 0.2], 0.026); kit.rod(g, bone, [x + 0.02 * s, -0.4, 0.2], [x + 0.2, -0.43, 0.22], 0.02) }
    kit.rod(g, bone, [0.42, 0.12, 0.22], [0.52, 0, 0.26], 0.018); kit.rod(g, bone, [0.52, 0, 0.26], [0.62, 0.04, 0.26], 0.014)
  },
})
