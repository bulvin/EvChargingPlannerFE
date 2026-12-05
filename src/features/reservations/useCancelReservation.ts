import { useEffect, useRef, useState } from 'react'
import { cancelReservation } from './cancelReservationApi'
import { ReservationsAuthenticationError } from './reservationsApi'

export function useCancelReservation(id: string, accessToken: string, onCancelled: () => void, onSessionExpired: () => void) {
    const [confirming, setConfirming] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const busy = useRef(false)
    const mounted = useRef(false)

    useEffect(() => {
        mounted.current = true
        return () => { mounted.current = false }
    }, [])

    async function confirm() {
        if (busy.current) return
        busy.current = true
        setLoading(true)
        setError(null)
        try {
            await cancelReservation(id, accessToken)
            if (mounted.current) onCancelled()
        } catch (cause) {
            if (!mounted.current) return
            if (cause instanceof ReservationsAuthenticationError) onSessionExpired()
            setError(cause instanceof Error ? cause.message : 'Unable to cancel the reservation.')
        } finally {
            busy.current = false
            if (mounted.current) setLoading(false)
        }
    }

    function dismiss() {
        setConfirming(false)
        setError(null)
    }

    return { confirming, requestConfirmation: () => setConfirming(true), dismiss, confirm, loading, error }
}

