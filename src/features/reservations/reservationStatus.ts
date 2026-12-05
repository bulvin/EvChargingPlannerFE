import type { Reservation } from './reservationsApi'

export type ReservationStatus = 'cancelled' | 'completed' | 'inProgress' | 'upcoming'

export const reservationStatusDisplay: Record<ReservationStatus, { label: string; badgeClass: string }> = {
    cancelled: { label: 'Cancelled', badgeClass: 'badge-ghost' },
    completed: { label: 'Completed', badgeClass: 'badge-outline' },
    inProgress: { label: 'In progress', badgeClass: 'badge-outline' },
    upcoming: { label: 'Upcoming', badgeClass: 'badge-outline' },
}

export function getReservationStatus(reservation: Pick<Reservation, 'cancelledAt' | 'startsAt' | 'endsAt'>, now: number): ReservationStatus {
    if (reservation.cancelledAt) return 'cancelled'
    if (new Date(reservation.endsAt).getTime() <= now) return 'completed'
    if (new Date(reservation.startsAt).getTime() <= now) return 'inProgress'
    return 'upcoming'
}
