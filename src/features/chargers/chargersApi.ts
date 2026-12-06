import { apiUrl } from '../../shared/api/apiUrl'
import type { ProblemDetails } from '../../shared/api/ProblemDetails'

export interface Charger {
    id: string
    name: string
    location: string
}

export async function getChargers(signal: AbortSignal): Promise<Charger[]> {
    const response = await fetch(apiUrl('/chargers'), { signal })
    if (!response.ok) {
        const problem: ProblemDetails | null = await response.json().catch(() => null)
        throw new Error(problem?.detail || problem?.title || `Unable to load chargers (HTTP ${response.status}).`)
    }
    return response.json()
}

