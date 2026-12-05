import { useEffect, useEffectEvent, useState } from 'react'
import { useAbortableRequest } from '../../shared/hooks/useAbortableRequest'
import { getReservations, ReservationsAuthenticationError, type ReservationsPage } from './reservationsApi'

export function useReservations(accessToken: string, onSessionExpired: () => void) {
    const [page, setPage] = useState(1)
    const [data, setData] = useState<ReservationsPage | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [attempt, setAttempt] = useState(0)
    const { start, cancel } = useAbortableRequest()
    const expireSession = useEffectEvent(onSessionExpired)

    useEffect(() => {
        const signal = start()
        getReservations(page, accessToken, signal)
            .then(result => { if (!signal.aborted) setData(result) })
            .catch((cause: unknown) => {
                if (signal.aborted) return
                if (cause instanceof ReservationsAuthenticationError) expireSession()
                setError(cause instanceof Error ? cause.message : 'Unable to load reservations.')
            })
            .finally(() => { if (!signal.aborted) setLoading(false) })
        return cancel
    }, [page, accessToken, attempt, start, cancel])

    function changePage(nextPage: number) {
        cancel()
        setLoading(true)
        setError(null)
        setPage(nextPage)
    }

    function retry() {
        setLoading(true)
        setError(null)
        setAttempt(value => value + 1)
    }

    return { data, page, loading, error, changePage, retry }
}
