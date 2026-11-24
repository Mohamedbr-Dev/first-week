// Plain script with no import/export: the browser loads it as raw text inside
// a Worker, Node loads it for its side effect. Keep it self-contained.
;(() => {
  const MAX_LOGS = 200
  const AsyncFunction = (async () => {}).constructor

  function show(value) {
    if (typeof value === 'string') return value
    if (value instanceof Error) return `${value.name}: ${value.message}`
    if (value === undefined || typeof value === 'function') return String(value)
    try {
      return JSON.stringify(value) ?? String(value)
    } catch {
      return String(value)
    }
  }

  function capLogs(sink) {
    let count = 0
    return (line) => {
      if (count++ < MAX_LOGS) sink(line)
    }
  }

  function makeConsole(onLog) {
    const print = (...args) => onLog(args.map(show).join(' '))
    return { log: print, info: print, warn: print, error: print, debug: print }
  }

  function resolvePath(from, request) {
    const parts = from.split('/').slice(0, -1)
    for (const part of request.split('/')) {
      if (part === '..') parts.pop()
      else if (part !== '.') parts.push(part)
    }
    return parts.join('/')
  }

  function makeRequire(files, console) {
    const cache = {}
    const requireFrom = (from) => (request) => {
      const base = resolvePath(from, request)
      const path = [base, `${base}.js`].find((p) => Object.hasOwn(files, p))
      if (!path) throw new Error(`Cannot find module '${request}'`)
      if (!cache[path]) {
        const module = (cache[path] = { exports: {} })
        new Function('module', 'exports', 'require', 'console', files[path])(
          module,
          module.exports,
          requireFrom(path),
          console,
        )
      }
      return cache[path].exports
    }
    return requireFrom('')
  }

  const assert = {
    equal(actual, expected) {
      if (!Object.is(actual, expected)) throw new Error(`expected ${show(expected)}, got ${show(actual)}`)
    },
    deepEqual(actual, expected) {
      if (JSON.stringify(actual) !== JSON.stringify(expected))
        throw new Error(`expected ${show(expected)}, got ${show(actual)}`)
    },
    ok(value) {
      if (!value) throw new Error(`expected a truthy value, got ${show(value)}`)
    },
    async rejects(promise) {
      try {
        await promise
      } catch {
        return
      }
      throw new Error('expected the promise to reject, but it resolved')
    },
  }

  async function executeChecks(files, checks, onLog) {
    const results = []
    for (const { id, name, source } of checks) {
      try {
        // A fresh registry per check, so no state leaks between checks.
        const console = makeConsole(onLog)
        await new AsyncFunction('require', 'assert', 'console', source)(makeRequire(files, console), assert, console)
        results.push({ id, name, status: 'pass' })
      } catch (error) {
        results.push({ id, name, status: 'fail', message: show(error) })
      }
    }
    return results
  }

  async function runSnippet(files, source, onLog) {
    const console = makeConsole(onLog)
    try {
      await new AsyncFunction('require', 'assert', 'console', source)(makeRequire(files, console), assert, console)
    } catch (error) {
      onLog(`Uncaught ${show(error)}`)
    }
  }

  /** One full job: checks and/or a snippet, then a pause so late rejections are logged. */
  async function runJob({ files, checks, snippet }, onLog) {
    const results = await executeChecks(files, checks ?? [], onLog)
    if (snippet !== undefined) await runSnippet(files, snippet, onLog)
    await new Promise((resolve) => setTimeout(resolve, 10))
    return results
  }

  globalThis.__host = { executeChecks, runSnippet, runJob, capLogs, show }
})()
