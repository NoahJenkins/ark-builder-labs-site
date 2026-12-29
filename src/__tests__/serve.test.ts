import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import path from 'node:path'
import { createInterface } from 'node:readline'
import { test, type TestContext } from 'node:test'

const SERVE = path.join(import.meta.dirname, '../../scripts/serve.ts')

/** Starts the server and returns the port that it prints. */
async function serve(t: TestContext, port: string): Promise<number> {
  const child = spawn(process.execPath, [SERVE], { env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'inherit'] })
  t.after(() => child.kill())
  const [line] = (await once(createInterface(child.stdout), 'line', { signal: AbortSignal.timeout(10_000) })) as [string]
  return Number(/^Serving http:\/\/localhost:(\d+)$/.exec(line)?.[1])
}

test('PORT=0 gives each server its own free port and prints it', async (t) => {
  const ports = await Promise.all([serve(t, '0'), serve(t, '0')])
  assert.notEqual(ports[0], ports[1])
  for (const port of ports) {
    assert.ok(port > 0)
    // Only this server answers a GET here with 405, and it needs no dist/.
    assert.equal((await fetch(`http://localhost:${port}/api/contact`)).status, 405)
  }
})
