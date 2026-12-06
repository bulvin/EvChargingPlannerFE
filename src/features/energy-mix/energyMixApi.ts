import { apiUrl } from '../../shared/api/apiUrl'
export interface DailyGenerationMix {
    receivedSlots: number
    expectedSlots: number
    completeness: 'complete' | 'partial' | 'missing'
    date: string
    averages: Record<string, number>
    cleanEnergyShare: number | null
}

export async function getEnergyMix(signal: AbortSignal): Promise<DailyGenerationMix[]> {
    const response = await fetch(apiUrl('/generation-mix'), { signal })
    if (!response.ok) throw new Error('Energy mix data is currently unavailable. Please try again.')
    const data: { days: DailyGenerationMix[] } = await response.json()
    return data.days.toSorted((a, b) => a.date.localeCompare(b.date))
}


