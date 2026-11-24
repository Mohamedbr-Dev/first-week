import { parse } from 'acorn'

function check(file, source, allowAwaitOutsideFunction) {
  try {
    parse(source, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      allowReturnOutsideFunction: true,
      allowAwaitOutsideFunction,
    })
    return null
  } catch (error) {
    return { file, line: error.loc?.line ?? 1, message: error.message.replace(/ \(\d+:\d+\)$/, '') }
  }
}

export function findSyntaxError(files, snippet) {
  for (const [file, source] of Object.entries(files)) {
    const problem = check(file, source, false)
    if (problem) return problem
  }
  return snippet === undefined ? null : check('snippet', snippet, true)
}
