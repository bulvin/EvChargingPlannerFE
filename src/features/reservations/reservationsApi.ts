import { apiUrl } from '../../shared/api/apiUrl'
import type { ProblemDetails } from '../../shared/api/ProblemDetails'

export interface Reservation {
    id: string
    startsAt: string
    endsAt: string
    durationHours: number
    chargerId: string
    chargerName: string
    location: string
    cancelledAt: string | null
}

export interface ReservationsPage {
    items: Reservation[]
    page: number
    pageSize: number
    totalCount: number
    hasNextPage: boolean
    hasPreviousPage: boolean
}

export class ReservationsAuthenticationError extends Error {}

export async function getReservations(page: number, accessToken: string, signal: AbortSignal): Promise<ReservationsPage> {
    const response = await fetch(apiUrl(`/bookings?page=${page}&pageSize=10`), {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal,
    })
    if (!response.ok) {
        const problem: ProblemDetails | null = await response.json().catch(() => null)
        const messages = Object.values(problem?.errors ?? {}).flat()
        const message = messages.length ? messages.join(' ') : problem?.detail || problem?.title || (response.status === 401 ? 'Your session has expired. Please sign in again.' : 'Unable to load reservations. Please try again.')
        throw response.status === 401 ? new ReservationsAuthenticationError(message) : new Error(message)
    }
    return response.json()
}

