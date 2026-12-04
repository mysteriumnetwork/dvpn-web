/**
 * Copyright (c) 2021 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { useCallback, useSyncExternalStore } from 'react'

/** Same breakpoint as Tailwind `md` (768px). Prefer Tailwind classes; use these only when JS must know the layout. */
export const MEDIA_QUERIES = {
  mobile: '(max-width: 767px)',
  desktop: '(min-width: 768px)',
}

const subscribe = (query: string) => (onChange: () => void) => {
  const mql = window.matchMedia(query)
  if (mql.addEventListener) {
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }
  mql.addListener(onChange)
  return () => mql.removeListener(onChange)
}

export const useMediaQuery = (query: string): boolean => {
  const subscribeToQuery = useCallback((onChange: () => void) => subscribe(query)(onChange), [query])
  return useSyncExternalStore(subscribeToQuery, () => window.matchMedia(query).matches)
}
