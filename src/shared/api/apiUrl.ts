export function apiUrl(path: string): string {
    const baseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '/api'
    return `${baseUrl}/${path.replace(/^\/+/, '')}`
}
