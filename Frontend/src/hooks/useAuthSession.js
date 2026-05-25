import { useEffect, useState } from 'react'

import { authChangeEvent, getStoredAuthSession } from '../lib/auth'

export default function useAuthSession() {
  const [session, setSession] = useState(() => getStoredAuthSession())

  useEffect(() => {
    const syncSession = () => {
      setSession(getStoredAuthSession())
    }

    window.addEventListener('storage', syncSession)
    window.addEventListener(authChangeEvent, syncSession)

    return () => {
      window.removeEventListener('storage', syncSession)
      window.removeEventListener(authChangeEvent, syncSession)
    }
  }, [])

  return session
}
