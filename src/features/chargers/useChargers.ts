import { useEffect, useState } from 'react'
import { useAbortableRequest } from '../../shared/hooks/useAbortableRequest'
import { getChargers, type Charger } from './chargersApi'

export function useChargers(initialSelectedId: string | null = null) {
    const [chargers, setChargers] = useState<Charger[]>([])
    const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [attempt, setAttempt] = useState(0)
    const { start, cancel } = useAbortableRequest()

    useEffect(() => {
        const signal = start()
        getChargers(signal)
            .then(data => { if (!signal.aborted) setChargers(data) })
            .catch((cause: unknown) => {
                if (!signal.aborted) setError(cause instanceof Error ? cause.message : 'Unable to load chargers.')
            })
            .finally(() => { if (!signal.aborted) setLoading(false) })
        return cancel
    }, [attempt, start, cancel])

    function retry() {
        setError(null)
        setLoading(true)
        setAttempt(value => value + 1)
    }

    const selectedCharger = chargers.find(charger => charger.id === selectedId) ?? null
    return { chargers, selectedId, selectCharger: setSelectedId, selectedCharger, loading, error, retry }
}


