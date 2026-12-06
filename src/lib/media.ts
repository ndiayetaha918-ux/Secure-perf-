import { useSyncExternalStore } from 'react'

function subscribeQuery(query: string) {
  return (cb: () => void) => {
    const mq = window.matchMedia(query)
    mq.addEventListener('change', cb)
    return () => mq.removeEventListener('change', cb)
  }
}

export function useMedia(query: string, server = false) {
  return useSyncExternalStore(
    subscribeQuery(query),
    () => window.matchMedia(query).matches,
    () => server,
  )
}

/** A mouse or trackpad: hover and a precise cursor exist. */
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
export const useDesktop = () => useMedia('(min-width: 1024px)')

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
