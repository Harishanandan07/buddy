import { useEffect, useState } from 'react'

/** useState that persists to localStorage. Falls back silently if storage is blocked. */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // private mode / storage full: keep working in memory
    }
  }, [key, value])

  return [value, setValue]
}
