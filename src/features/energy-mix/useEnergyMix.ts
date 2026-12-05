import { useEffect, useState } from 'react'
import { useAbortableRequest } from '../../shared/hooks/useAbortableRequest'
import { getEnergyMix, type DailyGenerationMix } from './energyMixApi'

export function useEnergyMix() {
    const [days, setDays] = useState<DailyGenerationMix[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [attempt, setAttempt] = useState(0)

    const { start, cancel } = useAbortableRequest()

    useEffect(() => {
        const signal = start()
        getEnergyMix(signal)
            .then(setDays)
            .catch((cause: unknown) => {
                if (!signal.aborted) setError(cause instanceof Error ? cause.message : 'Unable to load energy mix.')
            })
            .finally(() => { if (!signal.aborted) setLoading(false) })
        return cancel
    }, [attempt, start, cancel])

    function retry() {
        setError(null)
        setLoading(true)
        setAttempt(value => value + 1)
    }

    return { days, loading, error, retry }
}


