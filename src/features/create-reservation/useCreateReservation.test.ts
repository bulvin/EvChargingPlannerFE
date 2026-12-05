import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useCreateReservation } from './useCreateReservation'
import { jsonResponse } from '../../test/http'

function setup(token: string | null = 'token') {
    const expired = vi.fn()
    const created = vi.fn()
    const hook = renderHook(() => useCreateReservation('charger', token, expired, created))
    act(() => { hook.result.current.setDate('2099-12-06'); hook.result.current.setHour('08'); hook.result.current.setDurationHours(2) })
    return { ...hook, expired, created }
}

describe('reservation creation', () => {
    it.each([null, 'past', 'missing', 'invalidDuration', 'minutes'])('rejects invalid input: %s without sending a request', async scenario => {
        const fetch = vi.fn()
        vi.stubGlobal('fetch', fetch)
        const { result } = setup(scenario === null ? null : 'token')
        
        act(() => {
            if (scenario === 'past') result.current.setDate('2000-01-01')
            if (scenario === 'missing') result.current.setDate('')
            if (scenario === 'invalidDuration') result.current.setDurationHours(7)
            if (scenario === 'minutes') result.current.setHour('08:02')
        })
        await act(() => result.current.submit())
        
        expect(result.current.error).toBeTruthy()
        expect(fetch).not.toHaveBeenCalled()
    })
    it('displays backend conflict detail without announcing success', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ title: 'Conflict', detail: 'The selected time is reserved.' }, 409)))
        const { result, created } = setup()
        await act(() => result.current.submit())
        expect(result.current.error).toBe('The selected time is reserved.')
        expect(created).not.toHaveBeenCalled()
    })
   
})
