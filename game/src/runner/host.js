// Plain script with no import/export: the browser loads it as raw text inside
// a Worker, Node loads it for its side effect. Keep it self-contained.
;(() => {
  const MAX_LOGS = 200
  const AsyncFunction = (async () => {}).constructor

  const MAX_ITEMS = 100
  const MAX_DEPTH = 5

  /** Like Node's inspect: a learner must be able to trust what console.log says. */
  function inspect(value, parents) {
    if (typeof value === 'string') return `'${value}'`
    if (typeof value === 'bigint') return `${value}n`
    if (typeof value === 'function') return `[Function: ${value.name || 'anonymous'}]`
    if (Object.is(value, -0)) return '-0'
    if (typeof value !== 'object' || value === null) return String(value)
    if (value instanceof Error) return `${value.name}: ${value.message}`
    if (value instanceof Promise) return 'Promise {}'
    if (value instanceof Date) return String(value)
    if (parents.includes(value)) return '[Circular]'
    if (parents.length >= MAX_DEPTH) return Array.isArray(value) ? '[Array]' : '[Object]'

    const inside = (child) => inspect(child, [...parents, value])
    const list = (items, print, size) => {
      const shown = []
      for (const item of items) {
        if (shown.length === MAX_ITEMS) break
        shown.push(print(item))
      }
      if (size > MAX_ITEMS) shown.push(`... ${size - MAX_ITEMS} more`)
      return shown.join(', ')
    }
    if (Array.isArray(value)) return `[${list(value, inside, value.length)}]`
    if (value instanceof Set) return `Set(${value.size}) {${list(value, inside, value.size)}}`
    if (value instanceof Map)
      return `Map(${value.size}) {${list(value, ([k, v]) => `${inside(k)} => ${inside(v)}`, value.size)}}`

    const read = (key) => {
      try {
        return inside(value[key])
      } catch {
        return '[Error]'
      }
    }
    const keys = Object.keys(value)
    return keys.length ? `{ ${list(keys, (key) => `${key}: ${read(key)}`, keys.length)} }` : '{}'
  }

  function show(value) {
    if (typeof value === 'string') return value
    try {
      return inspect(value, [])
    } catch {
      return '[unprintable]'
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

  /** The same assert, counting each assertion that holds: how far a check got before failing. */
  function countingAssert(counter) {
    const counted = {}
    for (const [key, method] of Object.entries(assert)) {
      counted[key] = (...args) => {
        const result = method(...args)
        if (result instanceof Promise) return result.then(() => void counter.passed++)
        counter.passed++
        return result
      }
    }
    return counted
  }

  async function executeChecks(files, checks, onLog) {
    const results = []
    for (const { id, name, source } of checks) {
      const counter = { passed: 0 }
      try {
        // A fresh registry per check, so no state leaks between checks.
        const console = makeConsole(onLog)
        await new AsyncFunction('require', 'assert', 'console', source)(
          makeRequire(files, console),
          countingAssert(counter),
          console,
        )
        results.push({ id, name, status: 'pass', passed: counter.passed })
      } catch (error) {
        results.push({ id, name, status: 'fail', message: show(error), passed: counter.passed })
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
