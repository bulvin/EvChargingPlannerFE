import { useState } from 'react'
import { useAbortableRequest } from '../../shared/hooks/useAbortableRequest'
import { findChargingWindow, type ChargingWindow } from './chargingWindowApi'

export function useChargingWindow() {
    const [hours, setHours] = useState(1)
    const [result, setResult] = useState<ChargingWindow | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const { start, cancel } = useAbortableRequest()

    function changeHours(value: number) {
        cancel()
        setHours(value)
        setResult(null)
        setError(null)
        setLoading(false)
    }

    async function search() {
        cancel()
        setResult(null)
        setError(null)
        if (!Number.isInteger(hours) || hours < 1 || hours > 6) {
            setError('Choose a whole number of hours between 1 and 6.')
            return
        }
        const signal = start()
        setLoading(true)
        try {
            const window = await findChargingWindow(hours, signal)
            if (!signal.aborted) setResult(window)
        } catch (cause) {
            if (!signal.aborted) setError(cause instanceof Error ? cause.message : 'Unable to find a charging window. Please try again.')
        } finally {
            if (!signal.aborted) setLoading(false)
        }
    }

    return { hours, changeHours, result, loading, error, search }
}

