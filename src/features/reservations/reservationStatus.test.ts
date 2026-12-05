import { describe, expect, it } from 'vitest'
import { getReservationStatus } from './reservationStatus'

const startsAt = '2030-01-10T10:00:00Z'
const endsAt = '2030-01-10T12:00:00Z'
const reservation = { startsAt, endsAt, cancelledAt: null }

describe('reservation status', () => {
    it.each([
        ['2030-01-10T09:59:59Z', 'upcoming'],
        [startsAt, 'inProgress'],
        ['2030-01-10T11:59:59Z', 'inProgress'],
        [endsAt, 'completed'],
    ])('at %s is %s', (now, expected) => {

        expect(getReservationStatus(reservation, Date.parse(now))).toBe(expected)
    })

    it('cancellation takes precedence over elapsed time', () => {

        expect(getReservationStatus({ ...reservation, cancelledAt: startsAt }, Date.parse(endsAt))).toBe('cancelled')
    })
})

