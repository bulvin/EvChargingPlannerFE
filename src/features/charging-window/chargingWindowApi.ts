import { apiUrl } from '../../shared/api/apiUrl'
import type { ProblemDetails } from '../../shared/api/ProblemDetails'

export interface ChargingWindow {
    from: string
    to: string
    averageCleanEnergyShare: number
}

export async function findChargingWindow(hours: number, signal: AbortSignal): Promise<ChargingWindow> {
    const response = await fetch(apiUrl(`/best-charging-window?chargingHours=${hours}`), { signal })
    if (!response.ok) {
        const problem: ProblemDetails | null = await response.json()
        
        const validationMessages = Object.values(problem?.errors ?? {}).flat().filter(message => typeof message === 'string' && message.trim())
        const message = validationMessages.length
            ? validationMessages.join(' ')
            : problem?.detail?.trim() || problem?.title?.trim() || `Request failed (HTTP ${response.status}). Please try again.`
        throw new Error(message)
    }
    return response.json()
}
