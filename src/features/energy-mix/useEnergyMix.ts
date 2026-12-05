import { useEffect, useState } from 'react'
import { getEnergyMix, type DailyGenerationMix } from './energyMixApi'

export function useEnergyMix() {
    const [days, setDays] = useState<DailyGenerationMix[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        const controller = new AbortController()
        getEnergyMix(controller.signal)
            .then(setDays)
            .catch((cause: unknown) => {
                if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Unable to load energy mix.')
            })
            .finally(() => { if (!controller.signal.aborted) setLoading(false) })
        return () => controller.abort()
    }, [attempt])

    function retry() {
        setError(null)
        setLoading(true)
        setAttempt(value => value + 1)
    }

    return { days, loading, error, retry }
}

