import { useRef, useState } from 'react'
import { useAbortableRequest } from '../../shared/hooks/useAbortableRequest'
import { createReservation, ReservationAuthenticationError } from './reservationApi'

export function useCreateReservation(chargerId: string, accessToken: string | null, onSessionExpired: () => void) {
    const [date, setDate] = useState('')
    const [hour, setHour] = useState('')
    const startsAt = date && hour !== '' ? `${date}T${hour}:00` : ''
    const [durationHours, setDurationHours] = useState(1)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [reservationId, setReservationId] = useState<string | null>(null)
    const submitting = useRef(false)
    const { start } = useAbortableRequest()
    const startDate = new Date(startsAt)
    const endsAt = Number.isFinite(startDate.getTime()) ? new Date(startDate.getTime() + durationHours * 3_600_000) : null

    async function submit() {
        if (submitting.current || reservationId) return
        setError(null)
        if (!accessToken) { setError('Sign in to create a reservation.'); return }
        if (!Number.isFinite(startDate.getTime()) || startDate.getTime() <= Date.now()) {
            setError('Choose a start date and time in the future.')
            return
        }
        if (startDate.getMinutes() !== 0 || startDate.getSeconds() !== 0) {
            setError('Choose a start time on a full hour.')
            return
        }
        if (!Number.isInteger(durationHours) || durationHours < 1 || durationHours > 6) {
            setError('Choose a duration between 1 and 6 hours.')
            return
        }
        const signal = start()
        submitting.current = true
        setLoading(true)
        try {
            const id = await createReservation({ chargerId, startsAt: startDate.toISOString(), durationHours }, accessToken, signal)
            if (!signal.aborted) setReservationId(id)
        } catch (cause) {
            if (!signal.aborted && cause instanceof ReservationAuthenticationError) onSessionExpired()
            if (!signal.aborted) setError(cause instanceof Error ? cause.message : 'Unable to create reservation.')
        } finally {
            submitting.current = false
            if (!signal.aborted) setLoading(false)
        }
    }

    return { startsAt, date, setDate, hour, setHour, durationHours, setDurationHours, endsAt, loading, error, reservationId, submit }
}


