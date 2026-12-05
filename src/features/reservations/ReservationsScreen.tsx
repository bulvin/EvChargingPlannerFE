import { CancelReservationAction } from './CancelReservationAction'
import { getReservationStatus, reservationStatusDisplay } from './reservationStatus'
import { useEffect, useState } from 'react'
import { useReservations } from './useReservations'

const dateTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

interface Props {
    accessToken: string
    onSessionExpired: () => void
}

export function ReservationsScreen({ accessToken, onSessionExpired }: Props) {
    const [notice, setNotice] = useState<string | null>(null)
    const [now, setNow] = useState(() => Date.now())
    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 30_000)
        return () => window.clearInterval(timer)
    }, [])
    const { data, page, loading, error, changePage, retry } = useReservations(accessToken, onSessionExpired)
    return <main className="min-h-screen bg-base-200 px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-8">
            <header className="space-y-3">
                <span className="badge badge-outline">EV Charging Planner</span>
                <h1 className="text-4xl font-bold tracking-tight">My reservations</h1>
                <p className="text-base-content/70">Your charger reservations, ordered by start date, latest first.</p>
            </header>
            {notice && <p role="status" className="alert alert-success">{notice}</p>}
            {loading ? <p role="status" className="flex items-center gap-3 py-12"><span aria-hidden="true" className="loading loading-spinner" />Loading reservations…</p>
                : error ? <div role="alert" className="alert alert-error"><span>{error}</span><button type="button" className="btn btn-sm" onClick={retry}>Try again</button></div>
                : data && <>
                    {data.totalCount === 0 ? <p role="status" className="alert">You have no reservations yet. Choose a charger to create your first reservation.</p>
                        : <>
                            <p className="text-sm text-base-content/70">{data.totalCount} {data.totalCount === 1 ? 'reservation' : 'reservations'}</p>
                            {data.items.length === 0 ? <p role="status" className="alert">No reservations on this page.</p> : <ul className="space-y-4">
                                {data.items.map(reservation => {
                                    const statusKey = getReservationStatus(reservation, now)
                                    const status = reservationStatusDisplay[statusKey]
                                    return <li key={reservation.id} className="card border border-base-300 bg-base-100 shadow-sm">
                                        <div className="card-body gap-5">
                                            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="card-title">{reservation.chargerName}</h2><span className={`badge ${status.badgeClass}`}>{status.label}</span></div>
                                            <p className="text-base-content/70">{reservation.location}</p>
                                            <dl className="grid gap-4 sm:grid-cols-3">
                                                <div><dt className="text-sm text-base-content/60">Start</dt><dd className="mt-1 font-semibold"><time dateTime={reservation.startsAt}>{dateTime.format(new Date(reservation.startsAt))}</time></dd></div>
                                                <div><dt className="text-sm text-base-content/60">End</dt><dd className="mt-1 font-semibold"><time dateTime={reservation.endsAt}>{dateTime.format(new Date(reservation.endsAt))}</time></dd></div>
                                                <div><dt className="text-sm text-base-content/60">Duration</dt><dd className="mt-1 font-semibold">{reservation.durationHours} {reservation.durationHours === 1 ? 'hour' : 'hours'}</dd></div>
                                            </dl>
                                            {statusKey === 'upcoming' && <CancelReservationAction reservationId={reservation.id} accessToken={accessToken} onSessionExpired={onSessionExpired} onCancelled={() => {
                                                setNotice('Reservation cancelled successfully.')
                                                retry()
                                            }} />}
                                        </div>
                                    </li>
                                })}
                            </ul>}
                            <nav aria-label="Reservation pages" className="flex flex-wrap items-center justify-between gap-3">
                                <button type="button" className="btn btn-outline btn-sm" disabled={!data.hasPreviousPage} onClick={() => changePage(page - 1)}>Previous</button>
                                <span className="text-sm">Page {data.page} of {Math.max(1, Math.ceil(data.totalCount / data.pageSize))}</span>
                                <button type="button" className="btn btn-outline btn-sm" disabled={!data.hasNextPage} onClick={() => changePage(page + 1)}>Next</button>
                            </nav>
                        </>}
                </>}
        </div>
    </main>
}



