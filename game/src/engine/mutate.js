/** Plants a site's bug. Throws unless `find` occurs exactly once. */
export function applySite(files, { file, find, replace }) {
  const pieces = files[file]?.split(find) ?? []
  if (pieces.length !== 2) throw new Error(`find must occur exactly once in ${file}`)

  const firstLine = pieces[0].split('\n').length
  const faultyLines = replace.split('\n').map((_, i) => ({ file, line: firstLine + i }))
  return { files: { ...files, [file]: pieces.join(replace) }, faultyLines }
}
