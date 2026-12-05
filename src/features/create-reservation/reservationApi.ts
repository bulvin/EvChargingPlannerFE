import type { ProblemDetails } from '../../shared/api/ProblemDetails'

export class ReservationAuthenticationError extends Error {}

export interface ReservationRequest {
    chargerId: string
    startsAt: string
    durationHours: number
}

export async function createReservation(request: ReservationRequest, accessToken: string, signal: AbortSignal): Promise<string> {
    const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(request),
        signal,
    })
    if (!response.ok) {
        const problem: ProblemDetails | null = await response.json().catch(() => null)
        const validationMessages = Object.values(problem?.errors ?? {}).flat()
        const message = validationMessages.length ? validationMessages.join(' ')
            : problem?.detail || problem?.title || (response.status === 401 ? 'Your session has expired. Please sign in again.' : `Unable to create reservation (HTTP ${response.status}).`)
        throw response.status === 401 ? new ReservationAuthenticationError(message) : new Error(message)
    }
    return response.json()
}

