import hostSource from './host.js?raw'
import { findSyntaxError } from './syntax.js'

const CSP =
  "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"

const workerSource = `${hostSource}
const onLog = __host.capLogs((log) => postMessage({ log }))
addEventListener('unhandledrejection', (event) => {
  event.preventDefault()
  onLog('Unhandled rejection: ' + __host.show(event.reason))
})
addEventListener('error', (event) => {
  event.preventDefault()
  onLog(event.error ? 'Uncaught ' + __host.show(event.error) : event.message)
})
onmessage = async ({ data }) => postMessage({ checks: await __host.runJob(data, onLog) })
postMessage({ ready: true })`

// Runs inside the sandboxed frame. The clock starts when the worker is ready,
// so a slow machine does not eat into the player's time.
const frameScript = `
onmessage = ({ data: { id, job, timeoutMs } }) => {
  const reply = (body) => parent.postMessage({ id, ...body }, '*')
  const worker = new Worker(URL.createObjectURL(new Blob([${JSON.stringify(workerSource)}], { type: 'text/javascript' })))
  worker.onerror = () => reply({ status: 'crash' })
  worker.onmessage = ({ data }) => {
    if (data.ready) {
      setTimeout(() => { worker.terminate(); reply({ status: 'timeout' }) }, timeoutMs)
      worker.postMessage(job)
    } else if ('log' in data) reply({ log: data.log })
    else if (data.checks) { worker.terminate(); reply({ status: 'done', checks: data.checks }) }
  }
}`

// "<" is escaped so no source text can close the inline script early.
const srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${CSP}"><script>${frameScript.replaceAll('<', '\u003c')}</script>`

export function runInBrowser({ files, checks, snippet, timeoutMs = 1500 }) {
  const syntax = findSyntaxError(files, snippet)
  if (syntax) return Promise.resolve({ status: 'syntax-error', checks: [], logs: [], syntax })

  return new Promise((resolve) => {
    const id = Math.random() // randomUUID needs https; a test link may be plain http
    const logs = []
    const frame = document.createElement('iframe')
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.hidden = true
    frame.srcdoc = srcdoc

    const finish = (status, checkResults = []) => {
      clearTimeout(deadline)
      removeEventListener('message', onMessage)
      frame.remove()
      resolve({ status, checks: checkResults, logs })
    }
    const onMessage = ({ source, data }) => {
      if (source !== frame.contentWindow || data?.id !== id) return
      if ('log' in data) logs.push(data.log)
      else finish(data.status, data.checks)
    }
    const deadline = setTimeout(() => finish('crash'), timeoutMs + 3000)

    addEventListener('message', onMessage)
    frame.onload = () => frame.contentWindow.postMessage({ id, job: { files, checks, snippet }, timeoutMs }, '*')
    document.body.append(frame)
  })
}
