import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CancelReservationAction } from './CancelReservationAction'
import { deferred } from '../../test/http'

function setup() {
    const onCancelled = vi.fn()
    const onSessionExpired = vi.fn()
    render(<CancelReservationAction reservationId="private-id" accessToken="token" onCancelled={onCancelled} onSessionExpired={onSessionExpired} />)
    return { onCancelled, onSessionExpired }
}

describe('reservation cancellation', () => {
    it('requires confirmation and lets the user keep their reservation', async () => {
        const fetch = vi.fn()
        vi.stubGlobal('fetch', fetch)
        setup()

        await userEvent.click(screen.getByRole('button', { name: 'Cancel reservation' }))

        await userEvent.click(screen.getByRole('button', { name: 'Keep reservation' }))

        expect(fetch).not.toHaveBeenCalled()
        expect(screen.getByRole('button', { name: 'Cancel reservation' })).toBeVisible()
    })

    it('disables duplicate submissions and refreshes the list on 204', async () => {
        const pending = deferred<Response>()
        const fetch = vi.fn().mockReturnValue(pending.promise)
        vi.stubGlobal('fetch', fetch)
        const { onCancelled } = setup()

        await userEvent.click(screen.getByRole('button', { name: 'Cancel reservation' }))

        await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel reservation' }))

        expect(screen.getByRole('button', { name: 'Cancelling…' })).toBeDisabled()
        expect(fetch).toHaveBeenCalledWith('/api/bookings/private-id', expect.objectContaining({ method: 'DELETE', headers: { Authorization: 'Bearer token' } }))

        await act(async () => {
            pending.resolve(new Response(null, { status: 204 }))
        })

        expect(onCancelled).toHaveBeenCalledOnce()
        expect(screen.queryByText('private-id')).not.toBeInTheDocument()
    })
})

