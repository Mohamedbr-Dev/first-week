import { Worker } from 'node:worker_threads'
import { findSyntaxError } from './syntax.js'

const workerCode = `
  const { parentPort, workerData } = require('node:worker_threads')
  setInterval(() => {}, 1000) // keep alive like a browser worker, so a never-settling promise times out
  import(workerData.host).then(async () => {
    const onLog = __host.capLogs((line) => parentPort.postMessage({ log: line }))
    process.on('unhandledRejection', (reason) => onLog('Unhandled rejection: ' + __host.show(reason)))
    process.on('uncaughtException', (error) => onLog('Uncaught ' + __host.show(error)))
    parentPort.postMessage({ checks: await __host.runJob(workerData.job, onLog) })
  })
`

/** Build- and test-time runner. Trusted code only: worker_threads is not a sandbox. */
export function runInNode({ files, checks, snippet, timeoutMs = 1500 }) {
  const syntax = findSyntaxError(files, snippet)
  if (syntax) return Promise.resolve({ status: 'syntax-error', checks: [], logs: [], syntax })

  return new Promise((resolve) => {
    const logs = []
    const worker = new Worker(workerCode, {
      eval: true,
      workerData: { host: new URL('./host.js', import.meta.url).href, job: { files, checks, snippet } },
    })
    const finish = (status, checkResults = []) => {
      clearTimeout(timer)
      worker.terminate()
      resolve({ status, checks: checkResults, logs })
    }
    const timer = setTimeout(() => finish('timeout'), timeoutMs)
    worker.on('message', (message) => {
      if ('log' in message) logs.push(message.log)
      else finish('done', message.checks)
    })
    worker.on('error', () => finish('crash'))
    worker.on('exit', () => finish('crash'))
  })
}
