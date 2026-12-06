import { apiUrl } from '../../shared/api/apiUrl'
import type { ProblemDetails } from '../../shared/api/ProblemDetails'

export interface LoginResponse {
    accessToken: string
    expiresIn: number
}

export async function login(email: string, password: string): Promise<LoginResponse> {
    const response = await fetch(apiUrl('/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    })
    if (!response.ok) {
        const problem: ProblemDetails | null = await response.json().catch(() => null)
        const messages = Object.values(problem?.errors ?? {}).flat()
        throw new Error(messages.length ? messages.join(' ') : problem?.detail || problem?.title || 'Unable to sign in. Please try again.')
    }
    return response.json()
}


