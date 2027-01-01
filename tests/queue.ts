/// <reference types="node" />
// Test runs wait for free cores, together with everything else that goes through scripts/queue.sh.
import { spawn, spawnSync } from 'node:child_process'
import type { TestProject } from 'vitest/node'

export default async function ({ config, vitest }: TestProject) {
  if (process.platform !== 'linux' || process.env.CI || process.env.QUEUED || vitest.config.watch) return
  if (spawnSync('bash', ['-c', 'command -v flock && command -v nproc']).status !== 0) return
  // The cores are ours until this process closes, also if it is killed: then `cat` has nothing left to read.
  const hold = spawn('bash', ['scripts/queue.sh', String(config.maxWorkers), 'sh', '-c', 'echo go; exec cat'], { cwd: config.root, stdio: ['pipe', 'pipe', 'inherit'] })
  const note = setTimeout(() => console.error('Waiting for free cores: other tests or pictures are running (scripts/queue.sh).'), 1000)
  // Without bash or flock (Windows, macOS) there is no queue.
  await new Promise<void>((go) => { hold.stdout.once('data', () => go()); hold.once('error', () => go()); hold.once('close', () => go()) })
  clearTimeout(note)
  return () => void hold.stdin.end()
}
