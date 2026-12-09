import { useEffect, useState } from 'react'

const ROUTES = { '/': 'landing', '/play': 'play', '/login': 'login', '/signup': 'signup', '/me': 'me' }

/** The page for a path. Unknown paths show the landing page. */
export function routeOf(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return ROUTES[path] ?? 'landing'
}

export function go(path) {
  history.pushState(null, '', path)
  dispatchEvent(new PopStateEvent('popstate'))
}

/** Like go, without leaving the old page in the history. */
export function replace(path) {
  history.replaceState(null, '', path)
  dispatchEvent(new PopStateEvent('popstate'))
}

export function useRoute() {
  const [route, setRoute] = useState(() => routeOf(location.pathname))
  useEffect(() => {
    const onChange = () => setRoute(routeOf(location.pathname))
    addEventListener('popstate', onChange)
    return () => removeEventListener('popstate', onChange)
  }, [])
  return [route, go]
}

/** A link that changes page without a reload; a new tab still works. */
export function Link({ to, children, ...rest }) {
  const onClick = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    go(to)
  }
  return (
    <a href={to} onClick={onClick} {...rest}>
      {children}
    </a>
  )
}
