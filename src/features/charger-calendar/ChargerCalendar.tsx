import 'cally'
import { useEffect, useRef } from 'react'
import type { CalendarDate } from 'cally'
import { useChargerCalendar } from './useChargerCalendar'

const dateValue = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const dateLabel = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full' })
const dateTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

interface Props { chargerId: string; accessToken: string; onSessionExpired: () => void; refreshVersion?: number }

export function ChargerCalendar({ chargerId, accessToken, onSessionExpired, refreshVersion = 0 }: Props) {
    const { selectedDate, setSelectedDate, slots, daySlots, loading, error, changeMonth, refresh } = useChargerCalendar(chargerId, accessToken, onSessionExpired, refreshVersion)
    const calendar = useRef<InstanceType<typeof CalendarDate>>(null)

    useEffect(() => {
        const element = calendar.current
        if (!element) return
        const change = () => setSelectedDate(new Date(`${element.value}T00:00:00`))
        const pageChange = (event: Event) => changeMonth((event as CustomEvent<{ start: Date }>).detail.start)
        element.addEventListener('change', change)
        element.addEventListener('pagechange', pageChange)
        return () => {
            element.removeEventListener('change', change)
            element.removeEventListener('pagechange', pageChange)
        }
    }, [setSelectedDate, changeMonth])

    return <section aria-labelledby="charger-calendar-heading" className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="charger-calendar-heading" className="card-title">Reservation calendar</h2>
                <button type="button" className="btn btn-sm btn-outline" disabled={loading} onClick={refresh}>Refresh</button>
            </div>
            <p className="text-sm text-base-content/70">All active reservations for this charger. Select a date to see reserved times; availability can change before you reserve.</p>
            <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
                <div>
                    <calendar-date ref={calendar} className="cally booked-calendar block w-full" locale="en-GB" firstDayOfWeek={1} value={dateValue(selectedDate)} getDayParts={date => {
                        if (loading || error) return ''
                        const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
                        const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
                        return slots.some(slot => new Date(slot.startsAt) < end && new Date(slot.endsAt) > start) ? 'booked' : ''
                    }}>
                        <button type="button" slot="previous" aria-label="Previous month" className="btn btn-sm btn-ghost">‹</button>
                        <button type="button" slot="next" aria-label="Next month" className="btn btn-sm btn-ghost">›</button>
                        <calendar-month />
                    </calendar-date>
                </div>
                <div className="min-w-0 space-y-4" aria-busy={loading}>
                    <h3 className="font-semibold">{dateLabel.format(selectedDate)}</h3>
                    {loading ? <p role="status">Loading reservations…</p> : error ? <div role="alert" className="space-y-3"><p className="text-error">{error}</p><button type="button" className="btn btn-sm" onClick={refresh}>Try again</button></div>
                        : daySlots.length === 0 ? <p role="status" className="text-base-content/70">No reservations for this day.</p>
                        : <ul aria-label="Reservations for selected date" tabIndex={0} className="max-h-[27rem] space-y-3 overflow-y-auto overscroll-contain pr-2">{daySlots.map(slot => <li key={`${slot.startsAt}-${slot.endsAt}`} className="min-h-24 rounded-box border border-base-300 p-4">
                            <span className="badge badge-outline mb-2">Reserved</span>
                            <p><time dateTime={slot.startsAt}>{dateTime.format(new Date(slot.startsAt))}</time> – <time dateTime={slot.endsAt}>{dateTime.format(new Date(slot.endsAt))}</time></p>
                        </li>)}</ul>}
                </div>
            </div>
        </div>
    </section>
}



