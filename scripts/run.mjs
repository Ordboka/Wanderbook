import { spawnSync } from 'node:child_process'

const [task, ...args] = process.argv.slice(2)
const queued = process.platform === 'linux' && spawnSync('bash', ['-c', 'command -v flock && command -v nproc']).status === 0
const command = task === 'types'
  ? queued ? ['bash', 'scripts/types.sh'] : [process.execPath, 'node_modules/typescript/bin/tsc', '--noEmit']
  : [...(queued ? ['bash', 'scripts/queue.sh', task.endsWith('vitest.mjs') ? '1' : '3'] : []), process.execPath, task]
const result = spawnSync(command[0], [...command.slice(1), ...args], { stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1
