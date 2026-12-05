import { useCallback, useEffect, useRef } from 'react'

export function useAbortableRequest() {
    const current = useRef<AbortController | null>(null)

    const cancel = useCallback(() => {
        current.current?.abort()
        current.current = null
    }, [])

    const start = useCallback(() => {
        cancel()
        const controller = new AbortController()
        current.current = controller
        return controller.signal
    }, [cancel])

    useEffect(() => cancel, [cancel])

    return { start, cancel }
}
