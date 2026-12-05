import { useEffect, useRef, useState } from 'react'
import { useAbortableRequest } from '../../shared/hooks/useAbortableRequest'
import { login } from './authApi'

interface Session {
    accessToken: string
    email: string
    expiresAt: number
}

export function useAuth() {
    const [session, setSession] = useState<Session | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const busy = useRef(false)
    const { start, cancel } = useAbortableRequest()

    function signOut() {
        cancel()
        setSession(null)
        setError(null)
        setLoading(false)
        busy.current = false
    }

    function expireSession() {
        setSession(null)
        setError('Your session has expired. Please sign in again.')
    }

    useEffect(() => {
        if (!session) return
        const timer = window.setTimeout(() => {
            setSession(null)
            setError('Your session has expired. Please sign in again.')
        }, Math.min(Math.max(0, session.expiresAt - Date.now()), 2_147_483_647))
        return () => window.clearTimeout(timer)
    }, [session])

    async function signIn(email: string, password: string) {
        if (busy.current) return false
        busy.current = true
        const signal = start()
        setLoading(true)
        setError(null)
        try {
            const result = await login(email.trim(), password, signal)
            if (signal.aborted) return false
            setSession({ accessToken: result.accessToken, email: email.trim(), expiresAt: Date.now() + result.expiresIn * 1000 })
            return true
        } catch (cause) {
            if (!signal.aborted) setError(cause instanceof Error ? cause.message : 'Unable to sign in.')
            return false
        } finally {
            busy.current = false
            if (!signal.aborted) setLoading(false)
        }
    }

    return { accessToken: session?.accessToken ?? null, email: session?.email ?? null, loading, error, signIn, signOut, expireSession }
}
