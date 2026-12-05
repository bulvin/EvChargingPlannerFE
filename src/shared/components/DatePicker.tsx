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
    const panel = useRef<HTMLDivElement>(null)
    const calendar = useRef<CalendarElement>(null)
    const trigger = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const element = calendar.current
        if (!element) return
        const change = () => {
            onChange(element.value)
            if (panel.current) panel.current.hidePopover()
            trigger.current?.focus()
        }
        element.addEventListener('change', change)
        return () => element.removeEventListener('change', change)
    }, [onChange])

    function close() {
        if (panel.current) panel.current.hidePopover()
        trigger.current?.focus()
    }

    return <>
        <button ref={trigger} id={id} type="button" popoverTarget={`${id}-calendar`} className="input flex w-full min-w-0 cursor-pointer items-center text-left" aria-label={`Start date: ${value ? fullDate.format(new Date(`${value}T00:00:00`)) : 'Choose a date'}`}>
            <span className="truncate">{value ? fullDate.format(new Date(`${value}T00:00:00`)) : 'Choose a date'}</span>
        </button>
        <div ref={panel} id={`${id}-calendar`} popover="auto" aria-label="Choose reservation date" className="fixed inset-0 m-auto h-fit max-h-[90dvh] w-80 max-w-[calc(100vw-2rem)] overflow-auto rounded-box border border-base-300 bg-base-100 p-2 text-base-content shadow-xl">
            <calendar-date ref={calendar} className="cally block w-full" locale="en-GB" firstDayOfWeek={1} min={dateValue(new Date())} value={value}>
                <button slot="previous" type="button" aria-label="Previous month" className="btn btn-sm btn-ghost">‹</button>
                <button slot="next" type="button" aria-label="Next month" className="btn btn-sm btn-ghost">›</button>
                <calendar-month />
            </calendar-date>
            <button type="button" className="btn btn-sm btn-ghost w-full" onClick={close}>Close calendar</button>
        </div>
    </>
}




