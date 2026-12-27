import { useEffect, useState } from 'react'
import { getStoredAuthSession } from '../../auth/auth-storage'

const PREFIX = 'tindatrack.draft.'

function readDraft<T extends object>(key: string, empty: T): T {
  try {
    return { ...empty, ...JSON.parse(sessionStorage.getItem(key) ?? '{}') }
  } catch {
    return empty
  }
}

/**
 * State for unfinished work. It survives moving to another page and refreshing,
 * until the person signs out or closes the tab. Each account has its own.
 */
export function useDraft<T extends object>(
  name: string,
  empty: T,
  start: (saved: T) => T = (saved) => saved,
) {
  const [key] = useState(
    () => `${PREFIX}${getStoredAuthSession()?.user.id ?? 0}.${name}`,
  )
  const [draft, setDraft] = useState(() => start(readDraft(key, empty)))
  useEffect(() => {
    sessionStorage.setItem(key, JSON.stringify(draft))
  }, [key, draft])
  return [draft, setDraft] as const
}

export function clearDrafts() {
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith(PREFIX)) sessionStorage.removeItem(key)
  }
}
