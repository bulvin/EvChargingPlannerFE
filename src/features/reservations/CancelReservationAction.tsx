import { useCancelReservation } from './useCancelReservation'

interface Props {
    reservationId: string
    accessToken: string
    onCancelled: () => void
    onSessionExpired: () => void
}

export function CancelReservationAction({ reservationId, accessToken, onCancelled, onSessionExpired }: Props) {
    const { confirming, requestConfirmation, dismiss, confirm, loading, error } = useCancelReservation(reservationId, accessToken, onCancelled, onSessionExpired)
    if (!confirming) return <div className="card-actions"><button type="button" className="btn btn-sm btn-outline btn-error" onClick={requestConfirmation}>Cancel reservation</button></div>

    return <div className="space-y-3 rounded-box border border-base-300 p-4">
        <p className="font-semibold">Cancel this reservation?</p>
        <p className="text-sm text-base-content/70">The charging slot will be released. This action cannot be undone.</p>
        {error && <p role="alert" className="text-error">{error}</p>}
        <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-sm btn-error" disabled={loading} onClick={() => void confirm()}>
                {loading ? 'Cancelling…' : 'Yes, cancel reservation'}
            </button>
            <button type="button" className="btn btn-sm btn-ghost" disabled={loading} onClick={dismiss}>Keep reservation</button>
        </div>
        {loading && <p role="status" className="text-sm">Cancelling your reservation…</p>}
    </div>
}
