import { useEffect, useRef, useState } from 'react'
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
    const mounted = useRef(false)
    const requestVersion = useRef(0)

    useEffect(() => {
        mounted.current = true
        return () => {
            mounted.current = false
            requestVersion.current += 1
        }
    }, [])

    function signOut() {
        requestVersion.current += 1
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
        const version = ++requestVersion.current
        setLoading(true)
        setError(null)
        try {
            const result = await login(email.trim(), password)
            if (!mounted.current || version !== requestVersion.current) return false
            setSession({ accessToken: result.accessToken, email: email.trim(), expiresAt: Date.now() + result.expiresIn * 1000 })
            return true
        } catch (cause) {
            if (mounted.current && version === requestVersion.current) setError(cause instanceof Error ? cause.message : 'Unable to sign in.')
            return false
        } finally {
            if (version === requestVersion.current) busy.current = false
            if (mounted.current && version === requestVersion.current) setLoading(false)
        }
    }

    return { accessToken: session?.accessToken ?? null, email: session?.email ?? null, loading, error, signIn, signOut, expireSession }
}

