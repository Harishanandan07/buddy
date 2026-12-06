// A tiny path router: enough for a home page and one page per Buddy.
import { useEffect, useState } from 'react'

const listeners = new Set()

function scrollFor(hash) {
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  if (hash) {
    const el = document.getElementById(hash.slice(1))
    if (el) return el.scrollIntoView({ behavior })
  }
  window.scrollTo({ top: 0 })
}

export function navigate(to) {
  const url = new URL(to, location.origin)
  const samePage = url.pathname === location.pathname
  history.pushState(null, '', url.pathname + url.hash)
  listeners.forEach((fn) => fn(url.pathname))
  // wait for the new page to render before scrolling
  requestAnimationFrame(() => (samePage && !url.hash ? window.scrollTo({ top: 0 }) : scrollFor(url.hash)))
}

export function usePath() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const onPop = () => setPath(location.pathname)
    listeners.add(setPath)
    addEventListener('popstate', onPop)
    return () => {
      listeners.delete(setPath)
      removeEventListener('popstate', onPop)
    }
  }, [])
  return path
}

export function Link({ to, children, ...rest }) {
  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(to)
  }
  return (
    <a href={to} onClick={onClick} {...rest}>
      {children}
    </a>
  )
}
