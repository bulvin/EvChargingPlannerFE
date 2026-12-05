import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { jsonResponse } from './test/http'


vi.mock('./shared/components/DatePicker', () => ({
    DatePicker: ({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) =>
        <input id={id} type="date" value={value} onChange={event => onChange(event.target.value)} />,
}))

describe('reservation journey', () => {
    it('returns to the selected charger after sign-in and refreshes the calendar after successful creation', async () => {
        let calendarRequests = 0
        const fetch = vi.fn().mockImplementation((input: string, options?: RequestInit) => {
            if (input === '/api/generation-mix') return Promise.resolve(jsonResponse({ days: [] }))
            if (input === '/api/chargers') return Promise.resolve(jsonResponse([{ id: 'charger-id', name: 'Central charger', location: 'Warsaw' }]))
            if (input === '/api/login') return Promise.resolve(jsonResponse({ accessToken: 'token', expiresIn: 3600 }))
            if (input.includes('/booked-slots?')) { calendarRequests++; return Promise.resolve(jsonResponse([])) }
            if (input === '/api/bookings' && options?.method === 'POST') return Promise.resolve(jsonResponse('internal-reservation-id', 201))
            return Promise.reject(new Error(`Unexpected request: ${input}`))
        })
        vi.stubGlobal('fetch', fetch)
        const user = userEvent.setup()

        render(<App />)

        await user.click(screen.getByRole('button', { name: 'Chargers' }))

        await user.click(await screen.findByRole('radio'))

        await user.click(screen.getByRole('button', { name: 'Sign in to reserve' }))

        await user.type(screen.getByLabelText('Email'), 'user@example.com')

        await user.type(screen.getByLabelText('Password'), 'password')

        await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Sign in' }))

        expect(await screen.findByRole('radio')).toBeChecked()
        await screen.findByRole('heading', { name: 'Reserve Central charger' })
        await waitFor(() => expect(calendarRequests).toBeGreaterThan(0))
        const before = calendarRequests

        await user.type(screen.getByLabelText('Start date'), '2099-12-06')

        await user.selectOptions(screen.getByLabelText('Start time'), '08')

        await user.click(screen.getByRole('button', { name: 'Create reservation' }))

        expect(await screen.findByText('Reservation created')).toBeVisible()
        await waitFor(() => expect(calendarRequests).toBe(before + 1))

        expect(screen.queryByText('internal-reservation-id')).not.toBeInTheDocument()
    })
})

