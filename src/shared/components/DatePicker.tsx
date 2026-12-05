import 'cally'
import { useEffect, useRef } from 'react'
import type { CalendarDate } from 'cally'

type CalendarElement = InstanceType<typeof CalendarDate>

interface Props {
    id: string
    value: string
    onChange: (value: string) => void
}

const dateValue = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const fullDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export function DatePicker({ id, value, onChange }: Props) {
    const panel = useRef<HTMLDetailsElement>(null)
    const calendar = useRef<CalendarElement>(null)
    const trigger = useRef<HTMLElement>(null)

    useEffect(() => {
        const element = calendar.current
        if (!element) return
        const change = () => {
            onChange(element.value)
            if (panel.current) panel.current.open = false
            trigger.current?.focus()
        }
        element.addEventListener('change', change)
        return () => element.removeEventListener('change', change)
    }, [onChange])

    function close() {
        if (panel.current) panel.current.open = false
        trigger.current?.focus()
    }

    return <details ref={panel} className="relative" onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); close() }
    }}>
        <summary ref={trigger} id={id} className="input flex w-full cursor-pointer items-center" aria-label={`Start date: ${value ? fullDate.format(new Date(`${value}T00:00:00`)) : 'Choose a date'}`}>
            {value ? fullDate.format(new Date(`${value}T00:00:00`)) : 'Choose a date'}
        </summary>
        <div className="absolute left-0 top-full z-20 mt-2 rounded-box border border-base-300 bg-base-100 p-2 shadow-xl">
            <calendar-date ref={calendar} className="cally" locale="en-GB" firstDayOfWeek={1} min={dateValue(new Date())} value={value}>
                <button slot="previous" type="button" aria-label="Previous month" className="btn btn-sm btn-ghost">‹</button>
                <button slot="next" type="button" aria-label="Next month" className="btn btn-sm btn-ghost">›</button>
                <calendar-month />
            </calendar-date>
            <button type="button" className="btn btn-sm btn-ghost w-full" onClick={close}>Close calendar</button>
        </div>
    </details>
}



