import { apiUrl } from '../../shared/api/apiUrl'
import type { ProblemDetails } from '../../shared/api/ProblemDetails'
import { ReservationsAuthenticationError } from './reservationsApi'

export async function cancelReservation(id: string, accessToken: string): Promise<void> {
    const response = await fetch(apiUrl(`/bookings/${encodeURIComponent(id)}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!response.ok) {
        const problem: ProblemDetails | null = await response.json().catch(() => null)
        const messages = Object.values(problem?.errors ?? {}).flat()
        const message = messages.length ? messages.join(' ') : problem?.detail || problem?.title || (response.status === 401 ? 'Your session has expired. Please sign in again.' : 'Unable to cancel the reservation. Please try again.')
        throw response.status === 401 ? new ReservationsAuthenticationError(message) : new Error(message)
    }
}


