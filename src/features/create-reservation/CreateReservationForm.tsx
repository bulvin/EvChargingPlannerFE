import { DatePicker } from '../../shared/components/DatePicker'
import { useCreateReservation } from './useCreateReservation'

interface Props {
    chargerId: string
    chargerName: string
    location: string
    accessToken: string | null
    onSessionExpired: () => void
    onCreated?: () => void
}

const dateTime = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium', timeStyle: 'short',
})

export function CreateReservationForm({ chargerId, chargerName, location, accessToken, onSessionExpired, onCreated }: Props) {
    const { startsAt, date, setDate, hour, setHour, durationHours, setDurationHours, endsAt, loading, error, reservationId, submit } = useCreateReservation(chargerId, accessToken, onSessionExpired, onCreated)
    return <section aria-labelledby="reservation-heading" className="card border border-primary bg-base-100 shadow-sm">
        <div className="card-body gap-5">
            <h2 id="reservation-heading" className="card-title">Reserve {chargerName}</h2>
            <p className="text-base-content/70">{location}</p>
            {reservationId ? <div role="status" className="alert alert-success"><div>
                <p className="font-semibold">Reservation created</p>
                <p>{dateTime.format(new Date(startsAt))} – {endsAt && dateTime.format(endsAt)}</p>
            </div></div> : <form className="space-y-5" onSubmit={event => { event.preventDefault(); void submit() }}>
                {!accessToken && <p className="text-sm">Sign in to create a reservation.</p>}
                <fieldset disabled={loading} className="grid gap-5 sm:grid-cols-3">
                    <div className="space-y-2">
                        <label htmlFor="reservation-start" className="block font-semibold">Start date</label>
                        <DatePicker id="reservation-start" value={date} onChange={setDate} />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="reservation-hour" className="block font-semibold">Start time</label>
                        <select id="reservation-hour" required className="select w-full" value={hour} onChange={event => setHour(event.target.value)}>
                            <option value="" disabled>Choose an hour</option>
                            {Array.from({ length: 24 }, (_, value) => <option key={value} value={String(value).padStart(2, '0')}>
                                {new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 0, 1, value))}
                            </option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="reservation-duration" className="block font-semibold">Duration</label>
                        <select id="reservation-duration" className="select w-full" value={durationHours} onChange={event => setDurationHours(Number(event.target.value))}>
                            {[1, 2, 3, 4, 5, 6].map(hours => <option key={hours} value={hours}>{hours} {hours === 1 ? 'hour' : 'hours'}</option>)}
                        </select>
                    </div>
                </fieldset>
                {endsAt && <p>Ends: <strong>{dateTime.format(endsAt)}</strong></p>}
                {error && <p role="alert" className="text-error">{error}</p>}
                <button type="submit" disabled={loading || !accessToken} className="btn btn-primary">
                    {loading && <span aria-hidden="true" className="loading loading-spinner loading-sm" />}
                    {loading ? 'Creating reservation…' : 'Create reservation'}
                </button>
                {loading && <p role="status" className="text-sm">Submitting your reservation. Please wait.</p>}
            </form>}
        </div>
    </section>
}





