import { useEffect, useEffectEvent, useState } from 'react'
import { useAbortableRequest } from '../../shared/hooks/useAbortableRequest'
import { CalendarAuthenticationError, getBookedSlots, type BookedSlot } from './chargerCalendarApi'

export function useChargerCalendar(chargerId: string, token: string, onSessionExpired: () => void, refreshVersion = 0) {
    const [month, setMonth] = useState(() => {
        const now = new Date()
        return new Date(now.getFullYear(), now.getMonth(), 1)
    })
    const [selectedDate, setSelectedDate] = useState(() => new Date())
    const [slots, setSlots] = useState<BookedSlot[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [attempt, setAttempt] = useState(0)
    const { start, cancel } = useAbortableRequest()
    const expire = useEffectEvent(onSessionExpired)

    useEffect(() => {
        const signal = start()
        const to = new Date(month.getFullYear(), month.getMonth() + 1, 1)
        getBookedSlots(chargerId, month, to, token, signal)
            .then(data => { if (!signal.aborted) { setSlots(data); setError(null) } })
            .catch((cause: unknown) => {
                if (signal.aborted) return
                if (cause instanceof CalendarAuthenticationError) expire()
                setError(cause instanceof Error ? cause.message : 'Unable to load reservations.')
            })
            .finally(() => { if (!signal.aborted) setLoading(false) })
        return cancel
    }, [chargerId, month, token, attempt, refreshVersion, start, cancel])

    function changeMonth(date: Date) {
        if (date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth()) return
        cancel()
        setLoading(true)
        setError(null)
        setSlots([])
        setMonth(new Date(date.getFullYear(), date.getMonth(), 1))
        setSelectedDate(new Date(date.getFullYear(), date.getMonth(), 1))
    }

    function refresh() {
        setLoading(true)
        setError(null)
        setAttempt(value => value + 1)
    }

    const dayStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate())
    const dayEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() + 1)
    const daySlots = slots.filter(slot => new Date(slot.startsAt) < dayEnd && new Date(slot.endsAt) > dayStart)
    return { selectedDate, setSelectedDate, slots, daySlots, loading, error, changeMonth, refresh }
}


