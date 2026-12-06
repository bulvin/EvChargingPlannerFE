import { apiUrl } from '../../shared/api/apiUrl'
import type { ProblemDetails } from '../../shared/api/ProblemDetails'

export interface BookedSlot { startsAt: string; endsAt: string }
export class CalendarAuthenticationError extends Error {}

export async function getBookedSlots(chargerId: string, from: Date, to: Date, token: string, signal: AbortSignal): Promise<BookedSlot[]> {
    const query = new URLSearchParams({ from: from.toISOString(), to: to.toISOString() })
    const response = await fetch(apiUrl(`/chargers/${encodeURIComponent(chargerId)}/booked-slots?${query}`), {
        headers: { Authorization: `Bearer ${token}` }, signal,
    })
    if (!response.ok) {
        const problem: ProblemDetails | null = await response.json().catch(() => null)
        const messages = Object.values(problem?.errors ?? {}).flat()
        const message = messages.length ? messages.join(' ') : problem?.detail || problem?.title || 'Unable to load reservations. Please try again.'
        throw response.status === 401 ? new CalendarAuthenticationError(message) : new Error(message)
    }
    return response.json()
}


