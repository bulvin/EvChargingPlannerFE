import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { EnergyMixScreen } from './EnergyMixScreen'
import { jsonResponse } from '../../test/http'

describe('energy mix display', () => {
    it('shows backend shares, partial data, and missing days without inventing a ranking', async () => {
        const day = { expectedSlots: 48, averages: { wind: 70, gas: 30 } }
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ days: [
            { ...day, date: '2030-01-12', receivedSlots: 0, completeness: 'missing', cleanEnergyShare: null, averages: {} },
            { ...day, date: '2030-01-10', receivedSlots: 48, completeness: 'complete', cleanEnergyShare: 70 },
            { ...day, date: '2030-01-11', receivedSlots: 24, completeness: 'partial', cleanEnergyShare: 80 },
        ] })))

        render(<EnergyMixScreen />)

        expect(await screen.findByText('80.0%')).toBeVisible()
        expect(screen.getByText('Partial data')).toBeVisible()

        expect(screen.getByText('Data unavailable')).toBeVisible()
        const cards = screen.getAllByRole('article')

        expect(cards[0]).toHaveTextContent('10 Jan')
    })
})

